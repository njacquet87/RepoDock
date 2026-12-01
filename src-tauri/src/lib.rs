use std::process::Command;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct DockerContainer {
    #[serde(rename = "ID")]
    pub id: String,
    #[serde(rename = "Names")]
    pub names: String,
    #[serde(rename = "Image")]
    pub image: String,
    #[serde(rename = "State")]
    pub state: String,
    #[serde(rename = "Status")]
    pub status: String,
    #[serde(rename = "Ports")]
    pub ports: String,
}

#[tauri::command]
fn is_docker_running() -> bool {
    let output = Command::new("docker")
        .args(["info"])
        .output();

    match output {
        Ok(out) => out.status.success(),
        Err(_) => false,                 
    }
}

#[tauri::command]
fn get_containers() -> Result<Vec<DockerContainer>, String> {
    let output = Command::new("docker")
        .args(["ps", "-a", "--format", "{{json .}}"])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if !output.status.success() {
        let err_msg = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Erreur Docker : {}", err_msg));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut containers = Vec::new();

    for line in stdout.lines() {
        if line.trim().is_empty() {
            continue;
        }
        let container: DockerContainer = serde_json::from_str(line)
            .map_err(|e| format!("Erreur de parsing JSON : {}", e))?;
        containers.push(container);
    }

    Ok(containers)
}

#[tauri::command]
fn start_docker() -> Result<String, String> {
    let output = Command::new("pkexec")
        .args(["systemctl", "start", "docker"])
        .output()
        .map_err(|e| format!("Impossible de lancer pkexec : {}", e))?;

    if output.status.success() {
        Ok("Docker démarré avec succès.".to_string())
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!("Erreur au démarrage de Docker : {}", err))
    }
}

#[tauri::command]
fn stop_docker() -> Result<String, String> {
    let output = Command::new("pkexec")
        .args(["systemctl", "stop", "docker", "docker.socket"])
        .output()
        .map_err(|e| format!("Impossible de lancer pkexec : {}", e))?;

    if output.status.success() {
        Ok("Docker et docker.socket arrêtés avec succès.".to_string())
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!("Erreur à l'arrêt de Docker : {}", err))
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            is_docker_running,
            get_containers,
            start_docker,
            stop_docker
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}