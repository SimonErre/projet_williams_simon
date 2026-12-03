import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { mockBackendInterceptor } from './interceptors/mock-backend.interceptor';
import { AuthState } from './states/auth.state';
import { FavoritesState } from './core/states/favorites/favorites.state';

import { routes } from './app.routes';
import {
  provideClientHydration,
  withEventReplay,
  withNoIncrementalHydration,
} from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([mockBackendInterceptor])),
    provideStore([AuthState, FavoritesState], withNgxsStoragePlugin({ keys: ['auth', 'favorites'] })),
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
  ],
};
