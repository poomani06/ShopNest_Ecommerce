import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { CartService } from '../../../cart/services/cart.service';
import { Cart } from '../../../cart/models/cart.model';

import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

function trimmedAddressValidator(
  control: AbstractControl
): ValidationErrors | null {
  const value = String(control.value ?? '').trim();

  return value.length >= 10
    ? null
    : { trimmedAddress: true };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  private fb = inject(FormBuilder);
  private cartService = inject(CartService);
  private orderService = inject(OrderService);

  cart: Cart | null = null;

  loading = false;
  errorMessage = '';

  pendingOrder: Order | null = null;
  confirmedOrder: Order | null = null;

  checkoutForm = this.fb.group({
    deliveryAddress: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500),
        trimmedAddressValidator
      ]
    ],

    paymentMethod: [
      'UPI',
      Validators.required
    ],

    items: this.fb.array([])
  });

  get items(): FormArray {
    return this.checkoutForm.get('items') as FormArray;
  }

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.loadCart().subscribe({
      next: cart => {
        this.cart = cart;

        this.items.clear();

        cart.items.forEach(item => {
          this.items.push(
            this.fb.group({
              productName: [
                { value: item.productName, disabled: true }
              ],
              quantity: [
                { value: item.quantity, disabled: true }
              ],
              unitPrice: [
                { value: item.unitPrice, disabled: true }
              ],
              subtotal: [
                { value: item.subtotal, disabled: true }
              ]
            })
          );
        });
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to load cart.'
        );
      }
    });
  }

  placeOrder(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (!this.cart || this.cart.items.length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const address = this.checkoutForm.controls
      .deliveryAddress.value!.trim();

    this.orderService.checkout({
      deliveryAddress: address
    }).subscribe({
      next: order => {
        this.pendingOrder = order;
        this.payForOrder();
      },
      error: error => {
        this.loading = false;
        this.errorMessage = this.getErrorMessage(
          error,
          'Checkout failed.'
        );
      }
    });
  }

  retryPayment(): void {
    if (!this.pendingOrder) return;

    this.loading = true;
    this.payForOrder();
  }

  private payForOrder(): void {
    if (!this.pendingOrder) return;

    const method = this.checkoutForm.controls
      .paymentMethod.value as 'UPI' | 'Card';

    this.orderService.processPayment(
      this.pendingOrder.orderId,
      { paymentMethod: method }
    ).subscribe({
      next: order => {
        this.confirmedOrder = order;
        this.pendingOrder = null;
        this.loading = false;

        // Refresh the shared cart after successful checkout.
        this.cartService.loadCart().subscribe();
      },
      error: error => {
        this.loading = false;
        this.errorMessage = this.getErrorMessage(
          error,
          'Payment failed. You can retry payment.'
        );
      }
    });
  }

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