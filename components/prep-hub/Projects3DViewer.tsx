"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ChevronLeft, ChevronRight, Mic, Plus, RotateCw } from "lucide-react";
import { Project3DItem } from "./types";

interface Projects3DViewerProps {
  projects: Project3DItem[];
  jdText: string;
  onAddProject: (proj: Project3DItem) => void;
  onPitchProject: (proj: Project3DItem) => void;
}

export function Projects3DViewer({
  projects,
  jdText,
  onAddProject,
  onPitchProject,
}: Projects3DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [layoutMode, setLayoutMode] = useState<"carousel" | "helix" | "wireframe">("carousel");
  const [autoRotate, setAutoRotate] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [newStack, setNewStack] = useState("");
  const [newSummary, setNewSummary] = useState("");

  const orbitRef = useRef({ yaw: 0, pitch: 0.22, zoom: 11.5, dragging: false, px: 0, py: 0 });
  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      Math.max(1, parent.clientWidth) / Math.max(1, parent.clientHeight),
      0.1,
      100
    );
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(parent.clientWidth, parent.clientHeight, false);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.PointLight(0xd9fe9a, 2.2, 40);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 40);
    rimLight.position.set(-8, -4, -6);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(24, 24, 0x3f6212, 0x18181b);
    grid.position.y = -2.6;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);
    const meshes: THREE.Group[] = [];

    projects.forEach((proj, idx) => {
      const node = new THREE.Group();
      const isSelected = idx === selectedIdx;
      const boxGeo = new THREE.BoxGeometry(2.1, 2.8, 0.35);
      const boxMat = new THREE.MeshStandardMaterial({
        color: proj.color,
        roughness: 0.25,
        metalness: 0.6,
        transparent: true,
        opacity: isSelected ? 0.9 : 0.48,
        wireframe: layoutMode === "wireframe",
      });
      node.add(new THREE.Mesh(boxGeo, boxMat));

      const edges = new THREE.EdgesGeometry(boxGeo);
      const lineMat = new THREE.LineBasicMaterial({
        color: isSelected ? 0xd9fe9a : 0x52525b,
      });
      node.add(new THREE.LineSegments(edges, lineMat));

      const satCount = Math.min(5, Math.max(2, proj.stack.length));
      for (let s = 0; s < satCount; s++) {
        const ang = (s / satCount) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 12, 12),
          new THREE.MeshBasicMaterial({ color: isSelected ? 0xd9fe9a : proj.color })
        );
        orb.position.set(Math.cos(ang) * 1.55, Math.sin(ang) * 1.65, 0.35);
        node.add(orb);
      }

      const n = projects.length;
      const angle = (idx / n) * Math.PI * 2;
      if (layoutMode === "helix") {
        node.position.set(Math.cos(angle) * 4.2, (idx - (n - 1) / 2) * 1.4, Math.sin(angle) * 4.2);
        node.lookAt(0, node.position.y, 0);
      } else {
        node.position.set(Math.cos(angle) * 4.4, 0, Math.sin(angle) * 4.4);
        node.lookAt(0, 0, 0);
      }
      const scale = isSelected ? 1.15 : 0.85;
      node.scale.set(scale, scale, scale);
      group.add(node);
      meshes.push(node);
    });

    const onResize = () => {
      const w = parent.clientWidth || 600;
      const h = parent.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.px = e.clientX;
      orbitRef.current.py = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.px;
      const dy = e.clientY - orbitRef.current.py;
      orbitRef.current.px = e.clientX;
      orbitRef.current.py = e.clientY;
      orbitRef.current.yaw -= dx * 0.008;
      orbitRef.current.pitch = Math.max(-0.5, Math.min(0.85, orbitRef.current.pitch + dy * 0.006));
    };
    const onPointerUp = () => {
      orbitRef.current.dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.zoom = Math.max(6.5, Math.min(18, orbitRef.current.zoom + e.deltaY * 0.01));
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (autoRotateRef.current && !orbitRef.current.dragging) {
        orbitRef.current.yaw += 0.004;
      }
      const { yaw, pitch, zoom } = orbitRef.current;
      camera.position.x = Math.sin(yaw) * Math.cos(pitch) * zoom;
      camera.position.y = Math.sin(pitch) * zoom * 0.7;
      camera.position.z = Math.cos(yaw) * Math.cos(pitch) * zoom;
      camera.lookAt(0, 0, 0);
      meshes.forEach((m, i) => {
        m.rotation.y += i === selectedIdx ? 0.006 : 0.002;
      });
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      renderer.dispose();
    };
  }, [projects, selectedIdx, layoutMode]);

  const active = projects[selectedIdx] || projects[0];
  const jdLower = jdText.toLowerCase();
  const matchedCount = active ? active.stack.filter((s) => jdLower.includes(s.toLowerCase())).length : 0;
  const fitPct = active
    ? Math.min(98, Math.max(35, Math.round((matchedCount / Math.max(1, active.stack.length)) * 100) + 25))
    : 0;

  const selectIndex = (idx: number) => {
    setSelectedIdx(idx);
    orbitRef.current.yaw = -(idx / projects.length) * Math.PI * 2 + Math.PI / 2;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const stack = newStack.trim()
      ? newStack.split(",").map((s) => s.trim()).filter(Boolean)
      : ["TypeScript", "React"];
    onAddProject({
      id: `p_${Date.now()}`,
      title: newTitle.trim(),
      category: "Custom Portfolio Project",
      color: 0xa3e635,
      stack,
      summary: newSummary.trim() || `Built ${newTitle.trim()} using ${stack.join(", ")}.`,
      upgrade: "Add benchmark metrics and automated test coverage to strengthen JD alignment.",
    });
    setSelectedIdx(projects.length);
    setNewTitle("");
    setNewStack("");
    setNewSummary("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">3D Portfolio &amp; Project Architecture Viewer</h2>
          <p className="text-xs text-zinc-400">
            Drag to orbit in 3D, switch layout modes, and inspect how each project maps to your target JD.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={layoutMode}
            onChange={(e) => setLayoutMode(e.target.value as "carousel" | "helix" | "wireframe")}
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-1.5 text-xs text-lime-300 focus:outline-none"
          >
            <option value="carousel">Orbit Carousel</option>
            <option value="helix">3D Spiral Helix</option>
            <option value="wireframe">Blueprint Wireframe</option>
          </select>
          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-lime-300/40"
          >
            <RotateCw className="h-3.5 w-3.5 text-lime-300" />
            <span>{autoRotate ? "Auto-Orbit: On" : "Auto-Orbit: Off"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/85 backdrop-blur-xl lg:col-span-7">
          <div className="relative h-[430px] w-full">
            <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
            <div className="pointer-events-none absolute left-4 top-4 rounded-xl border border-white/10 bg-black/65 px-3 py-1.5 text-[11px] text-zinc-300 backdrop-blur-md">
              <span className="font-semibold text-lime-300">Drag</span> to rotate •{" "}
              <span className="font-semibold text-lime-300">Scroll</span> to zoom
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => selectIndex((selectedIdx - 1 + projects.length) % projects.length)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/75 px-3 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-lime-300/40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
              <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-3 py-1.5 backdrop-blur-md">
                {projects.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Select ${p.title}`}
                    onClick={() => selectIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === selectedIdx ? "w-5 bg-lime-300" : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => selectIndex((selectedIdx + 1) % projects.length)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/75 px-3 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-lime-300/40"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {active && (
            <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-5 backdrop-blur-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-lime-300">
                    {active.category}
                  </span>
                  <h3 className="mt-0.5 text-lg font-semibold text-white">{active.title}</h3>
                </div>
                <div className="rounded-xl border border-lime-300/30 bg-lime-300/10 px-2.5 py-1 text-center">
                  <div className="text-sm font-bold text-lime-300">{fitPct}%</div>
                  <div className="text-[10px] text-zinc-400">JD Fit</div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">{active.summary}</p>
              <div className="mt-4">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Stack &amp; Signals
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.stack.map((st) => {
                    const isMatch = jdLower.includes(st.toLowerCase());
                    return (
                      <span
                        key={st}
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium ${
                          isMatch
                            ? "border-lime-300/40 bg-lime-300/15 text-lime-200"
                            : "border-white/10 bg-white/5 text-zinc-300"
                        }`}
                      >
                        {st}
                        {isMatch ? " ✓" : ""}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-white/10 bg-black/45 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Upgrade for Target JD
                </div>
                <p className="mt-1 text-xs text-zinc-300">{active.upgrade}</p>
              </div>
              <button
                type="button"
                onClick={() => onPitchProject(active)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-lime-200"
              >
                <Mic className="h-4 w-4" />
                <span>Pitch This Project to Mock Coach</span>
              </button>
            </div>
          )}

          <form
            onSubmit={handleAdd}
            className="space-y-2.5 rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Add Project to 3D Showcase
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Project Title"
                className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-lime-300/50 focus:outline-none"
              />
              <input
                type="text"
                value={newStack}
                onChange={(e) => setNewStack(e.target.value)}
                placeholder="Stack (e.g. React, Redis)"
                className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-lime-300/50 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="1-line impact or architecture note..."
                className="flex-1 rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-lime-300/50 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl border border-lime-300/40 bg-lime-300/15 px-3.5 py-2 text-xs font-semibold text-lime-200 transition hover:bg-lime-300 hover:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add 3D</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
