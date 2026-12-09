
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CategoryService } from '../../services/category';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryList implements OnInit {
  private categoryService = inject(CategoryService);

  categories: Category[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getAll().subscribe({
      next: (data) => {
        console.log('Categories loaded:', data);

        this.categories = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load categories:', error);

        this.errorMessage = 'Unable to load categories.';
        this.isLoading = false;
      },
      complete: () => {
        console.log('Category request completed.');
      }
    });
  }
}
