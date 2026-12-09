import type { Metadata } from "next";
import ProjectsIndex from "@/components/sections/ProjectsIndex";

export const metadata: Metadata = {
  title: "All projects — Derick Myles M. Mercado",
  description: "Every system Derick Myles M. Mercado has built: billing, ticketing, payroll, scheduling and restaurant management.",
};

export default function ProjectsPage() {
  return <ProjectsIndex />;
}
