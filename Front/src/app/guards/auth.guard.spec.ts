import { TestBed } from '@angular/core/testing';
import {
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { authGuard, canMatchAuthGuard, AuthGuard } from './auth.guard';
import { AuthState } from '../states/auth.state';
import { Login, Logout } from '../states/auth.actions';

describe('AuthGuards (Exercice 05 - NGXS)', () => {
  let store: Store;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideStore([AuthState])],
    });

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    store.dispatch(new Logout());
  });

  describe('authGuard (CanActivate)', () => {
    it("devrait autoriser l'accès si l'utilisateur est connecté dans le Store NGXS", () => {
      store.dispatch(
        new Login({
          id: 1,
          email: 'admin@cnam.fr',
          nom: 'Super Admin',
          role: 'Administrateur',
        }),
      );

      const mockRoute = {} as ActivatedRouteSnapshot;
      const mockState = { url: '/pollution' } as RouterStateSnapshot;

      const result = TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));
      expect(result).toBe(true);
    });

    it('devrait bloquer et rediriger vers /login avec returnUrl si non connecté', () => {
      store.dispatch(new Logout());

      const mockRoute = {} as ActivatedRouteSnapshot;
      const mockState = { url: '/pollution' } as RouterStateSnapshot;

      const result = TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));
      expect(result instanceof UrlTree).toBe(true);

      const urlTree = result as UrlTree;
      expect(router.serializeUrl(urlTree)).toBe('/login?returnUrl=%2Fpollution');
    });
  });

  describe('canMatchAuthGuard (CanMatch)', () => {
    it('devrait valider la correspondance de route si connecté dans le Store NGXS', () => {
      store.dispatch(
        new Login({
          id: 2,
          email: 'simon@cnam.fr',
          nom: 'Simon Erre',
          role: 'Développeur',
        }),
      );

      const result = TestBed.runInInjectionContext(() =>
        canMatchAuthGuard({} as any, [{ path: 'users' }] as any, {} as any),
      );
      expect(result).toBe(true);
    });

    it('devrait rediriger vers /login si non connecté', () => {
      store.dispatch(new Logout());

      const result = TestBed.runInInjectionContext(() =>
        canMatchAuthGuard({} as any, [{ path: 'users' }] as any, {} as any),
      );
      expect(result instanceof UrlTree).toBe(true);
      expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fusers');
    });
  });

  describe('AuthGuard (Classe)', () => {
    it('devrait fonctionner de manière identique via le Store NGXS', () => {
      const guard = TestBed.inject(AuthGuard);
      const mockRoute = {} as ActivatedRouteSnapshot;
      const mockState = { url: '/users' } as RouterStateSnapshot;

      store.dispatch(new Logout());
      const redirectTree = guard.canActivate(mockRoute, mockState);
      expect(redirectTree instanceof UrlTree).toBe(true);

      store.dispatch(
        new Login({
          id: 1,
          email: 'admin@cnam.fr',
          nom: 'Super Admin',
          role: 'Administrateur',
        }),
      );
      expect(guard.canActivate(mockRoute, mockState)).toBe(true);
    });
  });
});
