/**
 * True GPU WebGL2 Post-Processing Shader Compositor for QuestBit Pixel RPG!
 *
 * Composites the crisp 2D ArenaCanvas onto a WebGL2 quad at 60 FPS with real GLSL shaders:
 * - Radial Shockwave Displacement (warps battlefield pixels along an expanding energy ring)
 * - Dynamic Chromatic Aberration (RGB split radiating from impact center)
 * - Multi-tap Bright-Pass GPU Anime Bloom (makes fire, lightning, beams & auras truly glow)
 * - Radial Motion Zoom Blur (speed sensation during dashes & ultimates)
 * - Anime Manga Impact Frame (2-frame high-contrast B&W / color-invert punch on ultimate hit!)
 * - Domain Expansion Color Grade & Cinematic Vignette
 *
 * Falls back gracefully to standard 2D rendering when WebGL2 is unavailable.
 */

export interface ShaderPostParams {
  /** Normalized 0..1 center of impact/shockwave */
  centerX: number;
  centerY: number;
  /** Expanding shockwave radius in UV space (0..1.4) */
  shockRadius: number;
  /** Shockwave distortion amplitude (0..0.055) */
  shockStrength: number;
  /** Chromatic aberration RGB split intensity (0..0.025) */
  chromatic: number;
  /** GPU bright-pass bloom intensity (0..1.4) */
  bloom: number;
  /** Radial zoom blur intensity (0..0.04) */
  radialBlur: number;
  /** Anime impact frame high-contrast B&W / invert punch (0..1) */
  impactInvert: number;
  /** White/accent additive screen flash (0..0.8) */
  flash: number;
  /** Domain atmosphere tint RGB (0..1 each) */
  tintR: number;
  tintG: number;
  tintB: number;
  /** Domain atmosphere blend (0..0.45) */
  tintStrength: number;
  /** Edge vignette darkness (0..0.65) */
  vignette: number;
}

export const IDLE_SHADER_PARAMS: ShaderPostParams = {
  centerX: 0.65,
  centerY: 0.52,
  shockRadius: 0,
  shockStrength: 0,
  chromatic: 0,
  bloom: 0.14,
  radialBlur: 0,
  impactInvert: 0,
  flash: 0,
  tintR: 1,
  tintG: 1,
  tintB: 1,
  tintStrength: 0,
  vignette: 0.12,
};

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uShockRadius;
uniform float uShockStrength;
uniform float uChromatic;
uniform float uBloom;
uniform float uRadialBlur;
uniform float uImpactInvert;
uniform float uFlash;
uniform vec3 uTint;
uniform float uTintStrength;
uniform float uVignette;

