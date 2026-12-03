import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { MoneyPipe } from '../../core/money.pipe';
import { CatalogService } from '../../core/shopify/catalog.service';
import { Img } from '../../core/shopify/types';
import { PageShell } from '../../layout/page-shell/page-shell';

@Component({
  selector: 'app-product-page',
  imports: [MoneyPipe, RouterLink, PageShell],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class ProductPage implements AfterViewInit, OnDestroy {
  /** Bound from the `:handle` route param (withComponentInputBinding). */
  readonly handle = input.required<string>();

  private readonly catalog = inject(CatalogService);
  protected readonly cart = inject(CartService);

  private readonly galleryRef = viewChild<ElementRef<HTMLElement>>('gallery');
  private readonly guideDialogRef = viewChild<ElementRef<HTMLDialogElement>>('guideDialog');
  private readonly printsDialogRef = viewChild<ElementRef<HTMLDialogElement>>('printsDialog');

  protected readonly product = resource({
    params: () => this.handle(),
    loader: ({ params }) => this.catalog.product(params),
  });

  protected readonly allProducts = resource({
    loader: () => this.catalog.products(50),
  });

  protected readonly otherProducts = computed(() => {
    const current = this.handle();
    return (this.allProducts.value() ?? []).filter((p) => p.handle !== current);
  });

  /** Selected options, reset to the first variant whenever the product changes. */
  protected readonly selection = linkedSignal<Record<string, string>>(() => {
    const first = this.product.value()?.variants[0];
    return Object.fromEntries(first?.selectedOptions.map((o) => [o.name, o.value]) ?? []);
  });

  protected readonly variant = computed(() => {
    const sel = this.selection();
    return (
      this.product.value()?.variants.find((v) =>
        v.selectedOptions.every((o) => sel[o.name] === o.value),
      ) ?? null
    );
  });

  protected readonly galleryImages = computed<Img[]>(() => {
    const p = this.product.value();
    if (!p) return [];
    if (p.images.length) return p.images;
    const fallback = p.cutout ?? p.featuredImage;
    return fallback ? [fallback] : [];
  });

  protected readonly activeSlot = signal(0);
  protected readonly toast = signal<string | null>(null);

  private toastTimer?: ReturnType<typeof setTimeout>;
  private snapObserver?: IntersectionObserver;
  private snapCleanup?: () => void;
  private cleanups: (() => void)[] = [];

  constructor() {
    // Reset scroll position and re-bind snap observer whenever the product handle or images change.
    effect(() => {
      const imgs = this.galleryImages();
      const gallery = this.galleryRef()?.nativeElement;
      this.activeSlot.set(0);
      this.toast.set(null);
      if (gallery) {
        gallery.scrollTo({ top: 0, behavior: 'instant' });
        queueMicrotask(() => this.setupSnapSync(gallery, imgs.length));
      }
    });
  }

  ngAfterViewInit(): void {
    this.installClosedByFallback(this.guideDialogRef()?.nativeElement);
    this.installClosedByFallback(this.printsDialogRef()?.nativeElement);
  }

  ngOnDestroy(): void {
    clearTimeout(this.toastTimer);
    this.snapObserver?.disconnect();
    this.snapCleanup?.();
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
  }

  select(name: string, value: string): void {
    this.selection.update((s) => ({ ...s, [name]: value }));
  }

  async addToBag(): Promise<void> {
    const p = this.product.value();
    const v = this.variant();
    if (!p || !v?.availableForSale) return;
    await this.cart.add(v.id);
    const size = this.selection()['Size'] ?? v.title;
    this.showToast(`Added to cart: ${p.title}, size ${size}`);
  }

  openGuide(): void {
    const dlg = this.guideDialogRef()?.nativeElement;
    if (dlg && !dlg.open) dlg.showModal();
  }

  openOtherPrints(): void {
    const dlg = this.printsDialogRef()?.nativeElement;
    if (dlg && !dlg.open) dlg.showModal();
  }

  closeDialog(dlg: HTMLDialogElement): void {
    if (dlg.open) dlg.close();
  }

  scrollToSlot(index: number): void {
    const gallery = this.galleryRef()?.nativeElement;
    if (!gallery) return;
    const slot = gallery.querySelector<HTMLElement>(`[data-slot="${index}"]`);
    slot?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    this.activeSlot.set(index);
  }

  private showToast(message: string): void {
    this.toast.set(message);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2200);
  }

  private setupSnapSync(gallery: HTMLElement, count: number): void {
    this.snapObserver?.disconnect();
    this.snapCleanup?.();
    this.snapCleanup = undefined;
    if (!count) return;

    if ('onscrollsnapchange' in HTMLElement.prototype) {
      const handler = (event: Event) => {
        const snapTarget = (event as Event & { snapTargetBlock?: HTMLElement }).snapTargetBlock;
        const idx = snapTarget?.dataset['slot'];
        if (idx !== undefined) this.activeSlot.set(Number(idx));
      };
      gallery.addEventListener('scrollsnapchange', handler);
      this.snapCleanup = () => gallery.removeEventListener('scrollsnapchange', handler);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') return;
    const slots = Array.from(gallery.querySelectorAll<HTMLElement>('[data-slot]'));
    this.snapObserver = new IntersectionObserver(
      (entries) => {
        let best: IntersectionObserverEntry | null = null;
        for (const e of entries) {
          if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) {
            best = e;
          }
        }
        const idx = (best?.target as HTMLElement | undefined)?.dataset['slot'];
        if (idx !== undefined) this.activeSlot.set(Number(idx));
      },
      { root: gallery, threshold: [0.4, 0.65] },
    );
    for (const s of slots) this.snapObserver.observe(s);
  }

  /**
   * Light-dismiss fallback for browsers without native `<dialog closedby="any">` (e.g. Safari).
   * Requires both pointerdown and pointerup outside the dialog box so text-selection drags do not dismiss.
   */
  private installClosedByFallback(dialog: HTMLDialogElement | undefined): void {
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    this.cleanups.push(() => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    });
  }
}
