import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import WebGLRoot from "@/components/three/WebGLRoot";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import ContactDrawer from "@/components/ContactDrawer";
import TransitionProvider from "@/components/transition/TransitionProvider";
import GuideRoot from "@/components/guide/GuideRoot";

const display = Inter_Tight({ variable: "--ff-display", subsets: ["latin"], weight: ["400", "500", "600"] });
const body = Inter({ variable: "--ff-body", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--ff-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Derick Myles M. Mercado — Systems Developer",
  description: "Web developer in Baguio City building full-stack business systems: payroll, property billing, event ticketing and restaurant management.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}>
      <body>
        <SmoothScroll />
        {/* persistent canvas: lives in the layout so routes don't remount it */}
        <WebGLRoot />
        <TransitionProvider>
          <Header />
          {children}
          {/* the tour guide: inside the provider so he can change pages */}
          <GuideRoot />
        </TransitionProvider>
        <ContactDrawer />
        <Preloader />
      </body>
    </html>
  );
}
