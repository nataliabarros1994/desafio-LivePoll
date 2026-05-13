'use client';

import { ArrowDownAZ, Search, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Segmented, type SegmentedOption } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import {
  SORT_META,
  SORT_OPTIONS,
  STATUS_FILTERS,
  STATUS_FILTER_META,
  type SortOption,
  type StatusFilter,
} from '@/constants/config';
import { cn } from '@/lib/utils';

interface PollFiltersProps {
  status: StatusFilter;
  sort: SortOption;
  search: string;
  onStatusChange: (next: StatusFilter) => void;
  onSortChange: (next: SortOption) => void;
  onSearchChange: (next: string) => void;
  className?: string;
}

const STATUS_OPTIONS: ReadonlyArray<SegmentedOption<StatusFilter>> = STATUS_FILTERS.map(
  (value) => ({
    value,
    label: STATUS_FILTER_META[value].label,
  }),
);

/**
 * Sticky-friendly filter bar: status segmented control + sort select + search.
 * State is driven from the page; this component is intentionally controlled.
 */
export function PollFilters({
  status,
  sort,
  search,
  onStatusChange,
  onSortChange,
  onSearchChange,
  className,
}: PollFiltersProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-border/70 bg-card/40 p-3 backdrop-blur md:flex-row md:items-center md:gap-4 md:p-4',
        className,
      )}
    >
      <Segmented
        ariaLabel="Filtrar por status"
        value={status}
        onChange={onStatusChange}
        options={STATUS_OPTIONS}
        className="self-start md:self-auto"
      />

      <div className="relative flex-1 md:max-w-xs">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar enquete…"
          className="pl-9 pr-9"
          aria-label="Buscar enquete por título"
        />
        {search.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 size-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => onSearchChange('')}
            aria-label="Limpar busca"
          >
            <X className="size-4" />
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-2 md:ml-auto">
        <ArrowDownAZ className="size-4 text-muted-foreground" aria-hidden />
        <label htmlFor="sort-select" className="sr-only">
          Ordenar enquetes
        </label>
        <Select
          id="sort-select"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as SortOption)}
          className="w-44"
        >
          {SORT_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {SORT_META[value].label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
