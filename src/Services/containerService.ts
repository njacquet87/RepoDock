import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { DockerContainer } from "../Interfaces/DockerContainers";

export type ContainerCommand = "start" | "stop" | "restart" | "remove";

const COMMAND_MAP: Record<ContainerCommand, string> = {
  start: "start_container",
  stop: "stop_container",
  restart: "restart_container",
  remove: "remove_container",
};

export const containerService = {
  fetchAll: () => invoke<DockerContainer[]>("get_containers"),

  execute: (action: ContainerCommand, containerId: string) =>
    invoke<void>(COMMAND_MAP[action], { containerId }),

  openExternalUrl: (url: string) => openUrl(url),
};

export const extractContainerUrl = (container: DockerContainer): string | null => {
  const portMatch = container.Ports?.match(/(\d+)->/);
  return portMatch ? `http://localhost:${portMatch[1]}` : null;
};

export const isContainerRunning = (container: DockerContainer): boolean =>
  container.State === "running";