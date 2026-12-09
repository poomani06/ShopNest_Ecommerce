import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { ProductService } from '../../services/product';
import { CartService } from '../../../cart/services/cart.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  template: `
    <section class="details" *ngIf="product">
      <h2>{{ product.productName }}</h2>
      <p>{{ product.description }}</p>
      <p>{{ product.categoryName }}</p>
      <h3>{{ product.price | currency:'INR':'symbol' }}</h3>
      <button (click)="addToCart()">Add to Cart</button>
      <p>{{ message }}</p>
    </section>
  `
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private cartService = inject(CartService);

  product: any = null;
  message = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.productService.getById(id).subscribe({
      next: product => this.product = product,
      error: () => this.message = 'Unable to load product.'
    });
  }

  addToCart(): void {
    if (!this.product) return;

    this.cartService.addItem({
      productId: this.product.productId,
      quantity: 1
    }).subscribe({
      next: () => this.message = 'Product added to cart.',
      error: error => {
        this.message =
          error.error?.message ?? 'Unable to add product.';
      }
    });
  }
}