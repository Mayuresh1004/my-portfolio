import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { site } from "@/config/site";
import { Tooltip } from "./tooltip";
import { SocialLinks } from "./social-links";

export function Actions() {
  const resume = <>Résumé <Download size={16} aria-hidden="true"/></>;
  return <div className="actions flex flex-wrap items-center gap-3">
    <Link className="btn primary" prefetch={false} href={site.projects}>View Projects <ArrowUpRight size={17}/></Link>
    <Tooltip label={site.resume ? "Download résumé" : "Résumé · Coming soon"}>
      {site.resume ? <a className="btn secondary" download href={site.resume}>{resume}</a> :
        <button type="button" aria-disabled="true" aria-label="Résumé · Coming soon" className="btn secondary">{resume}</button>}
    </Tooltip>
    <SocialLinks email/>
  </div>;
}
