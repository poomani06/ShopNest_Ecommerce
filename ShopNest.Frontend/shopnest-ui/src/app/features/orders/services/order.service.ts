import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  Order,
  CheckoutRequest,
  PaymentRequest
} from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/orders`;

  checkout(request: CheckoutRequest): Observable<Order> {
    return this.http.post<Order>(
      `${this.apiUrl}/checkout`,
      request
    );
  }

  processPayment(
    orderId: number,
    request: PaymentRequest
  ): Observable<Order> {
    return this.http.post<Order>(
      `${this.apiUrl}/${orderId}/payment`,
      request
    );
  }

  getOrderHistory(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  getOrderById(orderId: number): Observable<Order> {
    return this.http.get<Order>(
      `${this.apiUrl}/${orderId}`
    );
  }

  cancelOrder(orderId: number): Observable<Order> {
    return this.http.post<Order>(
      `${this.apiUrl}/${orderId}/cancel`,
      {}
    );
  }
}