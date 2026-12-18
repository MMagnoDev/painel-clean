"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { NICHES } from "@/lib/clenimo-data";
import { buildBrandGradient, GradientStyle } from "@/lib/gradient";
import { LenisProvider } from "@/components/LenisProvider";
import { ClenimoNav } from "@/components/ClenimoNav";
import { CoverSection } from "@/components/clenimo/CoverSection";
import { ConstructionSection } from "@/components/clenimo/ConstructionSection";
import { MotionStageSection } from "@/components/clenimo/MotionStageSection";
import { VersionsSection } from "@/components/clenimo/VersionsSection";
import { PlaygroundPanel } from "@/components/clenimo/PlaygroundPanel";
import { ClearspaceAndMinSection } from "@/components/clenimo/ClearspaceAndMinSection";
import { ColorsGradientSection } from "@/components/clenimo/ColorsGradientSection";
import { TypeSection } from "@/components/clenimo/TypeSection";
import { SitePreviewSection } from "@/components/clenimo/SitePreviewSection";
import { VoiceBlockSection } from "@/components/clenimo/VoiceBlockSection";
import { InUseSection } from "@/components/clenimo/InUseSection";
import { MisuseSection } from "@/components/clenimo/MisuseSection";
import { KitAndFooterSection } from "@/components/clenimo/KitAndFooterSection";

export default function HomePage() {
  const [nicheId, setNicheId] = useState(NICHES[0].id);
  const [brandId, setBrandId] = useState(NICHES[0].brands[0].id);
  const [gradStyle, setGradStyle] = useState<GradientStyle>("suave");
  const [gradAngle, setGradAngle] = useState(135);
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeNiche = useMemo(
    () => NICHES.find((n) => n.id === nicheId) ?? NICHES[0],
    [nicheId]
  );

  const activeBrand = useMemo(
    () => activeNiche.brands.find((b) => b.id === brandId) ?? activeNiche.brands[0],
    [activeNiche, brandId]
  );

  const primaryHex = activeBrand.colors[0]?.hex ?? "#2B7DE9";
  const accentHex = activeBrand.colors[1]?.hex ?? "#E5B869";

  const gradCss = useMemo(
    () => buildBrandGradient(primaryHex, accentHex, gradStyle, gradAngle),
    [primaryHex, accentHex, gradStyle, gradAngle]
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
  }, [themeMode]);

  const animateStageTransition = () => {
    const el = stageRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.fromTo(
      el,
      { opacity: 0.82, y: 14 },
      { opacity: 1, y: 0, duration: 0.85, ease: "power2.out" }
    );
  };

  const handleSelectNiche = (nextNicheId: string) => {
    setNicheId(nextNicheId);
    const nextNiche = NICHES.find((n) => n.id === nextNicheId);
    if (nextNiche) {
      setBrandId(nextNiche.brands[0].id);
    }
    animateStageTransition();
  };

  const handleSelectBrand = (nextBrandId: string) => {
    setBrandId(nextBrandId);
    animateStageTransition();
  };

  const handleNavigateSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (!reduced) {
      gsap.fromTo(
        target,
        { opacity: 0.82, y: 16 },
        { opacity: 1, y: 0, duration: 0.95, ease: "power2.out" }
      );
    }
  };

  return (
    <LenisProvider>
      <div
        className="min-h-screen"
        style={
          {
            "--brand": primaryHex,
            "--brand-accent": accentHex,
            "--brand-soft": activeBrand.soft,
            "--brand-ink": activeBrand.ink,
            "--grad": gradCss,
          } as React.CSSProperties
        }
      >
        <ClenimoNav
          nicheId={activeNiche.id}
          brandId={activeBrand.id}
          onSelectNiche={handleSelectNiche}
          onSelectBrand={handleSelectBrand}
          activeBrand={activeBrand}
          themeMode={themeMode}
          onToggleTheme={setThemeMode}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          onNavigateSection={handleNavigateSection}
        />

        {/* Rounded framed stage matching the Orbelo reference */}
        <main
          className={`pt-14 lg:pt-3 p-2 sm:p-3 stage-main ${
            sidebarCollapsed ? "is-expanded" : ""
          }`}
        >
          <div
            ref={stageRef}
            className="overflow-hidden"
            style={{
              borderRadius: "var(--radius-stage)",
              backgroundColor: "var(--surface)",
              boxShadow: "var(--shadow-stage)",
            }}
          >
            <CoverSection brand={activeBrand} nicheLabel={activeNiche.label} />
            <ConstructionSection brand={activeBrand} />
            <MotionStageSection brand={activeBrand} />
            <VersionsSection brand={activeBrand} />
            <PlaygroundPanel brand={activeBrand} />
            <ClearspaceAndMinSection brand={activeBrand} />
            <ColorsGradientSection
              brand={activeBrand}
              gradStyle={gradStyle}
              gradAngle={gradAngle}
              gradCss={gradCss}
              onChangeGradStyle={setGradStyle}
              onChangeGradAngle={setGradAngle}
            />
            <TypeSection brand={activeBrand} />
            <SitePreviewSection brand={activeBrand} />
            <VoiceBlockSection brand={activeBrand} />
            <InUseSection brand={activeBrand} sectionNumber={activeBrand.site ? "10" : "09"} />
            <MisuseSection brand={activeBrand} sectionNumber={activeBrand.site ? "11" : "10"} />
            <KitAndFooterSection
              brand={activeBrand}
              sectionNumber={activeBrand.site ? "12" : "11"}
              gradCss={gradCss}
            />
          </div>
        </main>
      </div>
    </LenisProvider>
  );
}
