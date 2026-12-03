import { Component } from '@angular/core';
import { ARCHIVE, LOOKBOOK, RECOGNITION, RESEARCH } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';
import { MediaGallery } from '../../ui/media-gallery/media-gallery';

@Component({
  selector: 'app-media',
  imports: [PageShell, MediaGallery],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>Media</h1>
          <div class="xs-meta"><span>Lookbook · Process · Press</span></div>
        </header>

        <section class="xs-section" aria-labelledby="lookbook-h">
          <h2 class="xs-label" id="lookbook-h">Lookbook</h2>
          <app-media-gallery [images]="lookbook" />
        </section>

        <section class="xs-section" aria-labelledby="research-h">
          <h2 class="xs-label" id="research-h">Research &amp; print development</h2>
          <app-media-gallery [images]="research" minWidth="320px" />
        </section>

        <section class="xs-section" aria-labelledby="archive-h">
          <h2 class="xs-label" id="archive-h">Footwear &amp; knit, 2023</h2>
          <app-media-gallery [images]="archive" />
        </section>

        <section class="xs-section" aria-labelledby="press-h">
          <h2 class="xs-label" id="press-h">Press</h2>
          <ul class="xs-grid plain" role="list">
            @for (r of press; track r.name) {
              <li class="xs-card">
                <h3>{{ r.name }}</h3>
                <p>{{ r.note }}</p>
              </li>
            }
          </ul>
        </section>
      </div>
    </app-page-shell>
  `,
  styles: `.plain { list-style: none; margin: 0; padding: 0; }`,
})
export class Media {
  protected readonly lookbook = LOOKBOOK;
  protected readonly research = RESEARCH;
  protected readonly archive = ARCHIVE;
  protected readonly press = RECOGNITION;
}
