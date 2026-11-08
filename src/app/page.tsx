import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { Experience } from "@/components/sections/Experience";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Education } from "@/components/sections/Education";
import { Services } from "@/components/sections/Services";
import { WhyWorkWithMe } from "@/components/sections/WhyWorkWithMe";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Experience />
      <About />
      <Skills />
      <Projects />
      <Education />
      <Services />
      <WhyWorkWithMe />
      <Contact />
    </>
  );
}
