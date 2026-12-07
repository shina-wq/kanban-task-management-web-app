import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { apiErrorInterceptor } from './core/interceptors/api-error.interceptor';
import { apiHeadersInterceptor } from './core/interceptors/api-headers.interceptor';
import { ThemeService } from './core/services/theme.service';
import * as boardsEffects from './core/store/boards/boards.effects';
import { boardsFeature } from './core/store/boards/boards.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // to pass route parameters and query parameters directly into component inputs
      withComponentInputBinding(),
      withRouterConfig({
        // some nested routes need parameters defined on their parent route, particularly boardId
        paramsInheritanceStrategy: 'always',
        // If a guard cancels a Back/Forward navigation, put browser history back where it was.
        canceledNavigationResolution: 'computed',
      }),
    ),
    // HttpClient for the boards API. Interceptors run in order on each request:
    // add headers, then turn any error into a user-friendly message.
    provideHttpClient(withInterceptors([apiHeadersInterceptor, apiErrorInterceptor])),
    // NgRx: the global store, with boards as its first feature.
    provideStore(),
    provideState(boardsFeature),
    provideEffects(boardsEffects),
    // Redux DevTools browser extension: full time-travel in dev, read-only in production.
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    // Create the theme service at startup so the saved theme applies on every page.
    provideAppInitializer(() => {
      inject(ThemeService);
    }),
  ],
};
