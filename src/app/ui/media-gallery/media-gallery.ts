import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { MediaImage } from '../../core/site/site';

/**
 * Grid of images; each opens in a full-screen <dialog> viewer with previous / next.
 * Esc or a click outside the image closes it, and focus returns to the thumbnail.
 */
@Component({
  selector: 'app-media-gallery',
  template: `
    <ul class="grid" role="list" [style.--min]="minWidth()">
      @for (img of images(); track img.src; let i = $index) {
        <li>
          <button type="button" class="thumb" (click)="open(i, $event)" [attr.aria-label]="'Enlarge: ' + img.alt">
            <img [src]="thumb(img.src)" [alt]="img.alt" [width]="img.w" [height]="img.h" loading="lazy" decoding="async" />
          </button>
        </li>
      }
    </ul>

    <dialog #viewer class="viewer" closedby="any" aria-label="Image viewer" (close)="restoreFocus()">
      @if (current(); as img) {
        <figure>
          <img [src]="img.src" [alt]="img.alt" />
          <figcaption>{{ img.alt }} <span>({{ index() + 1 }} / {{ images().length }})</span></figcaption>
        </figure>
        <div class="controls">
          <button type="button" class="xs-btn" (click)="step(-1)" aria-label="Previous image">← Prev</button>
          <button type="button" class="xs-btn" (click)="step(1)" aria-label="Next image">Next →</button>
          <button type="button" class="xs-btn" autofocus (click)="close()">Close ×</button>
        </div>
      }
    </dialog>
  `,
  styles: `
    :host { display: block; }
    .grid {
      list-style: none; margin: 0; padding: 0;
      display: grid; gap: clamp(12px, 1.4vw, 20px);
      grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--min)), 1fr));
    }
    .thumb {
      display: block; width: 100%; padding: 8px; border: 0; cursor: zoom-in;
      background: var(--panel-bg); transition: background-color 120ms ease;
    }
    .thumb:hover, .thumb:focus-visible { background: var(--panel-hover); }
    .thumb:focus-visible { outline: 3px solid #000; outline-offset: 3px; }
    .thumb img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; }

    .viewer {
      width: min(1200px, calc(100vw - 32px)); max-height: calc(100svh - 32px);
      padding: 16px; border: 3px solid #000; background: rgb(235 235 235); color: #000;
      font-family: var(--font-item);
    }
    .viewer::backdrop { background: rgb(0 0 0 / 0.7); }
    figure { margin: 0; display: grid; gap: 10px; }
    figure img { display: block; width: 100%; max-height: calc(100svh - 190px); object-fit: contain; background: #fff; }
    figcaption { font-size: 15px; }
    figcaption span { color: var(--text-mid); }
    .controls { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 12px; }
  `,
})
export class MediaGallery {
  readonly images = input.required<MediaImage[]>();
  readonly minWidth = input('260px');

  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');
  protected readonly index = signal(0);
  protected readonly current = computed(() => this.images()[this.index()] ?? null);
  private opener: HTMLElement | null = null;

  /** Grid uses the 720px versions; the viewer loads the full image. */
  protected thumb(src: string): string {
    return src.replace(/\.jpg$/, '-sm.jpg');
  }

  open(i: number, event: Event): void {
    this.opener = event.currentTarget as HTMLElement;
    this.index.set(i);
    const dlg = this.viewer().nativeElement;
    if (!dlg.open) dlg.showModal();
  }

  step(delta: number): void {
    const n = this.images().length;
    this.index.update((i) => (i + delta + n) % n);
  }

  close(): void {
    this.viewer().nativeElement.close();
  }

  restoreFocus(): void {
    this.opener?.focus();
  }
}
