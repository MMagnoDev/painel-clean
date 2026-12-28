"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { getPortalChapters, NICHES } from "@/lib/brandmedia-data";
import { buildBrandGradient, GradientStyle } from "@/lib/gradient";
import { getBrandFont, getBrandFontStylesheetUrl } from "@/lib/brand-fonts";
import { runThemeTransition } from "@/lib/theme-transition";
import {
  DEFAULT_SECTION_VISIBILITY,
  type Presentation,
} from "@/domain/presentation";
import { createDefaultCommercialProposal } from "@/repositories/seed-presentations";
import { presentationRepository } from "@/repositories";
import { LiveEditorDrawer } from "./LiveEditorDrawer";
import { BrandMediaNav } from "@/components/layout/BrandMediaNav";
import { LenisProvider, scrollToSection } from "@/components/layout/LenisProvider";
import { CoverSection } from "@/components/sections/CoverSection";
import { ChapterBanner } from "@/components/sections/ChapterBanner";
import { ConstructionSection } from "@/components/sections/ConstructionSection";
import { MotionStageSection } from "@/components/sections/MotionStageSection";
import { VersionsSection } from "@/components/sections/VersionsSection";
import { PlaygroundPanel } from "@/components/sections/PlaygroundPanel";
import { ClearspaceAndMinSection } from "@/components/sections/ClearspaceAndMinSection";
import { ColorsGradientSection } from "@/components/sections/ColorsGradientSection";
import { TypeSection } from "@/components/sections/TypeSection";
import { SitePreviewSection } from "@/components/sections/SitePreviewSection";
import { VoiceBlockSection } from "@/components/sections/VoiceBlockSection";
import { InUseSection } from "@/components/sections/InUseSection";
import { BrandMockupsSection } from "@/components/sections/BrandMockupsSection";
import { MisuseSection } from "@/components/sections/MisuseSection";
import { KitAndFooterSection } from "@/components/sections/KitAndFooterSection";
import { DiagnosisSection } from "@/components/sections/commercial/DiagnosisSection";
import { MentorshipSection } from "@/components/sections/commercial/MentorshipSection";
import { BrandPlansSection } from "@/components/sections/commercial/BrandPlansSection";

const MemoCoverSection = React.memo(CoverSection);
const MemoConstructionSection = React.memo(ConstructionSection);
const MemoMotionStageSection = React.memo(MotionStageSection);
const MemoVersionsSection = React.memo(VersionsSection);
const MemoPlaygroundPanel = React.memo(PlaygroundPanel);
const MemoClearspaceAndMinSection = React.memo(ClearspaceAndMinSection);
const MemoColorsGradientSection = React.memo(ColorsGradientSection);
const MemoTypeSection = React.memo(TypeSection);
const MemoSitePreviewSection = React.memo(SitePreviewSection);
const MemoVoiceBlockSection = React.memo(VoiceBlockSection);
const MemoInUseSection = React.memo(InUseSection);
const MemoBrandMockupsSection = React.memo(BrandMockupsSection);
const MemoMisuseSection = React.memo(MisuseSection);
const MemoDiagnosisSection = React.memo(DiagnosisSection);
const MemoMentorshipSection = React.memo(MentorshipSection);
const MemoBrandPlansSection = React.memo(BrandPlansSection);
const MemoKitAndFooterSection = React.memo(KitAndFooterSection);

interface PresentationPortalProps {
  presentation?: Presentation;
}

