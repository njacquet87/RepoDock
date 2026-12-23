use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct DockerImage {
    #[serde(rename = "ID")]
    pub id: String,
    #[serde(rename = "Repository")]
    pub repository: String,
    #[serde(rename = "Tag")]
    pub tag: String,
    #[serde(rename = "CreatedAt")]
    pub created_at: String,
    #[serde(rename = "CreatedSince")]
    pub created_since: String,
    #[serde(rename = "Size")]
    pub size: String,
    #[serde(rename = "Digest")]
    pub digest: String,
    #[serde(rename = "SharedSize")]
    pub shared_size: String,
    #[serde(rename = "UniqueSize")]
    pub unique_size: String,
    #[serde(rename = "Containers")]
    pub containers: String,
}