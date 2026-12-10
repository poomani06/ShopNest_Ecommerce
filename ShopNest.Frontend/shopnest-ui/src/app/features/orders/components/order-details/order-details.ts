
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-details.html',
  styleUrl: './order-details.css'
})
export class OrderDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  order: Order | null = null;
  errorMessage = '';
  loading = false;

  paymentMethod: 'UPI' | 'Card' = 'UPI';

  ngOnInit(): void {
    const orderId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isInteger(orderId) || orderId <= 0) {
      this.errorMessage = 'Invalid order ID.';
      return;
    }

    this.loadOrder(orderId);
  }

  loadOrder(orderId: number): void {
    this.loading = true;

    this.orderService.getOrderById(orderId).subscribe({
      next: order => {
        this.order = order;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to load order details.'
        );

        this.loading = false;
      }
    });
  }

  retryPayment(): void {
    if (
      !this.order ||
      this.order.orderStatus !== 'PendingPayment'
    ) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.orderService.processPayment(
      this.order.orderId,
      { paymentMethod: this.paymentMethod }
    ).subscribe({
      next: order => {
        this.order = order;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Payment failed. Please try again.'
        );

        this.loading = false;
      }
    });
  }

  cancelOrder(): void {
    if (!this.order) return;

    if (
      this.order.orderStatus !== 'PendingPayment' &&
      this.order.orderStatus !== 'Confirmed'
    ) {
      this.errorMessage = 'This order cannot be cancelled.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.orderService.cancelOrder(
      this.order.orderId
    ).subscribe({
      next: order => {
        this.order = order;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to cancel order.'
        );

        this.loading = false;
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
