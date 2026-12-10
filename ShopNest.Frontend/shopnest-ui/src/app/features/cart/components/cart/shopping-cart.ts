
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { Cart } from '../../models/cart.model';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './shopping-cart.html',
  styleUrl: './shopping-cart.css'
})
export class ShoppingCart implements OnInit {

  private cartService = inject(CartService);

  cart$: Observable<Cart> = this.cartService.cart$;

  errorMessage = '';

  ngOnInit(): void {
    this.loadCart();
  }

  // Load the customer's cart
  loadCart(): void {
    this.errorMessage = '';

    this.cartService.loadCart().subscribe({
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to load cart.'
        );
      }
    });
  }

  // Update cart item quantity
  updateQuantity(cartItemId: number, quantity: number): void {
    if (quantity < 1) {
      this.errorMessage = 'Quantity must be at least 1.';
      return;
    }

    this.errorMessage = '';

    this.cartService.updateItem(cartItemId, { quantity }).subscribe({
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to update quantity.'
        );
      }
    });
  }

  // Remove an item from the cart
  removeItem(cartItemId: number): void {
    this.errorMessage = '';

    this.cartService.removeItem(cartItemId).subscribe({
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to remove item.'
        );
      }
    });
  }

  // Extract error message from API response
  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {
    const body: unknown = error.error;

    if (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
    ) {
      return body.message;
    }

    return fallback;
  }
}
