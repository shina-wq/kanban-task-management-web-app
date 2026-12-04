import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

// The app runs without zone.js, so the tests do too.
setupZonelessTestEnv();
