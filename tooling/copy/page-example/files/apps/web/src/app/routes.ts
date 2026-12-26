/** The addresses of the pages. A new one goes into ROUTES of the recorder too. */
import type { Routes } from '@angular/router';
import { App } from './app';
import { RequestsPage } from './requests/requests-page';

/** Which page each address shows. */
export const routes: Routes = [
  { path: '', component: App },
  { path: 'requests', component: RequestsPage },
];
