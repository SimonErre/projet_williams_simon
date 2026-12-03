import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { PollutionService } from '../services/pollution.service';
import { Pollution } from '../models/pollution.model';
import { PollutionLevelPipe } from '../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../directives/highlight-pollution.directive';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { RemoveFavorite, ToggleFavorite } from '../core/states/favorites/favorites.actions';

@Component({
  selector: 'app-pollution-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, FormsModule, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './pollution-list.html',
  styleUrl: './pollution-list.css',
})
export class PollutionList implements OnInit {
  private pollutionService = inject(PollutionService);
  private store = inject(Store);
  private pollutionLevelPipe = new PollutionLevelPipe();

  // Signaux réactifs pour l'état des données et des filtres
  pollutions = signal<Pollution[]>([]);
  favoriteIds = this.store.selectSignal(FavoritesState.favoriteIds);
  searchQuery = signal<string>('');
  selectedType = signal<string>('');
  selectedLevel = signal<string>('');
  sortBy = signal<'recent' | 'ancien'>('recent');
  isLoading = signal<boolean>(true);
  notification = signal<string | null>(null);

  pollutionTypes = ['Plastique', 'Chimique', 'Dépôt sauvage', 'Eau', 'Air', 'Autre'];
  pollutionLevels = ['Faible', 'Modérée', 'Élevée', 'Dangereuse'];

  // Signal dérivé (computed) pour le filtrage multi-critères
  filteredPollutions = computed(() => {
    let list = this.pollutions();
    const query = this.searchQuery().trim().toLowerCase();
    const type = this.selectedType();
    const level = this.selectedLevel();
    const sort = this.sortBy();

    // Filtre par recherche textuelle (titre, lieu ou description)
    if (query) {
      list = list.filter(
        (p) =>
          p.titre.toLowerCase().includes(query) ||
          p.lieu.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      );
    }

    // Filtre par type
    if (type) {
      list = list.filter((p) => p.type === type);
    }

    // Filtre par niveau de pollution (Pipe PollutionLevelPipe)
    if (level) {
      list = list.filter((p) => {
        if (p.valeur === undefined || p.valeur === null) return false;
        return this.pollutionLevelPipe.transform(p.valeur) === level;
      });
    }

    // Tri par date
    return [...list].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sort === 'recent' ? dateB - dateA : dateA - dateB;
    });
  });

  ngOnInit(): void {
    this.loadPollutions();
  }

  loadPollutions(): void {
    this.isLoading.set(true);
    this.pollutionService.getPollutions().subscribe({
      next: (data) => {
        this.pollutions.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des pollutions', err);
        this.isLoading.set(false);
      },
    });
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().has(String(id));
  }

  toggleFavorite(pollution: Pollution): void {
    const wasFav = this.isFavorite(pollution.id);
    this.store.dispatch(new ToggleFavorite(pollution));
    this.showNotification(
      wasFav
        ? `"${pollution.titre}" a été retiré de vos favoris.`
        : `"${pollution.titre}" a été ajouté à vos favoris.`,
    );
  }

  deletePollution(id: number, titre: string): void {
    if (confirm(`Confirmez-vous la suppression de la pollution "${titre}" ?`)) {
      this.pollutionService.deletePollution(id).subscribe({
        next: () => {
          this.pollutions.update((list) => list.filter((p) => p.id !== id));
          this.store.dispatch(new RemoveFavorite(id));
          this.showNotification(`La pollution "${titre}" a été supprimée.`);
        },
        error: (err) => {
          console.error('Erreur lors de la suppression', err);
          alert('Une erreur est survenue lors de la suppression.');
        },
      });
    }
  }

  showNotification(msg: string): void {
    this.notification.set(msg);
    setTimeout(() => {
      this.notification.set(null);
    }, 3500);
  }
}
