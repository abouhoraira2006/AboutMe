import { DepthRuler } from "@/components/log/depth-ruler";
import { WellboreBackdrop } from "@/components/log/wellbore-backdrop";
import { WellboreStrip } from "@/components/log/wellbore-strip";
import { About } from "@/components/site/about";
import { BackToTop } from "@/components/site/back-to-top";
import { Backdrop } from "@/components/site/backdrop";
import { Contact } from "@/components/site/contact";
import { CursorAura } from "@/components/site/cursor-aura";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Konami } from "@/components/site/konami";
import { Projects } from "@/components/site/projects";
import { SkipLink } from "@/components/site/skip-link";
import { Skills } from "@/components/site/skills";

export default function Home() {
  return (
    <>
      <Backdrop />
      {/* The pointer's presence-light glows above the fog scene and
          below the content (it shines through the frosted panels), and
          the static grain layer textures everything above it. Both stay
          OUTSIDE the site shell: they belong to the living scene that
          the loader shows while the page itself is still hidden. */}
      <CursorAura />
      <div aria-hidden className="grain" />
      {/* Site shell = everything the loader must hide. While the loader
          is on screen this subtree is visibility:hidden (see .site-shell
          in globals.css): the browser rasterizes zero glass panels during
          the wait, and the visitor sees only the living fog, the grain,
          and the capsule. data-app-ready lifts the veil only AFTER the
          capsule has fully dissolved, so the entrance animations start
          on a clean stage with no overlap. */}
      <div className="site-shell relative flex min-h-screen flex-col">
        <WellboreBackdrop />
        <SkipLink />
        <DepthRuler totalDepth={3400} />
        <Header />
        {/* Shift content 280px clear of the Side Corridor only when
            wellMode === "side" on xl+ (via .well-content-shift). */}
        <div className="well-content-shift relative z-10 flex flex-1 flex-col transition-[padding] duration-300">
          <main id="main" className="relative z-10 flex-1 space-y-6 pb-8 pe-[92px] sm:space-y-10 sm:pb-14 sm:pe-[120px] lg:pe-0">
            <Hero />
            <WellboreStrip zone="upper" />
            <About />
            <WellboreStrip zone="mid-upper" />
            <Projects />
            <WellboreStrip zone="mid-lower" />
            <Skills />
            <WellboreStrip zone="lower" />
            <Contact />
          </main>
          <div className="mt-auto pt-6 sm:pt-10">
            <Footer />
          </div>
        </div>
        <BackToTop />
        {/* Game easter egg: the Konami code unlocks an achievement. */}
        <Konami />
      </div>
    </>
  );
}
