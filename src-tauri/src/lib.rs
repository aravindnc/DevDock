mod core {
    pub mod process_manager;
}
mod ipc {
    pub mod commands;
}
mod storage;
mod types;

use std::sync::Arc;

use crate::core::process_manager::ProcessManager;
use crate::ipc::commands::{
    add_service, get_data_dir_path, get_services, get_settings, pick_directory, remove_service, reorder_service, restart_service,
    save_settings_cmd, start_service, stop_service, update_service, ProcessManagerState,
};
use tokio::sync::Mutex;

pub fn run() {
    let process_manager: ProcessManagerState = Arc::new(Mutex::new(ProcessManager::new()));

    tauri::Builder::default()
        .manage(process_manager)
        .invoke_handler(tauri::generate_handler![
            get_services,
            add_service,
            update_service,
            remove_service,
            reorder_service,
            start_service,
            stop_service,
            restart_service,
            get_settings,
            save_settings_cmd,
            get_data_dir_path,
            pick_directory,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
