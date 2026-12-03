export interface UserProfile {
  id: number;
  email: string;
  nom: string;
  role: string;
}

export interface AuthStateModel {
  user: UserProfile | null;
  isAuthenticated: boolean;
}

export class Login {
  static readonly type = '[Auth] Login';
  constructor(public payload: { email: string; nom: string; role?: string; id?: number }) {}
}

export class Logout {
  static readonly type = '[Auth] Logout';
}
