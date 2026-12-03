import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { PollutionService } from '../services/pollution.service';
import { Pollution } from '../models/pollution.model';
import { PollutionLevelPipe } from '../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../directives/highlight-pollution.directive';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { RemoveFavorite, ToggleFavorite } from '../core/states/favorites/favorites.actions';

@Component({
  selector: 'app-pollution-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './pollution-detail.html',
  styleUrl: './pollution-detail.css',
})
export class PollutionDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pollutionService = inject(PollutionService);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private notificationTimer: ReturnType<typeof setTimeout> | null = null;

  pollution = signal<Pollution | null>(null);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);
  notification = signal<string | null>(null);
  favoriteIds = this.store.selectSignal(FavoritesState.favoriteIds);
  isCurrentFavorite = computed(() => {
    const item = this.pollution();
    return item ? this.favoriteIds().has(String(item.id)) : false;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.notificationTimer !== null) {
        clearTimeout(this.notificationTimer);
      }
    });
  }

  ngOnInit(): void {
    if (this.route.paramMap) {
      this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((paramMap) => {
        this.handleIdParam(paramMap.get('id'));
      });
    } else {
      this.handleIdParam(this.route.snapshot?.paramMap?.get('id'));
    }
  }

  private handleIdParam(idParam: string | null | undefined): void {
    if (idParam) {
      const id = parseInt(idParam, 10);
      if (!isNaN(id)) {
        this.errorMessage.set(null);
        this.loadPollution(id);
        return;
      }
    }
    this.errorMessage.set('Identifiant de pollution manquant.');
    this.isLoading.set(false);
  }

  loadPollution(id: number): void {
    this.isLoading.set(true);
    this.pollutionService.getPollutionById(id).subscribe({
      next: (data) => {
        this.pollution.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erreur lors du chargement de la pollution', err);
        this.errorMessage.set('Impossible de charger les détails de cette pollution.');
        this.isLoading.set(false);
      },
    });
  }

  toggleFavorite(item: Pollution): void {
    const wasFav = this.isCurrentFavorite();
    this.store.dispatch(new ToggleFavorite(item));
    this.showNotification(
      wasFav
        ? `"${item.titre}" a été retiré de vos favoris.`
        : `"${item.titre}" a été ajouté à vos favoris.`,
    );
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

  deleteCurrentPollution(): void {
    const item = this.pollution();
    if (!item) return;

    if (confirm(`Êtes-vous sûr de vouloir supprimer la pollution "${item.titre}" ?`)) {
      this.pollutionService.deletePollution(item.id).subscribe({
        next: () => {
          this.store.dispatch(new RemoveFavorite(item.id));
          this.router.navigate(['/pollutions']);
        },
        error: (err) => {
          console.error('Erreur lors de la suppression', err);
          alert('Une erreur est survenue lors de la suppression.');
        },
      });
    }
  }
}
