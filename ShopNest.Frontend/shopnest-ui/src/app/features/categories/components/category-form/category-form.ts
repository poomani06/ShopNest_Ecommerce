
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { Category } from '../../models/category.model';

export interface CategoryFormData {
  categoryName: string;
  description: string | null;
  isActive: boolean;
}

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css'
})
export class CategoryForm implements OnChanges {
  private fb = inject(FormBuilder);

  @Input() category: Category | null = null;

  @Output() save = new EventEmitter<CategoryFormData>();
  @Output() cancel = new EventEmitter<void>();

  categoryForm = this.fb.group({
    categoryName: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
    isActive: [true]
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['category']) {
      if (this.category) {
        this.categoryForm.patchValue({
          categoryName: this.category.categoryName,
          description: this.category.description ?? '',
          isActive: this.category.isActive
        });
      } else {
        this.categoryForm.reset({
          categoryName: '',
          description: '',
          isActive: true
        });
      }
    }
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const value = this.categoryForm.getRawValue();

    this.save.emit({
      categoryName: value.categoryName!.trim(),
      description: value.description?.trim() || null,
      isActive: value.isActive ?? true
    });
  }
}
