export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Payment {
  paymentId: number;
  paymentMethod: string;
  amount: number;
  paymentStatus: string;
}

export interface Order {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  deliveryAddress: string;
  items: OrderItem[];
  payment: Payment | null;
}

export interface CheckoutRequest {
  deliveryAddress: string;
}

export interface PaymentRequest {
  paymentMethod: 'UPI' | 'Card';
}