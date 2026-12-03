import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { Favorites } from './favorites';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { AddFavorite, ClearFavorites } from '../core/states/favorites/favorites.actions';
import { Pollution } from '../models/pollution.model';

describe('Favorites (TP 06)', () => {
  let component: Favorites;
  let fixture: ComponentFixture<Favorites>;
  let store: Store;

  const samplePollution1: Pollution = {
    id: 1,
    titre: 'Bouteilles plastiques',
    type: 'Plastique',
    description: 'Déchets sur la rive',
    date: '2026-10-15',
    lieu: 'Strasbourg',
    latitude: 48.5,
    longitude: 7.7,
    valeur: 34,
  };

  const samplePollution2: Pollution = {
    id: 2,
    titre: 'Déversement huileux',
    type: 'Eau',
    description: 'Nappe suspecte',
    date: '2026-10-20',
    lieu: 'Illkirch',
    latitude: 48.4,
    longitude: 7.6,
    valeur: 75,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Favorites],
      providers: [provideRouter([]), provideStore([FavoritesState])],
    }).compileComponents();

    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());

    fixture = TestBed.createComponent(Favorites);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('devrait afficher un message explicatif lorsqu’aucun favori n’est enregistré', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Aucun favori enregistré');
    expect(component.favoritesCount()).toBe(0);
  });

  it('devrait afficher la liste des pollutions marquées en favoris', () => {
    store.dispatch([new AddFavorite(samplePollution1), new AddFavorite(samplePollution2)]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(component.favoritesCount()).toBe(2);
    expect(compiled.textContent).toContain('Bouteilles plastiques');
    expect(compiled.textContent).toContain('Déversement huileux');
  });

  it('devrait retirer un favori individuellement via removeFavorite', () => {
    store.dispatch([new AddFavorite(samplePollution1), new AddFavorite(samplePollution2)]);
    fixture.detectChanges();

    component.removeFavorite(samplePollution1);
    fixture.detectChanges();

    expect(component.favoritesCount()).toBe(1);
    expect(component.favorites()).toEqual([samplePollution2]);
  });

  it('devrait vider tous les favoris uniquement après confirmation utilisateur', () => {
    store.dispatch([new AddFavorite(samplePollution1), new AddFavorite(samplePollution2)]);
    fixture.detectChanges();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.clearAllFavorites();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(component.favoritesCount()).toBe(2);

    confirmSpy.mockReturnValue(true);
    component.clearAllFavorites();
    fixture.detectChanges();
    expect(component.favoritesCount()).toBe(0);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Aucun favori enregistré');
  });
});
