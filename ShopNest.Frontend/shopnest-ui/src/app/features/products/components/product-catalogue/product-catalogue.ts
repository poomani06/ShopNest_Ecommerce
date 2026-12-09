
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  startWith,
  switchMap,
  map,
  catchError,
  of,
  takeUntil
} from 'rxjs';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../../categories/services/category';
import { Product } from '../../models/product.model';
import { Category } from '../../../categories/models/category.model';
import {
  ProductSearchRequest,
  PagedProductResponse
} from '../../models/product-search.model';

@Component({
  selector: 'app-product-catalogue',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-catalogue.html',
  styleUrl: './product-catalogue.css'
})
export class ProductCatalogue implements OnInit, OnDestroy {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  private searchChanges = new Subject<void>();
  private destroy$ = new Subject<void>();

  products: Product[] = [];
  categories: Category[] = [];

  searchTerm = '';
  categoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  sortBy: 'name' | 'price' = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;
  totalCount = 0;

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: categories => {
        this.categories = categories.filter(category => category.isActive);
      },
      error: () => {
        this.errorMessage = 'Unable to load categories.';
      }
    });

    this.searchChanges.pipe(
      startWith(undefined),
      debounceTime(250),
      map(() => this.createSearchRequest()),
      distinctUntilChanged(
        (a, b) => JSON.stringify(a) === JSON.stringify(b)
      ),
      switchMap(request => {
        this.isLoading = true;
        this.errorMessage = '';

        return this.productService.search(request).pipe(
          map(response => ({
            response,
            error: ''
          })),
          catchError(() => of({
            response: null,
            error: 'Unable to load products. Please try again.'
          }))
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(result => {
      this.isLoading = false;
      this.errorMessage = result.error;

      if (result.response) {
        this.products = result.response.products;
        this.totalCount = result.response.totalCount;
        this.totalPages = result.response.totalPages;
      }
    });
  }

  createSearchRequest(): ProductSearchRequest {
    return {
      searchTerm: this.searchTerm,
      categoryId: this.categoryId ?? undefined,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };
  }

  onFilterChange(): void {
    this.pageNumber = 1;
    this.searchChanges.next();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.pageNumber = page;
    this.searchChanges.next();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.categoryId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'name';
    this.sortOrder = 'asc';
    this.pageNumber = 1;

    this.searchChanges.next();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchChanges.complete();
  }
}
