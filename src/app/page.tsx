import {ParserScript} from "@/components/parser-script";
import {Profile,pageMeta} from "@/lib/seo";
import {startup} from "@/components/intro/startup";
import {TrainerIntro} from "@/components/intro/trainer-intro";
import { WritingsSection } from "@/components/writings/list";
import { ExperienceSection } from "@/components/experience/experience-section";
import { GitHubActivity } from "@/components/github/github-activity";
import { AboutSection } from "@/components/about-section";
import { ProjectsSection } from "@/components/projects/projects-section";
import { TechStack } from "@/components/tech-stack";
import { MumbaiClock } from "@/components/mumbai-clock";
import { MapPin } from "lucide-react";
import {Navbar} from "@/components/navbar";
import {HeroBanner} from "@/components/hero-banner";
import {Actions} from "@/components/actions";
import { SectionSprite } from "@/components/section-sprite";
import {site} from "@/config/site";

export const metadata = pageMeta("home");

export default function Home() {
  return <>
    <Profile/>
    <TrainerIntro/>
    <ParserScript code={startup}/>
    <Navbar/>
    <main id="main-content" tabIndex={-1}>
      <HeroBanner/>
      <section aria-labelledby="name" className="intro">
        <div className="identity">
          <div className="prompt" aria-hidden="true">
            <span>mayuresh@mayulabs</span>:<i>~</i><b>$</b> whoami
          </div>
          <h1 id="name">Hey, I&rsquo;m {site.name}<span className="cursor-mark" aria-hidden="true" /></h1>
          <p className="role">{site.role}</p>
        </div>
        <div className="details">
          <p>{site.bio}</p>
          <p className="location flex items-center gap-2"><MapPin size={15}/>{site.location}<span aria-hidden="true">&middot;</span><MumbaiClock/></p>
        </div>
        <Actions/>
      </section>
      <AboutSection mascot={<SectionSprite placement="about" />} />
      <TechStack mascot={<SectionSprite placement="stack" />} />
      <ProjectsSection />
      <GitHubActivity />
      <ExperienceSection />
      <WritingsSection />
    </main>
  </>;
}
