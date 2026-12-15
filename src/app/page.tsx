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
          <svg aria-hidden="true" viewBox="0 0 20 16" width="40" height="32" shapeRendering="crispEdges">
            <path fill="#c46331" d="M1 2h3v2h2v2h5V4h2V2h2v9h2V8h2v5h-2v2H3v-2H1Z"/>
            <path fill="#ffad50" d="M1 1h2v2h2v2h6V3h2V1h2v11h-2v2H3v-2H1ZM15 11h2V8h2v4h-2v1h-2Z"/>
            <path fill="#fff1cb" d="M3 10h3V9h4v1h3v2h-2v2H5v-2H3ZM17 7h2v2h-2Z"/>
            <path fill="#331e25" d="M4 7h1v2H4ZM11 7h1v2h-1ZM7 10h2v1H7Z"/>
            <path fill="#d36531" d="M6 5h1v2H6ZM9 5h1v2H9Z"/>
          </svg>
          <h1 id="name">{site.name}</h1>
          <p className="role">{site.role}</p>
        </div>
        <div className="details">
          <p>{site.bio}</p>
          <p className="location flex items-center gap-2"><MapPin size={15}/>{site.location}</p>
        </div>
        <Actions/>
      </section>
      <h2 id="projects" tabIndex={-1}>Selected Projects</h2>
    </main>
  </>;
}
