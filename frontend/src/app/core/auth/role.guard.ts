import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { map, of } from 'rxjs';

/**
 * Usage: canActivate: [roleGuard(['ADMIN'])]
 * Returns a CanActivateFn factory that checks the current user role.
 * Handles page refreshes by waiting for loadUserProfile if token exists.
 */
export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
    return (_route, _state) => {
        const authService = inject(AuthService);
        const router = inject(Router);

        // 1. If no token, redirect to login
        if (!authService.getToken()) {
            router.navigate(['/login']);
            return of(false);
        }

        // 2. If user already loaded, check role
        const user = authService.currentUser();
        if (user) {
            if (allowedRoles.includes(user.role)) {
                return of(true);
            }
            router.navigate(['/']);
            return of(false);
        }

        // 3. Token exists but user not loaded (e.g. page refresh)
        // Fetch profile and then check role
        return authService.loadUserProfile().pipe(
            map(loadedUser => {
                if (loadedUser && allowedRoles.includes(loadedUser.role)) {
                    return true;
                }
                // Auth failed or unauthorized role
                router.navigate(['/']);
                return false;
            })
        );
    };
};
