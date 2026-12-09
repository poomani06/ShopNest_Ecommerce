
import { Routes } from '@angular/router';
import { CategoryList } from './features/categories/components/category-list/category-list';
import { ProductList } from './features/products/components/product-list/product-list';
import { Login } from './features/auth/components/login/login';
import { Register } from './features/auth/components/register/register';
export const routes: Routes = [
  {
    path: 'categories',
    component: CategoryList
  },
  {
    path: 'products',
    component: ProductList
  },
  { path: 'login', component: Login },
{ path: 'register', component: Register },
  {
    path: '',
    redirectTo: 'categories',
    pathMatch: 'full'
  }
];
