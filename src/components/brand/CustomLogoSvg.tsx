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
}

export function getRasterLogoFilter(monochromeColor: string): string {
  const isLightTint = !shouldUseLightForeground(monochromeColor);
  return isLightTint ? "brightness(0) invert(1)" : "brightness(0)";
}

export function CustomLogoSvg({
  brand,
  asset,
  size = 80,
  monochromeColor = "#FFFFFF",
  className = "",
}: CustomLogoSvgProps) {
  const activeAsset = asset ?? brand.customLogo;

  const parsedSvg = useMemo(() => {
    if (!activeAsset?.svgMarkup) return null;
    return parseAndNormalizeSvg(activeAsset.svgMarkup, monochromeColor);
  }, [activeAsset?.svgMarkup, monochromeColor]);

  if (parsedSvg) {
    return (
      <svg
        height={size}
        viewBox={parsedSvg.viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ height: size, width: "auto", maxWidth: "100%" }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: parsedSvg.innerHtml }}
      />
    );
  }

  const safeLogoUrl = sanitizeSafeImageUrl(activeAsset?.imageUrl);
  if (safeLogoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeLogoUrl}
        alt={brand.name}
        height={size}
        className={className}
        style={{
          height: size,
          width: "auto",
          maxWidth: "100%",
          objectFit: "contain",
          filter: getRasterLogoFilter(monochromeColor),
        }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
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
