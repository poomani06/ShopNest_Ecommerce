import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductService } from '../../services/product';
import { Product } from '../../models/product.model';

import {
  ProductForm,
  ProductFormData
} from '../product-form/product-form';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductForm],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);

  products: Product[] = [];

  isLoading = false;
  showForm = false;

  errorMessage = '';
  selectedProduct: Product | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load products:', error);
        this.errorMessage = 'Unable to load products.';
        this.isLoading = false;
      }
    });
  }

  openCreateForm(): void {
    this.selectedProduct = null;
    this.showForm = true;
    this.errorMessage = '';
  }

  openEditForm(product: Product): void {
    this.selectedProduct = product;
    this.showForm = true;
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedProduct = null;
  }

  saveProduct(formData: ProductFormData): void {
    this.errorMessage = '';

    if (this.selectedProduct) {
      this.productService.update(this.selectedProduct.productId, {
        productName: formData.productName,
        description: formData.description,
        price: formData.price,
        categoryId: formData.categoryId,
        isActive: formData.isActive
      }).subscribe({
        next: () => {
          this.closeForm();
          this.loadProducts();
        },
        error: (error) => {
          console.error('Failed to update product:', error);
          this.errorMessage =
            error.error?.message ?? 'Unable to update product.';
        }
      });

      return;
    }

    this.productService.create({
      productName: formData.productName,
      description: formData.description,
      price: formData.price,
      categoryId: formData.categoryId
    }).subscribe({
      next: () => {
        this.closeForm();
        this.loadProducts();
      },
      error: (error) => {
        console.error('Failed to create product:', error);
        this.errorMessage =
          error.error?.message ?? 'Unable to create product.';
      }
    });
  }

  deleteProduct(product: Product): void {
    const confirmed = confirm(
      `Are you sure you want to delete "${product.productName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.productService.delete(product.productId).subscribe({
      next: () => {
        this.loadProducts();
      },
      error: (error) => {
        console.error('Failed to delete product:', error);
        this.errorMessage =
          error.error?.message ?? 'Unable to delete product.';
      }
    });
  }
}