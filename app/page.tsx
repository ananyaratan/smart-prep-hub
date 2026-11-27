"use client";

import { useState } from "react";
import { ShaderBackground } from "@/components/ui/theme-1";
import { HorizonHeroSection } from "@/components/ui/horizon-hero-section";
import { PrepHubWorkspace } from "@/components/prep-hub/PrepHubWorkspace";

export default function HomePage() {
  const [silkPaused, setSilkPaused] = useState(false);

  const scrollToHub = () => {
    document.getElementById("prep-hub-shell")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-black text-zinc-100">
      {/* Fixed Silk WebGL Shader Backdrop */}
      {!silkPaused && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <ShaderBackground className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/80" />
        </div>
      )}

      {/* Horizon 3D Hero Section */}
      <HorizonHeroSection onEnterHub={scrollToHub} />

      {/* Main Prep Hub Workspace */}
      <div
        id="prep-hub-shell"
        className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8"
      >
        <PrepHubWorkspace
          silkPaused={silkPaused}
          onToggleSilk={() => setSilkPaused((prev) => !prev)}
        />
      </div>
    </main>
  );
}
