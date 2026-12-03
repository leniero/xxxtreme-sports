import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
} from '@angular/core';

interface Cell {
  x: number;
  y: number;
  c: number;
}

interface Part {
  stitches: boolean;
  pw: number;
  ph: number;
  size: number;
  weight: number;
  cells: Cell[];
}

interface LogoInstance {
  parts: Part[];
  slot: number;
}

interface Slot {
  x: number;
  y: number;
}

const PITCH_X = 285.3;
const MARGIN_X = 203;
const PERIOD_H = 951;
const ROW_Y = [196, 522, 801];
const ROW_LAYOUT = [
  ['dove', 'tree', 'dove', 'tree', 'dove', 'tree', 'dove', 'tree'],
  ['tile1', 'x1', 'tile2', 'x2', 'tile3', 'x3', 'tile4', 'x4'],
  ['snow', 'snow', 'snow', 'snow', 'snow', 'snow', 'snow', 'snow'],
];
const START_CUBES = 118;
const START_SNOW = 152;
const START_STITCHES = 200;
const SHUFFLE_COOLDOWN = 110;

function buildMotifs(): Map<string, Part[]> {
  const motifs = new Map<string, Part[]>();
  const get = (name: string): Part[] => {
    let list = motifs.get(name);
    if (!list) {
      list = [];
      motifs.set(name, list);
    }
    return list;
  };

  const addCubes = (name: string, x: number, y: number, pw: number, ph: number, rows: string[]) => {
    const start = name === 'snow' ? START_SNOW : START_CUBES;
    const cells: Cell[] = [];
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row.charCodeAt(i) === 35 /* '#' */) {
          cells.push({ x: x + i * pw, y: y + j * ph, c: start });
        }
      }
    }
    get(name).push({ stitches: false, pw, ph, size: 0, weight: 1, cells });
  };

  const addStitches = (name: string, x: number, y: number, size: number, weight: number, xy: number[]) => {
    const cells: Cell[] = [];
    for (let k = 0; k < xy.length; k += 2) {
      cells.push({ x: x + xy[k], y: y + xy[k + 1], c: START_STITCHES });
    }
    get(name).push({ stitches: true, pw: 0, ph: 0, size, weight, cells });
  };

  // dove
  addCubes('dove', -101, -131, 8.08, 8.182, [
    '.............#...........',
    '............##...........',
    '...#.......###...........',
    '...##......####.......##.',
    '..####....#####......####',
    '..######..#####.....#####',
    '...######..####.....####.',
    '..########.####.....#....',
    '..########.###......#....',
    '...########.##.##...###..',
    '.....######.#.#.##.#.....',
    '....########.####........',
    '.....###########..#......',
    '......##########.........',
    '........#######..........',
    '####...########..........',
    '.##############..........',
    '#############............',
    '..#####..................',
    '.#####...................',
    '...##....................',
    '..##.....................',
  ]);
  addCubes('dove', -27, 73, 8.143, 8.286, [
    '...#...',
    '..###..',
    '.##.##.',
    '##.#.##',
    '.##.##.',
    '..###..',
    '...#...',
  ]);

  // tree
  addCubes('tree', -75, -134, 11.538, 11.652, [
    '...#.#.#.#...',
    '...#.#.#.#...',
    '....#####....',
    '#....###....#',
    '.##...#...##.',
    '.#.#.###.#.#.',
    '..#.#####.#..',
    '...#.#.#.#...',
    '....##.##....',
    '#.....#.....#',
    '.####.#.####.',
    '.#.##.#.##.#.',
    '..#.#.#.#.#..',
    '...#.#.#.#...',
    '....##.##....',
    '#...#####...#',
    '.##..###..##.',
    '.#.#..#..#.#.',
    '..#.#.#.#.#..',
    '...#.#.#.#...',
    '....##.##....',
    '......#......',
    '......#......',
  ]);

  // tile1
  addCubes('tile1', -92.5, -92, 20.556, 20.444, [
    '#...#...#',
    '...#.#...',
    '.........',
    '.#.#.#.#.',
    '#...#...#',
    '.#.#.#.#.',
    '.........',
    '...#.#...',
    '#...#...#',
  ]);

  // tile2
  addCubes('tile2', -93, -92.5, 20.667, 20.556, [
    '#...#...#',
    '...#.#...',
    '....#....',
    '.#.#.#.#.',
    '#.#.#.#.#',
    '.#.#.#.#.',
    '....#....',
    '...#.#...',
    '#...#...#',
  ]);

  // tile3
  addCubes('tile3', -92, -92, 20.444, 20.444, [
    '.#..#..#.',
    '##.....##',
    '..#.#.#..',
    '...#.#...',
    '#.#.#.#.#',
    '...#.#...',
    '..#.#.#..',
    '##.....##',
    '.#..#..#.',
  ]);

  // tile4
  addCubes('tile4', -93, -92.5, 10.333, 10.278, [
    '####....##....####',
    '####....##....####',
    '####..##..##..####',
    '####..##..##..####',
    '....##########....',
    '....##########....',
    '..##############..',
    '..##############..',
    '##..##########..##',
    '##..##########..##',
    '..##############..',
    '..##############..',
    '....##########....',
    '....##########....',
    '####..##..##..####',
    '####..##..##..####',
    '####....##....####',
    '####....##....####',
  ]);

  // snow
  addCubes('snow', -96, -95.5, 14.769, 14.692, [
    '...#.....#...',
    '...##...##...',
    '...###.###...',
    '###.##.##.###',
    '.###.#.#.###.',
    '..###.#.###..',
    '.....#.#.....',
    '..###.#.###..',
    '.###.#.#.###.',
    '###.##.##.###',
    '...###.###...',
    '...##...##...',
    '...#.....#...',
  ]);

  // cross-stitch Xs
  addStitches('x1', -116.5, -115, 43, 7, [
    60, 93, 96, 128, 25, 23, 165, 57, 131, 164, 130, 94, 130, 23, 25, 128,
    166, 129, 24, 58, 61, 163, 61, 23, 96, 57, 24, 163, 166, 163, 166, 23,
    96, 93,
  ]);
  addStitches('x2', -117, -115, 42, 6, [
    60, 166, 25, 57, 96, 95, 132, 165, 167, 22, 24, 131, 167, 130, 167, 58,
    60, 22, 24, 166, 131, 22, 168, 167, 24, 21,
  ]);
  addStitches('x3', -113, -112.5, 39, 6, [
    25, 128, 162, 162, 129, 93, 25, 58, 146, 39, 128, 160, 60, 127, 25, 162,
    59, 24, 163, 127, 95, 59, 60, 93, 58, 161, 24, 24, 95, 126, 59, 58,
    128, 126, 128, 24, 163, 58, 129, 59,
  ]);
  addStitches('x4', -118.5, -116, 44, 6, [
    59, 94, 130, 95, 131, 166, 168, 58, 59, 25, 131, 22, 94, 166, 25, 130,
    168, 95, 95, 58, 25, 59, 94, 130, 95, 94, 168, 131, 25, 95, 59, 166,
    94, 24,
  ]);

  return motifs;
}

