import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/shopify/catalog.service';
import { ARCHIVE, RESEARCH } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';
import { MediaGallery } from '../../ui/media-gallery/media-gallery';
import { ProductTile } from '../../ui/product-tile/product-tile';

@Component({
  selector: 'app-collections',
  imports: [PageShell, ProductTile, MediaGallery, RouterLink],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>Collections</h1>
          <div class="xs-meta"><span>Current season · Archive · Specials</span></div>
        </header>

        <nav class="jump" aria-label="Collections on this page">
          <a class="xs-btn" routerLink="." fragment="current-season">Current season</a>
          <a class="xs-btn" routerLink="." fragment="collection-page">Team Prints</a>
          <a class="xs-btn" routerLink="." fragment="archive">Archive</a>
          <a class="xs-btn" routerLink="." fragment="special-collections">Special collections</a>
        </nav>

        <section id="current-season" class="xs-section" aria-labelledby="current-h">
          <h2 class="xs-label" id="current-h">Current season</h2>
          <div class="xs-box xs-text narrow">
            <p>Every piece currently available, from the knitted Power (Tank) Top to the full series of Team printed jerseys.</p>
          </div>
          @if (products.hasValue()) {
            <ul class="grid" role="list">
              @for (p of products.value(); track p.id) {
                <li><app-product-tile [product]="p" /></li>
              }
            </ul>
          } @else if (products.error()) {
            <p class="xs-box xs-text" role="alert">The collection couldn't load. Please refresh the page.</p>
          } @else {
            <p class="xs-box xs-text" role="status">Loading…</p>
          }
        </section>

        <section id="collection-page" class="xs-section" aria-labelledby="prints-h">
          <h2 class="xs-label" id="prints-h">Team Prints</h2>
          <div class="xs-box xs-text narrow">
            <p>
              A series of narrative-driven prints designed by Omar Esaadi. Drawing from cultural references across the
              Pan-Arab region, Queer communities and youth-led aesthetics, the prints bring culturally relevant
              storytelling and artistry into functional, reliable sportswear staples.
            </p>
            <p>Tight-fitted long-sleeve jerseys in heavyweight matte Lycra, designed and developed in-house and locally in London.</p>
          </div>
          <app-media-gallery [images]="research" minWidth="320px" />
          <div class="xs-row"><a class="xs-btn" routerLink="/shop">Shop the collection</a></div>
        </section>

        <section id="archive" class="xs-section" aria-labelledby="archive-h">
          <h2 class="xs-label" id="archive-h">Archive · Graduate collection, 2023</h2>
          <div class="xs-box xs-text narrow">
            <p>
              XXXtremeSports began as Omar Esaadi's graduate collection in 2023: an accumulation of his interests,
              aesthetics and philosophies, proposed as ready-to-wear. Knitted sock-shoes, moulded soles and the first
              knit tank developments.
            </p>
          </div>
          <app-media-gallery [images]="archive" />
        </section>

        <section id="special-collections" class="xs-section" aria-labelledby="special-h">
          <h2 class="xs-label" id="special-h">Special collections</h2>
          <div class="xs-grid">
            <article class="xs-card">
              <h3>Leandro Niero × XXXtremeSports</h3>
              <p>A collaboration translating the label's prints and garments into moving image and interactive digital worlds.</p>
            </article>
            <article class="xs-card">
              <h3>Next drop</h3>
              <p>New special collections are announced on Instagram first. Join The Club to hear about them.</p>
              <a class="xs-btn small" routerLink="/club">The Club</a>
            </article>
          </div>
        </section>
      </div>
    </app-page-shell>
  `,
  styles: `
    .jump { display: flex; flex-wrap: wrap; gap: 12px; }
    .narrow { max-width: 760px; }
    .grid {
      list-style: none; margin: 0; padding: 0;
      display: grid; justify-content: center;
      gap: clamp(24px, 3vw, 44px) clamp(16px, 2.4vw, 36px);
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 300px));
    }
    .small { min-height: 42px; justify-self: start; font-size: 16px; }
  `,
})
export class Collections {
  private readonly catalog = inject(CatalogService);
  protected readonly products = resource({ loader: () => this.catalog.products(100) });
  protected readonly archive = ARCHIVE;
  protected readonly research = RESEARCH;
}
