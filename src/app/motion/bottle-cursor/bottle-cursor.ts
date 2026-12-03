import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  signal,
} from '@angular/core';

// Bottle geometry from poppers_bottle.blend (Blender units, Z = up). Pairs of (radius, height).
const BODY: number[] = [
  0.0000, 0.0000, 0.9000, 0.0000, 0.9195, 0.0019, 0.9383, 0.0076, 0.9556, 0.0169,
  0.9707, 0.0293, 0.9831, 0.0444, 0.9924, 0.0617, 0.9981, 0.0805, 1.0000, 0.1000,
  1.0000, 1.9932, 0.9963, 2.0833, 0.9928, 2.1171, 0.9849, 2.1509, 0.9714, 2.1847,
  0.9531, 2.2185, 0.9199, 2.2635, 0.8212, 2.3649, 0.7758, 2.4212, 0.7612, 2.4437,
  0.7380, 2.4887, 0.7250, 2.5225, 0.7165, 2.5563, 0.7131, 2.6126, 0.7160, 2.6464,
  0.7228, 2.6802, 0.7351, 2.7140, 0.7749, 2.7928, 0.7815, 2.8153, 0.7917, 2.8716,
  0.8218, 2.9505, 0.8263, 2.9730, 0.8063, 3.0500, 0.7763, 3.3500, 0.0000, 3.3500,
];

const LID: number[] = [
  0.0000, 2.9500, 0.7950, 2.9500, 0.8270, 2.9560, 0.8350, 2.9800,
  0.8350, 3.7800, 0.8290, 3.8020, 0.8050, 3.8100,
];

const LID_TOP_R = 0.805;
const LID_TOP_Z = 3.81;
const BOTTLE_MODEL_H = 3.81;
const SEGMENTS = 72;

const SPIN_PER_PIXEL = 0.018;
const SPIN_FRICTION = 0.93;
const MAX_LEAN = 0.35;
const BOX_SIZE = 220;
/** Render above device resolution, then let the browser downsample: smooths edges and fine label print. */
const SUPERSAMPLE = 1.5;
const MAX_RENDER_SCALE = 4;

interface MeshPart {
  vao: WebGLBuffer;
  count: number;
  tex: WebGLTexture;
}

const VERT_SRC = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec2 aUv;
  uniform mat4 uMvp;
  uniform mat3 uNormMat;
  varying vec3 vNorm;
  varying vec2 vUv;
  void main() {
    vNorm = normalize(uNormMat * aNorm);
    vUv = aUv;
    gl_Position = uMvp * vec4(aPos, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  uniform sampler2D uTex;
  varying vec3 vNorm;
  varying vec2 vUv;
  void main() {
    vec4 tex = texture2D(uTex, vUv);
    vec3 n = normalize(vNorm);
    vec3 l1 = normalize(vec3(0.4, 0.5, 1.0));
    vec3 l2 = normalize(vec3(-0.6, -0.2, 0.5));
    float d1 = max(dot(n, l1), 0.0);
    float d2 = max(dot(n, l2), 0.0);
    vec3 h1 = normalize(l1 + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, h1), 0.0), 25.0) * (180.0 / 255.0);
    float light = (150.0 / 255.0) + d1 * (170.0 / 255.0) + d2 * (70.0 / 255.0);
    // Texture is uploaded premultiplied, so keep the output premultiplied too (no dark fringes).
    vec3 col = tex.rgb * light + vec3(spec) * tex.a;
    gl_FragColor = vec4(col, tex.a);
  }
