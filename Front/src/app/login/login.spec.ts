import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { Login } from './login';
import { AuthState } from '../states/auth.state';
import { Logout } from '../states/auth.actions';

describe('Login Component (Exercice 05 - NGXS)', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let store: Store;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        provideStore([AuthState]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { queryParams: {} },
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    store.dispatch(new Logout());

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('devrait créer le composant de connexion', () => {
    expect(component).toBeTruthy();
  });

  it('devrait pré-remplir les champs avec fillDemoAccount', () => {
    component.fillDemoAccount('admin');
    expect(component.nom()).toBe('Super Admin');
    expect(component.email()).toBe('admin@cnam.fr');
    expect(component.role()).toBe('Administrateur');
  });

  it("devrait dispatcher l'action Login dans le store NGXS lors de onSubmit()", () => {
    component.nom.set('Simon Erre');
    component.email.set('simon@cnam.fr');
    component.role.set('Développeur');

    component.onSubmit();

    expect(component.isAuthenticated()).toBe(true);
    expect(component.username()).toBe('Simon Erre');
    expect(store.selectSnapshot(AuthState.user)).toEqual({
      id: 1,
      nom: 'Simon Erre',
      email: 'simon@cnam.fr',
      role: 'Développeur',
    });
  });

  it("devrait afficher un message d'erreur si le nom ou l'email est vide", () => {
    component.nom.set('');
    component.email.set('');

    component.onSubmit();

    expect(component.errorMessage()).toBe('Veuillez saisir votre nom et votre email.');
    expect(component.isAuthenticated()).toBe(false);
  });

  it("devrait dispatcher Logout et réinitialiser l'état lors de onLogout()", () => {
    component.onQuickLogin({ nom: 'Alice Martin', email: 'alice@cnam.fr', role: 'Utilisateur' });
    expect(component.isAuthenticated()).toBe(true);

    component.onLogout();

    expect(component.isAuthenticated()).toBe(false);
    expect(component.username()).toBeNull();
  });

  it('devrait rediriger vers returnUrl après connexion si présent', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    (component as any).returnUrl = '/pollution';
    (component as any).hasReturnUrl = true;

    component.onQuickLogin({ nom: 'Simon Erre', email: 'simon@cnam.fr' });

    expect(navigateSpy).toHaveBeenCalledWith('/pollution');
  });

  it("devrait refuser la connexion si la liste des utilisateurs est chargée et que l'utilisateur n'existe pas", () => {
    component.existingUsers.set([
      { id: 2, login: 'simon', nom: 'Erre', prenom: 'Simon', email: 'simon.erre@cnam.fr' },
    ]);

    component.fillDemoAccount('admin');
    component.onSubmit();

    expect(component.isAuthenticated()).toBe(false);
    expect(component.errorMessage()).toBe(
      "Impossible de se connecter : cet utilisateur n'existe pas ou a été supprimé.",
    );
  });

  it("devrait résoudre l'ID réel de l'utilisateur lors d'une connexion valide avec liste chargée", () => {
    component.existingUsers.set([
      { id: 2, login: 'simon', nom: 'Erre', prenom: 'Simon', email: 'simon.erre@cnam.fr' },
    ]);

    component.fillDemoAccount('simon');
    component.onSubmit();

    expect(component.isAuthenticated()).toBe(true);
    expect(store.selectSnapshot(AuthState.user)?.id).toBe(2);
    expect(component.errorMessage()).toBeNull();
  });
});
