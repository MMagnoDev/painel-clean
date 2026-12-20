"use client";

import { useEffect, useRef, useState } from "react";
import type { ChapterItem } from "@/domain/presentation";

interface UseScrollSpyOptions {
  chapters: ChapterItem[];
  initialChapterId?: string;
  initialSubId?: string;
}

export function useScrollSpy({
  chapters,
  initialChapterId = "introducao",
  initialSubId = "capa",
}: UseScrollSpyOptions) {
  const [expandedChapter, setExpandedChapter] = useState<string>(initialChapterId);
  const [activeSubId, setActiveSubId] = useState<string>(initialSubId);
  const manualLockUntilRef = useRef<number>(0);

  const lockNavigation = (chapterId: string, sectionId: string, durationMs = 700) => {
    manualLockUntilRef.current = Date.now() + durationMs;
    setExpandedChapter(chapterId);
    setActiveSubId(sectionId);
  };

  useEffect(() => {
    const orderedItems = chapters.flatMap((c) =>
      c.subItems.map((s) => ({ chapterId: c.id, sectionId: s.id }))
    );
    if (orderedItems.length === 0 || typeof IntersectionObserver === "undefined") return;

    const itemBySection = new Map(orderedItems.map((item) => [item.sectionId, item]));
    const visibleIds = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualLockUntilRef.current) return;

        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleIds.add(id);
          } else {
            visibleIds.delete(id);
          }
        }

        if (visibleIds.size === 0) return;

        for (let i = 0; i < orderedItems.length; i++) {
          const item = orderedItems[i];
          if (visibleIds.has(item.sectionId)) {
            const matched = itemBySection.get(item.sectionId);
            if (matched) {
              setActiveSubId((prev) => (prev === matched.sectionId ? prev : matched.sectionId));
              setExpandedChapter((prev) => (prev === matched.chapterId ? prev : matched.chapterId));
            }
            break;
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    const observedElements: Element[] = [];
    for (const item of orderedItems) {
      const el = document.getElementById(item.sectionId);
      if (el) {
        observer.observe(el);
        observedElements.push(el);
      }
    }

    return () => {
      observedElements.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, [chapters]);

  return {
    expandedChapter,
    activeSubId,
    lockNavigation,
  };
}
