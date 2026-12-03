import { Component, computed, inject, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../core/shopify/catalog.service';
import { Product } from '../../core/shopify/types';
import { PageShell } from '../../layout/page-shell/page-shell';
import { ProductTile } from '../../ui/product-tile/product-tile';

type View = 'all' | 'featured' | 'sale' | 'categories';

const VIEWS: { id: View; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'featured', label: 'Featured' },
  { id: 'sale', label: 'Sale' },
  { id: 'categories', label: 'Categories' },
];

/** Plural category names from each product's subtitle ("LS Printed Jersey Top" → "Printed Jersey Tops"). */
function categoryOf(p: Product): string {
  const sub = (p.subtitle ?? '').toLowerCase();
  if (sub.includes('knit')) return 'Knitwear';
  if (sub.includes('jersey')) return 'Printed Jersey Tops';
  return 'Other';
}

@Component({
  selector: 'app-shop',
  imports: [PageShell, ProductTile],
  template: `
    <app-page-shell>
      <div class="xs-page shop">
        <header class="xs-box xs-title head">
          <h1>{{ heading() }}</h1>
          <div class="xs-meta">
            <span>{{ countLabel() }}</span>
            <span>Designed &amp; made in London</span>
          </div>
        </header>

        <nav class="filters" aria-label="Filter products">
          @for (v of views; track v.id) {
            <button
              type="button"
              class="xs-btn"
              [id]="v.id === 'all' ? null : v.id"
              [class.on]="view() === v.id"
              [attr.aria-pressed]="view() === v.id"
              (click)="show(v.id)"
            >
              {{ v.label }}
            </button>
          }
        </nav>

        @if (products.hasValue()) {
          @if (view() === 'categories') {
            @for (group of groups(); track group.name) {
              <section class="xs-section group" [attr.aria-labelledby]="'cat-' + $index">
                <h2 class="xs-label" [id]="'cat-' + $index">{{ group.name }}</h2>
                <ul class="grid" role="list">
                  @for (p of group.items; track p.id) {
                    <li><app-product-tile [product]="p" /></li>
                  }
                </ul>
              </section>
            }
          } @else if (visible().length) {
            <ul class="grid" role="list">
              @for (p of visible(); track p.id) {
                <li><app-product-tile [product]="p" /></li>
              }
            </ul>
          } @else {
            <div class="xs-box xs-text empty" role="status">
              <p>Nothing on sale right now. Check back at the end of the season.</p>
              <button type="button" class="xs-btn" (click)="show('all')">See everything</button>
            </div>
          }
        } @else if (products.error()) {
          <p class="xs-box xs-text" role="alert">The shop couldn't load. Please refresh the page.</p>
        } @else {
          <p class="xs-box xs-text" role="status">Loading…</p>
        }
      </div>
    </app-page-shell>
  `,
  styles: `
    .shop { justify-items: center; text-align: center; }
    .head { width: min(760px, 100%); }
    .head .xs-meta { justify-content: center; gap: 2em; }
    .filters { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .filters .on { background: rgb(96 96 96); color: #fff; }
    .group { justify-items: center; width: 100%; }
    .grid {
      list-style: none; margin: 0; padding: 0; width: 100%;
      display: grid; justify-content: center; text-align: left;
      gap: clamp(24px, 3vw, 44px) clamp(16px, 2.4vw, 36px);
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 300px));
    }
    .empty { display: grid; gap: 16px; justify-items: center; max-width: 560px; }
  `,
})
export class Shop {
  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly fragment = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });

  protected readonly views = VIEWS;
  protected readonly products = resource({ loader: () => this.catalog.products(100) });

  /** Deep links from the landing menu (/shop#sale) pick the view; buttons update the URL. */
  protected readonly view = linkedSignal<View>(() => {
    const f = this.fragment();
    return VIEWS.some((v) => v.id === f) ? (f as View) : 'all';
  });

  protected readonly visible = computed(() => {
    const all = this.products.value() ?? [];
    switch (this.view()) {
      case 'featured':
        return all.filter((p) => p.tags.includes('featured'));
      case 'sale':
        return all.filter((p) => p.tags.includes('sale'));
      default:
        return all;
    }
  });

  protected readonly groups = computed(() => {
    const map = new Map<string, Product[]>();
    for (const p of this.products.value() ?? []) {
      const key = categoryOf(p);
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return [...map].map(([name, items]) => ({ name, items }));
  });

  protected readonly heading = computed(
    () => VIEWS.find((v) => v.id === this.view())?.label ?? 'Everything',
  );

  protected readonly countLabel = computed(() => {
    const n = this.view() === 'categories' ? (this.products.value()?.length ?? 0) : this.visible().length;
    return `${n} ${n === 1 ? 'piece' : 'pieces'}`;
  });

  show(view: View): void {
    this.view.set(view);
    void this.router.navigate([], {
      fragment: view === 'all' ? undefined : view,
      replaceUrl: true,
      preserveFragment: false,
    });
  }
}
