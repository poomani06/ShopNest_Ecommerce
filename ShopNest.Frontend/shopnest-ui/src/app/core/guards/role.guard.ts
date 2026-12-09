import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../../features/auth/services/auth';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.currentUser();
  const expectedRole = route.data['role'];

  if (!authService.isLoggedIn() || !user) {
    return router.createUrlTree(['/login']);
  }

  if (user.role.toLowerCase() !== String(expectedRole).toLowerCase()) {
    return router.createUrlTree(['/unauthorized']);
  }

  return true;
};