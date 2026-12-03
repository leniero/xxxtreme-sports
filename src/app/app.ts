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
  styles: `
    .skip-link {
      position: fixed; top: 8px; left: 8px; z-index: 10000;
      padding: 10px 16px; background: #000; color: #fff;
      font: 500 14px 'Helvetica Neue', Helvetica, Arial, sans-serif; text-decoration: none;
      transform: translateY(-200%);
    }
    .skip-link:focus-visible { transform: none; outline: 2px solid #fff; outline-offset: 2px; }
    main:focus { outline: none; }
  `,
})
export class App {}
