import { Component, OnDestroy, OnInit, afterNextRender, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { BottleCursor } from '../../motion/bottle-cursor/bottle-cursor';
import { PatternBackground } from '../../motion/pattern-background/pattern-background';

/**
 * Shared frame for every inner page (shop, product, about, media, club, contact):
 * shuffling motif background, bottle cursor, the plain grey top bar (Bag only) and the
 * glowing logo, which is the way back home. Any scroll or wheel reshuffles the background.
 */
@Component({
  selector: 'app-page-shell',
  imports: [RouterLink, PatternBackground, BottleCursor],
  template: `
    <app-pattern-background />
    <app-bottle-cursor />

    <header class="top-bar">
      <button type="button" class="bag" (click)="cart.toggle()">Bag ({{ cart.count() }})</button>
    </header>

    <a routerLink="/" class="brand-logo" aria-label="XXXtreme Sports home">
      <img class="logo-glow" src="products/shared/logo_glow.png" alt="" aria-hidden="true" />
      <img class="logo-mark" src="products/shared/logo.png" alt="" width="400" height="433" />
      <img class="logo-white" src="landing/logo_head_white.png" alt="" width="500" height="542" />
    </a>

    <ng-content />
  `,
  styles: `
    :host { display: block; position: relative; min-height: 100svh; font-family: var(--font-item); color: #000; }

    .top-bar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 40;
      height: var(--top-bar-h);
      display: flex; align-items: center; justify-content: flex-end;
      padding: 0 clamp(14px, 2vw, 28px);
      background: rgb(96 96 96);
    }
    .bag {
      border: 0; background: none; padding: 0;
      color: #f6f6f6; font: 500 12px/1 var(--font-item);
      letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;
      cursor: pointer;
    }
    .bag:hover, .bag:focus-visible { color: #fff; text-decoration: underline; text-underline-offset: 4px; }
    .bag:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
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
    .logo-white { display: none; }

    @media (max-width: 760px) {
      .top-bar { padding: 0 14px; }
      .bag {
        min-height: 44px; padding: 0 12px; font-size: 15px; font-weight: 600;
        display: inline-flex; align-items: center;
      }

      /* Phones: the home button sits inside the bar, on the left, in white. */
      .brand-logo { width: 46px; top: calc((var(--top-bar-h) - 50px) / 2); left: 14px; right: auto; z-index: 46; }
      .brand-logo:focus-visible { outline-color: #fff; }
      .logo-glow, .logo-mark { display: none; }
      .logo-white { display: block; width: 100%; height: auto; }
    }
  `,
})
export class PageShell implements OnInit, OnDestroy {
  protected readonly cart = inject(CartService);
  private readonly pattern = viewChild(PatternBackground);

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
    // Browser chrome (Android/Chrome) matches the grey bar on inner pages.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#606060');
    window.addEventListener('wheel', this.reshuffle, { passive: true });
    // scroll does not bubble; capture catches window and inner scrollers (e.g. the product gallery)
    window.addEventListener('scroll', this.reshuffle, { passive: true, capture: true });
  }

  ngOnDestroy(): void {
    window.removeEventListener('wheel', this.reshuffle);
    window.removeEventListener('scroll', this.reshuffle, { capture: true });
  }
}
