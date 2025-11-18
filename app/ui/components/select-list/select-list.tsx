import { action, computed, makeObservable, observable, runInAction } from "mobx"
import { Observer } from "mobx-react-lite"
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Center } from "../center"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"
import { Spinner } from "../spinner"
import { cn } from "../../utils/cn"
import { SelectListErrorView } from "./common"
import {
  applySearch,
  SelectListItemBase,
  SelectListScrollAreaContent,
  SelectListSearchInput,
  type BaseSearchOptions,
  type SelectListItemKey
} from "./common"
import { ButtonGroup } from "../button-group"
import { Button } from "../button"

export interface SearchOptions<T = any> extends BaseSearchOptions<T> { }

export type SyncSelectListDataSource<T> = {
  type: "sync";
  options: T[];
}

export type AsyncSelectListDataSource<T> = {
  type: "async";
  loadOptions: () => Promise<T[]>;
  errorRenderer?: (error: Error, retry: () => void) => ReactNode;
}

export type SelectListDataSource<T> = SyncSelectListDataSource<T> | AsyncSelectListDataSource<T>;

export interface NullableOption {
  label: string;
  key: SelectListItemKey;
}

export interface SelectListProps<T = any> {
  dataSource: SelectListDataSource<T>;
  selectedOptionKeys: Set<SelectListItemKey>;
  onOptionsConfirmed: (keys: Set<SelectListItemKey>) => void;
  multiple: boolean;
  keyExtractor: (value: T) => SelectListItemKey;
  itemRenderer: (value: T, store: SelectListStore<T>) => ReactNode;
  searchOptions?: SearchOptions<T>;
  trigger: ReactNode;
  scrollAreaClassName?: string;
  closePopover?: () => void;
  heading?: ReactNode;
  nullableOption?: NullableOption;
}

export class SelectListStore<T = any> {

  options: T[];
  selectedOptionKeys: Set<SelectListItemKey>;
  activeSelectedKeys: Set<SelectListItemKey>;
  multiple: boolean;
  keyExtractor: (value: T) => SelectListItemKey;
  itemRenderer: (value: T, store: SelectListStore<T>) => ReactNode;
  searchOptions?: SearchOptions<T>;
  onOptionsConfirmed: (keys: Set<SelectListItemKey>) => void;
  trigger: ReactNode;
  scrollAreaClassName?: string;
  searchQuery: string;
  closePopover?: () => void;
  loadOptions?: () => Promise<T[]>;
  isLoading: boolean;
  isLoaded: boolean;
  error: Error | null;
  errorRenderer?: (error: Error, retry: () => void) => ReactNode;
  isAsync: boolean;
  heading?: ReactNode;
  nullableOption?: NullableOption;

  constructor(props: SelectListProps<T>) {
    this.isAsync = props.dataSource.type === "async";
    this.options = props.dataSource.type === "sync" ? props.dataSource.options : [];
    this.selectedOptionKeys = props.selectedOptionKeys;
    this.activeSelectedKeys = new Set(props.selectedOptionKeys);
    this.multiple = props.multiple;
    this.keyExtractor = props.keyExtractor;
    this.itemRenderer = props.itemRenderer;
    this.searchOptions = props.searchOptions;
    this.onOptionsConfirmed = props.onOptionsConfirmed;
    this.trigger = props.trigger;
    this.scrollAreaClassName = props.scrollAreaClassName;
    this.searchQuery = "";
    this.closePopover = props.closePopover;
    this.loadOptions = props.dataSource.type === "async" ? props.dataSource.loadOptions : undefined;
    this.isLoading = false;
    this.isLoaded = !this.isAsync;
    this.error = null;
    this.errorRenderer = props.dataSource.type === "async" ? props.dataSource.errorRenderer : undefined;
    this.heading = props.heading;
    this.nullableOption = props.nullableOption;
    makeObservable(this, {
      options: observable.shallow,
      activeSelectedKeys: observable.shallow,
      searchQuery: observable,
      isLoading: observable,
      isLoaded: observable,
      error: observable,
      filteredOptions: computed,
      isNullOptionSelected: computed,
      toggleOption: action,
      clearSelection: action,
      cancelSelection: action,
      setSearchQuery: action,
      load: action,
      retry: action,
      selectNullOption: action,
    });
  }

  get filteredOptions() {
    return applySearch(this.options, this.searchQuery, this.searchOptions);
  }

