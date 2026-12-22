import { computed, ref, type Ref } from "vue";
import { DockerContainer } from "../../Interfaces/DockerContainers";
import {
  containerService,
  extractContainerUrl,
  isContainerRunning,
  type ContainerCommand,
} from "../../Services/containerService";

const ACTION_LABELS: Record<ContainerCommand, { verb: string; confirm: string; warning?: string }> = {
  start: { verb: "Démarrer", confirm: "Démarrer" },
  stop: { verb: "Arrêter", confirm: "Arrêter" },
  restart: { verb: "Redémarrer", confirm: "Redémarrer" },
  remove: {
    verb: "Supprimer",
    confirm: "Supprimer",
    warning: "Cette action est irréversible.",
  },
};

type FollowTarget = { containerId: string; name: string; url: string };

type ModalState =
  | { type: "none" }
  | { type: "single"; action: ContainerCommand; container: DockerContainer }
  | { type: "bulk"; action: ContainerCommand; ids: string[]; progress: number; message: string; isRunning: boolean; isComplete: boolean }
  | { type: "follow"; targets: FollowTarget[] };

interface UseContainerActionsOptions {
  containers: Ref<DockerContainer[]>;
  selectedIds: Ref<string[]>;
  refresh: () => Promise<void>;
  onBulkDone: (processedIds: string[], failedIds: Set<string>) => void;
}

export const useContainerActions = ({
  containers,
  selectedIds,
  refresh,
  onBulkDone,
}: UseContainerActionsOptions) => {
  const modalState = ref<ModalState>({ type: "none" });

  const closeModal = () => {
    if (modalState.value.type === "bulk" && modalState.value.isRunning) return;
    modalState.value = { type: "none" };
  };

  const requestAction = async (action: ContainerCommand, container: DockerContainer) => {
    if (selectedIds.value.length > 1) {
      const ids = [...selectedIds.value];
      modalState.value = {
        type: "bulk",
        action,
        ids,
        progress: 0,
        isRunning: false,
        isComplete: false,
        message: action === "remove"
          ? "Cette action est irréversible. Seuls les conteneurs sélectionnés seront supprimés."
          : `Seuls les ${ids.length} conteneurs sélectionnés seront concernés.`,
      };
      return;
    }

    if (action === "start") {
      try {
        await containerService.execute("start", container.ID);
        await refresh();
      } catch (error) {
        console.error(`Erreur lors du démarrage de ${container.ID} :`, error);
      }
      return;
    }

    modalState.value = { type: "single", action, container };
  };

  const requestFollow = (container: DockerContainer) => {
    const candidates = selectedIds.value.length > 1
      ? containers.value.filter((c) => selectedIds.value.includes(c.ID))
      : [container];

    const targets = candidates.flatMap<FollowTarget>((c) => {
      if (!isContainerRunning(c)) return [];
      const url = extractContainerUrl(c);
      return url ? [{ containerId: c.ID, name: c.Names || c.ID, url }] : [];
    });

    if (targets.length === 0) return;
    modalState.value = { type: "follow", targets };
  };

  const confirmModal = async () => {
    const state = modalState.value;

    if (state.type === "single") {
      try {
        await containerService.execute(state.action, state.container.ID);
        await refresh();
      } catch (error) {
        console.error(`Erreur lors de ${state.action} sur ${state.container.ID} :`, error);
      } finally {
        modalState.value = { type: "none" };
      }
      return;
    }

    if (state.type === "follow") {
      modalState.value = { type: "none" };
      await Promise.allSettled(
        state.targets.map(({ url }) => containerService.openExternalUrl(url))
      );
      return;
    }

    if (state.type === "bulk") {
      if (state.isComplete) {
        modalState.value = { type: "none" };
        return;
      }
      if (state.isRunning) return;

      const failedIds = new Set<string>();
      state.isRunning = true;

      try {
        for (const id of state.ids) {
          try {
            await containerService.execute(state.action, id);
          } catch (error) {
            failedIds.add(id);
            console.error(`Erreur ${state.action} sur ${id} :`, error);
          }
          state.progress += 1;
          state.message = `Traitement en cours : ${state.progress} / ${state.ids.length} conteneurs traités…`;
        }

        await refresh();
        onBulkDone(state.ids, failedIds);
        state.isComplete = true;
        state.message = failedIds.size === 0
          ? `Action terminée pour les ${state.ids.length} conteneurs sélectionnés.`
          : `Action terminée avec ${failedIds.size} erreur(s) sur ${state.ids.length} conteneurs.`;
      } finally {
        state.isRunning = false;
      }
    }
  };

  const modalProps = computed(() => {
    const state = modalState.value;
    if (state.type === "none") return null;

    if (state.type === "single") {
      const actionConfig = ACTION_LABELS[state.action];
      const name = state.container.Names || state.container.ID;
      return {
        title: `${actionConfig.verb} « ${name} » ?`,
        subtitle: actionConfig.warning,
        confirmText: actionConfig.confirm,
        cancelText: "Non",
        disabled: false,
      };
    }

    if (state.type === "follow") {
      const isMultiple = state.targets.length > 1;
      return {
        title: isMultiple
          ? `Ouvrir les ${state.targets.length} liens disponibles ?`
          : `Aller à l'adresse ${state.targets[0].url} ?`,
        subtitle: isMultiple
          ? `Cette action ouvrira ${state.targets.length} liens dans votre navigateur par défaut.`
          : "Cette action ouvrira le lien dans votre navigateur par défaut.",
        confirmText: isMultiple ? "Ouvrir les liens" : "Oui",
        cancelText: "Non",
        disabled: false,
      };
    }

    const cfg = ACTION_LABELS[state.action];
    return {
      title: state.isComplete
        ? "Action terminée"
        : state.isRunning
          ? "Action en cours…"
          : `${cfg.verb} les ${state.ids.length} conteneurs sélectionnés ?`,
      subtitle: state.message,
      confirmText: state.isComplete ? "Fermer" : state.isRunning ? "En cours…" : cfg.confirm,
      cancelText: "Annuler",
      disabled: state.isRunning,
    };
  });

  return {
    modalProps,
    requestAction,
    requestFollow,
    confirmModal,
    closeModal,
  };
};