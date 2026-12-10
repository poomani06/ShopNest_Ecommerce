
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';
import { OrderHistory } from './order-history';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

describe('OrderHistory', () => {
  let fixture: ComponentFixture<OrderHistory>;
  let component: OrderHistory;

  const mockOrders: Order[] = [
    {
      orderId: 1,
      orderDate: '2026-12-10',
      totalAmount: 60000,
      orderStatus: 'Confirmed',
      deliveryAddress: 'Madurai',
      items: [],
      payment: null
    }
  ];

  let orderServiceMock: {
    getOrderHistory: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    orderServiceMock = {
      getOrderHistory: vi.fn().mockReturnValue(of(mockOrders))
    };

    await TestBed.configureTestingModule({
      imports: [OrderHistory],
      providers: [
        provideRouter([]),
        { provide: OrderService, useValue: orderServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load customer orders', () => {
    expect(component.orders.length).toBe(1);
    expect(component.orders[0].orderId).toBe(1);
    expect(component.loading).toBe(false);
  });

  it('should display an empty message when there are no orders', () => {
  fixture.destroy();

  orderServiceMock.getOrderHistory.mockReturnValue(of([]));

  fixture = TestBed.createComponent(OrderHistory);
  component = fixture.componentInstance;
  fixture.detectChanges();

  expect(component.orders.length).toBe(0);

  expect(fixture.nativeElement.textContent)
    .toContain('You have not placed any orders yet.');
});

  it('should display an error when order loading fails', () => {
    orderServiceMock.getOrderHistory.mockReturnValue(
      throwError(() => new Error('Server error'))
    );

    component.loadOrders();

    expect(component.errorMessage).toBe('Unable to load orders.');
    expect(component.loading).toBe(false);
  });
});
