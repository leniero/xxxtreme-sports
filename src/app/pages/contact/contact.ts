import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE } from '../../core/site/site';
import { PageShell } from '../../layout/page-shell/page-shell';

const TOPICS = ['General', 'Orders', 'Press', 'Wholesale & stockists', 'Collaborations'] as const;

@Component({
  selector: 'app-contact',
  imports: [PageShell, ReactiveFormsModule],
  template: `
    <app-page-shell>
      <div class="xs-page">
        <header class="xs-box xs-title">
          <h1>Contact</h1>
          <div class="xs-meta"><span>Form · Stockists · Emails</span></div>
        </header>

        <section id="form" class="xs-section" aria-labelledby="form-h">
          <h2 class="xs-label" id="form-h">Contact form</h2>
          <form class="xs-box form" [formGroup]="form" (ngSubmit)="send()" novalidate>
            <div class="field">
              <label for="c-name">Name</label>
              <input id="c-name" type="text" formControlName="name" autocomplete="name"
                [attr.aria-invalid]="invalid('name')" [attr.aria-describedby]="invalid('name') ? 'c-name-err' : null" />
              @if (invalid('name')) { <p class="err" id="c-name-err">Please tell us your name.</p> }
            </div>
            <div class="field">
              <label for="c-email">Email</label>
              <input id="c-email" type="email" formControlName="email" autocomplete="email"
                [attr.aria-invalid]="invalid('email')" [attr.aria-describedby]="invalid('email') ? 'c-email-err' : null" />
              @if (invalid('email')) { <p class="err" id="c-email-err">Please enter a valid email address.</p> }
            </div>
            <div class="field">
              <label for="c-topic">Topic</label>
              <select id="c-topic" formControlName="topic">
                @for (t of topics; track t) { <option [value]="t">{{ t }}</option> }
              </select>
            </div>
            <div class="field wide">
              <label for="c-msg">Message</label>
              <textarea id="c-msg" rows="6" formControlName="message"
                [attr.aria-invalid]="invalid('message')" [attr.aria-describedby]="invalid('message') ? 'c-msg-err' : 'c-msg-hint'"></textarea>
              @if (invalid('message')) {
                <p class="err" id="c-msg-err">Please write a message (at least 10 characters).</p>
              } @else {
                <p class="hint" id="c-msg-hint">Sending opens your email app with the message ready to go.</p>
              }
            </div>
            <div class="wide actions">
              <button type="submit" class="xs-btn">Send message</button>
              @if (status(); as s) { <p class="status" role="status">{{ s }}</p> }
            </div>
          </form>
        </section>

        <section id="stockists" class="xs-section" aria-labelledby="stockists-h">
          <h2 class="xs-label" id="stockists-h">Stockists</h2>
          <div class="xs-box xs-text narrow">
            <p>XXXtremeSports is currently available online only, here on this site.</p>
            <p>Interested in stocking the label? Choose “Wholesale &amp; stockists” in the form above or email us directly.</p>
          </div>
        </section>

        <section id="emails" class="xs-section" aria-labelledby="emails-h">
          <h2 class="xs-label" id="emails-h">Emails</h2>
          <ul class="xs-grid plain" role="list">
            @for (e of emails; track e.label) {
              <li class="xs-card">
                <h3>{{ e.label }}</h3>
                <p>{{ e.note }}</p>
                <a [href]="'mailto:' + site.email + '?subject=' + e.subject">{{ site.email }}</a>
              </li>
            }
            <li class="xs-card">
              <h3>Instagram</h3>
              <p>News, drops and The Club.</p>
              <a [href]="site.instagram.url" target="_blank" rel="noopener">{{ site.instagram.handle }}<span class="visually-hidden"> (opens in a new tab)</span></a>
            </li>
          </ul>
        </section>
      </div>
    </app-page-shell>
  `,
  styles: `
    .narrow { max-width: 760px; }
    .plain { list-style: none; margin: 0; padding: 0; }
    .xs-card a { color: #000; font-weight: 600; word-break: break-all; }
    .form {
      display: grid; gap: 18px clamp(16px, 2vw, 28px); max-width: 860px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      padding: clamp(16px, 2vw, 28px);
    }
    .field { display: grid; gap: 6px; align-content: start; }
    .wide { grid-column: 1 / -1; }
    label { font-size: 16px; }
    input, select, textarea {
      width: 100%; padding: 10px 12px; border: 2px solid #000; border-radius: 0;
      background: #fff; color: #000; font: 400 16px/1.4 var(--font-item);
    }
    input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid #000; outline-offset: 2px; }
    [aria-invalid='true'] { border-color: #a00000; }
    .err { margin: 0; color: #8a0000; font-size: 14px; font-weight: 600; }
    .hint { margin: 0; color: var(--text-mid); font-size: 14px; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
    .status { margin: 0; font-size: 15px; }
    @media (max-width: 640px) { .form { grid-template-columns: 1fr; } }
  `,
})
export class Contact {
  protected readonly site = SITE;
  protected readonly topics = TOPICS;
  protected readonly status = signal<string | null>(null);
  protected readonly emails = [
    { label: 'General', note: 'Questions about the label or your order.', subject: 'Hello%20XXXtremeSports' },
    { label: 'Press', note: 'Interviews, features and image requests.', subject: 'Press%20enquiry' },
    { label: 'Wholesale', note: 'Stockist and buying enquiries.', subject: 'Wholesale%20enquiry' },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    topic: [TOPICS[0] as string],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  private submitted = signal(false);

  invalid(name: 'name' | 'email' | 'message'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  send(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      const first = (['name', 'email', 'message'] as const).find((n) => this.form.controls[n].invalid);
      document.getElementById(first === 'name' ? 'c-name' : first === 'email' ? 'c-email' : 'c-msg')?.focus();
      this.status.set('Please fix the highlighted fields.');
      return;
    }
    const { name, email, topic, message } = this.form.getRawValue();
    const subject = encodeURIComponent(`${topic}: message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${this.site.email}?subject=${subject}&body=${body}`;
    this.status.set('Your email app should open now. If nothing happens, email us at ' + this.site.email + '.');
  }
}
