import { inject, Injectable } from '@angular/core';
import {
  CanActivateFn,
  CanMatchFn,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Route,
  UrlSegment,
  UrlTree,
  CanActivate,
  CanMatch,
} from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from '../states/auth.state';

/**
 * Guard fonctionnel canActivate pour sécuriser les routes (Exercice 05 - NGXS).
 * Vérifie si l'utilisateur est connecté en lisant AuthState.isAuthenticated dans le Store NGXS.
 * S'il n'est pas connecté, il est redirigé vers /login avec returnUrl.
 */
export const authGuard: CanActivateFn = (
  _route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): boolean | UrlTree => {
  const store = inject(Store);
  const router = inject(Router);

  if (store.selectSnapshot(AuthState.isAuthenticated)) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

/**
 * Guard fonctionnel canMatch lisant l'état d'authentification dans le Store NGXS.
 */
export const canMatchAuthGuard: CanMatchFn = (
  _route: Route,
  segments: UrlSegment[],
): boolean | UrlTree => {
  const store = inject(Store);
  const router = inject(Router);

  if (store.selectSnapshot(AuthState.isAuthenticated)) {
    return true;
  }

  const targetPath = '/' + segments.map((s) => s.path).join('/');
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: targetPath },
  });
};

/**
 * Classe AuthGuard lisant le Store NGXS.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate, CanMatch {
  private store = inject(Store);
  private router = inject(Router);

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    if (this.store.selectSnapshot(AuthState.isAuthenticated)) {
      return true;
    }
    return this.router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  canMatch(_route: Route, segments: UrlSegment[]): boolean | UrlTree {
    if (this.store.selectSnapshot(AuthState.isAuthenticated)) {
      return true;
    }
    const targetPath = '/' + segments.map((s) => s.path).join('/');
    return this.router.createUrlTree(['/login'], {
      queryParams: { returnUrl: targetPath },
    });
  }
}
