import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOOKBOOK, RECOGNITION, SITE } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';

@Component({
  selector: 'app-about',
  imports: [PageShell, RouterLink],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>About the brand</h1>
          <div class="xs-meta"><span>XXXtremeSports</span><span>London · Est. 2023</span></div>
        </header>

        <div class="split">
          <div class="xs-box xs-text">
            <p>
              XXXtremeSports is a fashion label founded and designed by Omar Esaadi. Developed as his graduate
              collection in 2023, the collection is an accumulation of Esaadi's interests, aesthetics and
              philosophies into a ready-to-wear proposal.
            </p>
            <p>
              Through the lens of sportswear and customised textiles, Esaadi communicates larger narratives around
              culture, identity, community and self-expression. Narrative-driven prints draw on references across the
              Pan-Arab region, Queer communities and youth-led aesthetics, and every piece is designed and developed
              in-house and locally in London.
            </p>
          </div>
          <figure class="xs-box photo">
            <img [src]="hero.src" [alt]="hero.alt" [width]="hero.w" [height]="hero.h" />
          </figure>
        </div>

        <section class="xs-section" aria-labelledby="recognition-h">
          <h2 class="xs-label" id="recognition-h">Recognition</h2>
          <ul class="xs-grid plain" role="list">
            @for (r of recognition; track r.name) {
              <li class="xs-card">
                <h3>{{ r.name }}</h3>
                <p>{{ r.note }}</p>
              </li>
            }
          </ul>
        </section>

        <nav class="xs-row" aria-label="More about XXXtremeSports">
          <a class="xs-btn" routerLink="/about/designer">About the designer</a>
          <a class="xs-btn" routerLink="/media">Media</a>
          <a class="xs-btn" [href]="site.instagram.url" target="_blank" rel="noopener">
            {{ site.instagram.handle }}<span class="visually-hidden"> on Instagram (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </app-page-shell>
  `,
  styles: `
    .split { display: grid; gap: clamp(20px, 3vw, 32px); grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start; }
    .photo { margin: 0; padding: 10px; }
    .photo img { display: block; width: 100%; height: auto; }
    .plain { list-style: none; margin: 0; padding: 0; }
    @media (max-width: 800px) { .split { grid-template-columns: 1fr; } }
  `,
})
export class About {
  protected readonly site = SITE;
  protected readonly recognition = RECOGNITION;
  protected readonly hero = LOOKBOOK[0];
}