const MOTIFS = buildMotifs();

/**
 * Shuffling pixel-cube & cross-stitch motif pattern background
 * ported from the Processing sketch (`webpage_background_trial_2`).
 */
@Component({
  selector: 'app-pattern-background',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  host: { '[class.transparent]': 'transparent()' },
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      display: block;
      background: #fff;
    }
    /* Overlay mode (landing videos): no paper, just the motifs. */
    :host(.transparent) { position: absolute; background: none; }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class PatternBackground implements AfterViewInit, OnDestroy {
  readonly columns = input(16);
  /** Draw only the motifs on a clear canvas, for layering over video. */
  readonly transparent = input(false);

  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx: CanvasRenderingContext2D | null = null;
  private ro?: ResizeObserver;
  private slots: Slot[] = [];
  private logos: LogoInstance[] = [];
  private patternScale = 1;
  private lastShuffle = -Infinity;
  private readonly reduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d', { alpha: this.transparent() });
    this.resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
    }
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
  }

  /** Shuffle every motif to a random slot and assign each cell a new random grey (0-255). */
  shuffle(): void {
    if (this.reduced || !this.logos.length) return;
    const now = performance.now();
    if (now - this.lastShuffle < SHUFFLE_COOLDOWN) return;
    this.lastShuffle = now;

    // Fisher-Yates shuffle of slot indices
    const order = Array.from({ length: this.slots.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    for (let i = 0; i < this.logos.length; i++) {
      this.logos[i].slot = order[i];
    }

    for (const logo of this.logos) {
      for (const part of logo.parts) {
        for (const cell of part.cells) {
          cell.c = (Math.random() * 256) | 0;
        }
      }
    }

    this.draw();
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h && this.logos.length) return;
    canvas.width = w;
    canvas.height = h;
    this.buildSlots(w, h);
    this.draw();
  }

  private buildSlots(width: number, height: number): void {
    const cols = width < 900 ? Math.max(8, Math.round(this.columns() / 2)) : this.columns();
    const designW = 2 * MARGIN_X - 15 + (cols - 1) * PITCH_X;
    this.patternScale = width / designW;
    this.slots = [];
    this.logos = [];

    const repeats = Math.ceil(height / (PERIOD_H * this.patternScale)) + 1;
    for (let r = 0; r < repeats; r++) {
      for (let row = 0; row < ROW_Y.length; row++) {
        for (let col = 0; col < cols; col++) {
          const slotIndex = this.slots.length;
          this.slots.push({ x: MARGIN_X + col * PITCH_X, y: ROW_Y[row] + r * PERIOD_H });
          this.logos.push(this.makeLogo(ROW_LAYOUT[row][col % 8], slotIndex));
        }
      }
    }
  }

  private makeLogo(name: string, slot: number): LogoInstance {
    const template = MOTIFS.get(name) ?? [];
    const parts: Part[] = template.map((t) => ({
      stitches: t.stitches,
      pw: t.pw,
      ph: t.ph,
      size: t.size,
      weight: t.weight,
      cells: t.cells.map((c) => ({ x: c.x, y: c.y, c: c.c })),
    }));
    return { parts, slot };
  }

  private draw(): void {
    const ctx = this.ctx;
    const canvas = this.canvasRef.nativeElement;
    if (!ctx) return;

    if (this.transparent()) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.scale(this.patternScale, this.patternScale);

    for (const logo of this.logos) {
      const at = this.slots[logo.slot];
      ctx.save();
      ctx.translate(at.x, at.y);
      for (const p of logo.parts) {
        if (!p.stitches) {
          ctx.lineWidth = 1;
          for (const c of p.cells) {
            const g = c.c;
            const s = Math.max(g - 45, 0);
            ctx.fillStyle = `rgb(${g},${g},${g})`;
            ctx.strokeStyle = `rgb(${s},${s},${s})`;
            ctx.fillRect(c.x, c.y, p.pw, p.ph);
            ctx.strokeRect(c.x, c.y, p.pw, p.ph);
          }
        } else {
          ctx.lineWidth = p.weight;
          ctx.lineCap = 'round';
          for (const c of p.cells) {
            const g = c.c;
            ctx.strokeStyle = `rgb(${g},${g},${g})`;
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x + p.size, c.y + p.size);
            ctx.moveTo(c.x + p.size, c.y);
            ctx.lineTo(c.x, c.y + p.size);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
