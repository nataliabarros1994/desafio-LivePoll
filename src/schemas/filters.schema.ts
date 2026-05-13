import { z } from 'zod';

import { SORT_OPTIONS, STATUS_FILTERS } from '@/constants/config';

export const filtersSchema = z.object({
  status: z.enum(STATUS_FILTERS).default('all'),
  sort: z.enum(SORT_OPTIONS).default('recent'),
  search: z.string().trim().max(80, 'Busca muito longa').default(''),
});

export type FiltersInput = z.infer<typeof filtersSchema>;

export const DEFAULT_FILTERS: FiltersInput = {
  status: 'all',
  sort: 'recent',
  search: '',
};