vec3 sampleTex(vec2 uv) {
  return texture(uTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(1.0, uResolution.y);

  // 1. Real-time Radial Shockwave Displacement!
  vec2 diff = uv - uCenter;
  vec2 aspectDiff = vec2(diff.x * aspect, diff.y);
  float dist = length(aspectDiff);
  float shockRingGlow = 0.0;

  if (uShockStrength > 0.0001 && uShockRadius > 0.001) {
    float bandWidth = 0.095;
    float delta = dist - uShockRadius;
    if (abs(delta) < bandWidth) {
      float wave = cos((delta / bandWidth) * 1.5707963);
      float disp = wave * wave * uShockStrength * sign(delta + 0.0001);
      vec2 dir = normalize(diff + vec2(0.00001));
      uv -= dir * disp;
      shockRingGlow = wave * wave * uShockStrength * 14.0;
    }
  }

  // 2. Chromatic Aberration (RGB Split) + Radial Zoom Blur!
  vec2 dirFromCenter = uv - uCenter;
  vec3 col;
  if (uRadialBlur > 0.0005) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      float f = float(i) / 5.0;
      vec2 sampleUv = uv - dirFromCenter * (uRadialBlur * f);
      if (uChromatic > 0.0005) {
        vec2 cOff = dirFromCenter * uChromatic;
        acc.r += sampleTex(sampleUv + cOff).r;
        acc.g += sampleTex(sampleUv).g;
        acc.b += sampleTex(sampleUv - cOff).b;
      } else {
        acc += sampleTex(sampleUv);
      }
    }
    col = acc / 6.0;
  } else if (uChromatic > 0.0005) {
    vec2 cOff = dirFromCenter * uChromatic;
    col.r = sampleTex(uv + cOff).r;
    col.g = sampleTex(uv).g;
    col.b = sampleTex(uv - cOff).b;
  } else {
    col = sampleTex(uv);
  }

  // 3. GPU 8-Tap Bright-Pass Anime Bloom / Neon Glow!
  if (uBloom > 0.01) {
    vec2 px = vec2(1.0) / max(vec2(1.0), uResolution);
    vec3 bloomAcc = vec3(0.0);
    float rad1 = 3.2;
    float rad2 = 7.0;

    vec2 dirs[8];
    dirs[0] = vec2( 1.0,  0.0);
    dirs[1] = vec2(-1.0,  0.0);
    dirs[2] = vec2( 0.0,  1.0);
    dirs[3] = vec2( 0.0, -1.0);
    dirs[4] = vec2( 0.707,  0.707);
    dirs[5] = vec2(-0.707,  0.707);
    dirs[6] = vec2( 0.707, -0.707);
    dirs[7] = vec2(-0.707, -0.707);

    for (int i = 0; i < 8; i++) {
      vec3 s1 = sampleTex(uv + dirs[i] * px * rad1);
      float l1 = dot(s1, vec3(0.299, 0.587, 0.114));
      bloomAcc += s1 * smoothstep(0.56, 0.96, l1) * 0.65;

      vec3 s2 = sampleTex(uv + dirs[i] * px * rad2);
      float l2 = dot(s2, vec3(0.299, 0.587, 0.114));
      bloomAcc += s2 * smoothstep(0.62, 0.98, l2) * 0.35;
    }
    col += (bloomAcc / 8.0) * uBloom;
  }

  // Highlight edge of shockwave ring subtly
  if (shockRingGlow > 0.01) {
    col += uTint * shockRingGlow * 0.45;
  }

  // 4. Domain Expansion Color Grade
  if (uTintStrength > 0.001) {
    vec3 tinted = mix(col, col * (uTint * 1.35 + vec3(0.15)), uTintStrength);
    col = tinted;
  }

  // 5. Anime Manga Impact Frame (2-frame high-contrast B&W / invert punch!)
  if (uImpactInvert > 0.01) {
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 mangaBW = lum > 0.44 ? vec3(1.0) : vec3(0.03, 0.01, 0.08);
    vec3 invCol = mix(vec3(1.0) - col, mangaBW, 0.72);
    col = mix(col, invCol, uImpactInvert);
  }

  // 6. Additive Flash
  if (uFlash > 0.001) {
    col = mix(col, vec3(1.0), uFlash * 0.7) + uTint * (uFlash * 0.35);
  }

  // 7. Cinematic Vignette
  if (uVignette > 0.001) {
    vec2 vDiff = (vUv - vec2(0.5)) * vec2(1.15, 1.0);
    float vDist = dot(vDiff, vDiff);
    float vig = 1.0 - clamp(vDist * 1.65 * uVignette, 0.0, 0.75);
    col *= vig;
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export class WebGLVfxCompositor {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  public readonly ready: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl) return;

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;

      const prog = gl.createProgram();
      if (!prog) return;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return;
      }

      const vao = gl.createVertexArray();
      const vbo = gl.createBuffer();
      if (!vao || !vbo) return;

      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      const tex = gl.createTexture();
      if (!tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const names = [
        'uTex',
        'uResolution',
        'uCenter',
        'uShockRadius',
        'uShockStrength',
        'uChromatic',
        'uBloom',
        'uRadialBlur',
        'uImpactInvert',
        'uFlash',
        'uTint',
        'uTintStrength',
        'uVignette',
      ];
      for (const n of names) {
        this.uniforms[n] = gl.getUniformLocation(prog, n);
      }

      this.gl = gl;
      this.program = prog;
      this.texture = tex;
      this.vao = vao;
      this.ready = true;
    } catch {
      this.ready = false;
    }
  }

  public render(source2D: HTMLCanvasElement, params: ShaderPostParams): void {
    const gl = this.gl;
    if (!gl || !this.program || !this.texture || !this.vao) return;

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    // Use NEAREST when completely idle for razor-sharp pixel art, LINEAR during distortion/bloom
    const isDistorted =
      params.shockStrength > 0.001 || params.radialBlur > 0.001 || params.chromatic > 0.001;
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MAG_FILTER,
      isDistorted ? gl.LINEAR : gl.NEAREST
    );
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source2D);

    gl.uniform1i(this.uniforms.uTex, 0);
    gl.uniform2f(this.uniforms.uResolution, gl.canvas.width, gl.canvas.height);
    gl.uniform2f(this.uniforms.uCenter, params.centerX, params.centerY);
    gl.uniform1f(this.uniforms.uShockRadius, params.shockRadius);
    gl.uniform1f(this.uniforms.uShockStrength, params.shockStrength);
    gl.uniform1f(this.uniforms.uChromatic, params.chromatic);
    gl.uniform1f(this.uniforms.uBloom, params.bloom);
    gl.uniform1f(this.uniforms.uRadialBlur, params.radialBlur);
    gl.uniform1f(this.uniforms.uImpactInvert, params.impactInvert);
    gl.uniform1f(this.uniforms.uFlash, params.flash);
    gl.uniform3f(this.uniforms.uTint, params.tintR, params.tintG, params.tintB);
    gl.uniform1f(this.uniforms.uTintStrength, params.tintStrength);
    gl.uniform1f(this.uniforms.uVignette, params.vignette);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  public dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    if (this.texture) gl.deleteTexture(this.texture);
    if (this.program) gl.deleteProgram(this.program);
    if (this.vao) gl.deleteVertexArray(this.vao);
    this.gl = null;
  }
}

export function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [1, 0.85, 0.4];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number.isFinite(r) ? r : 1,
    Number.isFinite(g) ? g : 0.85,
    Number.isFinite(b) ? b : 0.4,
  ];
}
