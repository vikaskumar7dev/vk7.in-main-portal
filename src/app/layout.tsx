import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScrollProvider from "@/components/layout/SmoothScrollProvider";
import Providers from "@/components/layout/Providers";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vikas Kumar",
  alternateName: "Vikas Kumar",
  jobTitle: "New Gen AI & ML Architect",
  url: "https://vikaskumar7dev.vercel.app/",
  sameAs: [
    "https://github.com/vikaskumar7dev",
    "https://www.linkedin.com/in/vikaskumar7dev/",
    "https://x.com/vikaskumar7dev"
  ],
  knowsAbout: [
    "Machine Learning",
    "Neural Networks",
    "Gemini AI API",
    "C#",
    ".NET Core",
    "React Native",
    "Flutter",
    "Next.js",
    "Enterprise Web Architecture"
  ],
  alumniOf: {
    "@type": "Organization",
    name: "Full-Stack Web & Mobile Engineering"
  }
};

export const metadata: Metadata = {
  metadataBase: new URL("https://vikaskumar7dev.vercel.app/"),
  title: {
    default: "Vikas Kumar | AI & ML Architect",
    template: "%s | VikasKumar.Dev",
  },
  description: "Portfolio of Vikas Kumar, a New Gen Full-Stack Developer specializing in Machine Learning, Neural Networks, Google Gemini AI integration, and robust backend architectures.",
  keywords: [
    "Vikas Kumar",
    "AI Developer",
    "Machine Learning",
    "Neural Networks",
    "Full Stack Architect",
    "React Native",
    ".NET Core",
    "Gemini AI",
    "Propmatrix",
    "Developer Dadri Uttar Pradesh"
  ],
  authors: [{ name: "Vikas Kumar", url: "https://vikaskumar7dev.vercel.app/" }],
  creator: "Vikas Kumar",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://vikaskumar7dev.vercel.app/",
    title: "Vikas Kumar | AI & ML Software Architect",
    description: "Engineering scalable web architectures, cross-platform mobile experiences, and advanced AI integrations.",
    siteName: "VikasKumar.Dev | Neural Node",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vikas Kumar | New Gen AI Developer",
    description: "Building the future of digital experiences with Machine Learning and modern web architecture.",
    creator: "@vikaskumar7dev",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground selection:bg-accent/20 selection:text-accent transition-colors duration-300 flex flex-col min-h-screen relative" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-[radial-gradient(ellipse_at_center,_var(--accent-glow),_transparent_60%)] opacity-50 dark:opacity-30 blur-[100px] transform-gpu"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(ellipse_at_center,_rgba(139,92,246,0.15),_transparent_60%)] opacity-50 dark:opacity-30 blur-[100px] transform-gpu"></div>
          <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        </div>
        <Providers>
          <SmoothScrollProvider>
            <Navbar />
            <main className="flex-grow relative z-10">{children}</main>
            <Footer />
          </SmoothScrollProvider>
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
