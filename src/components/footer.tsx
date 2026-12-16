import { SectionSprite, hasSectionSprites } from "./section-sprite";
import { SpriteMotionControl } from "./pokemon-sprite";
import { GitBranch, Mail } from "lucide-react";
import { site } from "@/config/site";
import { SocialLinks } from "./social-links";
import { BackToTop, CopyEmailButton } from "./footer-controls";
import "./footer.css";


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
      <SectionSprite placement="footer" />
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
      {hasSectionSprites() && <SpriteMotionControl />}
      <span className="command" aria-hidden="true"><b>$</b> exit</span>
    </footer>
  );
}
