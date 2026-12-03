import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { MoneyPipe } from '../../core/money.pipe';

@Component({
  selector: 'app-cart-drawer',
  imports: [MoneyPipe, RouterLink],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.scss',
  host: {
    '[class.open]': 'cart.isOpen()',
    '(document:keydown.escape)': 'cart.close()',
  },
})
export class CartDrawer {
  protected readonly cart = inject(CartService);
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private opener: HTMLElement | null = null;

  constructor() {
    // Focus moves into the bag when it opens and back to whatever opened it when it closes.
    effect(() => {
      if (this.cart.isOpen()) {
        this.opener = document.activeElement as HTMLElement | null;
        queueMicrotask(() => this.closeBtn()?.nativeElement.focus());
      } else if (this.opener) {
        this.opener.focus?.();
        this.opener = null;
      }
    });
  }
}
