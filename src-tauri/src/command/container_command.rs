use crate::domain::container::DockerContainer;
use std::process::Command;

#[tauri::command]
pub fn get_containers() -> Result<Vec<DockerContainer>, String> {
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
        let container: DockerContainer =
            serde_json::from_str(line).map_err(|e| format!("Erreur de parsing JSON : {}", e))?;
        containers.push(container);
    }

    Ok(containers)
}

#[tauri::command]
pub fn start_container(container_id: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["start", &container_id])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Conteneur {} démarré avec succès.", container_id))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur au démarrage du conteneur {} : {}",
            container_id, err
        ))
    }
}

#[tauri::command]
pub fn stop_container(container_id: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["stop", &container_id])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Conteneur {} arrêté avec succès.", container_id))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur à l'arrêt du conteneur {} : {}",
            container_id, err
        ))
    }
}

#[tauri::command]
pub fn restart_container(container_id: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["restart", &container_id])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Conteneur {} redémarré avec succès.", container_id))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur au redémarrage du conteneur {} : {}",
            container_id, err
        ))
    }
}

#[tauri::command]
pub fn remove_container(container_id: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["rm", &container_id])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Conteneur {} supprimé avec succès.", container_id))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur à la suppression du conteneur {} : {}",
            container_id, err
        ))
    }
}
