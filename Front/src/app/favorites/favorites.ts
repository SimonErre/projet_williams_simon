import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { ClearFavorites, RemoveFavorite } from '../core/states/favorites/favorites.actions';
import { Pollution } from '../models/pollution.model';
import { PollutionLevelPipe } from '../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../directives/highlight-pollution.directive';

@Component({
  selector: 'app-favorites',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class Favorites {
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private notificationTimer: ReturnType<typeof setTimeout> | null = null;

  readonly favorites = this.store.selectSignal(FavoritesState.items);
  readonly favoritesCount = this.store.selectSignal(FavoritesState.countFavorites);
  readonly notification = signal<string | null>(null);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.notificationTimer !== null) {
        clearTimeout(this.notificationTimer);
      }
    });
  }

  removeFavorite(pollution: Pollution): void {
    this.store.dispatch(new RemoveFavorite(pollution.id));
    this.showNotification(`"${pollution.titre}" a été retiré de vos favoris.`);
  }

  clearAllFavorites(): void {
    if (confirm('Voulez-vous vraiment vider tous vos favoris ?')) {
      this.store.dispatch(new ClearFavorites());
      this.showNotification('Tous vos favoris ont été supprimés.');
    }
  }

  showNotification(msg: string): void {
    if (this.notificationTimer !== null) {
      clearTimeout(this.notificationTimer);
    }
    this.notification.set(msg);
    this.notificationTimer = setTimeout(() => {
      this.notification.set(null);
      this.notificationTimer = null;
    }, 3500);
  }
}
