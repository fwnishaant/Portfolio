import { site } from "@/content/site";
import { Antara } from "@/sections/Antara";
import { Contact } from "@/sections/Contact";
import { Footer } from "@/sections/Footer";
import { Hero } from "@/sections/Hero";
import { Medflow } from "@/sections/Medflow";
import { Nav } from "@/sections/Nav";
import { SceneMount } from "@/scene/SceneMount";
import { Proof } from "@/sections/Proof";
import { Services } from "@/sections/Services";
import { Skills } from "@/sections/Skills";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-cyan px-4 py-2 font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {site.ui.skip}
      </a>
      <SceneMount />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Services />
        <Antara />
        <Medflow />
        <Skills />
        <Proof />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