`;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function vertexNormal(nr: number[], nz: number[], i: number, j: number): [number, number] {
  if (j < 0 || j >= nr.length) return [nr[i], nz[i]];
  const dot = nr[i] * nr[j] + nz[i] * nz[j];
  if (dot < 0.85) return [nr[i], nz[i]];
  const a = nr[i] + nr[j];
  const b = nz[i] + nz[j];
  const len = Math.hypot(a, b) || 1;
  return [a / len, b / len];
}

function buildLatheData(
  prof: number[],
  thetaStart: number,
  vScale: number,
  vOffset: number,
): Float32Array {
  const n = prof.length / 2;
  const segNR: number[] = [];
  const segNZ: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dr = prof[2 * i + 2] - prof[2 * i];
    const dz = prof[2 * i + 3] - prof[2 * i + 1];
    const len = Math.hypot(dr, dz) || 1;
    segNR.push(dz / len);
    segNZ.push(-dr / len);
  }

  const out: number[] = [];
  const pushV = (r: number, z: number, theta: number, u: number, v: number, norm: [number, number]) => {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    out.push(
      r * c,
      z - BOTTLE_MODEL_H / 2,
      r * s,
      norm[0] * c,
      norm[1],
      norm[0] * s,
      u,
      v,
    );
  };

  for (let i = 0; i < n - 1; i++) {
    const nA = vertexNormal(segNR, segNZ, i, i - 1);
    const nB = vertexNormal(segNR, segNZ, i, i + 1);
    const rA = prof[2 * i];
    const zA = prof[2 * i + 1];
    const rB = prof[2 * i + 2];
    const zB = prof[2 * i + 3];
    const vA = 1 - clamp(zA * vScale + vOffset, 0, 1);
    const vB = 1 - clamp(zB * vScale + vOffset, 0, 1);
    for (let k = 0; k < SEGMENTS; k++) {
      const u0 = k / SEGMENTS;
      const u1 = (k + 1) / SEGMENTS;
      const t0 = thetaStart + Math.PI * 2 * u0;
      const t1 = thetaStart + Math.PI * 2 * u1;
      pushV(rA, zA, t0, u0, vA, nA);
      pushV(rB, zB, t0, u0, vB, nB);
      pushV(rB, zB, t1, u1, vB, nB);

      pushV(rA, zA, t0, u0, vA, nA);
      pushV(rB, zB, t1, u1, vB, nB);
      pushV(rA, zA, t1, u1, vA, nA);
    }
  }
  return new Float32Array(out);
}

function buildLidTopData(): Float32Array {
  const out: number[] = [];
  const pushTop = (x: number, y: number) => {
    out.push(
      x,
      LID_TOP_Z - BOTTLE_MODEL_H / 2,
      y,
      0,
      1,
      0,
      x * 0.5988 + 0.5,
      1 - (y * 0.5988 + 0.5),
    );
  };
  for (let k = 0; k < SEGMENTS; k++) {
    const t0 = (Math.PI * 2 * k) / SEGMENTS;
    const t1 = (Math.PI * 2 * (k + 1)) / SEGMENTS;
    pushTop(0, 0);
    pushTop(LID_TOP_R * Math.cos(t1), LID_TOP_R * Math.sin(t1));
    pushTop(LID_TOP_R * Math.cos(t0), LID_TOP_R * Math.sin(t0));
  }
  return new Float32Array(out);
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function rotX(a: number): Float32Array {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}

function rotY(a: number): Float32Array {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}

function rotZ(a: number): Float32Array {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function scaleMat(s: number): Float32Array {
  return new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
}

/**
 * 3D spinning poppers bottle cursor ported from the Processing sketch (`poppers_cursor`).
 * Uses a compact WebGL canvas translated with the pointer; automatically disabled on touch
 * devices and under `prefers-reduced-motion: reduce`.
 */
@Component({
  selector: 'app-bottle-cursor',
  template: `
    <div
      #holder
      class="cursor-holder"
      popover="manual"
      [class.visible]="visible()"
      aria-hidden="true"
    >
      <canvas #canvas width="220" height="220"></canvas>
    </div>
  `,
  styles: `
    /* Lives in the browser top layer (popover) so it stays above modal dialogs. */
    .cursor-holder {
      position: fixed;
      inset: 0 auto auto 0;
      width: 220px;
      height: 220px;
      margin: 0;
      padding: 0;
      border: 0;
      background: transparent;
      overflow: visible;
      pointer-events: none;
      z-index: 9999;
      opacity: 0;
      will-change: transform;
    }
    .cursor-holder.visible {
      opacity: 1;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class BottleCursor implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('holder', { static: true }) private holderRef!: ElementRef<HTMLDivElement>;

  protected readonly visible = signal(false);

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private parts: MeshPart[] = [];
  private raf = 0;
  private active = false;

  private mx = -500;
  private my = -500;
  private pmx = -500;
  private pmy = -500;
  private spin = 0;
  private spinVel = 0;
  private leanX = 0;
  private leanZ = 0;

  private uMvp: WebGLUniformLocation | null = null;
  private uNormMat: WebGLUniformLocation | null = null;
  private aPos = -1;
  private aNorm = -1;
  private aUv = -1;
  private aniso: EXT_texture_filter_anisotropic | null = null;
  private dialogObserver?: MutationObserver;

  private readonly onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (!this.visible()) {
      this.pmx = e.clientX;
      this.pmy = e.clientY;
      this.visible.set(true);
      document.documentElement.classList.add('bottle-cursor-active');
    }
    this.mx = e.clientX;
    this.my = e.clientY;
  };

  private readonly onLeave = () => {
    this.visible.set(false);
    document.documentElement.classList.remove('bottle-cursor-active');
  };

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || typeof matchMedia !== 'function') return;
    const fine = matchMedia('(pointer: fine)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    if (!this.initGl()) return;
    this.active = true;
    this.liftToTopLayer();
    this.watchDialogs();
    window.addEventListener('pointermove', this.onMove, { passive: true });
    document.addEventListener('pointerleave', this.onLeave, { passive: true });
    this.tick();
  }

  ngOnDestroy(): void {
    this.active = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.onMove);
    document.removeEventListener('pointerleave', this.onLeave);
    document.documentElement.classList.remove('bottle-cursor-active');
    this.dialogObserver?.disconnect();
    const holder = this.holderRef.nativeElement;
    if (holder.matches?.(':popover-open')) holder.hidePopover();

    const gl = this.gl;
    if (gl) {
      for (const p of this.parts) {
        gl.deleteBuffer(p.vao);
        gl.deleteTexture(p.tex);
      }
      if (this.program) gl.deleteProgram(this.program);
    }
  }

  private initGl(): boolean {
    const canvas = this.canvasRef.nativeElement;
    const scale = Math.min((window.devicePixelRatio || 1) * SUPERSAMPLE, MAX_RENDER_SCALE);
    canvas.width = Math.round(BOX_SIZE * scale);
    canvas.height = Math.round(BOX_SIZE * scale);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      depth: true,
      powerPreference: 'low-power',
    });
    if (!gl) return false;
    this.gl = gl;
    this.aniso =
      gl.getExtension('EXT_texture_filter_anisotropic') ??
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');

    const vs = this.compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = this.compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    if (!prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    this.program = prog;
    gl.useProgram(prog);
    this.aPos = gl.getAttribLocation(prog, 'aPos');
    this.aNorm = gl.getAttribLocation(prog, 'aNorm');
    this.aUv = gl.getAttribLocation(prog, 'aUv');
    this.uMvp = gl.getUniformLocation(prog, 'uMvp');
    this.uNormMat = gl.getUniformLocation(prog, 'uNormMat');

    this.parts = [
      this.createPart(gl, buildLatheData(BODY, -Math.PI, 0.3379, 0.0), 'products/shared/tex_body.png'),
      this.createPart(gl, buildLatheData(LID, -1.5 * Math.PI, 1.1628, -3.4302), 'products/shared/tex_lid.png'),
      this.createPart(gl, buildLidTopData(), 'products/shared/tex_top.png'),
    ];

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return true;
  }

  /** Put the cursor in the top layer so it renders above `<dialog>` modals and their backdrop. */
  private liftToTopLayer(): void {
    const holder = this.holderRef.nativeElement;
    if (typeof holder.showPopover !== 'function') return;
    if (holder.matches(':popover-open')) holder.hidePopover();
    holder.showPopover();
  }

  /**
   * The top layer stacks in opening order, so a dialog opened after the cursor would cover it.
   * Re-lift the cursor whenever a dialog opens. Browsers without popover support get the
   * native pointer back while a dialog is open instead.
   */
  private watchDialogs(): void {
    if (typeof MutationObserver === 'undefined') return;
    const supportsPopover = typeof this.holderRef.nativeElement.showPopover === 'function';
    this.dialogObserver = new MutationObserver((records) => {
      const opened = records.some(
        (r) => r.target instanceof HTMLDialogElement && r.target.open,
      );
      const anyOpen = !!document.querySelector('dialog[open]');
      if (supportsPopover) {
        if (opened) this.liftToTopLayer();
        return;
      }
      document.documentElement.classList.toggle('bottle-cursor-active', this.visible() && !anyOpen);
      this.holderRef.nativeElement.style.display = anyOpen ? 'none' : '';
    });
    this.dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  }

  private compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  private createPart(gl: WebGLRenderingContext, data: Float32Array, url: string): MeshPart {
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([30, 30, 30, 255]),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const img = new Image();
    img.onload = () => {
      if (!this.active) return;
      // The bottle is ~120px tall on screen but the label art is 2048px wide. Without mipmaps the
      // GPU skips texels when shrinking it, which shows up as shimmering scan lines. Resample to a
      // power-of-two size (needed for mipmaps in WebGL 1), then build the full mip chain.
      const pot = (n: number) => 2 ** Math.round(Math.log2(Math.max(1, n)));
      const w = Math.min(pot(img.naturalWidth), 2048);
      const h = Math.min(pot(img.naturalHeight), 2048);
      const scratch = document.createElement('canvas');
      scratch.width = w;
      scratch.height = h;
      const ctx2d = scratch.getContext('2d');
      if (!ctx2d) return;
      ctx2d.imageSmoothingQuality = 'high';
      ctx2d.drawImage(img, 0, 0, w, h);

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (this.aniso) {
        const max = gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number;
        gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
      }
    };
    img.src = url;

    return { vao: buf, count: data.length / 8, tex };
  }

  private readonly tick = () => {
    if (!this.active) return;
    this.raf = requestAnimationFrame(this.tick);
    if (!this.visible() || !this.gl || !this.program) return;

    const dx = this.mx - this.pmx;
    const dy = this.my - this.pmy;
    this.pmx = this.mx;
    this.pmy = this.my;

    const speed = Math.hypot(dx, dy);
    const dir = dx < 0 ? -1 : 1;
    this.spinVel = this.spinVel * SPIN_FRICTION + speed * SPIN_PER_PIXEL * dir * (1 - SPIN_FRICTION);
    this.spin += this.spinVel;
    this.leanZ += (clamp(-dx * 0.02, -MAX_LEAN, MAX_LEAN) - this.leanZ) * 0.15;
    this.leanX += (clamp(dy * 0.02, -MAX_LEAN, MAX_LEAN) - this.leanX) * 0.15;

    this.holderRef.nativeElement.style.transform = `translate3d(${Math.round(this.mx - BOX_SIZE / 2)}px, ${Math.round(this.my - BOX_SIZE / 2)}px, 0)`;

    const gl = this.gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Bottle occupies ~120px tall inside the 220px ortho box -> scale = (120 / 220) * 2 / BOTTLE_MODEL_H
    const s = ((120 / BOX_SIZE) * 2) / BOTTLE_MODEL_H;
    const rot = multiplyMat4(multiplyMat4(rotZ(this.leanZ), rotX(this.leanX)), rotY(this.spin));
    // Invert Z depth into NDC [-1, 1] with gentle scale
    const mvp = multiplyMat4(scaleMat(s), rot);
    mvp[10] *= -0.5;

    const normMat = new Float32Array([
      rot[0], rot[1], rot[2],
      rot[4], rot[5], rot[6],
      rot[8], rot[9], rot[10],
    ]);

    gl.uniformMatrix4fv(this.uMvp, false, mvp);
    gl.uniformMatrix3fv(this.uNormMat, false, normMat);

    const stride = 8 * 4;
    for (const part of this.parts) {
      gl.bindBuffer(gl.ARRAY_BUFFER, part.vao);
      gl.enableVertexAttribArray(this.aPos);
      gl.vertexAttribPointer(this.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.aNorm);
      gl.vertexAttribPointer(this.aNorm, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(this.aUv);
      gl.vertexAttribPointer(this.aUv, 2, gl.FLOAT, false, stride, 6 * 4);
      gl.bindTexture(gl.TEXTURE_2D, part.tex);
      gl.drawArrays(gl.TRIANGLES, 0, part.count);
    }
  };
}
