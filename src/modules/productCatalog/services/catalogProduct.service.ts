import { authenticatedFetch, SessionError } from '@/modules/auth/services/session.service';
import { DEFAULT_PAGE_LIMIT } from '@/shared/constants/pagination.constants';

import { catalogProductResponseSchema, catalogProductsResponseSchema } from '../schemas/catalogProduct.schema';
import type {
  CatalogProduct,
  CatalogProductInput,
  CatalogProductListParams,
  CatalogProductPage,
} from '../types/catalogProduct.types';

const catalogProductListFlights = new Map<string, Promise<CatalogProductPage>>();
const catalogProductFlights = new Map<string, Promise<CatalogProduct>>();

function getCatalogProductErrorMessage(status: number, fallback: string): string {
  switch (status) {
    case 400:
      return 'Confira os dados informados e tente novamente.';

    case 403:
      return 'Você não tem permissão para realizar esta operação.';

    case 404:
      return 'Produto não encontrado.';

    case 409:
      return 'Confira se o SKU já está em uso ou se o produto está arquivado.';

    case 503:
      return 'O catálogo está sendo atualizado. Tente novamente em instantes.';

    default:
      return fallback;
  }
}

function organizationProductsPath(organizationId: string): string {
  return `/api/organizations/${encodeURIComponent(organizationId)}/products`;
}

async function readCatalogProduct(response: Response, fallback: string): Promise<CatalogProduct> {
  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (!response.ok) {
    if (response.status === 409) {
      const payload: { error?: { code?: string } } | undefined = await response.json().catch(() => undefined);

      if (payload?.error?.code === 'CATALOG_PRODUCT_UNIT_LOCKED') {
        throw new Error(
          'A unidade não pode ser alterada após o produto ser utilizado em orçamento ou ter estoque configurado.',
        );
      }
    }

    throw new Error(getCatalogProductErrorMessage(response.status, fallback));
  }

  const payload: unknown = await response.json();

  const parsed = catalogProductResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error('Não foi possível interpretar os dados do produto.');
  }

  return parsed.data;
}

async function requestCatalogProducts(
  organizationId: string,
  params: CatalogProductListParams,
): Promise<CatalogProductPage> {
  const { page, limit, status, search: searchQuery } = params;

  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit ?? DEFAULT_PAGE_LIMIT),
    status,
  });

  const search = searchQuery?.trim();

  if (search) {
    query.set('search', search);
  }

  const response = await authenticatedFetch(`${organizationProductsPath(organizationId)}?${query.toString()}`);

  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (!response.ok) {
    throw new Error(getCatalogProductErrorMessage(response.status, 'Não foi possível carregar seu catálogo.'));
  }

  const payload: unknown = await response.json();

  const parsed = catalogProductsResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error('Não foi possível interpretar o catálogo de produtos.');
  }

  return parsed.data;
}

export function listCatalogProducts(
  organizationId: string,
  params: CatalogProductListParams,
): Promise<CatalogProductPage> {
  const { page, limit, status, search } = params;

  const key = `${organizationId}:${page}:${limit ?? DEFAULT_PAGE_LIMIT}:${status}:${search?.trim() ?? ''}`;

  const existing = catalogProductListFlights.get(key);

  if (existing) {
    return existing;
  }

  const request = requestCatalogProducts(organizationId, params);

  catalogProductListFlights.set(key, request);

  const cleanup = () => {
    if (catalogProductListFlights.get(key) === request) {
      catalogProductListFlights.delete(key);
    }
  };

  void request.then(cleanup, cleanup);

  return request;
}

export async function createCatalogProduct(
  organizationId: string,
  input: CatalogProductInput,
): Promise<CatalogProduct> {
  const response = await authenticatedFetch(organizationProductsPath(organizationId), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  return readCatalogProduct(response, 'Não foi possível cadastrar o produto.');
}

async function requestCatalogProduct(organizationId: string, productId: string): Promise<CatalogProduct> {
  const response = await authenticatedFetch(
    `${organizationProductsPath(organizationId)}/${encodeURIComponent(productId)}`,
  );

  return readCatalogProduct(response, 'Não foi possível carregar o produto.');
}

export function getCatalogProduct(organizationId: string, productId: string): Promise<CatalogProduct> {
  const key = `${organizationId}:${productId}`;

  const existing = catalogProductFlights.get(key);

  if (existing) {
    return existing;
  }

  const request = requestCatalogProduct(organizationId, productId);

  catalogProductFlights.set(key, request);

  const cleanup = () => {
    if (catalogProductFlights.get(key) === request) {
      catalogProductFlights.delete(key);
    }
  };

  void request.then(cleanup, cleanup);

  return request;
}

export async function updateCatalogProduct(
  organizationId: string,
  productId: string,
  input: CatalogProductInput,
): Promise<CatalogProduct> {
  const response = await authenticatedFetch(
    `${organizationProductsPath(organizationId)}/${encodeURIComponent(productId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    },
  );

  return readCatalogProduct(response, 'Não foi possível atualizar o produto.');
}

export async function archiveCatalogProduct(organizationId: string, productId: string): Promise<CatalogProduct> {
  const response = await authenticatedFetch(
    `${organizationProductsPath(organizationId)}/${encodeURIComponent(productId)}/archive`,
    {
      method: 'POST',
    },
  );

  return readCatalogProduct(response, 'Não foi possível arquivar o produto.');
}

export async function restoreCatalogProduct(organizationId: string, productId: string): Promise<CatalogProduct> {
  const response = await authenticatedFetch(
    `${organizationProductsPath(organizationId)}/${encodeURIComponent(productId)}/restore`,
    {
      method: 'POST',
    },
  );

  return readCatalogProduct(response, 'Não foi possível restaurar o produto.');
}
