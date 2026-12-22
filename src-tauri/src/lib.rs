mod command;
mod domain;

use command::container_command::*;
use command::docker_command::*;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            is_docker_running,
            get_containers,
            start_docker,
            stop_docker,
            restart_docker,
            start_container,
            stop_container,
            restart_container,
            remove_container,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
