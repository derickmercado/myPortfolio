import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Marquee from "@/components/sections/Marquee";
import LightPanel from "@/components/sections/LightPanel";
import Stats from "@/components/sections/Stats";
import Projects from "@/components/sections/Projects";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Marquee />
      <LightPanel>
        <Stats />
        <Projects />
        <Testimonials />
      </LightPanel>
      <Contact />
    </main>
  );
}
