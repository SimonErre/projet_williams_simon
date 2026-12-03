import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { UserService } from '../services/user.service';
import { User } from '../models/user.model';
import { AuthState } from '../states/auth.state';
import { Logout } from '../states/auth.actions';
import { isSameUser } from '../states/auth.utils';

@Component({
  selector: 'app-user-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit {
  private userService = inject(UserService);
  private store = inject(Store, { optional: true });
  private router = inject(Router);

  readonly currentUser = this.store ? this.store.selectSignal(AuthState.user) : signal(null);

  users = signal<User[]>([]);
  searchQuery = signal<string>('');
  isLoading = signal<boolean>(true);
  notification = signal<string | null>(null);

  filteredUsers = computed(() => {
    const list = this.users();
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) {
      return list;
    }

    return list.filter(
      (u) =>
        u.login.toLowerCase().includes(query) ||
        u.nom.toLowerCase().includes(query) ||
        u.prenom.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  isCurrentUser(user: User): boolean {
    return isSameUser(this.currentUser(), user);
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);

        const activeProfile = this.currentUser();
        if (this.store && activeProfile && !data.some((u) => isSameUser(activeProfile, u))) {
          this.store.dispatch(new Logout());
          this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs', err);
        this.isLoading.set(false);
      },
    });
  }

  deleteUser(id: number, login: string): void {
    const targetUser = this.users().find((u) => u.id === id);
    const activeProfile = this.currentUser();
    const deletingCurrentUser = targetUser
      ? isSameUser(activeProfile, targetUser)
      : activeProfile?.id === id;

    const confirmMessage = deletingCurrentUser
      ? `Attention : vous êtes connecté avec le compte "${login}". Sa suppression entraînera votre déconnexion immédiate. Confirmer ?`
      : `Confirmez-vous la suppression de l'utilisateur "${login}" ?`;

    if (confirm(confirmMessage)) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.users.update((list) => list.filter((u) => u.id !== id));
          if (deletingCurrentUser) {
            this.store?.dispatch(new Logout());
            this.router.navigate(['/login']);
            return;
          }
          this.showNotification(`L'utilisateur "${login}" a été supprimé.`);
        },
        error: (err) => {
          console.error('Erreur lors de la suppression', err);
          alert("Une erreur est survenue lors de la suppression de l'utilisateur.");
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
