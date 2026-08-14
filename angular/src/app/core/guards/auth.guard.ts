import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.currentUser();

  if (!user) {
    // Not logged in, redirect to home page
    router.navigate(['/']);
    return false;
  }

  // Get the target role path (e.g. 'student', 'teacher', 'parent', 'admin')
  const expectedRole = route.routeConfig?.path || '';
  const roles = ['student', 'teacher', 'parent', 'admin'];

  if (roles.includes(expectedRole) && user.role !== expectedRole) {
    // Role mismatch, redirect to user's correct dashboard
    router.navigate([`/${user.role}/dashboard`]);
    return false;
  }

  return true;
};
