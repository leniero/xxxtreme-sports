import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RECOGNITION, SITE } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';

@Component({
  selector: 'app-club',
  imports: [PageShell, RouterLink],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>The Club</h1>
          <div class="xs-meta"><span>Community · Culture · Sport</span></div>
        </header>

        <div class="xs-box xs-text narrow">
          <p>
            The Club is where XXXtremeSports lives outside the garments: the people who wear it, the stories behind
            the prints, and the nights, runs and projects that bring the community together.
          </p>
        </div>

        <nav class="jump" aria-label="Club sections">
          <a class="xs-btn" routerLink="." fragment="dress-2-impress">Dress 2 impress</a>
          <a class="xs-btn" routerLink="." fragment="articles">Articles</a>
          <a class="xs-btn" routerLink="." fragment="events">Events</a>
          <a class="xs-btn" routerLink="." fragment="special-projects">Special projects</a>
        </nav>

        <section id="dress-2-impress" class="xs-section" aria-labelledby="d2i-h">
          <h2 class="xs-label" id="d2i-h">Dress 2 impress</h2>
          <div class="xs-box xs-text narrow">
            <p>
              Wear XXXtremeSports your way, to the gym, the club or the corner shop. Tag
              <a [href]="site.instagram.url" target="_blank" rel="noopener">{{ site.instagram.handle }}<span class="visually-hidden"> (opens in a new tab)</span></a>
              and our favourite looks get featured here.
            </p>
          </div>
        </section>

        <section id="articles" class="xs-section" aria-labelledby="articles-h">
          <h2 class="xs-label" id="articles-h">Articles</h2>
          <ul class="xs-grid plain" role="list">
            @for (r of articles; track r.name) {
              <li class="xs-card">
                <h3>{{ r.name }}</h3>
                <p>{{ r.note }}</p>
              </li>
            }
          </ul>
        </section>

        <section id="events" class="xs-section" aria-labelledby="events-h">
          <h2 class="xs-label" id="events-h">Events</h2>
          <div class="xs-box xs-text narrow">
            <p>No events announced right now. Launch parties, runs and club nights are posted on Instagram first.</p>
          </div>
        </section>

        <section id="special-projects" class="xs-section" aria-labelledby="projects-h">
          <h2 class="xs-label" id="projects-h">Special projects</h2>
          <div class="xs-grid">
            <a class="xs-card" routerLink="/collections" fragment="special-collections">
              <h3>Leandro Niero × XXXtremeSports</h3>
              <p>Prints and garments translated into moving image and interactive digital worlds.</p>
            </a>
            <a class="xs-card" routerLink="/media">
              <h3>Research archive</h3>
              <p>The boards, print panels and knit developments behind the collection.</p>
            </a>
          </div>
        </section>
      </div>
    </app-page-shell>
  `,
  styles: `
    .narrow { max-width: 760px; }
    .jump { display: flex; flex-wrap: wrap; gap: 12px; }
    .plain { list-style: none; margin: 0; padding: 0; }
    .xs-text a { color: #000; font-weight: 600; }
  `,
})
export class Club {
  protected readonly site = SITE;
  protected readonly articles = RECOGNITION;
}
