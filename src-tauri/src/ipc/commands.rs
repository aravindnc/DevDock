use std::sync::Arc;

use tauri::{AppHandle, Emitter, State};
use tokio::sync::Mutex;
use uuid::Uuid;

use crate::core::process_manager::ProcessManager;
use crate::storage::{load_services, load_settings, migrate_services, resolved_data_dir, save_services, save_settings};
use crate::types::{AppSettings, ProcessStatus, Service, StatusChangedEvent};

pub type ProcessManagerState = Arc<Mutex<ProcessManager>>;

// ─── Service CRUD ────────────────────────────────────────────────────────────

#[tauri::command]
pub async fn get_services(app: AppHandle) -> Result<Vec<Service>, String> {
    load_services(&app)
}

#[tauri::command]
pub async fn add_service(
    app: AppHandle,
    name: String,
    path: String,
    command: String,
    args: Vec<String>,
    color: String,
) -> Result<Service, String> {
    let mut services = load_services(&app)?;
    let service = Service {
        id: Uuid::new_v4().to_string(),
        name,
        path,
        command,
        args,
        color,
        enabled: Some(true),
    };
    services.push(service.clone());
    save_services(&app, &services)?;
    Ok(service)
}

#[tauri::command]
pub async fn update_service(
    app: AppHandle,
    manager: State<'_, ProcessManagerState>,
    id: String,
    name: Option<String>,
    path: Option<String>,
    command: Option<String>,
    args: Option<Vec<String>>,
    color: Option<String>,
    enabled: Option<bool>,
) -> Result<Service, String> {
    let mut services = load_services(&app)?;
    let service_idx = services.iter().position(|s| s.id == id)
        .ok_or_else(|| format!("Service '{id}' not found"))?;
    
    let mut service = services.remove(service_idx);
    
    // If disabling, stop the service
    if let Some(false) = enabled {
        if enabled != service.enabled {
            let mut mgr = manager.lock().await;
            if mgr.is_running(&id) {
                let _ = mgr.stop(&id).await;
            }
        }
    }
    
    if let Some(n) = name { service.name = n; }
    if let Some(p) = path { service.path = p; }
    if let Some(c) = command { service.command = c; }
    if let Some(a) = args { service.args = a; }
    if let Some(c) = color { service.color = c; }
    if let Some(e) = enabled { service.enabled = Some(e); }
    
    services.push(service.clone());
    save_services(&app, &services)?;
    Ok(service)
}

#[tauri::command]
pub async fn remove_service(
    app: AppHandle,
    manager: State<'_, ProcessManagerState>,
    id: String,
) -> Result<(), String> {
    // Stop the process if it's running
    {
        let mut mgr = manager.lock().await;
        if mgr.is_running(&id) {
            let _ = mgr.stop(&id).await;
        }
    }

    let mut services = load_services(&app)?;
    services.retain(|s| s.id != id);
    save_services(&app, &services)
}

#[tauri::command]
pub async fn reorder_service(
    app: AppHandle,
    id: String,
    direction: i32,
) -> Result<(), String> {
    let mut services = load_services(&app)?;
    if let Some(index) = services.iter().position(|s| s.id == id) {
        let new_index = index as i32 + direction;
        if new_index >= 0 && new_index < services.len() as i32 {
            let service = services.remove(index);
            services.insert(new_index as usize, service);
            save_services(&app, &services)?;
        }
    }
    Ok(())
}

#[tauri::command]
pub async fn pick_directory() -> Result<String, String> {
    let folder = rfd::AsyncFileDialog::new()
        .pick_folder()
        .await;
    
    match folder {
        Some(handle) => Ok(handle.path().to_string_lossy().to_string()),
        None => Err("No folder selected".to_string()),
    }
}

// ─── Process Control ─────────────────────────────────────────────────────────

#[tauri::command]
pub async fn start_service(
    app: AppHandle,
    manager: State<'_, ProcessManagerState>,
    id: String,
) -> Result<(), String> {
    let services = load_services(&app)?;
    let service = services
        .into_iter()
        .find(|s| s.id == id)
        .ok_or_else(|| format!("Service '{id}' not found"))?;
    
    // Check if service is disabled
    if service.enabled == Some(false) {
        return Err("Service is disabled".to_string());
    }

    let manager_arc = manager.inner().clone();
    let mut mgr = manager_arc.lock().await;
    mgr.start(&service, app, manager_arc.clone()).await?;
    Ok(())
}

#[tauri::command]
pub async fn stop_service(
    app: AppHandle,
    manager: State<'_, ProcessManagerState>,
    id: String,
) -> Result<(), String> {
    let mut mgr = manager.lock().await;
    mgr.stop(&id).await?;

    let _ = app.emit(
        "service-status-changed",
        StatusChangedEvent {
            service_id: id,
            status: ProcessStatus::Stopped,
            pid: None,
        },
    );
    Ok(())
}

#[tauri::command]
pub async fn restart_service(
    app: AppHandle,
    manager: State<'_, ProcessManagerState>,
    id: String,
) -> Result<(), String> {
    let services = load_services(&app)?;
    let service = services
        .into_iter()
        .find(|s| s.id == id)
        .ok_or_else(|| format!("Service '{id}' not found"))?;

    let manager_arc = manager.inner().clone();
    {
        let mut mgr = manager_arc.lock().await;
        if mgr.is_running(&id) {
            mgr.stop(&id).await?;
        }
    }

    let _ = app.emit(
        "service-status-changed",
        StatusChangedEvent {
            service_id: id.clone(),
            status: ProcessStatus::Stopped,
            pid: None,
        },
    );

    let mut mgr = manager_arc.lock().await;
    mgr.start(&service, app, manager_arc.clone()).await?;
    Ok(())
}

// ─── Settings ─────────────────────────────────────────────────────────────────

#[tauri::command]
pub async fn get_settings(app: AppHandle) -> Result<AppSettings, String> {
    load_settings(&app)
}

#[tauri::command]
pub async fn save_settings_cmd(app: AppHandle, settings: AppSettings) -> Result<(), String> {
    // If the storage directory preference changed, migrate services.json first
    let old = load_settings(&app)?;
    if old.config_save_dir != settings.config_save_dir {
        migrate_services(&app, &old.config_save_dir, &settings.config_save_dir)?;
    }
    save_settings(&app, &settings)
}

#[tauri::command]
pub async fn get_data_dir_path(app: AppHandle) -> Result<String, String> {
    resolved_data_dir(&app)
}
