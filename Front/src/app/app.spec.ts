import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngxs/store';
import { App } from './app';
import { AuthState } from './states/auth.state';
import { Logout } from './states/auth.actions';

describe('App', () => {
  let store: Store;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: 'pollutions', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore([AuthState]),
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    store.dispatch(new Logout());
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('devrait connecter et déconnecter via le Store NGXS', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    expect(app.isAuthenticated()).toBe(false);
    app.loginSimulated();
    expect(app.isAuthenticated()).toBe(true);
    expect(app.username()).toBe('Simon Erre');

    app.logout();
    expect(app.isAuthenticated()).toBe(false);
    expect(app.username()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/pollutions']);
  });
});
