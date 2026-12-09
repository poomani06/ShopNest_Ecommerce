import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ProductList } from './product-list';
import { ProductService } from '../../services/product';

import { Product } from '../../models/product.model';

describe('ProductList', () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;

  let productService: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  const mockProduct: Product = {
    productId: 1,
    productName: 'Laptop',
    description: 'Test laptop',
    price: 45000,
    categoryId: 1,
    categoryName: 'Electronics',
    isActive: true
  };

  beforeEach(async () => {
    productService = {
      getAll: vi.fn().mockReturnValue(of([mockProduct])),
      create: vi.fn().mockReturnValue(of(mockProduct)),
      update: vi.fn().mockReturnValue(of(mockProduct)),
      delete: vi.fn().mockReturnValue(of(void 0))
    };

    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        {
          provide: ProductService,
          useValue: productService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load products when initialized', () => {
    expect(productService.getAll).toHaveBeenCalled();
    expect(component.products.length).toBe(1);
    expect(component.products[0].productName).toBe('Laptop');
  });

  it('should display product information', () => {
    const content = fixture.nativeElement.textContent;

    expect(content).toContain('Laptop');
    expect(content).toContain('Electronics');
  });

  it('should open the create form', () => {
    component.openCreateForm();

    expect(component.showForm).toBe(true);
    expect(component.selectedProduct).toBeNull();
  });

  it('should open the edit form', () => {
    component.openEditForm(mockProduct);

    expect(component.showForm).toBe(true);
    expect(component.selectedProduct).toEqual(mockProduct);
  });

  it('should close the form', () => {
    component.openEditForm(mockProduct);

    component.closeForm();

    expect(component.showForm).toBe(false);
    expect(component.selectedProduct).toBeNull();
  });

  it('should create a product', () => {
    component.openCreateForm();

    component.saveProduct({
      productName: 'New Laptop',
      description: 'New product',
      price: 50000,
      categoryId: 1,
      isActive: true
    });

    expect(productService.create).toHaveBeenCalled();
    expect(productService.getAll).toHaveBeenCalledTimes(2);
    expect(component.showForm).toBe(false);
  });

  it('should update a product', () => {
    component.openEditForm(mockProduct);

    component.saveProduct({
      productName: 'Updated Laptop',
      description: 'Updated product',
      price: 55000,
      categoryId: 1,
      isActive: true
    });

    expect(productService.update).toHaveBeenCalled();
    expect(productService.getAll).toHaveBeenCalledTimes(2);
  });

  it('should delete a product after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteProduct(mockProduct);

    expect(productService.delete).toHaveBeenCalledWith(1);
    expect(productService.getAll).toHaveBeenCalledTimes(2);
  });
});