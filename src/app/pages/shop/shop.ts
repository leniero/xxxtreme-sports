import { Component, ElementRef, computed, inject, linkedSignal, resource, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/shopify/catalog.service';
import { Money, Product } from '../../core/shopify/types';
import { PageShell } from '../../layout/page-shell/page-shell';

/*
 * SHOP page, ported from the Processing sketch `xxxtreme_shop` (designed at 1920 × 1080).
 * Desktop keeps the sketch's exact positions, scaled to the page width; phones get a stacked layout.
 */

type Cat = 'tops' | 'knits' | 'accessories' | 'bottoms';
type View = 'all' | 'featured' | 'sale' | Cat;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Category {
  id: Cat;
  label: string;
  shape: Box;
  text: Box;
}

/** Full photos open out to this row (design px) and keep their 640 × 960 proportions. */
const CAT_ROW_TOP = 290;
const CAT_ROW_H = 470;
const FULL_W = (CAT_ROW_H * 640) / 960;

const CATEGORIES: Category[] = [
  { id: 'tops', label: 'Tops', shape: { x: 117.9, y: 290.8, w: 286.6, h: 462.6 }, text: { x: 211.6, y: 782.7, w: 110, h: 29.3 } },
  { id: 'knits', label: 'Knits', shape: { x: 467.8, y: 297, w: 311.7, h: 450 }, text: { x: 575.7, y: 782.1, w: 134.1, h: 29.3 } },
  { id: 'accessories', label: 'Accessories', shape: { x: 849.2, y: 315.9, w: 427, h: 405.5 }, text: { x: 938.3, y: 783.2, w: 278.2, h: 29.3 } },
  { id: 'bottoms', label: 'Bottoms', shape: { x: 1335.9, y: 395.5, w: 436.9, h: 314.3 }, text: { x: 1478.4, y: 782.1, w: 181.8, h: 29.3 } },
];

/** Page order from the sketch; products not listed (e.g. new Shopify items) follow after. */
const ORDER = ['team-palestine-i', 'team-palestine-ii', 'power-tank-top', 'team-poppers', 'team-omar'];

/** Shop art (model shot + flat lay) shipped with the design. */
const SHOP_ART: Record<string, string> = {
  'team-palestine-i': 'team_palestine_i',
  'team-palestine-ii': 'team_palestine_ii',
  'power-tank-top': 'power_tank_top',
  'team-poppers': 'team_poppers',
  'team-omar': 'team_omar',
};

function categoryOf(p: Product): Cat {
  const tag = p.tags.find((t): t is Cat => ['tops', 'knits', 'accessories', 'bottoms'].includes(t));
  if (tag) return tag;
  const sub = (p.subtitle ?? '').toLowerCase();
  if (sub.includes('knit')) return 'knits';
  if (/(short|trouser|pant|bottom|legging)/.test(sub)) return 'bottoms';
  if (/(bag|sock|cap|hat|accessor)/.test(sub)) return 'accessories';
  return 'tops';
}

const priceFormat = new Map<string, Intl.NumberFormat>();
function price(m: Money): string {
  const whole = Number(m.amount) % 1 === 0;
  const key = `${m.currencyCode}|${whole}`;
  let f = priceFormat.get(key);
  if (!f) {
    f = new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: m.currencyCode,
      minimumFractionDigits: whole ? 0 : 2,
    });
    priceFormat.set(key, f);
  }
  return f.format(Number(m.amount));
}

@Component({
  selector: 'app-shop',
  imports: [PageShell, RouterLink],
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {
  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly fragment = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });
  private readonly productsHeading = viewChild<ElementRef<HTMLElement>>('allProducts');

  protected readonly categories = CATEGORIES.map((c) => {
    const fx = c.shape.x + c.shape.w / 2 - FULL_W / 2;
    return {
      ...c,
      // CSS custom properties, all in design px
      vars: {
        '--sx': c.shape.x,
        '--sy': c.shape.y,
        '--sw': c.shape.w,
        '--sh': c.shape.h,
        // full photo, relative to the shape box
        '--fx': fx - c.shape.x,
        '--fy': CAT_ROW_TOP - c.shape.y,
        '--fw': FULL_W,
        '--fh': CAT_ROW_H,
        // lettering, relative to the shape box
        '--tx': c.text.x - c.shape.x,
        '--ty': c.text.y - c.shape.y,
        '--tw': c.text.w,
        '--th': c.text.h,
      } as Record<string, number>,
    };
  });

  protected readonly products = resource({ loader: () => this.catalog.products(100) });

  /** /shop#featured, /shop#sale and /shop#tops etc. open that view directly. */
  protected readonly view = linkedSignal<View>(() => {
    const f = this.fragment();
    const views: string[] = ['featured', 'sale', ...CATEGORIES.map((c) => c.id)];
    return f && views.includes(f) ? (f as View) : 'all';
  });

  protected readonly cards = computed(() => {
    const view = this.view();
    const list = [...(this.products.value() ?? [])]
      .filter((p) => {
        if (view === 'all') return true;
        if (view === 'featured') return p.tags.includes('featured');
        if (view === 'sale') return p.tags.includes('sale');
        return categoryOf(p) === view;
      })
      .sort((a, b) => rank(a.handle) - rank(b.handle));

    return list.map((p) => {
      const art = SHOP_ART[p.handle];
      return {
        product: p,
        price: price(p.priceRange.min),
        model: art ? `shop/prod_${art}_model.webp` : (p.images[0]?.url ?? p.featuredImage?.url ?? ''),
        flat: art ? `shop/prod_${art}_flat.webp` : (p.cutout?.url ?? p.featuredImage?.url ?? ''),
      };
    });
  });

  protected readonly viewLabel = computed(() => {
    const v = this.view();
    if (v === 'all') return '';
    return v === 'featured' ? 'Featured' : v === 'sale' ? 'Sale' : CATEGORIES.find((c) => c.id === v)!.label;
  });

  show(view: View, scroll = false): void {
    const next = this.view() === view ? 'all' : view;
    this.view.set(next);
    void this.router.navigate([], { fragment: next === 'all' ? undefined : next, replaceUrl: true });
    if (scroll && next !== 'all') {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.productsHeading()?.nativeElement.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }
}

function rank(handle: string): number {
  const i = ORDER.indexOf(handle);
  return i === -1 ? ORDER.length : i;
}
