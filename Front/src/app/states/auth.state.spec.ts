import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { AuthState } from './auth.state';
import { Login, Logout } from './auth.actions';

describe('AuthState (Exercice 05 - NGXS)', () => {
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore([AuthState])],
    });
    store = TestBed.inject(Store);
    store.dispatch(new Logout());
  });

  it('devrait initialiser un état par défaut non authentifié', () => {
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    expect(store.selectSnapshot(AuthState.user)).toBeNull();
    expect(store.selectSnapshot(AuthState.username)).toBeNull();
  });

  it("devrait connecter l'utilisateur lors du dispatch de Login", () => {
    store.dispatch(new Login({ email: 'simon@cnam.fr', nom: 'Simon' }));

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(true);
    expect(store.selectSnapshot(AuthState.username)).toBe('Simon');
    expect(store.selectSnapshot(AuthState.user)).toEqual({
      id: 1,
      email: 'simon@cnam.fr',
      nom: 'Simon',
      role: 'Utilisateur',
    });
  });

  it("devrait réinitialiser l'état lors du dispatch de Logout", () => {
    store.dispatch(
      new Login({ id: 2, email: 'admin@cnam.fr', nom: 'Admin', role: 'Administrateur' }),
    );
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(true);

    store.dispatch(new Logout());

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    expect(store.selectSnapshot(AuthState.user)).toBeNull();
    expect(store.selectSnapshot(AuthState.username)).toBeNull();
  });
});
