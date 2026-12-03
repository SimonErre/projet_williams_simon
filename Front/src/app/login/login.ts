import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from '../states/auth.state';
import { Login as LoginAction, Logout } from '../states/auth.actions';
import { findMatchingDbUser, isSameUser } from '../states/auth.utils';
import { UserService } from '../services/user.service';
import { User } from '../models/user.model';

const DEMO_PRESETS: Record<string, { id: number; nom: string; email: string; role: string }> = {
  admin: { id: 1, nom: 'Super Admin', email: 'admin@cnam.fr', role: 'Administrateur' },
  simon: { id: 2, nom: 'Simon Erre', email: 'simon.erre@cnam.fr', role: 'Développeur' },
  alice: { id: 3, nom: 'Alice Dupont', email: 'alice.dupont@cnam.fr', role: 'Utilisateur' },
};

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private userService = inject(UserService, { optional: true });

  readonly isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  readonly username = this.store.selectSignal(AuthState.username);
  readonly currentUser = this.store.selectSignal(AuthState.user);

  existingUsers = signal<User[] | null>(null);
  nom = signal<string>('Simon Erre');
  email = signal<string>('simon.erre@cnam.fr');
  role = signal<string>('Administrateur');
  errorMessage = signal<string | null>(null);
  redirectMessage = signal<string | null>(null);

  private returnUrl = '/pollutions';
  private hasReturnUrl = false;

  ngOnInit(): void {
    const returnUrlParam = this.route.snapshot.queryParams['returnUrl'];
    if (returnUrlParam) {
      this.returnUrl = returnUrlParam;
      this.hasReturnUrl = true;
      this.redirectMessage.set(
        'Cette page est sécurisée par un Guard. Veuillez vous connecter pour continuer.',
      );
    }

    if (this.userService) {
      this.userService.getUsers().subscribe({
        next: (users) => {
          this.existingUsers.set(users);
          const activeProfile = this.currentUser();
          if (
            this.isAuthenticated() &&
            activeProfile &&
            !users.some((u) => isSameUser(activeProfile, u))
          ) {
            this.store.dispatch(new Logout());
          }
        },
        error: () => {
          this.existingUsers.set(null);
        },
      });
    }
  }

  onSubmit(): void {
    const nomVal = this.nom().trim();
    const emailVal = this.email().trim();

    if (!nomVal || !emailVal) {
      this.errorMessage.set('Veuillez saisir votre nom et votre email.');
      return;
    }

    this.dispatchValidatedLogin({
      email: emailVal,
      nom: nomVal,
      role: this.role(),
    });
  }

  onQuickLogin(profile?: { nom: string; email: string; role?: string; id?: number }): void {
    const target = profile ?? {
      nom: this.nom().trim() || 'Simon Erre',
      email: this.email().trim() || 'simon.erre@cnam.fr',
      role: this.role() || 'Administrateur',
    };

    this.nom.set(target.nom);
    this.email.set(target.email);
    if (target.role) {
      this.role.set(target.role);
    }

    this.dispatchValidatedLogin({
      id: target.id,
      email: target.email,
      nom: target.nom,
      role: target.role ?? 'Administrateur',
    });
  }

  onLogout(): void {
    this.store.dispatch(new Logout());
  }

  /**
   * Pré-remplissage rapide pour tester différents profils simulés (NGXS)
   */
  fillDemoAccount(userLogin: string): void {
    const preset = DEMO_PRESETS[userLogin] ?? {
      nom: userLogin,
      email: `${userLogin}@cnam.fr`,
      role: 'Utilisateur',
    };

    this.nom.set(preset.nom);
    this.email.set(preset.email);
    this.role.set(preset.role);
    this.errorMessage.set(null);
  }

  private dispatchValidatedLogin(payload: {
    id?: number;
    email: string;
    nom: string;
    role: string;
  }): void {
    const users = this.existingUsers();
    let resolvedId = payload.id;
    let resolvedEmail = payload.email;
    let resolvedNom = payload.nom;

    if (users !== null) {
      const matched = findMatchingDbUser(users, payload);
      if (!matched) {
        this.errorMessage.set(
          "Impossible de se connecter : cet utilisateur n'existe pas ou a été supprimé.",
        );
        return;
      }
      resolvedId = matched.id;
      resolvedEmail = matched.email;
      resolvedNom = `${matched.prenom} ${matched.nom}`.trim() || payload.nom;
    }

    this.errorMessage.set(null);
    this.store.dispatch(
      new LoginAction({
        id: resolvedId,
        email: resolvedEmail,
        nom: resolvedNom,
        role: payload.role,
      }),
    );

    if (this.hasReturnUrl) {
      this.router.navigateByUrl(this.returnUrl);
    }
  }
}
