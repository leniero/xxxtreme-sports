import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';

interface CvRow {
  years: string;
  place: string;
  role: string;
}

@Component({
  selector: 'app-designer',
  imports: [PageShell, RouterLink],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>Omar Esaadi</h1>
          <div class="xs-meta"><span>Founder &amp; Creative Director</span><span>Dubai · London</span></div>
        </header>

        <div class="split">
          <figure class="xs-box photo">
            <img src="about/omar-esaadi.jpg" alt="Omar Esaadi in the studio wearing a printed jersey sleeve" width="900" height="1200" />
          </figure>
          <div class="xs-box xs-text">
            <p>
              Omar Esaadi is a detail-oriented, multi-hyphenate creative working across design and administrative
              projects for fashion, arts and cultural industries. He has spent five years across his education and
              industry experience supporting independent talent and larger organisations with design, sales,
              marketing, production and logistics.
            </p>
            <p>
              He is the founder and creative director of XXXtremeSports, recognised by platforms such as 3EIB, DAZED,
              The Rage Mag and the Institute of Digital Fashion.
            </p>
            <p>
              Esaadi works collaboratively, with a strong awareness of current markets and the interests of a range of
              communities, and a particular ability to bridge conceptual ideas and pragmatic, tangible outcomes.
            </p>
          </div>
        </div>

        @for (block of cv; track block.title) {
          <section class="xs-section" [attr.aria-labelledby]="block.id">
            <h2 class="xs-label" [id]="block.id">{{ block.title }}</h2>
            <dl class="xs-box cv">
              @for (row of block.rows; track row.place + row.years) {
                <div class="row">
                  <dt>{{ row.years }}</dt>
                  <dd><strong>{{ row.place }}</strong> {{ row.role }}</dd>
                </div>
              }
            </dl>
          </section>
        }

        <nav class="xs-row" aria-label="More">
          <a class="xs-btn" routerLink="/about">About the brand</a>
          <a class="xs-btn" [href]="site.designerSite" target="_blank" rel="noopener">
            omar-esaadi.com<span class="visually-hidden"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </app-page-shell>
  `,
  styles: `
    .split { display: grid; gap: clamp(20px, 3vw, 32px); grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); align-items: start; }
    .photo { margin: 0; padding: 10px; }
    .photo img { display: block; width: 100%; height: auto; }
    .cv { margin: 0; padding: 6px clamp(16px, 1.4vw, 22px); }
    .row { display: grid; grid-template-columns: 9.5em 1fr; gap: 16px; padding: 10px 0; border-bottom: 1px solid rgb(0 0 0 / 0.25); }
    .row:last-child { border-bottom: 0; }
    dt { color: var(--text-mid); }
    dd { margin: 0; }
    @media (max-width: 800px) {
      .split { grid-template-columns: 1fr; }
      .row { grid-template-columns: 1fr; gap: 2px; }
    }
  `,
})
export class Designer {
  protected readonly site = SITE;
  protected readonly cv: { id: string; title: string; rows: CvRow[] }[] = [
    {
      id: 'cv-practice',
      title: 'Creative practice',
      rows: [
        { years: '2023 – present', place: 'XXXtremeSports', role: 'Creative Director, Designer' },
        { years: '2022', place: 'FACE Summit', role: 'Student Speaker' },
        { years: '2021', place: 'After The Beep', role: 'Presenting Artist' },
      ],
    },
    {
      id: 'cv-work',
      title: 'Work',
      rows: [
        { years: '2024 – 2025', place: 'Johanna Parv', role: 'Brand Coordinator, Studio Manager' },
        { years: '2024', place: 'University of the Arts London', role: 'Teaching Assistant / Studio Coordinator' },
        { years: '2023, 2025', place: 'Therese Raffoul', role: 'Pattern Cutting Assistant' },
        { years: '2020, 2023', place: 'Andrea Brocca', role: 'Studio Assistant' },
        { years: '2022', place: 'Mark Fast', role: 'Fashion Week Assistant' },
        { years: '2021', place: 'YOOX Net-A-Porter', role: 'Junior Marketing Coordinator' },
      ],
    },
    {
      id: 'cv-education',
      title: 'Education',
      rows: [
        { years: '2020 – 2023', place: 'UAL: Chelsea College of Arts', role: 'BA (Hons) Textile Design' },
        { years: '2019 – 2020', place: 'UAL: London College of Fashion', role: 'Level 3 International Introduction to the Study of Fashion' },
      ],
    },
  ];
}
