import { TestBed } from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProductService } from './product';

import {
  Product,
  CreateProduct,
  UpdateProduct
} from '../models/product.model';

import { environment } from '../../../../environments/environment';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/products`;

  const mockProduct: Product = {
    productId: 1,
    productName: 'Laptop',
    description: 'Test laptop',
    price: 45000,
    categoryId: 1,
    categoryName: 'Electronics',
    isActive: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all products', () => {
    service.getAll().subscribe(products => {
      expect(products.length).toBe(1);
      expect(products[0].productName).toBe('Laptop');
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush([mockProduct]);
  });

  it('should get a product by id', () => {
    service.getById(1).subscribe(product => {
      expect(product.productId).toBe(1);
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('GET');

    request.flush(mockProduct);
  });

  it('should create a product', () => {
    const newProduct: CreateProduct = {
      productName: 'Laptop',
      description: 'Test laptop',
      price: 45000,
      categoryId: 1
    };

    service.create(newProduct).subscribe(product => {
      expect(product.productName).toBe('Laptop');
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(newProduct);

    request.flush(mockProduct);
  });

  it('should update a product', () => {
    const updatedProduct: UpdateProduct = {
      productName: 'Updated Laptop',
      description: 'Updated description',
      price: 50000,
      categoryId: 1,
      isActive: true
    };

    service.update(1, updatedProduct).subscribe(product => {
      expect(product.productName).toBe('Updated Laptop');
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(updatedProduct);

    request.flush({
      ...mockProduct,
      ...updatedProduct
    });
  });

  it('should delete a product', () => {
    service.delete(1).subscribe();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });
});