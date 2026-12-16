export const directoryStates = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const;

const MAX_PAGE = 10000;
const MAX_FILTER_LENGTH = 100;

export interface PublicDirectoryQuery {
  search: string;
  city: string;
  state: string;
  page: number;
}

export type PublicDirectorySearchParams = Partial<Record<keyof PublicDirectoryQuery, string | string[]>>;

function single(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function parsePublicDirectoryQuery(params: PublicDirectorySearchParams): PublicDirectoryQuery {
  const requestedPage = Number(single(params.page));
  const requestedState = single(params.state).toUpperCase();

  return {
    search: single(params.search).slice(0, MAX_FILTER_LENGTH),
    city: single(params.city).slice(0, MAX_FILTER_LENGTH),
    state: directoryStates.some((state) => state === requestedState) ? requestedState : '',
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, MAX_PAGE) : 1,
  };
}

export function publicDirectoryHref(query: PublicDirectoryQuery): string {
  const params = new URLSearchParams();

  if (query.search) params.set('search', query.search);
  if (query.city) params.set('city', query.city);
  if (query.state) params.set('state', query.state);
  if (query.page > 1) params.set('page', String(Math.min(query.page, MAX_PAGE)));

  const suffix = params.toString();

  return suffix ? `/profissionais?${suffix}` : '/profissionais';
}

export function hasDirectoryFilters(query: PublicDirectoryQuery): boolean {
  return Boolean(query.search || query.city || query.state);
}

export function canAdvanceDirectoryPage(query: PublicDirectoryQuery, hasMore: boolean): boolean {
  return hasMore && query.page < MAX_PAGE;
}
