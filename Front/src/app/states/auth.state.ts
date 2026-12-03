import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { AuthStateModel, Login, Logout, UserProfile } from './auth.actions';

export type { AuthStateModel, UserProfile };

@State<AuthStateModel>({
  name: 'auth',
  defaults: {
    user: null,
    isAuthenticated: false,
  },
})
@Injectable()
export class AuthState {
  @Selector()
  static user(state: AuthStateModel): UserProfile | null {
    return state.user;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return state.isAuthenticated;
  }

  @Selector()
  static username(state: AuthStateModel): string | null {
    return state.user ? state.user.nom : null;
  }

  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, action: Login): void {
    const user: UserProfile = {
      id: action.payload.id ?? 1,
      email: action.payload.email,
      nom: action.payload.nom,
      role: action.payload.role ?? 'Utilisateur',
    };

    ctx.patchState({
      user,
      isAuthenticated: true,
    });
  }

  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>): void {
    ctx.patchState({
      user: null,
      isAuthenticated: false,
    });
  }
}
