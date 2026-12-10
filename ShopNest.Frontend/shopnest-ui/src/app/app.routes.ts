import { Routes } from '@angular/router';

import { CategoryList } from './features/categories/components/category-list/category-list';
import { ProductList } from './features/products/components/product-list/product-list';

import { Login } from './features/auth/components/login/login';
import { Register } from './features/auth/components/register/register';
import { Unauthorized } from './features/auth/components/unauthorized/unauthorized';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

import { ProductCatalogue } from './features/products/components/product-catalogue/product-catalogue';
import { ProductDetails } from './features/products/components/product-details/product-details';
import { ShoppingCart } from './features/cart/components/cart/shopping-cart';
import { Checkout } from './features/orders/components/checkout/checkout';


export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'unauthorized',
    component: Unauthorized
  },
  {
    path: 'categories',
    component: CategoryList,
    canActivate: [authGuard, roleGuard],
    data: { role: 'Admin' }
  },
  {
    path: 'products',
    component: ProductList,
    canActivate: [authGuard, roleGuard],
    data: { role: 'Admin' }
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
  path: 'shop',
  component: ProductCatalogue,
  canActivate: [authGuard, roleGuard],
  data: { role: 'Customer' }
},
{
  path: 'shop/:id',
  component: ProductDetails,
  canActivate: [authGuard, roleGuard],
  data: { role: 'Customer' }
},
{
  path: 'cart',
  component: ShoppingCart,
  canActivate: [authGuard, roleGuard],
  data: { role: 'Customer' }
},
{
  path: 'checkout',
  component: Checkout,
  canActivate: [authGuard, roleGuard],
  data: { role: 'Customer' }
},
  {
    path: '**',
    redirectTo: 'login'
  }
];