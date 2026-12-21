import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { Tooltip } from "./tooltip";
import { SocialLinks } from "./social-links";

export function Actions() {
  const resume = <>Résumé <ArrowUpRight size={16} aria-hidden="true"/></>;
  return <div className="actions flex flex-wrap items-center gap-3">
    <Link className="btn primary" prefetch={false} href={site.projects}>View Projects <ArrowUpRight size={17}/></Link>
    <Tooltip label={site.resume ? "View résumé" : "Résumé · Coming soon"}>
      {site.resume ? <a className="btn secondary" target="_blank" rel="noopener noreferrer" aria-label="View résumé (opens in a new tab)" href={site.resume}>{resume}</a> :
        <button type="button" aria-disabled="true" aria-label="Résumé · Coming soon" className="btn secondary">{resume}</button>}
    </Tooltip>
    <SocialLinks email/>
  </div>;
}
