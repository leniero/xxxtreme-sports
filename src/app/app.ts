import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CartDrawer } from './layout/cart-drawer/cart-drawer';

/**
 * The landing page draws its own navigation; every inner page wraps itself in
 * <app-page-shell>, which provides the grey top bar, logo, pattern background and cursor.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CartDrawer],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    <app-cart-drawer />
  `,
})
export class App {}
