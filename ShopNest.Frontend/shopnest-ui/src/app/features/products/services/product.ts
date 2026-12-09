import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import {
  ProductSearchRequest,
  PagedProductResponse
} from '../models/product-search.model';

import { environment } from '../../../../environments/environment';

import {
  Product,
  CreateProduct,
  UpdateProduct
} from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/products`;

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  create(product: CreateProduct): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  update(id: number, product: UpdateProduct): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  search(request: ProductSearchRequest): Observable<PagedProductResponse> {
  let params = new HttpParams()
    .set('sortBy', request.sortBy)
    .set('sortOrder', request.sortOrder)
    .set('pageNumber', request.pageNumber)
    .set('pageSize', request.pageSize);

  if (request.searchTerm?.trim()) {
    params = params.set('searchTerm', request.searchTerm.trim());
  }

  if (request.categoryId) {
    params = params.set('categoryId', request.categoryId);
  }

  if (request.minPrice !== undefined) {
    params = params.set('minPrice', request.minPrice);
  }

  if (request.maxPrice !== undefined) {
    params = params.set('maxPrice', request.maxPrice);
  }

  return this.http.get<PagedProductResponse>(
    `${this.apiUrl}/search`,
    { params }
  );
}
}