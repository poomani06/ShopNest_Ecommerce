
import { TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { OrderService } from './order.service';
import { Order } from '../models/order.model';
import { environment } from '../../../../environments/environment';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/orders`;

  const mockOrder: Order = {
    orderId: 1,
    orderDate: '2026-12-10',
    totalAmount: 60000,
    orderStatus: 'PendingPayment',
    deliveryAddress: '12 Main Road, Madurai, Tamil Nadu',
    items: [
      {
        orderItemId: 1,
        productId: 1,
        productName: 'Laptop',
        quantity: 1,
        unitPrice: 60000,
        subtotal: 60000
      }
    ],
    payment: null
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OrderService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should checkout and create an order', () => {
    const requestBody = {
      deliveryAddress: '12 Main Road, Madurai, Tamil Nadu'
    };

    service.checkout(requestBody).subscribe(order => {
      expect(order.orderId).toBe(1);
      expect(order.totalAmount).toBe(60000);
      expect(order.orderStatus).toBe('PendingPayment');
    });

    const request = httpMock.expectOne(`${apiUrl}/checkout`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);

    request.flush(mockOrder);
  });

  it('should process payment for an order', () => {
    const paymentRequest = {
      paymentMethod: 'UPI' as const
    };

    const paidOrder: Order = {
      ...mockOrder,
      orderStatus: 'Confirmed',
      payment: {
        paymentId: 1,
        paymentMethod: 'UPI',
        amount: 60000,
        paymentStatus: 'Success'
      }
    };

    service.processPayment(1, paymentRequest).subscribe(order => {
      expect(order.orderStatus).toBe('Confirmed');
      expect(order.payment?.paymentStatus).toBe('Success');
    });

    const request = httpMock.expectOne(`${apiUrl}/1/payment`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(paymentRequest);

    request.flush(paidOrder);
  });

  it('should get customer order history', () => {
    service.getOrderHistory().subscribe(orders => {
      expect(orders.length).toBe(1);
      expect(orders[0].orderId).toBe(1);
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush([mockOrder]);
  });

  it('should get order details by id', () => {
    service.getOrderById(1).subscribe(order => {
      expect(order.orderId).toBe(1);
      expect(order.items[0].productName).toBe('Laptop');
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('GET');

    request.flush(mockOrder);
  });

  it('should cancel an order', () => {
    const cancelledOrder: Order = {
      ...mockOrder,
      orderStatus: 'Cancelled'
    };

    service.cancelOrder(1).subscribe(order => {
      expect(order.orderStatus).toBe('Cancelled');
    });

    const request = httpMock.expectOne(`${apiUrl}/1/cancel`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});

    request.flush(cancelledOrder);
  });
});
