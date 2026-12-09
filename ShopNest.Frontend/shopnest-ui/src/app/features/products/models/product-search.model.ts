import { Product } from './product.model';

export interface ProductSearchRequest {
  searchTerm?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy: 'name' | 'price';
  sortOrder: 'asc' | 'desc';
  pageNumber: number;
  pageSize: number;
}

export interface PagedProductResponse {
  products: Product[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}