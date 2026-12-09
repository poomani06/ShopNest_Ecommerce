export interface CartItem {
  cartItemId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
  total: number;
}

export interface AddCartItem {
  productId: number;
  quantity: number;
}