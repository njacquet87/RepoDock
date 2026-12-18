mod command;
mod domain;

use command::docker_command::{ * };
use command::container_command::{ * };


#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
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