export function PresentationPortal({ presentation }: PresentationPortalProps) {
  const [livePresentation, setLivePresentation] = useState<Presentation | undefined>(
    presentation
  );
  const [liveEditorOpen, setLiveEditorOpen] = useState(false);
  const [savingLive, setSavingLive] = useState(false);
  const [savedLiveFeedback, setSavedLiveFeedback] = useState(false);
  const [saveLiveError, setSaveLiveError] = useState<string | null>(null);

  const [nicheId, setNicheId] = useState(presentation?.nicheId ?? NICHES[0].id);
  const [brandId, setBrandId] = useState(
    presentation?.brand.id ?? NICHES[0].brands[0].id
  );
  const [gradStyle, setGradStyle] = useState<GradientStyle>("suave");
  const [gradAngle, setGradAngle] = useState(135);
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLivePresentation(presentation);
  }, [presentation?.id, presentation]);

  const activeNiche = useMemo(
    () => NICHES.find((n) => n.id === nicheId) ?? NICHES[0],
    [nicheId]
  );

  const activeBrand = useMemo(() => {
    if (livePresentation) return livePresentation.brand;
    return activeNiche.brands.find((b) => b.id === brandId) ?? activeNiche.brands[0];
  }, [livePresentation, activeNiche, brandId]);

  const brandFont = useMemo(
    () => getBrandFont(activeBrand.fontFamily),
    [activeBrand.fontFamily]
  );

  useEffect(() => {
    const href = getBrandFontStylesheetUrl(activeBrand.fontFamily);
    if (!href) return;
    const selector = `link[data-brand-font-id="${brandFont.id}"]`;
    if (document.querySelector(selector)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-brand-font-id", brandFont.id);
    document.head.appendChild(link);
  }, [activeBrand.fontFamily, brandFont.id]);

  const activeNicheLabel = livePresentation?.nicheLabel ?? activeNiche.label;

  const visibility = useMemo(
    () => livePresentation?.visibility ?? DEFAULT_SECTION_VISIBILITY,
    [livePresentation]
  );

  const commercial = useMemo(
    () => livePresentation?.commercial ?? createDefaultCommercialProposal(activeBrand),
    [livePresentation, activeBrand]
  );

  const handleSaveLive = useCallback(async (next: Presentation) => {
    setSavingLive(true);
    setSaveLiveError(null);
    try {
      const saved = await presentationRepository.save(next);
      setLivePresentation(saved);
      setSavedLiveFeedback(true);
      setTimeout(() => setSavedLiveFeedback(false), 1800);
    } catch (err) {
      setSaveLiveError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar as alterações."
      );
    } finally {
      setSavingLive(false);
    }
  }, []);

  const chaptersCount = useMemo(
    () => getPortalChapters(activeBrand, visibility).length,
    [activeBrand, visibility]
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

  const handleToggleTheme = useCallback(
    (next: "light" | "dark") => {
      if (next === themeMode) return;
      runThemeTransition(() => {
        document.documentElement.setAttribute("data-theme", next);
        setThemeMode(next);
      });
    },
    [themeMode]
  );

  const animateStageTransition = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.fromTo(
      el,
      { opacity: 0.9, y: 14 },
      { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" }
    );
  }, []);

  useEffect(() => {
    animateStageTransition();
  }, [animateStageTransition]);

  const handleSelectNiche = useCallback(
    (nextNicheId: string) => {
      if (presentation) return;
      setNicheId(nextNicheId);
      const nextNiche = NICHES.find((n) => n.id === nextNicheId);
      if (nextNiche) {
        setBrandId(nextNiche.brands[0].id);
      }
      animateStageTransition();
    },
    [presentation, animateStageTransition]
  );

  const handleSelectBrand = useCallback(
    (nextBrandId: string) => {
      if (presentation) return;
      setBrandId(nextBrandId);
      animateStageTransition();
    },
    [presentation, animateStageTransition]
  );

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((c) => !c);
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    scrollToSection(sectionId);
  }, []);

  const stageStyle = useMemo(
    () =>
      ({
        "--brand": primaryHex,
        "--brand-accent": accentHex,
        "--brand-soft": activeBrand.soft,
        "--brand-ink": activeBrand.ink,
        "--brand-font": brandFont.cssFamily,
        "--grad": gradCss,
      }) as React.CSSProperties,
    [primaryHex, accentHex, activeBrand.soft, activeBrand.ink, brandFont.cssFamily, gradCss]
  );

  return (
    <LenisProvider>
      <div className="min-h-screen" style={stageStyle}>
        <BrandMediaNav
          nicheId={activeNiche.id}
          brandId={activeBrand.id}
          onSelectNiche={handleSelectNiche}
          onSelectBrand={handleSelectBrand}
          activeBrand={activeBrand}
          visibility={visibility}
          clientCompanyName={livePresentation?.client.companyName}
          presentationId={livePresentation?.id}
          allowBrandSwitch={!livePresentation}
          liveEditorOpen={liveEditorOpen}
          onOpenLiveEditor={
            livePresentation ? () => setLiveEditorOpen((v) => !v) : undefined
          }
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
          onNavigateSection={handleNavigateSection}
        />

        <main
          className={`pt-14 lg:pt-3 p-2 sm:p-3 stage-main ${
            sidebarCollapsed ? "is-expanded" : ""
          }`}
        >
          <div
            ref={stageRef}
            className="overflow-clip"
            style={{
              borderRadius: "var(--radius-stage)",
              backgroundColor: "var(--surface)",
              boxShadow: "var(--shadow-stage)",
            }}
          >
            <MemoCoverSection
              brand={activeBrand}
              nicheLabel={activeNicheLabel}
              client={livePresentation?.client}
              chaptersCount={chaptersCount}
            />

            {(visibility.construction || visibility.motion || visibility.versions) && (
              <ChapterBanner
                index="02"
                title="Logo"
                thesis={activeBrand.concept}
                imageUrl={activeBrand.mockups?.[1]?.imageUrl ?? activeBrand.mockups?.[0]?.imageUrl}
                blurred
                centerBrand={activeBrand}
              />
            )}

            {visibility.construction && <MemoConstructionSection brand={activeBrand} />}
            {visibility.motion && <MemoMotionStageSection brand={activeBrand} />}
            {visibility.versions && <MemoVersionsSection brand={activeBrand} />}
            {visibility.playground && <MemoPlaygroundPanel brand={activeBrand} />}
            {visibility.clearspace && <MemoClearspaceAndMinSection brand={activeBrand} />}

            {visibility.colors && (
              <>
                <ChapterBanner
                  index="03"
                  title="Cores"
                  thesis="Hierarquia cromática construída para dar profundidade, contraste imediato e reconhecimento em qualquer superfície."
                  imageUrl={activeBrand.mockups?.[2]?.imageUrl ?? activeBrand.mockups?.[0]?.imageUrl}
                />
                <MemoColorsGradientSection
                  brand={activeBrand}
                  gradStyle={gradStyle}
                  gradAngle={gradAngle}
                  gradCss={gradCss}
                  onChangeGradStyle={setGradStyle}
                  onChangeGradAngle={setGradAngle}
                />
              </>
            )}

            {visibility.typography && (
              <>
                <ChapterBanner
                  index="04"
                  title="Tipografia"
                  thesis="Escala clara, geometria consistente e ritmo editorial para títulos de impacto e leitura confortável."
                  imageUrl={activeBrand.mockups?.[3]?.imageUrl ?? activeBrand.mockups?.[1]?.imageUrl}
                  dark
                />
                <MemoTypeSection brand={activeBrand} />
              </>
            )}

            {visibility.sitePreview && <MemoSitePreviewSection brand={activeBrand} />}
            {visibility.voice && <MemoVoiceBlockSection brand={activeBrand} />}

            {(visibility.inUse || (activeBrand.mockups && activeBrand.mockups.length > 0)) && (
              <ChapterBanner
                index="05"
                title="Aplicações"
                thesis={`Como ${activeBrand.name} aparece no mundo real: em telas, campanhas, objetos e sinalização.`}
                imageUrl={activeBrand.mockups?.[8]?.imageUrl ?? activeBrand.mockups?.[0]?.imageUrl}
              />
            )}

            {visibility.inUse && (
              <MemoInUseSection
                brand={activeBrand}
                sectionNumber={activeBrand.site ? "10" : "09"}
              />
            )}

            {activeBrand.mockups && activeBrand.mockups.length > 0 && (
              <MemoBrandMockupsSection brand={activeBrand} />
            )}

            {visibility.misuse && (
              <MemoMisuseSection
                brand={activeBrand}
                sectionNumber={activeBrand.site ? "11" : "10"}
              />
            )}

            {visibility.diagnosis && (
              <MemoDiagnosisSection
                brand={activeBrand}
                diagnosis={commercial.diagnosis}
              />
            )}

            {visibility.mentorship && (
              <MemoMentorshipSection
                title={commercial.mentorshipTitle}
                subtitle={commercial.mentorshipSubtitle}
                phases={commercial.mentorshipPhases}
              />
            )}

            {visibility.plans && (
              <MemoBrandPlansSection
                brand={activeBrand}
                clientName={livePresentation?.client.companyName}
                proposal={commercial}
              />
            )}

            {visibility.brandKit && (
              <>
                <ChapterBanner
                  index="06"
                  title={`${activeBrand.name} kit`}
                  thesis="Arquivos vetoriais, paleta e referências prontas para o time."
                  imageUrl={activeBrand.mockups?.[4]?.imageUrl ?? activeBrand.mockups?.[0]?.imageUrl}
                  stats={[
                    { value: "4", label: "logos SVG" },
                    { value: String(activeBrand.colors.length), label: "cores" },
                    { value: String(activeBrand.mockups?.length ?? 0), label: "aplicações" },
                    { value: "1", label: "CSS tokens" },
                  ]}
                />
                <MemoKitAndFooterSection
                  brand={activeBrand}
                  sectionNumber={activeBrand.site ? "12" : "11"}
                  gradCss={gradCss}
                />
              </>
            )}
          </div>
        </main>

        {livePresentation && (
          <LiveEditorDrawer
            open={liveEditorOpen}
            presentation={livePresentation}
            onChange={setLivePresentation}
            onSave={handleSaveLive}
            saving={savingLive}
            savedFeedback={savedLiveFeedback}
            saveError={saveLiveError}
            onClose={() => setLiveEditorOpen(false)}
          />
        )}
      </div>
    </LenisProvider>
  );
}
