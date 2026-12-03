import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngxs/store';
import { App } from './app';
import { AuthState } from './states/auth.state';
import { Logout } from './states/auth.actions';
import { FavoritesState } from './core/states/favorites/favorites.state';
import { AddFavorite, ClearFavorites } from './core/states/favorites/favorites.actions';
import { Pollution } from './models/pollution.model';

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
        provideStore([AuthState, FavoritesState]),
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    store.dispatch([new Logout(), new ClearFavorites()]);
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

  it('devrait mettre à jour le compteur de favoris de façon réactive dans le Header', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    const samplePollution: Pollution = {
      id: 42,
      titre: 'Test Favori',
      type: 'Air',
      description: 'Desc',
      date: '2026-12-03',
      lieu: 'Strasbourg',
      latitude: 48.58,
      longitude: 7.75,
    };

    expect(app.favoritesCount()).toBe(0);
    store.dispatch(new AddFavorite(samplePollution));
    fixture.detectChanges();

    expect(app.favoritesCount()).toBe(1);
    const badge = (fixture.nativeElement as HTMLElement).querySelector('.fav-badge');
    expect(badge?.textContent?.trim()).toBe('1');
    expect(badge?.classList.contains('has-items')).toBe(true);

    store.dispatch(new ClearFavorites());
    fixture.detectChanges();
    expect(app.favoritesCount()).toBe(0);
  });
});
