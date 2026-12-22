import { computed, ref, type ComputedRef } from "vue";

export const useSelection = <TItem>(
  filteredItems: ComputedRef<readonly TItem[]>,
  getId: (item: TItem) => string
) => {
  const selectedIds = ref<string[]>([]);

  const selectedIdSet = computed(() => new Set(selectedIds.value));

  const areAllFilteredSelected = computed<boolean>(() => {
    if (filteredItems.value.length === 0) return false;
    return filteredItems.value.every((item) => selectedIdSet.value.has(getId(item)));
  });

  const selectedCount = computed<number>(() => selectedIds.value.length);

  const hasSelection = computed<boolean>(() => selectedIds.value.length > 0);

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredItems.value.map(getId);
    if (filteredIds.length === 0) return;

    const filteredSet = new Set(filteredIds);

    if (areAllFilteredSelected.value) {
      selectedIds.value = selectedIds.value.filter((id) => !filteredSet.has(id));
      return;
    }

    selectedIds.value = [...new Set([...selectedIds.value, ...filteredIds])];
  };

  const keepOnlyFailed = (processedIds: readonly string[], failedIds: ReadonlySet<string>) => {
    const processedSet = new Set(processedIds);
    selectedIds.value = selectedIds.value.filter(
      (id) => !processedSet.has(id) || failedIds.has(id)
    );
  };

  const resetSelection = () => {
    selectedIds.value = [];
  };

  return {
    selectedIds,
    selectedCount,
    hasSelection,
    areAllFilteredSelected,
    toggleSelectAllFiltered,
    keepOnlyFailed,
    resetSelection,
  };
};