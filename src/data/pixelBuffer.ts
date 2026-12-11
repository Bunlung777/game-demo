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
   * Scanline-filled integer pixel polygon (zero anti-aliasing, razor-sharp edges).
   */
  public fillPolygon(pts: Array<[number, number]>, color: string): void {
    if (pts.length < 3) return;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.h - 1, Math.ceil(maxY));

    for (let y = yStart; y <= yEnd; y += 1) {
      const sy = y + 0.5;
      const nodes: number[] = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if ((yi <= sy && yj > sy) || (yj <= sy && yi > sy)) {
          nodes.push(xi + ((sy - yi) / (yj - yi)) * (xj - xi));
        }
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i < nodes.length - 1; i += 2) {
        const x0 = Math.max(0, Math.ceil(nodes[i] - 0.5));
        const x1 = Math.min(this.w - 1, Math.floor(nodes[i + 1] - 0.5));
        for (let x = x0; x <= x1; x += 1) {
          this.set(x, y, color);
        }
      }
    }
  }

  /**
   * 1px integer Bresenham lineart along a polygon path.
   */
  public strokePolygon(pts: Array<[number, number]>, color: string, closed = true): void {
    if (pts.length < 2) return;
    for (let i = 0; i < pts.length - 1; i += 1) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], color, 1);
    }
    if (closed && pts.length >= 3) {
      this.line(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], color, 1);
    }
  }

  /**
   * Fills an integer polygon with crisp 1px colored pixel lineart on its boundary.
   */
  public fillOutlinedPolygon(
    pts: Array<[number, number]>,
    fillColor: string,
    outlineColor: string
  ): void {
    this.fillPolygon(pts, fillColor);
    this.strokePolygon(pts, outlineColor, true);
  }

  /**
   * Strict integer quadratic Bezier pixel curve (for curved anime lashes, bangs, collars).
   */
  public strokeQuadCurve(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    color: string,
    thickness = 1
  ): void {
    const steps = Math.max(
      12,
      Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) * 1.5)
    );
    let prevX = Math.round(x0);
    let prevY = Math.round(y0);
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const mt = 1 - t;
      const px = Math.round(mt * mt * x0 + 2 * mt * t * cx + t * t * x1);
      const py = Math.round(mt * mt * y0 + 2 * mt * t * cy + t * t * y1);
      if (px !== prevX || py !== prevY) {
        this.line(prevX, prevY, px, py, color, thickness);
        prevX = px;
        prevY = py;
      }
    }
  }

  /**
   * Draws an organic sweeping tapered anime hair lock, ponytail, ribbon, or coat fold
   * strictly on the integer pixel grid (with optional 1px pixel outline pass).
   */
  public fillTaperedCurve(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    rStart: number,
    rEnd: number,
    color: string,
    outlineColor?: string
  ): void {
    const steps = 16;
    const leftPts: Array<[number, number]> = [];
    const rightPts: Array<[number, number]> = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
      const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const r = rStart + (rEnd - rStart) * t;
      leftPts.push([px + nx * r, py + ny * r]);
      rightPts.push([px - nx * r, py - ny * r]);
    }

    const poly = [...leftPts, ...rightPts.reverse()];
    this.fillPolygon(poly, color);
    if (outlineColor) {
      this.strokePolygon(poly, outlineColor, true);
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

  /**
   * Classic 32-bit Anime Pixel RPG Pass:
   * Adds crisp solid black/deep-ink 1px outline around all non-empty pixels.
   */
  public applyBlackOutline(outlineColor = '#0c0814', includeCorners = false): void {
    const copy = this.grid.slice();
    const dirs = includeCorners
      ? [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]
      : [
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
          if (copy[ny * this.w + nx] !== null) {
            this.grid[y * this.w + x] = outlineColor;
            break;
          }
        }
      }
    }
  }

  /** Composites another PixelBuffer onto this buffer at (ox, oy) */
  public stamp(src: PixelBuffer, ox = 0, oy = 0): void {
    const dx0 = Math.round(ox);
    const dy0 = Math.round(oy);
    for (let y = 0; y < src.h; y += 1) {
      const ty = y + dy0;
      if (ty < 0 || ty >= this.h) continue;
      for (let x = 0; x < src.w; x += 1) {
        const c = src.grid[y * src.w + x];
        if (c === null) continue;
        const tx = x + dx0;
        if (tx < 0 || tx >= this.w) continue;
        this.grid[ty * this.w + tx] = c;
      }
    }
  }

  /** Outlines a sub-layer in crisp black ink and composites it cleanly on top */
  public stampOutlined(
    src: PixelBuffer,
    outlineColor = '#0c0814',
    ox = 0,
    oy = 0,
    includeCorners = false
  ): void {
    src.applyBlackOutline(outlineColor, includeCorners);
    this.stamp(src, ox, oy);
  }

  /** Crisp 4-point pixel RPG sparkle star (+ or diamond) */
  public drawSparkle(
    cx: number,
    cy: number,
    radius: number,
    coreColor = '#ffffff',
    glowColor = '#ffd166',
    outlineColor?: string
  ): void {
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const r = Math.max(1, Math.round(radius));
    if (outlineColor) {
      for (let d = -r - 1; d <= r + 1; d += 1) {
        this.set(ix + d, iy - 1, outlineColor);
        this.set(ix + d, iy + 1, outlineColor);
        this.set(ix - 1, iy + d, outlineColor);
        this.set(ix + 1, iy + d, outlineColor);
      }
      this.set(ix - r - 1, iy, outlineColor);
      this.set(ix + r + 1, iy, outlineColor);
      this.set(ix, iy - r - 1, outlineColor);
      this.set(ix, iy + r + 1, outlineColor);
    }
    for (let d = -r; d <= r; d += 1) {
      const col = Math.abs(d) <= 1 ? coreColor : glowColor;
      this.set(ix + d, iy, col);
      this.set(ix, iy + d, col);
    }
    if (r >= 3) {
      this.set(ix - 1, iy - 1, glowColor);
      this.set(ix + 1, iy - 1, glowColor);
      this.set(ix - 1, iy + 1, glowColor);
      this.set(ix + 1, iy + 1, glowColor);
    }
    this.set(ix, iy, coreColor);
  }

  /** Crisp clustered pixel flame tongue (zero anti-aliasing) */
  public drawPixelFlame(
    cx: number,
    baseY: number,
    w: number,
    h: number,
    outerHex: string,
    midHex: string,
    coreHex = '#fff7c2',
    lean = 0
  ): void {
    const hw = w / 2;
    this.fillPolygon(
      [
        [cx - hw, baseY],
        [cx - hw * 1.05 + lean * 0.3, baseY - h * 0.42],
        [cx + lean, baseY - h],
        [cx + hw * 0.95 + lean * 0.35, baseY - h * 0.48],
        [cx + hw, baseY],
        [cx, baseY + Math.max(1, Math.round(hw * 0.5))],
      ],
      outerHex
    );
    this.fillPolygon(
      [
        [cx - hw * 0.65, baseY - 1],
        [cx - hw * 0.55 + lean * 0.25, baseY - h * 0.38],
        [cx + lean * 0.72, baseY - h * 0.74],
        [cx + hw * 0.55 + lean * 0.25, baseY - h * 0.38],
        [cx + hw * 0.65, baseY - 1],
      ],
      midHex
    );
    this.fillPolygon(
      [
        [cx - hw * 0.32, baseY - 1],
        [cx + lean * 0.4, baseY - h * 0.45],
        [cx + hw * 0.32, baseY - 1],
      ],
      coreHex
    );
  }

  /** Stepped pixel energy swirl arc (like wind/aura rings in 32-bit Anime Pixel RPGs) */
  public drawSwirlArc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    startRad: number,
    endRad: number,
    thickness: number,
    mainHex: string,
    hiHex: string,
    outlineHex?: string
  ): void {
    const steps = Math.max(18, Math.ceil(Math.abs(endRad - startRad) * Math.max(rx, ry) * 1.4));
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const a = startRad + (endRad - startRad) * t;
      const taper = Math.sin(t * Math.PI);
      const th = Math.max(1, Math.round(thickness * (0.35 + 0.65 * taper)));
      pts.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), th]);
    }
    if (outlineHex) {
      for (const [px, py, th] of pts) {
        const r = Math.floor((th + 2) / 2);
        this.rect(px - r, py - r, th + 2, th + 2, outlineHex);
      }
    }
    for (const [px, py, th] of pts) {
      const r = Math.floor(th / 2);
      this.rect(px - r, py - r, th, th, mainHex);
    }
    for (let i = 2; i < pts.length - 2; i += 1) {
      const [px, py] = pts[i];
      this.set(px, py, hiHex);
    }
  }

  /** Jagged pixel lightning bolt */
  public drawLightning(
    pts: Array<[number, number]>,
    outerHex: string,
    coreHex = '#ffffff',
    thickness = 2
  ): void {
    for (let i = 0; i < pts.length - 1; i += 1) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], outerHex, thickness);
    }
    for (let i = 0; i < pts.length - 1; i += 1) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], coreHex, 1);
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
