import { computed, reactive, watch, type Ref } from "vue";

export interface DockerContainer {
  ID: string;
  Names: string;
  Image: string;
  State: string;
  Status: string;
  Ports: string;
}

export interface NumberedContainer extends DockerContainer {
  number: number;
}

export interface ContainerFilters {
  number: string;
  id: string;
  name: string;
  image: string;
  state: string;
  status: string;
  ports: string;
}

export type FilterMatcher<TItem> = (item: TItem, query: string) => boolean;

export interface FilterRule<TItem, TFilters extends Record<keyof TFilters, string>> {
  key: keyof TFilters;
  matches: FilterMatcher<TItem>;
}

const createExactMatcher = <TItem, TValue>(selector: (item: TItem) => TValue): FilterMatcher<TItem> => (item, query) =>
    String(selector(item)) === query;

const createIncludesMatcher = <TItem>(selector: (item: TItem) => string): FilterMatcher<TItem> => (item, query) =>
    selector(item).toLowerCase().includes(query.toLowerCase());

const matchesAllRules = <TItem, TFilters extends Record<keyof TFilters, string>>( item: TItem, filters: TFilters, rules: readonly FilterRule<TItem, TFilters>[]): boolean =>
  rules.every(({ key, matches }) => {
    const query = filters[key].trim();
    return query === "" || matches(item, query);
  });

const getStatusFirstWord = (status: string): string =>
  status.trim().split(/\s+/)[0] ?? "";

const extractUniqueSortedOptions = <TItem>( items: readonly TItem[], selector: (item: TItem) => string): string[] =>
  [...new Set(items.map(selector).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

const clearStaleOption = ( filters: ContainerFilters, key: keyof ContainerFilters, validOptions: readonly string[]) => {
  const currentValue = filters[key];
  if (currentValue !== "" && !validOptions.includes(currentValue)) {
    filters[key] = "";
  }
};

const createEmptyFilters = (): ContainerFilters => ({
  number: "",
  id: "",
  name: "",
  image: "",
  state: "",
  status: "",
  ports: "",
});

const CONTAINER_FILTER_RULES: readonly FilterRule<NumberedContainer, ContainerFilters>[] = [
  { key: "number", matches: createExactMatcher((container) => container.number) },
  { key: "id", matches: createIncludesMatcher((container) => container.ID) },
  { key: "name", matches: createIncludesMatcher((container) => container.Names) },
  { key: "image", matches: createIncludesMatcher((container) => container.Image) },
  { key: "state", matches: createExactMatcher((container) => container.State) },
  { key: "status", matches: createExactMatcher((container) => getStatusFirstWord(container.Status)) },
  { key: "ports", matches: createIncludesMatcher((container) => container.Ports) },
];

export const useContainerFilters = (containers: Ref<DockerContainer[]>) => {
  const filters = reactive<ContainerFilters>(createEmptyFilters());

  const numberedContainers = computed<NumberedContainer[]>(() =>
    containers.value.map((container, index) => ({
      ...container,
      number: index + 1,
    }))
  );

  const availableNumbers = computed<string[]>(() =>
    numberedContainers.value.map((container) => String(container.number))
  );

  const availableStates = computed<string[]>(() =>
    extractUniqueSortedOptions(containers.value, (container) => container.State)
  );

  const availableStatuses = computed<string[]>(() =>
    extractUniqueSortedOptions(containers.value, (container) =>
      getStatusFirstWord(container.Status)
    )
  );

  watch(availableNumbers, (options) => clearStaleOption(filters, "number", options));
  watch(availableStates, (options) => clearStaleOption(filters, "state", options));
  watch(availableStatuses, (options) => clearStaleOption(filters, "status", options));

  const filteredContainers = computed<NumberedContainer[]>(() =>
    numberedContainers.value.filter((container) =>
      matchesAllRules(container, filters, CONTAINER_FILTER_RULES)
    )
  );

  const hasActiveFilters = computed<boolean>(() =>
    CONTAINER_FILTER_RULES.some(({ key }) => filters[key].trim() !== "")
  );

  const resetFilters = () => {
    Object.assign(filters, createEmptyFilters());
  };

  return {
    filters,
    availableNumbers,
    availableStates,
    availableStatuses,
    filteredContainers,
    hasActiveFilters,
    resetFilters,
  };
};
