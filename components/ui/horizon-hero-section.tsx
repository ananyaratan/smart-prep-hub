"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowDown, Orbit, Sparkles } from "lucide-react";

interface HorizonHeroSectionProps {
  onEnterHub?: () => void;
}

export function HorizonHeroSection({ onEnterHub }: HorizonHeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.00025);

    const rect = section.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(
      75,
      Math.max(1, rect.width) / Math.max(1, rect.height),
      0.1,
      2000
    );
    camera.position.set(0, 25, 160);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(rect.width, rect.height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.75;

    const starFields: THREE.Points[] = [];
    const starCount = 1800;
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const sizes = new Float32Array(starCount);

      for (let j = 0; j < starCount; j++) {
        const radius = 200 + Math.random() * 800;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);

        positions[j * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[j * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[j * 3 + 2] = radius * Math.cos(phi);

        const col = new THREE.Color();
        const pick = Math.random();
        if (pick < 0.7) col.setHSL(0, 0, 0.8 + Math.random() * 0.2);
        else if (pick < 0.9) col.setHSL(0.22, 0.65, 0.8);
        else col.setHSL(0.6, 0.5, 0.8);

        colors[j * 3] = col.r;
        colors[j * 3 + 1] = col.g;
        colors[j * 3 + 2] = col.b;
        sizes[j] = Math.random() * 2 + 0.6;
      }

      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 }, depth: { value: i } },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          uniform float time;
          uniform float depth;
          void main() {
            vColor = color;
            vec3 pos = position;
            float angle = time * 0.05 * (1.0 - depth * 0.3);
            mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
            pos.xy = rot * pos.xy;
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (260.0 / max(1.0, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            gl_FragColor = vec4(vColor, 1.0 - smoothstep(0.0, 0.5, dist));
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const pts = new THREE.Points(geo, mat);
      scene.add(pts);
      starFields.push(pts);
    }

    const nebGeo = new THREE.PlaneGeometry(4000, 2200, 48, 48);
    const nebMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0x0033ff) },
        color2: { value: new THREE.Color(0xff0066) },
        opacity: { value: 0.28 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vElevation;
        uniform float time;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float elevation = sin(pos.x * 0.01 + time) * cos(pos.y * 0.01 + time) * 20.0;
          pos.z += elevation;
          vElevation = elevation;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform float opacity;
        uniform float time;
        varying vec2 vUv;
        varying float vElevation;
        void main() {
          float mixFactor = sin(vUv.x * 10.0 + time) * cos(vUv.y * 10.0 + time);
          vec3 color = mix(color1, color2, mixFactor * 0.5 + 0.5);
          float alpha = max(0.0, opacity * (1.0 - length(vUv - 0.5) * 2.0));
          alpha *= 1.0 + vElevation * 0.01;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const nebula = new THREE.Mesh(nebGeo, nebMat);
    nebula.position.z = -900;
    scene.add(nebula);

    const mountains: THREE.Mesh[] = [];
    const layers = [
      { distance: -60, height: 55, color: 0x1a1a2e, opacity: 1 },
      { distance: -110, height: 75, color: 0x16213e, opacity: 0.85 },
      { distance: -160, height: 95, color: 0x0f3460, opacity: 0.65 },
      { distance: -210, height: 115, color: 0x0a4668, opacity: 0.45 },
    ];
    layers.forEach((layer) => {
      const pts: THREE.Vector2[] = [];
      const segments = 48;
      for (let i = 0; i <= segments; i++) {
        const x = (i / segments - 0.5) * 1100;
        const y =
          Math.sin(i * 0.14) * layer.height +
          Math.sin(i * 0.07) * layer.height * 0.5 -
          85;
        pts.push(new THREE.Vector2(x, y));
      }
      pts.push(new THREE.Vector2(1500, -320));
      pts.push(new THREE.Vector2(-1500, -320));
      const shape = new THREE.Shape(pts);
      const geo = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshBasicMaterial({
        color: layer.color,
        transparent: true,
        opacity: layer.opacity,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = layer.distance;
      scene.add(mesh);
      mountains.push(mesh);
    });

    const atmGeo = new THREE.SphereGeometry(600, 24, 24);
    const atmMat = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform float time;
        void main() {
          float intensity = pow(max(0.0, 0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
          vec3 atmosphere = vec3(0.3, 0.6, 1.0) * intensity * (sin(time * 2.0) * 0.1 + 0.9);
          gl_FragColor = vec4(atmosphere, intensity * 0.25);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    scene.add(new THREE.Mesh(atmGeo, atmMat));

    let time = 0;
    let lastTs = performance.now();
    let targetCamZ = 160;
    let targetCamY = 25;
    let raf = 0;

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);
      setCurrentSection(Math.min(2, Math.floor(progress * 2.5)));
      targetCamZ = 160 - progress * 220;
      targetCamY = 25 + progress * 20;
    };

    const onResize = () => {
      const r = section.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height, false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;
      if (!pausedRef.current) {
        time += dt;
        starFields.forEach((sf) => {
          (sf.material as THREE.ShaderMaterial).uniforms.time.value = time;
        });
        nebMat.uniforms.time.value = time * 0.5;
        atmMat.uniforms.time.value = time;
        camera.position.z += (targetCamZ - camera.position.z) * 0.06;
        camera.position.y += (targetCamY - camera.position.y) * 0.06;
        camera.position.x = Math.sin(time * 0.15) * 4;
        camera.lookAt(0, 10, -600);
        mountains.forEach((m, i) => {
          const pFactor = 1 + i * 0.45;
          m.position.x = Math.sin(time * 0.12) * 3 * pFactor;
          m.position.y = 35 + Math.cos(time * 0.16) * 1.5 * pFactor;
        });
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      starFields.forEach((sf) => {
        sf.geometry.dispose();
        (sf.material as THREE.Material).dispose();
      });
      mountains.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      nebGeo.dispose();
      nebMat.dispose();
      atmGeo.dispose();
      atmMat.dispose();
      renderer.dispose();
    };
  }, []);

  const titleChars = "HORIZON".split("");

  return (
    <section
      ref={sectionRef}
      id="horizon-hero"
      className="relative z-10 flex min-h-[82vh] w-full flex-col items-center justify-center overflow-hidden border-b border-white/10 bg-black/75 px-6 py-16"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#060a02]" />

      <div className="pointer-events-none absolute left-5 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 sm:flex">
        <div className="flex flex-col gap-1.5">
          <span className="h-0.5 w-5 bg-lime-300/80" />
          <span className="h-0.5 w-3.5 bg-white/50" />
          <span className="h-0.5 w-5 bg-white/50" />
        </div>
        <div
          className="text-[10px] font-semibold tracking-[0.35em] text-zinc-400"
          style={{ writingMode: "vertical-rl" }}
        >
          SPACE · PREP
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="horizon-fade-up mb-4 inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-widest text-lime-200 backdrop-blur-md">
          <Orbit className="h-3.5 w-3.5 text-lime-300" />
          <span>Career Launchpad · 3D Cosmos</span>
        </div>

        <h1 className="text-5xl font-black tracking-[0.22em] text-white drop-shadow-[0_0_28px_rgba(217,254,154,0.22)] sm:text-7xl">
          {titleChars.map((ch, idx) => (
            <span
              key={idx}
              className="horizon-char"
              style={{ animationDelay: `${idx * 55}ms` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        <div className="horizon-fade-up mt-5 space-y-1 text-sm text-zinc-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-base">
          <p>Where preparation meets opportunity,</p>
          <p className="text-zinc-200">
            tailor your resume, master technical rounds, and ship offers.
          </p>
        </div>

        <div className="horizon-fade-up mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterHub}
            className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-5 py-2.5 text-xs font-semibold text-zinc-950 shadow-lg shadow-lime-300/20 transition hover:bg-lime-200 sm:text-sm"
          >
            <span>Launch Prep Hub</span>
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-lime-300/40 hover:bg-white/10 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-lime-300" />
            <span>{paused ? "Resume 3D Scene" : "Pause 3D Scene"}</span>
          </button>
        </div>
      </div>

      <div className="horizon-fade-up absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-black/60 px-4 py-1.5 backdrop-blur-md">
        <span className="text-[10px] font-semibold tracking-widest text-zinc-400">SCROLL</span>
        <div className="h-1 w-24 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full bg-lime-300 transition-all duration-150"
            style={{ width: `${Math.round(scrollProgress * 100)}%` }}
          />
        </div>
        <span className="font-mono text-[11px] text-lime-300">
          {String(currentSection).padStart(2, "0")} / 02
        </span>
      </div>
    </section>
  );
}
