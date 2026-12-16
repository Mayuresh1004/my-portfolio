import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { GitBranch, Mail } from "lucide-react";
import { site } from "@/config/site";
import { SocialLinks } from "./social-links";
import { BackToTop, CopyEmailButton } from "./footer-controls";
import "./footer.css";

function FooterSprite() {
  const src = "/sprites/snorlax.png";
  if (!existsSync(join(process.cwd(), "public", src))) return null;
  return (
    <span className="footer-sprite" aria-hidden="true">
      <Image src={src} alt="" fill unoptimized sizes="76px"/>
    </span>
  );
}

function CommitInfo() {
  const sha = process.env.SITE_BUILD_COMMIT;
  if (!sha) return null;
  const short = sha.slice(0, 7);
  const label = <><GitBranch size={14} aria-hidden="true"/>{short}</>;
  if (!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/.test(site.repository)) {
    return <span className="footer-commit">{label}</span>;
  }
  return (
    <a className="footer-commit" href={site.repository + "/commit/" + sha}
      aria-label={"View GitHub commit " + short} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <FooterSprite/>
      <div className="footer-contact">
        <div className="footer-email">
          <a href={"mailto:" + site.email}><Mail size={16} aria-hidden="true"/>{site.email}</a>
          <CopyEmailButton email={site.email}/>
        </div>
        <SocialLinks/>
      </div>
      <div className="footer-row">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <CommitInfo/>
        <BackToTop/>
      </div>
      <span className="command" aria-hidden="true"><b>$</b> exit</span>
    </footer>
  );
}
