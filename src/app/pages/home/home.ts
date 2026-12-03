import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PrintScreen } from '../../motion/print-screen/print-screen';

/** Heading/submenu artwork positions from the Processing layout: [hx, hy, hw, hh, sx, sy, sw, sh]. */
const LAYOUT = [
  [150.4, 1.6, 98.1, 22.5, 150.4, 48.2, 190.6, 101.3],
  [466.3, 2.4, 275, 22.5, 467.1, 49, 306.3, 102.1],
  [872.4, -69.9, 180.1, 193.8, 829.7, 154.4, 282.2, 73.2],
  [1171.5, 5.6, 188.1, 22.5, 1169.8, 53.1, 257.3, 101.3],
  [1585.5, 4.8, 174.5, 22.5, 1587.1, 57.9, 190.6, 73.2],
];

/** Hover photo card, in 1920×1080 design px. */
const PHOTO_W = 320;
const PHOTO_H = 420;
const PHOTO_PAD = 28;

interface MenuLink {
  label: string;
  path: string;
  query?: Record<string, string>;
  fragment?: string;
}

const LINKS: MenuLink[][] = [
  [
    { label: 'Featured', path: '/shop', fragment: 'featured' },
    { label: 'Sale', path: '/shop', fragment: 'sale' },
    { label: 'Categories', path: '/shop', fragment: 'categories' },
    { label: 'Product page', path: '/p/team-palestine-i' },
  ],
  [
    { label: 'Current season', path: '/collections', fragment: 'current-season' },
    { label: 'Archive', path: '/collections', fragment: 'archive' },
    { label: 'Collection page', path: '/collections', fragment: 'collection-page' },
    { label: 'Special collections', path: '/collections', fragment: 'special-collections' },
  ],
  [
    { label: 'About the brand', path: '/about' },
    { label: 'About the designer', path: '/about/designer' },
    { label: 'Media', path: '/media' },
  ],
  [
    { label: 'Dress 2 impress', path: '/club', fragment: 'dress-2-impress' },
    { label: 'Articles', path: '/club', fragment: 'articles' },
    { label: 'Events', path: '/club', fragment: 'events' },
    { label: 'Special projects', path: '/club', fragment: 'special-projects' },
  ],
  [
    { label: 'Contact form', path: '/contact', fragment: 'form' },
    { label: 'Stockists', path: '/contact', fragment: 'stockists' },
    { label: 'Emails', path: '/contact', fragment: 'emails' },
  ],
];

/** Where each big heading goes when clicked. Shop and Collections both land on all products. */
const HEADING_PATHS = ['/shop', '/collections', '/about', '/club', '/contact'];

