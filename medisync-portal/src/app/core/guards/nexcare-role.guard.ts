import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NexCareRoleService, NexCarePermission } from '../services/nexcare-role.service';
import { AuthService } from '../services/auth.service';

export const nexcareRoleGuard = (permission: NexCarePermission): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const roleService = inject(NexCareRoleService);
    const router = inject(Router);

    if (!auth.isAuthenticated()) {
      router.navigate(['/login']);
      return false;
    }

    if (roleService.canDo(permission)) return true;

    // Redirect to role-appropriate landing page
    router.navigate([roleService.getLandingRoute()]);
    return false;
  };
};
