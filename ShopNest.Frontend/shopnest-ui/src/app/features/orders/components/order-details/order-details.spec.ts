
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { OrderDetails } from './order-details';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

describe('OrderDetails', () => {
  let fixture: ComponentFixture<OrderDetails>;
  let component: OrderDetails;

  const pendingOrder: Order = {
    orderId: 1,
    orderDate: '2026-12-10',
    totalAmount: 60000,
    orderStatus: 'PendingPayment',
    deliveryAddress: 'Madurai',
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

  const cancelledOrder: Order = {
    ...pendingOrder,
    orderStatus: 'Cancelled'
  };

  let orderServiceMock: {
    getOrderById: ReturnType<typeof vi.fn>;
    processPayment: ReturnType<typeof vi.fn>;
    cancelOrder: ReturnType<typeof vi.fn>;
  };

  let routeId = '1';

  beforeEach(async () => {
    routeId = '1';

    orderServiceMock = {
      getOrderById: vi.fn().mockReturnValue(of(pendingOrder)),
      processPayment: vi.fn().mockReturnValue(of(confirmedOrder)),
      cancelOrder: vi.fn().mockReturnValue(of(cancelledOrder))
    };

    await TestBed.configureTestingModule({
      imports: [OrderDetails],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => routeId
              }
            }
          }
        },
        { provide: OrderService, useValue: orderServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load order details', () => {
    expect(orderServiceMock.getOrderById).toHaveBeenCalledWith(1);
    expect(component.order?.orderId).toBe(1);
  });

  it('should reject an invalid order ID', () => {
    component.order = null;
    component.errorMessage = '';

    routeId = '0';
    component.ngOnInit();

    expect(component.errorMessage).toBe('Invalid order ID.');
    expect(orderServiceMock.getOrderById).toHaveBeenCalledTimes(1);
  });

  it('should retry payment for a pending order', () => {
    component.order = pendingOrder;

    component.retryPayment();

    expect(orderServiceMock.processPayment).toHaveBeenCalledWith(
      1,
      { paymentMethod: 'UPI' }
    );
    expect(component.order?.orderStatus).toBe('Confirmed');
  });

  it('should not retry payment for a confirmed order', () => {
    component.order = confirmedOrder;

    component.retryPayment();

    expect(orderServiceMock.processPayment).not.toHaveBeenCalled();
  });

  it('should cancel a pending order', () => {
    component.order = pendingOrder;

    component.cancelOrder();

    expect(orderServiceMock.cancelOrder).toHaveBeenCalledWith(1);
    expect(component.order?.orderStatus).toBe('Cancelled');
  });

  it('should not cancel an already cancelled order', () => {
    component.order = cancelledOrder;

    component.cancelOrder();

    expect(orderServiceMock.cancelOrder).not.toHaveBeenCalled();
    expect(component.errorMessage)
      .toBe('This order cannot be cancelled.');
  });
});
