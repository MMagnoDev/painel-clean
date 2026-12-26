"use client";

import React, { useMemo } from "react";
import type { BrandIdentity, CustomLogoAsset } from "@/domain/brand";
import { parseAndNormalizeSvg } from "@/lib/svg-motion";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { shouldUseLightForeground } from "@/lib/gradient";
import { SymbolPrimitives } from "./BrandMark";

interface CustomLogoSvgProps {
  brand: BrandIdentity;
  asset?: CustomLogoAsset;
  size?: number;
  monochromeColor?: string;
  className?: string;
  /**
   * When true, decomposes compound SVG `<path>` nodes into hole-preserving
   * glyph/shape clusters for multi-part vector motion (`MotionStageSection`).
   */
  decomposePaths?: boolean;
}

export function isAdaptiveTokenColor(color: string): boolean {
  const trimmed = color.trim().toLowerCase();
  return trimmed.startsWith("var(") || trimmed === "currentcolor";
}

export function getRasterLogoFilter(monochromeColor: string): string {
  const clean = monochromeColor.trim();
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean)) {
    return "brightness(0)";
  }
  const isLightTint = !shouldUseLightForeground(clean);
  return isLightTint ? "brightness(0) invert(1)" : "brightness(0)";
}

export function CustomLogoSvg({
  brand,
  asset,
  size = 80,
  monochromeColor = "#FFFFFF",
  className = "",
  decomposePaths = false,
}: CustomLogoSvgProps) {
  const activeAsset = asset ?? brand.customLogo;

  const parsedSvg = useMemo(() => {
    if (!activeAsset?.svgMarkup) return null;
    return parseAndNormalizeSvg(activeAsset.svgMarkup, monochromeColor, {
      splitCompoundPaths: decomposePaths,
    });
  }, [activeAsset?.svgMarkup, monochromeColor, decomposePaths]);

  if (parsedSvg) {
    return (
      <svg
        height={size}
        viewBox={parsedSvg.viewBox}
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="geometricPrecision"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`block shrink-0 ${className}`.trim()}
        style={{
          height: size,
          width: "auto",
          maxWidth: "100%",
          display: "block",
        }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: parsedSvg.innerHtml }}
      />
    );
  }

  const safeLogoUrl = sanitizeSafeImageUrl(activeAsset?.imageUrl);
  if (safeLogoUrl) {
    const adaptive = isAdaptiveTokenColor(monochromeColor);
    const adaptiveRasterClass = adaptive
      ? "[filter:brightness(0)] [[data-theme=dark]_&]:[filter:brightness(0)_invert(1)]"
      : "";

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeLogoUrl}
        alt={brand.name}
        height={size}
        className={`block shrink-0 ${adaptiveRasterClass} ${className}`.trim()}
        style={{
          height: size,
          width: "auto",
          maxWidth: "100%",
          objectFit: "contain",
          display: "block",
          ...(adaptive ? {} : { filter: getRasterLogoFilter(monochromeColor) }),
        }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="geometricPrecision"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`block shrink-0 ${className}`.trim()}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      <SymbolPrimitives
        symbolKey={brand.symbolKey}
        fg={monochromeColor}
        accent={monochromeColor}
      />
    </svg>
  );
}
