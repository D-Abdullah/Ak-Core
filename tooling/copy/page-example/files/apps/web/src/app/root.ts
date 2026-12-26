/** The root of the application once it has more than one page: it only shows the page of the address. */
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Takes the place of the first page as the root component. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class Root {}
