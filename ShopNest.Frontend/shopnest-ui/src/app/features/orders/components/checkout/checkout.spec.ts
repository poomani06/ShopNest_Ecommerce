
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { Checkout } from './checkout';
import { CartService } from '../../../cart/services/cart.service';
import { OrderService } from '../../services/order.service';
import { Cart } from '../../../cart/models/cart.model';
import { Order } from '../../models/order.model';

describe('Checkout', () => {
  let fixture: ComponentFixture<Checkout>;
  let component: Checkout;

  const mockCart: Cart = {
    cartId: 1,
    total: 60000,
    items: [
      {
        cartItemId: 1,
        productId: 1,
        productName: 'Laptop',
        quantity: 1,
        unitPrice: 60000,
        subtotal: 60000
      }
    ]
  };

  const pendingOrder: Order = {
    orderId: 1,
    orderDate: '2026-12-10',
    totalAmount: 60000,
    orderStatus: 'PendingPayment',
    deliveryAddress: '12 Main Road, Madurai, Tamil Nadu',
    items: [],
    payment: null
  };

  const confirmedOrder: Order = {
    ...pendingOrder,
    orderStatus: 'Confirmed',
    payment: {
      paymentId: 1,
      paymentMethod: 'UPI',
      amount: 60000,
      paymentStatus: 'Success'
    }
  };

  let cartServiceMock: {
    loadCart: ReturnType<typeof vi.fn>;
  };

  let orderServiceMock: {
    checkout: ReturnType<typeof vi.fn>;
    processPayment: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    cartServiceMock = {
      loadCart: vi.fn().mockReturnValue(of(mockCart))
    };

    orderServiceMock = {
      checkout: vi.fn().mockReturnValue(of(pendingOrder)),
      processPayment: vi.fn().mockReturnValue(of(confirmedOrder))
    };

    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [
        { provide: CartService, useValue: cartServiceMock },
        { provide: OrderService, useValue: orderServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Checkout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load cart items into the order summary', () => {
    expect(component.cart).toEqual(mockCart);
    expect(component.items.length).toBe(1);
    expect(component.items.at(0).get('productName')?.value)
      .toBe('Laptop');
  });

  it('should not checkout when the address is invalid', () => {
    component.checkoutForm.controls.deliveryAddress.setValue('   ');

    component.placeOrder();

    expect(orderServiceMock.checkout).not.toHaveBeenCalled();
  });

  it('should create an order and process successful payment', () => {
    component.checkoutForm.controls.deliveryAddress.setValue(
      '12 Main Road, Madurai, Tamil Nadu'
    );

    component.placeOrder();

    expect(orderServiceMock.checkout).toHaveBeenCalledOnce();
    expect(orderServiceMock.processPayment).toHaveBeenCalledWith(
      1,
      { paymentMethod: 'UPI' }
    );
    expect(component.confirmedOrder?.orderStatus).toBe('Confirmed');
    expect(component.pendingOrder).toBeNull();
    expect(cartServiceMock.loadCart).toHaveBeenCalledTimes(2);
  });

  it('should keep the pending order when payment fails', () => {
    orderServiceMock.processPayment.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: { message: 'Payment failed.' }
      }))
    );

    component.checkoutForm.controls.deliveryAddress.setValue(
      '12 Main Road, Madurai, Tamil Nadu'
    );

    component.placeOrder();

    expect(component.pendingOrder?.orderId).toBe(1);
    expect(component.confirmedOrder).toBeNull();
    expect(component.errorMessage).toBe('Payment failed.');
    expect(component.loading).toBe(false);
  });

  it('should retry payment for a pending order', () => {
    component.pendingOrder = pendingOrder;

    component.retryPayment();

    expect(orderServiceMock.processPayment).toHaveBeenCalledWith(
      1,
      { paymentMethod: 'UPI' }
    );
    expect(component.confirmedOrder?.orderStatus).toBe('Confirmed');
    expect(component.pendingOrder).toBeNull();
  });

  it('should show an empty cart message when cart has no items', () => {
  fixture.destroy();

  cartServiceMock.loadCart.mockReturnValue(
    of({
      cartId: 1,
      items: [],
      total: 0
    })
  );

  fixture = TestBed.createComponent(Checkout);
  component = fixture.componentInstance;
  fixture.detectChanges();

  expect(component.cart?.items.length).toBe(0);
  expect(component.items.length).toBe(0);

  expect(fixture.nativeElement.textContent)
    .toContain('Your cart is empty.');
});
});