import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CategoryService } from '../../services/category';
import { Category } from '../../models/category.model';
import { CategoryForm, CategoryFormData } from '../category-form/category-form';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, CategoryForm],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryList implements OnInit {
  private categoryService = inject(CategoryService);

  categories: Category[] = [];

  isLoading = false;
  showForm = false;

  errorMessage = '';
  selectedCategory: Category | null = null;

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
        this.errorMessage = 'Unable to load categories.';
        this.isLoading = false;
      }
    });
  }

  openCreateForm(): void {
    this.selectedCategory = null;
    this.showForm = true;
    this.errorMessage = '';
  }

  openEditForm(category: Category): void {
    this.selectedCategory = category;
    this.showForm = true;
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedCategory = null;
  }

  saveCategory(formData: CategoryFormData): void {
    this.errorMessage = '';

    if (this.selectedCategory) {
      this.categoryService.update(this.selectedCategory.categoryId, {
        categoryName: formData.categoryName,
        description: formData.description,
        isActive: formData.isActive
      }).subscribe({
        next: () => {
          this.closeForm();
          this.loadCategories();
        },
        error: (error) => {
          console.error('Failed to update category:', error);
          this.errorMessage =
            error.error?.message ?? 'Unable to update category.';
        }
      });

      return;
    }

    this.categoryService.create({
      categoryName: formData.categoryName,
      description: formData.description
    }).subscribe({
      next: () => {
        this.closeForm();
        this.loadCategories();
      },
      error: (error) => {
        console.error('Failed to create category:', error);
        this.errorMessage =
          error.error?.message ?? 'Unable to create category.';
      }
    });
  }

  deleteCategory(category: Category): void {
    const confirmed = confirm(
      `Are you sure you want to delete "${category.categoryName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.categoryService.delete(category.categoryId).subscribe({
      next: () => {
        this.loadCategories();
      },
      error: (error) => {
        console.error('Failed to delete category:', error);
        this.errorMessage =
          error.error?.message ?? 'Unable to delete category.';
      }
    });
  }
}