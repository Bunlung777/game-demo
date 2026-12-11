// Hi-Bit Pixel Art Buffer with Terraria-style 3-4 tone shading & colored outlines

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Terraria-style hue-shifted shading:
 * - Highlights shift slightly warmer/brighter
 * - Shadows & outlines shift slightly cooler/deeper (purple-blue tint)
 */
export function shadeColor(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (factor >= 0) {
    // Highlight: brighten + subtle warm lift
    return rgbToHex(
      r + (255 - r) * factor,
      g + (250 - g) * factor * 0.96,
      b + (235 - b) * factor * 0.85
    );
  }
  // Shadow: darken + subtle cool-indigo depth so colors stay rich like Terraria
  const k = 1 + factor; // factor is negative e.g. -0.35
  return rgbToHex(r * k * 0.93, g * k * 0.91, Math.min(255, b * k * 1.08 + 6 * -factor));
}

export function outlineForColor(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(
    Math.max(12, r * 0.28),
    Math.max(10, g * 0.24),
    Math.max(22, b * 0.36 + 10)
  );
}

export function makeRamp(baseHex: string) {
  return {
    hi: shadeColor(baseHex, 0.36),
    mid: baseHex,
    sh: shadeColor(baseHex, -0.28),
    deep: shadeColor(baseHex, -0.52),
    out: outlineForColor(baseHex),
  };
}

export class PixelBuffer {
  public readonly w: number;
  public readonly h: number;
  private grid: (string | null)[];

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.grid = new Array(w * h).fill(null);
  }

  public get(x: number, y: number): string | null {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return null;
    return this.grid[iy * this.w + ix];
  }

  public set(x: number, y: number, color: string | null): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.grid[iy * this.w + ix] = color;
  }

  public rect(x: number, y: number, w: number, h: number, color: string): void {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py += 1) {
      for (let px = x0; px < x1; px += 1) {
        this.set(px, py, color);
      }
    }
  }

  /** Shaded beveled pixel rectangle (Terraria armor/stone look) */
  public shadedRect(x: number, y: number, w: number, h: number, baseColor: string): void {
    const ramp = makeRamp(baseColor);
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    for (let dy = 0; dy < rh; dy += 1) {
      for (let dx = 0; dx < rw; dx += 1) {
        let c = ramp.mid;
        if (dy === 0 || (dx === 0 && dy < rh - 1)) c = ramp.hi;
        else if (dy === rh - 1 || dx === rw - 1) c = ramp.sh;
        this.set(x0 + dx, y0 + dy, c);
      }
    }
  }

  /** Filled pixel ellipse with automatic top-left highlight & bottom-right shadow */
  public ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    baseColor: string,
    shaded = true
  ): void {
    const ramp = makeRamp(baseColor);
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);

    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const nx = (x - cx) / Math.max(0.5, rx);
        const ny = (y - cy) / Math.max(0.5, ry);
        const d = nx * nx + ny * ny;
        if (d <= 1.0) {
          if (!shaded) {
            this.set(x, y, baseColor);
          } else {
            const light = -nx * 0.55 - ny * 0.7;
            const c =
              light > 0.48
                ? ramp.hi
                : light < -0.45
                  ? ramp.deep
                  : light < -0.1
                    ? ramp.sh
                    : ramp.mid;
            this.set(x, y, c);
          }
        }
      }
    }
  }

  /** Bresenham pixel line with optional thickness */
  public line(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    thickness = 1
  ): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;

    const r = Math.floor(thickness / 2);
    while (true) {
      if (thickness <= 1) {
        this.set(ix0, iy0, color);
      } else {
        this.rect(ix0 - r, iy0 - r, thickness, thickness, color);
      }
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  /** Filled triangle for tapered wings, horns, blades, claws, ears */
  public tri(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    baseColor: string,
    shaded = true
  ): void {
    const minX = Math.floor(Math.min(x0, x1, x2));
    const maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2));
    const maxY = Math.ceil(Math.max(y0, y1, y2));
    const ramp = makeRamp(baseColor);

    const edge = (ax: number, ay: number, bx: number, by: number, px: number, py: number) =>
      (px - ax) * (by - ay) - (py - ay) * (bx - ax);

    const area = edge(x0, y0, x1, y1, x2, y2);
    if (Math.abs(area) < 0.001) return;
    const sign = area > 0 ? 1 : -1;

    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const w0 = edge(x1, y1, x2, y2, x, y) * sign;
        const w1 = edge(x2, y2, x0, y0, x, y) * sign;
        const w2 = edge(x0, y0, x1, y1, x, y) * sign;
        if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
          if (!shaded) {
            this.set(x, y, baseColor);
          } else {
            const t = (y - minY) / Math.max(1, maxY - minY);
            const c = t < 0.28 ? ramp.hi : t > 0.72 ? ramp.sh : ramp.mid;
            this.set(x, y, c);
          }
        }
      }
    }
  }

  /**
   * Terraria Signature Pass:
   * Adds crisp 1px hue-matched dark colored outline around every silhouette edge!
   */
  public applyColoredOutline(): void {
    const copy = this.grid.slice();
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        if (copy[y * this.w + x] !== null) continue;
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
          const neighbor = copy[ny * this.w + nx];
          if (neighbor) {
            this.grid[y * this.w + x] = outlineForColor(neighbor);
            break;
          }
        }
      }
    }
  }

  /** Optional silhouette wash for undiscovered Codex entries */
  public applySilhouette(color: string): void {
    for (let i = 0; i < this.grid.length; i += 1) {
      if (this.grid[i] !== null) this.grid[i] = color;
    }
  }

  /** Optional bright white/gold hit-flash */
  public applyHitFlash(): void {
    for (let i = 0; i < this.grid.length; i += 1) {
      if (this.grid[i] !== null) {
        this.grid[i] = i % 3 === 0 ? '#ffe66d' : '#ffffff';
      }
    }
  }

  /** Rasterizes buffer onto an offscreen canvas (1:1 logical pixels) */
  public toCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.w;
    canvas.height = this.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        const c = this.grid[y * this.w + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  /** Returns tight bounding box of non-empty pixels */
  public getBounds(): { minX: number; minY: number; maxX: number; maxY: number } | null {
    let minX = this.w;
    let minY = this.h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        if (this.grid[y * this.w + x] !== null) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) return null;
    return { minX, minY, maxX, maxY };
  }
}
