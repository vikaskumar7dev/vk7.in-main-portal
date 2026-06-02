/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ReactLenis, type LenisRef } from 'lenis/react';
import { ReactNode, useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";

// ============================================================================
// 🔄 ROUTE SCROLL RESETTER
// Ensures the page snaps back to the top when navigating between pages
// ============================================================================
function RouteScrollResetter({ lenisRef }: { lenisRef: React.RefObject<LenisRef | null> }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (lenisRef.current?.lenis) {
      // Immediate reset without smooth animation to prevent "scroll lag" on new pages
      lenisRef.current.lenis.scrollTo(0, { immediate: true });
    }
  }, [pathname, searchParams, lenisRef]);

  return null; 
}

// ============================================================================
// 🚀 THE SMOOTH SCROLL ENGINE
// ============================================================================
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const { resolvedTheme } = useTheme(); // Theme awareness for stability

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        // Premium Physics Configuration (Apple/Vercel style)
        lerp: 0.08, // Slightly higher for tighter responsiveness
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1.1, // Gives a slight boost to standard mouse wheels
        touchMultiplier: 2.0, // Optimized for mobile swiping
        infinite: false,
        // Advanced Math Easing: Out-Expo curve for natural deceleration
        easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)), 
      }}
      onScroll={(e: any) => {
        // NEXT-GEN FEATURE: Scroll Telemetry & Interaction Tracking
        // This broadcasts data to the DOM so Tailwind/CSS can react without React state lag
        if (typeof window !== "undefined") {
          const velocity = e?.velocity || 0;
          const progress = e?.progress || 0;
          const direction = e?.direction || 1;

          // Expose raw telemetry to the DOM
          document.documentElement.style.setProperty('--scroll-velocity', Math.abs(velocity).toString());
          document.documentElement.style.setProperty('--scroll-progress', progress.toString());
          document.documentElement.style.setProperty('--scroll-direction', direction > 0 ? "down" : "up");
          
          // Optional: Add a class to the body if the user is scrolling fast (can trigger image skewing in CSS)
          if (Math.abs(velocity) > 15) {
            document.documentElement.classList.add("is-scrolling-fast");
          } else {
            document.documentElement.classList.remove("is-scrolling-fast");
          }
        }
      }}
      className={`transition-colors duration-300 ${resolvedTheme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-slate-50'}`}
    >
      {/* Wrap the router logic in Suspense to satisfy the Next.js static compiler 
        and prevent hydration errors during build time.
      */}
      <Suspense fallback={null}>
        <RouteScrollResetter lenisRef={lenisRef} />
      </Suspense>
      
      {/* The rest of your application layout */}
      {children}
    </ReactLenis>
  );
}