  load = async () => {
    if (!this.isAsync || this.isLoading || this.isLoaded) return;

    this.isLoading = true;
    this.error = null;
    try {
      const data = await this.loadOptions!();
      runInAction(() => {
        this.options = data;
        this.isLoaded = true;
      });
    }
    catch (err) {
      runInAction(() => {
        this.error = err as Error;
      });
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  retry = () => {
    if (!this.isAsync) return;
    this.isLoaded = false;
    this.error = null;
    this.load();
  }

  toggleOption = (option: T) => {
    const key = this.keyExtractor(option);
    if (this.multiple) {
      // Remove nullable option if it exists (when selecting a real item)
      if (this.nullableOption && this.activeSelectedKeys.has(this.nullableOption.key)) {
        this.activeSelectedKeys.delete(this.nullableOption.key);
      }
      
      if (this.activeSelectedKeys.has(key)) {
        this.activeSelectedKeys.delete(key);
      } else {
        this.activeSelectedKeys.add(key);
      }
    } else {
      if (this.activeSelectedKeys.has(key)) {
        this.activeSelectedKeys.clear();
      } else {
        this.activeSelectedKeys.clear();
        this.activeSelectedKeys.add(key);
        this.confirmSelection();
        this.closePopover?.();
      }
    }
  }

  setSearchQuery = (query: string) => {
    this.searchQuery = query;
  }

  confirmSelection = () => {
    this.onOptionsConfirmed(this.activeSelectedKeys);
  }

  cancelSelection = () => {
    this.activeSelectedKeys = new Set(this.selectedOptionKeys);
  }

  clearSelection = () => {
    this.activeSelectedKeys.clear();
  }

  isSelected = (option: T) => {
    const key = this.keyExtractor(option);
    return this.activeSelectedKeys.has(key);
  }

  selectNullOption = () => {
    if (!this.nullableOption) return;
    
    // Clear all selections - clicking "All" always clears individual selections
    this.activeSelectedKeys.clear();
    
    if (!this.multiple) {
      this.confirmSelection();
      this.closePopover?.();
    }
  }

  get isNullOptionSelected() {
    if (!this.nullableOption) return false;
    // Null option is selected when:
    // 1. The set is empty (nothing selected = all selected), OR
    // 2. The nullable key is explicitly in the set (legacy support)
    // But NOT when there are actual item selections
    const hasNullableKey = this.activeSelectedKeys.has(this.nullableOption.key);
    const hasOtherSelections = Array.from(this.activeSelectedKeys).some(key => key !== this.nullableOption!.key);
    
    if (hasOtherSelections) {
      return false; // If there are real selections, null option is not selected
    }
    
    return this.activeSelectedKeys.size === 0 || hasNullableKey;
  }

}

const SelectListContext = createContext<SelectListStore<any> | null>(null);


function useSelectListContext<T = any>() {
  const context = useContext(SelectListContext) as SelectListStore<T> | null;
  if (!context) {
    throw new Error("useSelectListContext must be used within a SelectListProvider");
  }
  return context;
}

function SelectList<T = any>(props: SelectListProps<T>) {
  const storeRef = useRef<SelectListStore<T> | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  if (storeRef.current === null) {
    storeRef.current = new SelectListStore<T>({ ...props, closePopover: () => setIsOpen(false) });
  }
  const store = storeRef.current;
  return (
    <SelectListContext.Provider value={store}>
      <SelectListContainer<T> isOpen={isOpen} onOpenChange={setIsOpen} />
    </SelectListContext.Provider>
  );
}

function SelectListContainer<T = any>({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const store = useSelectListContext<T>();

  useEffect(() => {
    if (isOpen && store.isAsync && !store.isLoaded && !store.isLoading) {
      store.load();
    }
  }, [isOpen, store]);

  return (<Popover open={isOpen} onOpenChange={(open) => {
    onOpenChange(open);
  }}>
    <PopoverTrigger asChild>
      {store.trigger}
    </PopoverTrigger>
    <PopoverContent className="p-0 min-w-(--radix-popover-trigger-width) w-fit max-w-[400px]">
      <SelectListView<T> />
    </PopoverContent>
  </Popover>);
}


function SelectListView<T = any>() {
  const store = useSelectListContext<T>();
  return (
    <Observer>
      {() => {
        if (store.isLoading) {
          return (
            <Center className="py-8">
              <Spinner />
            </Center>
          );
        }

        if (store.error) {
          return (
            <Center className="py-4 px-2">
              {store.errorRenderer ? store.errorRenderer(store.error, () => store.retry()) : (
                <SelectListErrorView
                  message="Failed to load data"
                  retryOptions={{
                    callback: () => store.retry()
                  }}
                />
              )}
            </Center>
          );
        }

        if (store.isLoaded) {
          return <SelectListContent<T> />;
        }

        return null;
      }}
    </Observer>
  );
}

function SelectListContent<T = any>() {
  const store = useSelectListContext<T>();
  return (
    <>
      {store.heading && (
        <div className="px-3 py-2 border-b border-default">
          <div className="text-sm font-medium text-default">{store.heading}</div>
        </div>
      )}
      {store.searchOptions && (
        <Observer>
          {() => (
            <SelectListSearchInput
              searchQuery={store.searchQuery}
              placeholder={store.searchOptions?.placeholder || "Search..."}
              onSearchChange={store.setSearchQuery}
            />
          )}
        </Observer>
      )}
      <Observer>
        {() => (
          <SelectListScrollAreaContent
            className={cn("max-h-60", store.scrollAreaClassName)}
            filteredOptions={store.filteredOptions}
            itemRenderer={(option) => store.itemRenderer(option, store)}
            hasSearchQuery={!!store.searchQuery.trim()}
            noResultsMessage={store.searchOptions?.noResultsMessage || "No results found"}
            nullableOptionRenderer={store.nullableOption && !store.searchQuery.trim() ? () => (
              <SelectListItemBase
                label={store.nullableOption!.label}
                multiple={store.multiple}
                isSelected={store.isNullOptionSelected}
                onToggle={store.selectNullOption}
              />
            ) : undefined}
          />
        )}
      </Observer>
      {store.multiple && (
        <div className="border-t border-default px-2 py-2">
          <ButtonGroup className="w-full">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                store.cancelSelection();
                store.closePopover?.();
              }}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              className="flex-1"
              onClick={() => {
                store.confirmSelection();
                store.closePopover?.();
              }}
            >
              OK
            </Button>
          </ButtonGroup>
        </div>
      )}
    </>
  );
}

function SelectListItem<T = any>({ label, store, item }: { label: ReactNode; store: SelectListStore<T>, item: T }) {
  return (
    <Observer>
      {() => {
        const isSelected = store.isSelected(item);
        return (
          <SelectListItemBase
            label={label}
            multiple={store.multiple}
            isSelected={isSelected}
            onToggle={() => store.toggleOption(item)}
          />
        );
      }}
    </Observer>
  );
}


export { SelectList, SelectListItem }

