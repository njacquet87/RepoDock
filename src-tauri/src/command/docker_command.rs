use std::process::Command;

#[tauri::command]
pub fn start_docker() -> Result<String, String> {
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
pub fn stop_docker() -> Result<String, String> {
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

#[tauri::command]
pub fn restart_docker() -> Result<String, String> {
    let output = Command::new("pkexec")
        .args(["systemctl", "restart", "docker"])
        .output()
        .map_err(|e| format!("Impossible de lancer pkexec : {}", e))?;

    if output.status.success() {
        Ok("Docker redémarré avec succès.".to_string())
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!("Erreur au redémarrage de Docker : {}", err))
    }
}

#[tauri::command]
pub fn is_docker_running() -> bool {
    let output = Command::new("docker")
        .args(["info"])
        .output();

    match output {
        Ok(out) => out.status.success(),
        Err(_) => false,                 
    }
}
