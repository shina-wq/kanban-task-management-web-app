import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

// The app runs without zone.js, so the tests do too.
setupZonelessTestEnv();

// jsdom has no <dialog> methods yet; the Modal component opens its dialog with showModal().
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
