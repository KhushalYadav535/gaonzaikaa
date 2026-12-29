import React, { useEffect, useRef } from 'react';

/**
 * Lightweight GPU WebGL GLSL silk-gradient shader (ShaderGradient / UnicornStudio aesthetic).
 * Renders warm flowing saffron, terracotta, and parchment waves at 60fps in ~3KB with zero heavy 3D deps.
 * Gracefully falls back to a soft CSS radial aura when WebGL or motion is unavailable.
 */
const VERT = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG = `
  precision mediump float;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;

  float noise(vec2 p) {
    return sin(p.x) * sin(p.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_res.x / max(u_res.y, 1.0);

    vec2 m = (u_mouse - 0.5) * 0.35;
    float t = u_time * 0.28;

    float w1 = noise(p * 1.9 + vec2(t, -t * 0.6) + m);
    float w2 = noise(p * 2.6 - vec2(t * 0.7, t * 0.9) - m * 0.8 + w1 * 0.9);
    float blend = clamp(0.5 + 0.35 * w1 + 0.28 * w2, 0.0, 1.0);

    vec3 cream = vec3(0.985, 0.968, 0.945);
    vec3 peach = vec3(0.996, 0.875, 0.765);
    vec3 saffron = vec3(0.988, 0.565, 0.245);
    vec3 cardamom = vec3(0.865, 0.945, 0.895);

    vec3 col = mix(cream, peach, smoothstep(0.15, 0.72, blend));
    float spot = smoothstep(1.35, 0.15, length(p - vec2(0.55 + sin(t) * 0.25, 0.25 + cos(t * 0.7) * 0.2)));
    col = mix(col, saffron, spot * 0.34);

    float freshSpot = smoothstep(1.25, 0.2, length(p - vec2(-0.75 + cos(t * 0.6) * 0.2, -0.45)));
    col = mix(col, cardamom, freshSpot * 0.35);

    // Subtle vertical wash into canvas cream at bottom edge
    col = mix(cream, col, smoothstep(0.0, 0.35, uv.y));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const ShaderAura: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const start = performance.now();
    const render = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none w-full h-full ${className}`}
      style={{
        background:
          'radial-gradient(circle at 75% 25%, rgba(252,128,25,0.28), transparent 52%), radial-gradient(circle at 20% 75%, rgba(22,163,74,0.16), transparent 50%), #faf7f2',
      }}
    />
  );
};

export default ShaderAura;
