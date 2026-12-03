import { User } from '../models/user.model';
import { UserProfile } from './auth.actions';

/**
 * Vérifie si un profil stocké dans le Store NGXS correspond à un utilisateur retourné par l'API.
 */
export function isSameUser(profile: UserProfile | null | undefined, dbUser: User): boolean {
  if (!profile) {
    return false;
  }

  const profileEmail = profile.email?.trim().toLowerCase();
  const dbEmail = dbUser.email?.trim().toLowerCase();
  if (profileEmail && dbEmail && profileEmail === dbEmail) {
    return true;
  }

  const profileNom = profile.nom?.trim().toLowerCase();
  const fullName = `${dbUser.prenom ?? ''} ${dbUser.nom ?? ''}`.trim().toLowerCase();
  const reversedName = `${dbUser.nom ?? ''} ${dbUser.prenom ?? ''}`.trim().toLowerCase();
  const dbLogin = dbUser.login?.trim().toLowerCase();
  const dbLastName = dbUser.nom?.trim().toLowerCase();

  if (
    profileNom &&
    (profileNom === fullName ||
      profileNom === reversedName ||
      (dbLastName && profileNom === dbLastName) ||
      (dbLogin && profileNom === dbLogin))
  ) {
    return true;
  }

  if (profile.id !== undefined && profile.id !== null && dbUser.id === profile.id) {
    if (!profileEmail || !dbEmail) {
      return true;
    }
  }

  return false;
}

/**
 * Recherche un utilisateur existant dans la liste API à partir des critères saisis ou pré-remplis.
 */
export function findMatchingDbUser(
  users: User[],
  criteria: { id?: number; email?: string; nom?: string },
): User | undefined {
  const email = criteria.email?.trim().toLowerCase();
  const nom = criteria.nom?.trim().toLowerCase();

  if (email) {
    const byEmail = users.find((u) => u.email?.trim().toLowerCase() === email);
    if (byEmail) {
      return byEmail;
    }
  }

  if (nom) {
    const byNameOrLogin = users.find((u) => {
      const fullName = `${u.prenom ?? ''} ${u.nom ?? ''}`.trim().toLowerCase();
      const reversedName = `${u.nom ?? ''} ${u.prenom ?? ''}`.trim().toLowerCase();
      return (
        u.login?.trim().toLowerCase() === nom ||
        fullName === nom ||
        reversedName === nom ||
        u.nom?.trim().toLowerCase() === nom
      );
    });
    if (byNameOrLogin) {
      return byNameOrLogin;
    }
  }

  if (criteria.id !== undefined && criteria.id !== null && !email) {
    return users.find((u) => u.id === criteria.id);
  }

  return undefined;
}
