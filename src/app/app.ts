import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadStatus } from './layout/load-status/load-status';
import { ToastOutlet } from './layout/toast/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoadStatus, ToastOutlet],
  template: `
    <router-outlet />
    <app-load-status />
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
