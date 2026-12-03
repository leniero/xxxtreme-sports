import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '../../core/money.pipe';
import { Product } from '../../core/shopify/types';

/** Garment cut-out with its white halo floating on the pattern, plus a grey label box. */
@Component({
  selector: 'app-product-tile',
  imports: [RouterLink, MoneyPipe],
  template: `
    <a class="tile" [routerLink]="['/p', product().handle]">
      <span class="xs-cutout frame">
        @if (img()?.glowUrl; as glow) {
          <img class="glow" [src]="glow" alt="" loading="lazy" />
        }
        <img class="shot" [src]="img()?.url" alt="" loading="lazy" />
      </span>
      <span class="label">
        <span class="name">{{ product().title }}</span>
        <span class="meta">
          <span>{{ product().subtitle ?? product().vendor }}</span>
          <span>{{ product().priceRange.min | money }}</span>
        </span>
      </span>
    </a>
  `,
  styles: `
    :host { display: block; }
    .tile { display: grid; gap: 14px; color: #000; text-decoration: none; }
    .frame {
      position: relative; display: block; aspect-ratio: 1;
      transition: transform 220ms cubic-bezier(0.2, 0.9, 0.25, 1.3);
    }
    /* Both layers share one contain box so tall and wide garments sit at the same visual scale. */
    .frame .shot, .frame .glow { position: absolute; object-fit: contain; }
    .frame .shot { inset: 7%; width: 86%; height: 86%; }
    .frame .glow { inset: 3%; width: 94%; height: 94%; }
    .label {
      display: grid; gap: 4px; padding: 10px 14px 12px;
      background: var(--panel-bg); transition: background-color 120ms ease;
    }
    .name { font: 400 clamp(19px, 1.5vw, 24px) / 1.1 var(--font-item); letter-spacing: -0.01em; }
    .meta { display: flex; justify-content: space-between; gap: 12px; color: var(--text-mid); font-size: 14px; }
    .tile:hover .frame, .tile:focus-visible .frame { transform: scale(1.04) rotate(-1.5deg); }
    .tile:hover .label, .tile:focus-visible .label { background: var(--panel-hover); }
    .tile:focus-visible { outline: 3px solid #000; outline-offset: 4px; }
    @media (prefers-reduced-motion: reduce) { .frame { transition: none; } }
  `,
})
export class ProductTile {
  readonly product = input.required<Product>();
  protected readonly img = computed(() => this.product().cutout ?? this.product().featuredImage);
}
