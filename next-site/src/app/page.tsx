import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Marquee from "@/components/sections/Marquee";
import LightPanel from "@/components/sections/LightPanel";
import Services from "@/components/sections/Services";
import Projects from "@/components/sections/Projects";
import Capabilities from "@/components/sections/Capabilities";
import Process from "@/components/sections/Process";
import Testimonials from "@/components/sections/Testimonials";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <About />
        <Marquee />
        <LightPanel>
          <Services />
          <Projects />
          <Capabilities />
          <Process />
          <Testimonials />
        </LightPanel>
      </main>
      <Footer />
    </>
  );
}
