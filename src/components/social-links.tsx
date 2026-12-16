import { Github, Linkedin } from "lucide-react";
import { site } from "@/config/site";
import { Tooltip } from "./tooltip";
import { CopyEmailButton } from "./footer-controls";

const socialIcons = {
  GitHub: <Github size={20}/>,
  LinkedIn: <Linkedin size={19}/>,
  X: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2h3.4l-7.5 8.6L23.6 22h-6.9l-5.4-7-6.1 7H1.8l7.9-9L1.3 2h7.1l4.9 6.4L18.9 2Zm-1.2 18h1.9L7.4 3.9H5.3Z"/></svg>
};

function handle(url:string, fallback:string) {
  if (!URL.canParse(url)) return fallback;
  const name = new URL(url).pathname.split("/")[1];
  return name ? "@" + name : fallback;
}

export function SocialLinks({email=false}: {email?:boolean}) {
  return <div className="social-links">
    {(Object.keys(socialIcons) as Array<keyof typeof socialIcons>).map(name=>{
      const url = site.socials[name];
      if (!url) return null;
      const label = name === "LinkedIn" ? name : handle(url, name);
      return <Tooltip key={name} label={label}>
        <a className="social-action" data-network={name} href={url}
          aria-label={name} target="_blank" rel="noopener noreferrer">
          {socialIcons[name]}
        </a>
      </Tooltip>;
    })}
    {email && <CopyEmailButton email={site.email} hero/>}
  </div>;
}
