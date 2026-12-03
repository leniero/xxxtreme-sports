import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, viewChild } from '@angular/core';

/*
 * "Printed page" treatment for low-resolution footage.
 *
 * Draws the playing <video> into a WebGL canvas through a CMYK halftone screen
 * (four rotated dot grids, like a magazine print), mixed over a punchier graded
 * version of the image, on off-white paper with animated grain.
 * If WebGL isn't available the canvas stays hidden and the raw videos show through
 * (they get a CSS contrast/saturation boost as a fallback).
 */

/** Tweak these to taste. */
const LOOK = {
  /** Halftone cell size in CSS px (bigger = coarser print). */
  cell: 4.6,
  /** 0 = graded video only, 1 = pure halftone print. */
  halftone: 0.58,
  contrast: 1.28,
  saturation: 1.45,
  /** Animated paper grain strength (0–0.1). */
  grain: 0.055,
  /** Render resolution cap (megapixels) to keep it light on big screens. */
  maxMegapixels: 2.6,
};

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;        // canvas size, device px
uniform vec2 uTexSize;    // video size
uniform float uCell;      // halftone cell, device px
uniform float uMix;
uniform float uContrast;
uniform float uSaturation;
uniform float uGrain;
uniform float uTime;
varying vec2 vUv;

// object-fit: cover
vec2 coverUv(vec2 uv) {
  float ca = uRes.x / uRes.y;
  float ta = uTexSize.x / uTexSize.y;
  vec2 s = ca > ta ? vec2(1.0, ta / ca) : vec2(ca / ta, 1.0);
  return (uv - 0.5) * s + 0.5;
}

vec3 grade(vec3 c) {
  c = (c - 0.5) * uContrast + 0.5;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, uSaturation);
  return clamp(c, 0.0, 1.0);
}

vec3 sampleGraded(vec2 px) {
  vec2 uv = coverUv(px / uRes);
  return grade(texture2D(uTex, uv).rgb); // texture row 0 = top of the frame
}

vec4 cmyk(vec3 c) {
  float k = 1.0 - max(max(c.r, c.g), c.b);
  float d = max(1.0 - k, 1e-4);
  return vec4((1.0 - c.r - k) / d, (1.0 - c.g - k) / d, (1.0 - c.b - k) / d, k);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// One screen: rotate, find the cell, sample the image at the cell centre, draw a dot sized by ink.
float screenDot(vec2 px, float angle, int channel) {
  float s = sin(angle), c = cos(angle);
  mat2 rot = mat2(c, -s, s, c);
  vec2 p = rot * px / uCell;
  vec2 cellId = floor(p) + 0.5;
  vec2 centre = (cellId * uCell) * rot; // inverse rotation (orthonormal)
  vec4 ink = cmyk(sampleGraded(centre));
  float v = channel == 0 ? ink.x : channel == 1 ? ink.y : channel == 2 ? ink.z : ink.w;
  float r = sqrt(clamp(v, 0.0, 1.0)) * 0.74;
  float d = length(fract(p) - 0.5);
  float aa = 0.9 / uCell;
  return 1.0 - smoothstep(r - aa, r + aa, d);
}

void main() {
  vec2 px = vUv * uRes;
  px.y = uRes.y - px.y;

  vec3 graded = sampleGraded(px);

  float paperNoise = hash(floor(px * 0.5));
  vec3 paper = vec3(0.965, 0.955, 0.93) * (0.97 + 0.03 * paperNoise);

  float cD = screenDot(px, 0.2618, 0);  // 15°
  float mD = screenDot(px, 1.3090, 1);  // 75°
  float yD = screenDot(px, 0.0, 2);     // 0°
  float kD = screenDot(px, 0.7854, 3);  // 45°

  vec3 print = paper;
  print *= mix(vec3(1.0), vec3(0.0, 0.67, 0.94), cD);
  print *= mix(vec3(1.0), vec3(0.93, 0.05, 0.55), mD);
  print *= mix(vec3(1.0), vec3(1.0, 0.93, 0.0), yD);
  print *= mix(vec3(1.0), vec3(0.07, 0.07, 0.08), kD);

  vec3 col = mix(graded, print * 1.04, uMix);

  float g = hash(px + fract(uTime) * 917.0) - 0.5;
  col += g * uGrain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

@Component({
  selector: 'app-print-screen',
  template: `<canvas #canvas aria-hidden="true" [class.ready]="ready()"></canvas>`,
  styles: `
    :host { position: absolute; inset: 0; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 400ms ease; }
    canvas.ready { opacity: 1; }
  `,
})
export class PrintScreen {
  /** The video currently in front. */
  readonly source = input.required<HTMLVideoElement>();
  /** Shown until the video has a frame (and when it can't play). */
  readonly poster = input<string>();

  protected readonly ready = signal(false);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stop = this.start();
      if (stop) destroyRef.onDestroy(stop);
    });
  }

  private start(): (() => void) | null {
    const canvas = this.canvas().nativeElement;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) return null;

    const program = link(gl, VERT, FRAG);
    if (!program) return null;
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uRes = u('uRes'), uTexSize = u('uTexSize'), uCell = u('uCell'), uTime = u('uTime');
    gl.uniform1f(u('uMix'), LOOK.halftone);
    gl.uniform1f(u('uContrast'), LOOK.contrast);
    gl.uniform1f(u('uSaturation'), LOOK.saturation);
    gl.uniform1f(u('uGrain'), LOOK.grain);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let texW = 0, texH = 0, hasFrame = false, scale = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = canvas.clientWidth * dpr, h = canvas.clientHeight * dpr;
      const mp = (w * h) / 1e6;
      if (mp > LOOK.maxMegapixels) {
        const k = Math.sqrt(LOOK.maxMegapixels / mp);
        w *= k;
        h *= k;
      }
      canvas.width = Math.max(1, Math.round(w));
      canvas.height = Math.max(1, Math.round(h));
      scale = canvas.width / Math.max(1, canvas.clientWidth);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uCell, LOOK.cell * scale);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const upload = (src: TexImageSource, w: number, h: number) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      if (w !== texW || h !== texH) {
        texW = w;
        texH = h;
        gl.uniform2f(uTexSize, w, h);
      }
      hasFrame = true;
    };

    // Poster first, so the print look is there before the first video frame decodes.
    const poster = this.poster();
    if (poster) {
      const img = new Image();
      img.onload = () => {
        if (!hasFrame) {
          upload(img, img.naturalWidth, img.naturalHeight);
          draw(0);
        }
      };
      img.src = poster;
    }

    const draw = (t: number) => {
      if (!hasFrame) return;
      gl.uniform1f(uTime, t / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!this.ready()) this.ready.set(true);
    };

    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      // ~30 fps is plenty for the footage and halves the GPU work.
      if (t - last < 32) return;
      last = t;
      const v = this.source();
      if (v.readyState >= 2 && v.videoWidth) {
        try {
          upload(v, v.videoWidth, v.videoHeight);
        } catch {
          return; // frame not decodable yet
        }
      }
      draw(reduced ? 0 : t);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }
}

function link(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram | null {
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('[print-screen] shader:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const v = compile(gl.VERTEX_SHADER, vs);
  const f = compile(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
