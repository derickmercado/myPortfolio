import type { Metadata } from "next";
import AboutPage from "@/components/about/AboutPage";
import Footer from "@/components/sections/Footer";

export const metadata: Metadata = {
  title: "About — Derick Myles M. Mercado",
  description: "Experience, certifications, awards, education and training of Derick Myles M. Mercado, systems developer in Baguio City.",
};

export default function About() {
  return (
    <>
      <AboutPage />
      <Footer />
    </>
  );
}
