import {
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { CartService } from '../../core/cart/cart.service';
import { BottleCursor } from '../../motion/bottle-cursor/bottle-cursor';
import { PatternBackground } from '../../motion/pattern-background/pattern-background';

/**
 * Shared frame for every inner page (shop, product, about, media, club, contact):
 * shuffling motif background, bottle cursor, grey top bar and the glowing logo (home button).
 * Any scroll or wheel anywhere on the page reshuffles the background.
 *
 * Phones: the bar is one row — logo (home), Bag, Menu — and Menu opens a full-screen list
 * with big links instead of squeezing seven tiny links into the bar.
 */
@Component({
  selector: 'app-page-shell',
  imports: [RouterLink, RouterLinkActive, PatternBackground, BottleCursor],
  host: { '(document:keydown.escape)': 'closeMenu(true)' },
  template: `
    <app-pattern-background />
    <app-bottle-cursor />

    <header class="top-bar">
      <a routerLink="/" class="wordmark">XXXtreme Sports</a>
      <nav id="site-menu" class="bar-nav" [class.open]="menuOpen()" aria-label="Site">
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
      </nav>
      <div class="bar-actions">
        <button type="button" class="bar-link bag" (click)="cart.toggle()">Bag ({{ cart.count() }})</button>
        <button
          #menuButton
          type="button"
          class="bar-link menu-btn"
          aria-controls="site-menu"
          [attr.aria-expanded]="menuOpen()"
          (click)="toggleMenu()"
        >
          {{ menuOpen() ? 'Close' : 'Menu' }}
        </button>
      </div>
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
      display: flex; align-items: center; gap: clamp(12px, 1.6vw, 24px);
      padding: 0 clamp(14px, 2vw, 28px);
      background: rgb(96 96 96);
    }
    .wordmark, .bar-link {
      border: 0; background: none; padding: 0;
      color: #f6f6f6; font: 500 12px/1 var(--font-item);
      letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; white-space: nowrap;
      cursor: pointer;
    }
    .wordmark { font-weight: 700; margin-right: auto; }
    .bar-nav { display: flex; align-items: center; gap: clamp(12px, 1.6vw, 24px); }
    .bar-actions { display: flex; align-items: center; gap: 16px; }
    .menu-btn { display: none; }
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
    .logo-white { display: none; }

    @media (max-width: 760px) {
      .wordmark { display: none; }
      .top-bar { padding: 0 14px 0 76px; gap: 0; justify-content: flex-end; }
      .bar-actions { gap: 6px; }
      .bar-actions .bar-link {
        min-height: 44px; padding: 0 12px; font-size: 15px; font-weight: 600;
        display: inline-flex; align-items: center;
      }
      .menu-btn { border: 2px solid #f6f6f6 !important; }

      /* Full-screen menu under the bar */
      .bar-nav {
        position: fixed; inset: var(--top-bar-h) 0 0 0; z-index: 39;
        display: none; flex-direction: column; align-items: stretch; gap: 0;
        padding: 12px 18px 32px; overflow-y: auto;
        background: rgb(96 96 96 / 0.97);
      }
      .bar-nav.open { display: flex; }
      .bar-nav .bar-link {
        padding: 18px 4px; font-size: 26px; font-weight: 500; letter-spacing: 0.04em;
        border-bottom: 1px solid rgb(255 255 255 / 0.25);
      }

      /* Phones: the home button sits inside the bar, on the left. */
      .brand-logo { width: 46px; top: calc((var(--top-bar-h) - 50px) / 2); left: 14px; right: auto; z-index: 46; }
      .brand-logo:focus-visible { outline-color: #fff; }
      /* On the grey bar: the white logo, no glow. */
      .logo-glow, .logo-mark { display: none; }
      .logo-white { display: block; width: 100%; height: auto; }
    }
  `,
})
export class PageShell implements OnInit, OnDestroy {
  protected readonly cart = inject(CartService);
  private readonly pattern = viewChild(PatternBackground);
  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  protected readonly menuOpen = signal(false);

  protected readonly nav = [
    { label: 'Shop', path: '/shop', exact: false },
    { label: 'Collections', path: '/collections', exact: true },
    { label: 'About', path: '/about', exact: true },
    { label: 'Designer', path: '/about/designer', exact: true },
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

    // Close the phone menu whenever we navigate away.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationStart),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.menuOpen.set(false));

    // Lock page scroll behind the open phone menu.
    effect(() => {
      document.documentElement.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
    if (this.menuOpen()) {
      queueMicrotask(() => document.querySelector<HTMLElement>('#site-menu .bar-link')?.focus());
    }
  }

  closeMenu(returnFocus = false): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    if (returnFocus) this.menuButton()?.nativeElement.focus();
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
    document.documentElement.style.overflow = '';
  }
}
