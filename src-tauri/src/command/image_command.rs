use crate::domain::image::DockerImage;
use std::process::Command;

#[tauri::command]
pub fn get_images() -> Result<Vec<DockerImage>, String> {
    let output = Command::new("docker")
        .args(["images", "--format", "{{json .}}"])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if !output.status.success() {
        let err_msg = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Erreur Docker : {}", err_msg));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut images = Vec::new();

    for line in stdout.lines() {
        if line.trim().is_empty() {
            continue;
        }
        let image: DockerImage =
            serde_json::from_str(line).map_err(|e| format!("Erreur de parsing JSON : {}", e))?;
        images.push(image);
    }

    Ok(images)
}

#[tauri::command]
pub fn inspect_image(image_id_or_repo_tag: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["image", "inspect", &image_id_or_repo_tag])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        Ok(stdout.to_string())
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur lors de l'inspection de l'image {} : {}",
            image_id_or_repo_tag, err
        ))
    }
}

#[tauri::command]
pub fn pull_image(repo: String, tag: String) -> Result<String, String> {
    let image_ref = format!("{}:{}", repo, tag);
    let output = Command::new("docker")
        .args(["image", "pull", &image_ref])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Image {} téléchargée avec succès.", image_ref))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!(
            "Erreur lors du téléchargement de l'image {} : {}",
            image_ref, err
        ))
    }
}

#[tauri::command]
pub fn remove_image(image_id_or_repo_tag: String) -> Result<String, String> {
    let output = Command::new("docker")
        .args(["image", "rm", &image_id_or_repo_tag])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if output.status.success() {
        Ok(format!("Image {} supprimée avec succès.", image_id_or_repo_tag))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Err(format!( "Erreur lors de la suppression de l'image {} : {}", image_id_or_repo_tag, err))
    }
}

#[tauri::command]
pub fn get_image_containers(image_id_or_repo_tag: String) -> Result<Vec<String>, String> {
    let output = Command::new("docker")
        .args(["ps", "-a", "--filter", &format!("ancestor={}", image_id_or_repo_tag), "--format", "{{.ID}} {{.Names}}"])
        .output()
        .map_err(|e| format!("Impossible d'exécuter docker : {}", e))?;

    if !output.status.success() {
        let err_msg = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Erreur Docker : {}", err_msg));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let container_ids: Vec<String> = stdout.lines().map(|line| line.to_string()).collect();
    Ok(container_ids)
}