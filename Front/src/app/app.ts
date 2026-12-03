import { Component, OnInit, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Store } from '@ngxs/store';
import { AuthState } from './states/auth.state';
import { Login as LoginAction, Logout } from './states/auth.actions';
import { isSameUser } from './states/auth.utils';
import { UserService } from './services/user.service';
import { FavoritesState } from './core/states/favorites/favorites.state';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  title = signal('EcoPollution');
  private store = inject(Store);
  private router = inject(Router);
  private userService = inject(UserService, { optional: true });

  readonly isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  readonly username = this.store.selectSignal(AuthState.username);
  readonly currentUser = this.store.selectSignal(AuthState.user);
  readonly favoritesCount = this.store.selectSignal(FavoritesState.countFavorites);

  ngOnInit(): void {
    const activeProfile = this.currentUser();
    if (this.isAuthenticated() && activeProfile && this.userService) {
      this.userService.getUsers().subscribe({
        next: (users) => {
          const exists = users.some((u) => isSameUser(activeProfile, u));
          if (!exists) {
            this.store.dispatch(new Logout());
            this.router.navigate(['/login']);
          }
        },
        error: () => {
          // En cas d'erreur réseau temporaire, on ne force pas la déconnexion
        },
      });
    }
  }

  loginSimulated(): void {
    this.store.dispatch(
      new LoginAction({
        id: 2,
        email: 'simon.erre@cnam.fr',
        nom: 'Simon Erre',
        role: 'Admin',
      }),
    );
  }

  logout(): void {
    this.store.dispatch(new Logout());
    this.router.navigate(['/pollutions']);
  }
}