@Component({
  selector: 'app-home',
  imports: [RouterLink, PrintScreen],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements AfterViewInit, OnDestroy {
  @ViewChild('first') first!: ElementRef<HTMLVideoElement>;
  @ViewChild('second') second!: ElementRef<HTMLVideoElement>;
  protected readonly active = signal(-1);
  protected readonly front = signal(0);
  protected readonly paused = signal(false);
  protected readonly columns = ['shop', 'collections', 'logo', 'club', 'contact'].map((name, i) => {
    const l = LAYOUT[i];
    const left = Math.min(l[0], l[4]);
    const mid = (left + Math.max(l[0] + l[2], l[4] + l[6])) / 2;
    const centre = 960 + (i - 2) * 360;
    const hx = centre + (l[0] - mid) * 0.75;
    const hy = 540 + l[1] * 0.75;
    const isLogo = name === 'logo';
    // Text columns: card starts just left of / above the heading so the heading + links sit inside it.
    // Logo column: card is centred on the logo + links block and starts just above the logo.
    const rawPx = isLogo ? centre - PHOTO_W / 2 : hx - PHOTO_PAD;
    const px = Math.min(Math.max(rawPx, 8), 1920 - PHOTO_W - 8);
    const py = isLogo ? hy - PHOTO_PAD : hy - PHOTO_PAD * 2;
    return {
      name,
      label: ['Shop', 'Collections', 'About XXXtreme', 'The Club', 'Contact'][i],
      path: HEADING_PATHS[i],
      hx, hy, hw: l[2] * 0.75, hh: l[3] * 0.75,
      sx: centre + (l[4] - mid) * 0.75, sy: 540 + l[5] * 0.75, sw: l[6] * 0.75, sh: l[7] * 0.75,
      px, py, pw: PHOTO_W, ph: PHOTO_H,
      links: LINKS[i],
    };
  });
  private readonly router = inject(Router);
  private lastPointer = 'mouse';
  private lastDown = 0;
  protected notePointer(event: PointerEvent): void {
    this.lastPointer = event.pointerType;
    this.lastDown = performance.now();
  }
  /** Real mouse hover opens the menu; touch "hovers" are ignored (the tap decides). */
  protected hoverHeading(event: PointerEvent, i: number): void {
    if (event.pointerType === 'mouse') this.active.set(i);
  }
  /** Keyboard focus opens the menu; focus that comes from a tap is ignored. */
  protected focusHeading(i: number): void {
    if (this.lastPointer === 'touch' && performance.now() - this.lastDown < 800) return;
    this.active.set(i);
  }
  /**
   * Mouse and keyboard: the heading is a normal link straight to its page.
   * Touch has no hover, so the first tap opens the menu and a second tap follows the link.
   */
  protected headingClick(event: MouseEvent, i: number, path: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return; // new tab etc.
    event.preventDefault();
    if (this.lastPointer === 'touch' && this.active() !== i) {
      this.active.set(i);
      return;
    }
    void this.router.navigateByUrl(path);
  }
  protected clearOutside(event: PointerEvent): void {
    if (event.target === event.currentTarget) this.active.set(-1);
  }
  private timer?: ReturnType<typeof setTimeout>;
  private clip = 0;
  private destroyed = false;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  constructor() {
    // Landing page is black edge to edge (status bar and toolbar areas on phones too).
    document.documentElement.classList.add('landing-page');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#000000');
  }
  ngAfterViewInit(): void {
    // Phones: start scrolled to the end of the top runway (see home.scss) so iOS Safari
    // composites the video behind its status bar instead of a flat colour.
    if (matchMedia('(max-aspect-ratio: 1/1)').matches) {
      const bleed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-bleed')) || 0;
      const runway = () => {
        if (window.scrollY < bleed) window.scrollTo({ top: bleed, left: 0, behavior: 'instant' });
      };
      // Again after the router's own scroll-to-top on navigation.
      requestAnimationFrame(runway);
      setTimeout(runway, 120);
    }
    if (this.reduced) { this.paused.set(true); return; }
    void this.first.nativeElement.play().catch(() => this.paused.set(true));
    this.schedule();
  }
  private schedule(): void { this.timer = setTimeout(() => void this.advance(), 7000); }
  private async advance(): Promise<void> {
    if (this.paused() || this.destroyed) return;
    const next = this.front() === 0 ? this.second.nativeElement : this.first.nativeElement;
    this.clip = (this.clip + 1) % 14;
    next.src = `landing/videos/video_${String(this.clip + 1).padStart(2, '0')}.mp4`;
    next.load();
    try {
      await next.play();
      if (this.destroyed || this.paused()) { next.pause(); return; }
      const old = this.front() === 0 ? this.first.nativeElement : this.second.nativeElement;
      this.front.set(1 - this.front()); old.pause();
    } catch { /* Keep the current clip visible if a file cannot play. */ }
    if (!this.destroyed && !this.paused()) this.schedule();
  }
  protected togglePlayback(): void {
    this.paused.update((v) => !v); clearTimeout(this.timer);
    const current = this.front() === 0 ? this.first.nativeElement : this.second.nativeElement;
    if (this.paused()) current.pause();
    else { void current.play().catch(() => this.paused.set(true)); this.schedule(); }
  }
  ngOnDestroy(): void {
    document.documentElement.classList.remove('landing-page');
    this.destroyed = true; clearTimeout(this.timer); this.first.nativeElement.pause(); this.second.nativeElement.pause(); }
}
