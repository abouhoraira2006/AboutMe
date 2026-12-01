import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { LocaleProvider } from "@/components/site/providers";
import { ACTIVE_THEME, themeCssVars } from "@/config/theme";

/* Self-hosted fonts. The families are registered by these stylesheets and
   wired into the font chains in globals.css, so the site carries its own
   type and never depends on a third-party font CDN. Alexandria (a sharp,
   geometric, contemporary face with full Arabic support) carries the
   display voice; Readex Pro (its calmer text companion) carries the
   body. Both cover Arabic and Latin with one voice, so the site keeps a
   single identity across languages. */
import "@fontsource/readex-pro/400.css";
import "@fontsource/readex-pro/500.css";
import "@fontsource/readex-pro/600.css";
import "@fontsource/readex-pro/700.css";
import "@fontsource/alexandria/500.css";
import "@fontsource/alexandria/600.css";
import "@fontsource/alexandria/700.css";
import "@fontsource/alexandria/800.css";

import "./globals.css";

const SITE_URL = "https://hammi.is-a.dev";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hammi Abou Houraira | App Designer and Developer",
    template: "%s | Hammi Abou Houraira",
  },
  description:
    "App designer and developer. Mobile apps built with React Native and published on Google Play, Python and Django backends, and an interest in AI and user-centered app design.",
  applicationName: "Hammi Abou Houraira",
  authors: [{ name: "Hammi Abou Houraira", url: SITE_URL }],
  creator: "Hammi Abou Houraira",
  publisher: "Hammi Abou Houraira",
  keywords: [
    "Hammi Abou Houraira",
    "app developer",
    "app designer",
    "React Native",
    "React Native developer",
    "Google Play developer",
    "Python",
    "Django",
    "REST APIs",
    "Petroleum Engineering",
    "Linux",
    "AI",
    "mobile app developer",
    "full-stack developer",
    "KivyMD",
    "Qt5",
    "portfolio",
  ],
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon.svg`, type: "image/svg+xml" },
      { url: `${basePath}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${basePath}/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
  },
  manifest: `${basePath}/manifest.webmanifest`,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Hammi Abou Houraira",
    title: "Hammi Abou Houraira | App Designer and Developer",
    description:
      "Mobile apps published on Google Play, Python and Django backends, and an interest in AI and user-centered app design.",
    locale: "en_US",
    images: [
      {
        url: `${basePath}/og.png`,
        width: 1200,
        height: 630,
        alt: "Hammi Abou Houraira, app designer and developer",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hammi Abou Houraira | App Designer and Developer",
    description:
      "Mobile apps published on Google Play, Python and Django backends, and an interest in AI and user-centered app design.",
    images: [`${basePath}/og.png`],
  },
};

export const viewport: Viewport = {
  themeColor: ACTIVE_THEME.background,
};

/* Runs before first paint: adopts the stored or browser locale so the
   document language and direction are correct immediately. The string is
   fully static, so the inline script cannot inject anything. */
const localeBootstrap = `(function(){try{var s=null;try{s=localStorage.getItem("locale")}catch(e){}if(!s){var n=(navigator.language||"en").toLowerCase();s=n.indexOf("ar")===0?"ar":"en"}if(s!=="en"&&s!=="ar"){s="en"}var d=document.documentElement;d.lang=s;d.dir=s==="ar"?"rtl":"ltr";if(s==="ar"){d.setAttribute("data-lang-ar","")}}catch(e){}})()`;

/* Runs before first paint: restores the saved wellbore display mode. */
const wellModeBootstrap = `(function(){try{var m=null;try{m=localStorage.getItem("well-mode")}catch(e){}if(m!=="backdrop"&&m!=="side"&&m!=="hidden"){m="backdrop"}document.documentElement.dataset.wellMode=m}catch(e){}})()`;

/* Active background mode ("telemetry" | "fog"). Change to "fog" anytime to restore the original Vanta.fog backdrop. */
const bgModeBootstrap = `(function(){try{document.documentElement.dataset.bgMode="telemetry"}catch(e){}})()`;

/* Runs before first paint: marks the document as JS-enabled and ready
   immediately so entrance animations and BlurText reveal smoothly on
   first paint with no loader screen blocking the page. */
const bootBootstrap = `(function(){try{var d=document.documentElement;d.classList.add("js");d.setAttribute("data-app-ready","")}catch(e){}})()`;

/* Person structured data. Built only from constants defined here, never
   from user input, so the JSON-LD block is safe to inline. */
const personJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Hammi Abou Houraira",
  url: SITE_URL + "/",
  jobTitle: "App Designer and Developer",
  description:
    "App designer and developer. Mobile apps built with React Native and published on Google Play, backed by Python and Django services.",
  knowsAbout: [
    "React Native",
    "Python",
    "Django",
    "REST APIs",
    "Petroleum Engineering",
    "Linux",
    "AI",
    "App Design",
    "KivyMD",
    "Qt5",
    "Android",
  ],
  sameAs: [
    "https://github.com/hammi2",
    "https://github.com/abouhoraira2006",
    "https://www.linkedin.com/in/hammi-abou-houraira/",
    "https://www.instagram.com/x_abou_hou_raira",
    "https://www.facebook.com/abouhoraira.hammi",
  ],
});

/* Content Security Policy. GitHub Pages serves static files and cannot set
   HTTP headers, so the policy ships as a meta tag. 'unsafe-inline' is
   required for scripts because a static Next.js export inlines its
   hydration payload. Dev mode is excluded so HMR keeps working. */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'none'",
].join("; ");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className="dark"
      data-app-ready=""
      data-well-mode="backdrop"
      data-bg-mode="telemetry"
      style={themeCssVars() as React.CSSProperties}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: wellModeBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: bgModeBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: bootBootstrap }} />
        {/* Preload the fog scene's vendored bundles so the living
            background starts downloading before hydration. */}
        <link rel="preload" as="script" href={`${basePath}/vendor/three.r134.min.js`} />
        <link rel="preload" as="script" href={`${basePath}/vendor/vanta.fog.min.js`} />
        {process.env.NODE_ENV === "production" ? (
          <>
            <meta httpEquiv="Content-Security-Policy" content={csp} />
            <meta name="referrer" content="strict-origin-when-cross-origin" />
          </>
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personJsonLd }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LocaleProvider>
            {children}
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
