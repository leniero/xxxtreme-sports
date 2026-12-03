import { Component, OnDestroy, OnInit, afterNextRender, inject, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { BottleCursor } from '../../motion/bottle-cursor/bottle-cursor';
import { PatternBackground } from '../../motion/pattern-background/pattern-background';

/**
 * Shared frame for every inner page (shop, product, about, media, club, contact):
 * shuffling motif background, bottle cursor, grey top bar and the glowing logo.
 * Any scroll or wheel anywhere on the page reshuffles the background.
 */
@Component({
  selector: 'app-page-shell',
  imports: [RouterLink, RouterLinkActive, PatternBackground, BottleCursor],
  template: `
    <app-pattern-background />
    <app-bottle-cursor />

    <header class="top-bar">
      <a routerLink="/" class="wordmark">XXXtreme Sports</a>
      <nav class="bar-nav" aria-label="Site">
        @for (item of nav; track item.path) {
          <a
            class="bar-link"
            [routerLink]="item.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            ariaCurrentWhenActive="page"
            >{{ item.label }}</a
          >
        }
        <button type="button" class="bar-link bag" (click)="cart.toggle()">Bag ({{ cart.count() }})</button>
      </nav>
    </header>

    <a routerLink="/" class="brand-logo" aria-label="XXXtreme Sports home">
      <img class="logo-glow" src="products/shared/logo_glow.png" alt="" aria-hidden="true" />
      <img class="logo-mark" src="products/shared/logo.png" alt="" width="400" height="433" />
    </a>

    <ng-content />
  `,
  styles: `
    :host { display: block; position: relative; min-height: 100svh; font-family: var(--font-item); color: #000; }

    .top-bar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 40;
      height: var(--top-bar-h);
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 0 clamp(14px, 2vw, 28px);
      background: rgb(96 96 96);
    }
    .wordmark, .bar-link {
      border: 0; background: none; padding: 0;
      color: #f6f6f6; font: 500 12px/1 var(--font-item);
      letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; white-space: nowrap;
      cursor: pointer;
    }
    .wordmark { font-weight: 700; }
    .bar-nav { display: flex; align-items: center; gap: clamp(12px, 1.6vw, 24px); overflow-x: auto; scrollbar-width: none; }
    .bar-link:hover, .bar-link:focus-visible, .wordmark:hover, .wordmark:focus-visible, .bar-link.active {
      color: #fff; text-decoration: underline; text-underline-offset: 4px;
    }
    .wordmark:focus-visible, .bar-link:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
    .brand-logo:focus-visible { outline: 2px solid #000; outline-offset: 4px; }

    /* Home button: pinned under the bar so it can be clicked from anywhere on the page. */
    .brand-logo {
      position: fixed; z-index: 45;
      top: calc(var(--top-bar-h) + clamp(16px, 3.15svh, 34px));
      right: clamp(20px, 4.16vw, 80px);
      width: clamp(78px, 7.8vw, 150px);
    }
    .logo-glow { position: absolute; inset: -18%; width: 136%; height: 136%; object-fit: contain; opacity: 0.92; pointer-events: none; }
    .logo-mark { position: relative; display: block; width: 100%; height: auto; }

    @media (max-width: 700px) {
      .wordmark { display: none; }
      .top-bar { justify-content: center; padding: 6px 10px; }
      .bar-nav { flex-wrap: wrap; justify-content: center; gap: 8px 14px; overflow: visible; }
      .bar-link { font-size: 11px; padding: 4px 0; }
      /* Phones: the home button sits inside the bar, on the left, so it never covers content. */
      .top-bar { padding-left: 58px; }
      .brand-logo { width: 38px; top: calc((var(--top-bar-h) - 41px) / 2); left: 12px; right: auto; z-index: 46; }
      .logo-glow { inset: -12%; width: 124%; height: 124%; }
    }
  `,
})
export class PageShell implements OnInit, OnDestroy {
  protected readonly cart = inject(CartService);
  private readonly pattern = viewChild(PatternBackground);

  protected readonly nav = [
    { label: 'Shop', path: '/shop', exact: false },
    { label: 'Collections', path: '/collections', exact: true },
    { label: 'About', path: '/about', exact: false },
    { label: 'Media', path: '/media', exact: true },
    { label: 'The Club', path: '/club', exact: true },
    { label: 'Contact', path: '/contact', exact: true },
  ];

  private readonly reshuffle = () => this.pattern()?.shuffle();

  constructor() {
    // Deep links from the landing menu (/club#events, /shop#categories…): the router scrolls
    // before a lazy page has drawn, so jump to the section once this page is on screen.
    afterNextRender(() => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    });
  }

  ngOnInit(): void {
    window.addEventListener('wheel', this.reshuffle, { passive: true });
    // scroll does not bubble; capture catches window and inner scrollers (e.g. the product gallery)
    window.addEventListener('scroll', this.reshuffle, { passive: true, capture: true });
  }

  ngOnDestroy(): void {
    window.removeEventListener('wheel', this.reshuffle);
    window.removeEventListener('scroll', this.reshuffle, { capture: true });
  }
}
