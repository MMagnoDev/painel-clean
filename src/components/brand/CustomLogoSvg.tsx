"use client";

import React, { useMemo } from "react";
import type { BrandIdentity } from "@/domain/brand";
import { parseAndNormalizeSvg } from "@/lib/svg-motion";
import { SymbolPrimitives } from "./BrandMark";

interface CustomLogoSvgProps {
  brand: BrandIdentity;
  size?: number;
  monochromeColor?: string;
  className?: string;
}

export function CustomLogoSvg({
  brand,
  size = 80,
  monochromeColor = "#FFFFFF",
  className = "",
}: CustomLogoSvgProps) {
  const parsedSvg = useMemo(() => {
    if (!brand.customLogo?.svgMarkup) return null;
    return parseAndNormalizeSvg(brand.customLogo.svgMarkup, monochromeColor);
  }, [brand.customLogo?.svgMarkup, monochromeColor]);

  if (parsedSvg) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={parsedSvg.viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: parsedSvg.innerHtml }}
      />
    );
  }

  if (brand.customLogo?.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={brand.customLogo.imageUrl}
        alt={brand.name}
        width={size}
        height={size}
        className={className}
        style={{ width: size, height: size, objectFit: "contain" }}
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
