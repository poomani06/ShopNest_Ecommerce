import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Cart, AddCartItem } from '../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/carts`;

  private cartSubject = new BehaviorSubject<Cart>({
    cartId: 0,
    items: [],
    total: 0
  });

  cart$ = this.cartSubject.asObservable();

  loadCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  addItem(request: AddCartItem): Observable<Cart> {
    return this.http.post<Cart>(
      `${this.apiUrl}/items`, request
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  updateItem(
    cartItemId: number,
    request: { quantity: number }
  ): Observable<Cart> {
    return this.http.put<Cart>(
      `${this.apiUrl}/items/${cartItemId}`, request
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  removeItem(cartItemId: number): Observable<Cart> {
    return this.http.delete<Cart>(
      `${this.apiUrl}/items/${cartItemId}`
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }
}