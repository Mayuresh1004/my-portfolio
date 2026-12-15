import { AboutSection } from "@/components/about-section";
import { TechStack } from "@/components/tech-stack";
import Image from "next/image";
import { MumbaiClock } from "@/components/mumbai-clock";
import { MapPin } from "lucide-react";
import {Navbar} from "@/components/navbar";
import {HeroBanner} from "@/components/hero-banner";
import {Actions} from "@/components/actions";
import {site} from "@/config/site";

export default function Home() {
  return <>
    <Navbar/>
    <main>
      <HeroBanner/>
      <section aria-labelledby="name" className="intro">
        <div className="identity">
          <Image src={site.mascot} alt="" width={36} height={33} unoptimized />
          <h1 id="name">{site.name}</h1>
          <p className="role">{site.role}</p>
        </div>
        <div className="details">
          <p>{site.bio}</p>
          <p className="location flex items-center gap-2"><MapPin size={15}/>{site.location}<span aria-hidden="true">&middot;</span><MumbaiClock/></p>
        </div>
        <Actions/>
      </section>
      <AboutSection />
      <TechStack />
      <h2 id="projects" tabIndex={-1}>Selected Projects</h2>
    </main>
  </>;
}
