import { Suspense } from "react";
import { connection } from "next/server";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { themes } from "@/data/github-themes";
import { load, login } from "@/lib/github/server";
import { Activity } from "./activity";
import "./activity.css";

async function Content() {
  await connection();
  const initial = await load("rolling").catch(()=>null);
  const sprites = themes.filter(t=>existsSync(join(process.cwd(),"public",t.sprite))).map(t=>t.id);
  return <Activity initial={initial} sprites={sprites} login={login}/>;
}

export function GitHubActivity() {
  return <section id="github-activity" aria-labelledby="activity-heading">
    <span className="command" aria-hidden="true"><b>$</b> git log --oneline</span>
    <Suspense fallback={<div className="gh-loading" role="status" aria-label="Loading GitHub activity">
      <h2 id="activity-heading">GitHub Activity</h2><div className="gh-placeholder"/>
    </div>}>
      <Content/>
    </Suspense>
  </section>;
}
