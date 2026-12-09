import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject
} from '@angular/core';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { Category } from '../../../categories/models/category.model';
import { CategoryService } from '../../../categories/services/category';

import { Product } from '../../models/product.model';

export interface ProductFormData {
  productName: string;
  description: string | null;
  price: number;
  categoryId: number;
  isActive: boolean;
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);

  @Input() product: Product | null = null;

  @Output() save = new EventEmitter<ProductFormData>();
  @Output() cancel = new EventEmitter<void>();

  categories: Category[] = [];

  categoryForm = this.fb.group({
    productName: ['', [
      Validators.required,
      Validators.maxLength(150)
    ]],
    description: ['', Validators.maxLength(500)],
    price: [0.01, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(99999999.99)
    ]],
    categoryId: [0, [
      Validators.required,
      Validators.min(1)
    ]],
    isActive: [true]
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']) {
      if (this.product) {
        this.categoryForm.patchValue({
          productName: this.product.productName,
          description: this.product.description ?? '',
          price: this.product.price,
          categoryId: this.product.categoryId,
          isActive: this.product.isActive
        });
      } else {
        this.categoryForm.reset({
          productName: '',
          description: '',
          price: 0.01,
          categoryId: 0,
          isActive: true
        });
      }
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data.filter(category => category.isActive);
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const value = this.categoryForm.getRawValue();

    this.save.emit({
      productName: value.productName!.trim(),
      description: value.description?.trim() || null,
      price: Number(value.price),
      categoryId: Number(value.categoryId),
      isActive: value.isActive ?? true
    });
  }
}