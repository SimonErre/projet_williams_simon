import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { FavoritesState } from './favorites.state';
import {
  AddFavorite,
  ClearFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';
import { Pollution } from '../../../models/pollution.model';

describe('FavoritesState (TP 06 - NGXS)', () => {
  let store: Store;

  const samplePollution1: Pollution = {
    id: 1,
    titre: 'Déchets plastiques',
    type: 'Plastique',
    description: 'Bouteilles abandonnées sur la rive',
    date: '2026-10-15',
    lieu: 'Strasbourg',
    latitude: 48.59,
    longitude: 7.77,
    valeur: 34,
  };

  const samplePollution2: Pollution = {
    id: 2,
    titre: 'Nappe d’hydrocarbures',
    type: 'Eau',
    description: 'Traces irisées sur le canal',
    date: '2026-10-20',
    lieu: 'Illkirch',
    latitude: 48.53,
    longitude: 7.71,
    valeur: 75,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore([FavoritesState])],
    });
    store = TestBed.inject(Store);
    store.dispatch(new ClearFavorites());
  });

  it('devrait initialiser une liste de favoris vide par défaut', () => {
    expect(store.selectSnapshot(FavoritesState.items)).toEqual([]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(store.selectSnapshot(FavoritesState.favoriteIds).size).toBe(0);
  });

  it('devrait ajouter un favori et éviter les doublons d’ID via AddFavorite', () => {
    store.dispatch(new AddFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.items)).toEqual([samplePollution1]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);

    // Tentative de doublon avec le même ID
    store.dispatch(new AddFavorite({ ...samplePollution1, titre: 'Doublon' }));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
    expect(store.selectSnapshot(FavoritesState.items)[0].titre).toBe('Déchets plastiques');
  });

  it('devrait retirer un favori par ID numérique ou textuel via RemoveFavorite', () => {
    store.dispatch([new AddFavorite(samplePollution1), new AddFavorite(samplePollution2)]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(2);

    store.dispatch(new RemoveFavorite(1));
    expect(store.selectSnapshot(FavoritesState.items)).toEqual([samplePollution2]);

    store.dispatch(new RemoveFavorite('2'));
    expect(store.selectSnapshot(FavoritesState.items)).toEqual([]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });

  it('devrait vider tous les favoris via ClearFavorites', () => {
    store.dispatch([new AddFavorite(samplePollution1), new AddFavorite(samplePollution2)]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(2);

    store.dispatch(new ClearFavorites());
    expect(store.selectSnapshot(FavoritesState.items)).toEqual([]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });

  it('devrait basculer la présence d’un élément via ToggleFavorite', () => {
    store.dispatch(new ToggleFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
    expect(store.selectSnapshot(FavoritesState.isFavorite(1))).toBe(true);

    store.dispatch(new ToggleFavorite(samplePollution1));
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(store.selectSnapshot(FavoritesState.isFavorite(1))).toBe(false);
  });

  it('devrait garantir une immutabilité stricte lors des mises à jour du tableau items', () => {
    store.dispatch(new AddFavorite(samplePollution1));
    const initialItemsRef = store.selectSnapshot(FavoritesState.items);

    store.dispatch(new AddFavorite(samplePollution2));
    const updatedItemsRef = store.selectSnapshot(FavoritesState.items);

    expect(updatedItemsRef).not.toBe(initialItemsRef);
    expect(initialItemsRef.length).toBe(1);
    expect(updatedItemsRef.length).toBe(2);

    store.dispatch(new RemoveFavorite(1));
    const afterRemoveRef = store.selectSnapshot(FavoritesState.items);

    expect(afterRemoveRef).not.toBe(updatedItemsRef);
    expect(updatedItemsRef.length).toBe(2);
    expect(afterRemoveRef.length).toBe(1);
  });

  it('devrait exposer les sélecteurs favoriteIds et isFavorite(id)', () => {
    store.dispatch(new AddFavorite(samplePollution1));

    const ids = store.selectSnapshot(FavoritesState.favoriteIds);
    expect(ids.has('1')).toBe(true);
    expect(ids.has('2')).toBe(false);

    expect(store.selectSnapshot(FavoritesState.isFavorite(1))).toBe(true);
    expect(store.selectSnapshot(FavoritesState.isFavorite('1'))).toBe(true);
    expect(store.selectSnapshot(FavoritesState.isFavorite(2))).toBe(false);
  });
});
