use std::path::PathBuf;
use tauri::{AppHandle, Manager};

use crate::types::{AppSettings, Service};

fn exe_dir() -> Result<PathBuf, String> {
    let exe = std::env::current_exe()
        .map_err(|e| format!("Failed to locate executable: {e}"))?;
    let dir = exe
        .parent()
        .ok_or_else(|| "Executable has no parent directory".to_string())?
        .to_path_buf();
    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create data dir: {e}"))?;
    Ok(dir)
}

/// Resolve the directory for a given `config_save_dir` preference.
/// "system" → OS app-data directory (e.g. AppData\Roaming\com.nodeappmanager.app)
/// "app" (or anything else) → directory containing the executable
pub fn data_dir_for(app: &AppHandle, config_save_dir: &str) -> Result<PathBuf, String> {
    match config_save_dir {
        "system" => {
            let dir = app
                .path()
                .app_data_dir()
                .map_err(|e| format!("Failed to get system app data dir: {e}"))?;
            std::fs::create_dir_all(&dir)
                .map_err(|e| format!("Failed to create system app data dir: {e}"))?;
            Ok(dir)
        }
        _ => exe_dir(),
    }
}

fn services_path(app: &AppHandle) -> Result<PathBuf, String> {
    let settings = load_settings(app)?;
    Ok(data_dir_for(app, &settings.config_save_dir)?.join("services.json"))
}

fn settings_path(_app: &AppHandle) -> Result<PathBuf, String> {
    // settings.json always lives next to the exe — it is the bootstrap file
    Ok(exe_dir()?.join("settings.json"))
}

pub fn load_services(app: &AppHandle) -> Result<Vec<Service>, String> {
    let path = services_path(app)?;
    if !path.exists() {
        return Ok(vec![]);
    }
    let contents = std::fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read services.json: {e}"))?;
    serde_json::from_str(&contents)
        .map_err(|e| format!("Failed to parse services.json: {e}"))
}

pub fn save_services(app: &AppHandle, services: &[Service]) -> Result<(), String> {
    let path = services_path(app)?;
    let contents = serde_json::to_string_pretty(services)
        .map_err(|e| format!("Failed to serialize services: {e}"))?;
    std::fs::write(&path, contents)
        .map_err(|e| format!("Failed to write services.json: {e}"))
}

pub fn load_settings(app: &AppHandle) -> Result<AppSettings, String> {
    let path = settings_path(app)?;
    if !path.exists() {
        return Ok(AppSettings::default());
    }
    let contents = std::fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read settings.json: {e}"))?;
    // Merge with defaults so new fields added in future versions work
    let defaults = serde_json::to_value(AppSettings::default()).unwrap();
    let mut merged: serde_json::Value = serde_json::from_str(&contents)
        .map_err(|e| format!("Failed to parse settings.json: {e}"))?;
    if let (Some(obj), Some(def_obj)) = (merged.as_object_mut(), defaults.as_object()) {
        for (k, v) in def_obj {
            obj.entry(k).or_insert(v.clone());
        }
    }
    serde_json::from_value(merged)
        .map_err(|e| format!("Failed to deserialize settings: {e}"))
}

pub fn save_settings(app: &AppHandle, settings: &AppSettings) -> Result<(), String> {
    let path = settings_path(app)?;
    let contents = serde_json::to_string_pretty(settings)
        .map_err(|e| format!("Failed to serialize settings: {e}"))?;
    std::fs::write(&path, contents)
        .map_err(|e| format!("Failed to write settings.json: {e}"))
}

/// Migrate services.json when the storage directory preference changes.
pub fn migrate_services(app: &AppHandle, old_dir: &str, new_dir: &str) -> Result<(), String> {
    let old_path = data_dir_for(app, old_dir)?.join("services.json");
    let new_path = data_dir_for(app, new_dir)?.join("services.json");
    if old_path == new_path || !old_path.exists() {
        return Ok(());
    }
    std::fs::copy(&old_path, &new_path)
        .map_err(|e| format!("Failed to migrate services.json: {e}"))?;
    let _ = std::fs::remove_file(&old_path); // best-effort cleanup
    Ok(())
}

/// Returns the resolved storage directory path as a UTF-8 string for display.
pub fn resolved_data_dir(app: &AppHandle) -> Result<String, String> {
    let settings = load_settings(app)?;
    let dir = data_dir_for(app, &settings.config_save_dir)?;
    Ok(dir.to_string_lossy().into_owned())
}
