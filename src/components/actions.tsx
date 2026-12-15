import {ArrowUpRight, Download, Github, Linkedin} from "lucide-react";
import {site} from "@/config/site";
import {Tooltip} from "./tooltip";

const icons = {
  GitHub: <Github size={20}/>,
  LinkedIn: <Linkedin size={19}/>,
  X: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2h3.4l-7.5 8.6L23.6 22h-6.9l-5.4-7-6.1 7H1.8l7.9-9L1.3 2h7.1l4.9 6.4L18.9 2Zm-1.2 18h1.9L7.4 3.9H5.3Z"/></svg>
};
export function Actions(){
  const resume = <>Resume <Download size={16}/></>;
  return <div className="actions flex flex-wrap items-center gap-3">
    <a className="btn primary" href={site.projects}>View Projects <ArrowUpRight size={17}/></a>
    {site.resume ? <a className="btn secondary" download href={site.resume}>{resume}</a> :
      <Tooltip label="Resume · Coming soon"><button aria-disabled="true" aria-label="Resume · Coming soon" className="btn secondary">{resume}</button></Tooltip>}
    <div className="social flex">
      {Object.entries(site.socials).map(([name,url])=>{
        const label = url ? name : name+" · Coming soon";
        const icon = icons[name as keyof typeof icons];
        return <Tooltip label={label} key={name}>
          {url ? <a href={url} aria-label={name} className="round">{icon}</a> :
            <button aria-disabled="true" aria-label={label} className="round">{icon}</button>}
        </Tooltip>;
      })}
    </div>
  </div>;
}
