export interface Product {
  productId: number;
  productName: string;
  description: string | null;
  price: number;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
}

export interface CreateProduct {
  productName: string;
  description: string | null;
  price: number;
  categoryId: number;
}

export interface UpdateProduct {
  productName: string;
  description: string | null;
  price: number;
  categoryId: number;
  isActive: boolean;
}