import { musicCatalog } from "./scripts/mayufm";
import { companionManifest } from "./scripts/companion";
import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";

function buildCommit() {
  const valid = (value?: string) => value && /^(?:[a-f0-9]{7,12}|[a-f0-9]{40})$/i.test(value);
  const revision = [
    process.env.VERCEL_GIT_COMMIT_SHA, process.env.CF_PAGES_COMMIT_SHA,
    process.env.COMMIT_REF, process.env.GITHUB_SHA, process.env.CI_COMMIT_SHA,
    process.env.RENDER_GIT_COMMIT, process.env.GIT_COMMIT,
  ].find(valid);
  if (revision) return revision;
  try {
    const sha = execFileSync("git", ["rev-parse", "--verify", "HEAD"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 1500,
    }).trim();
    return valid(sha) ? sha : "";
  } catch {
    return "";
  }
}

const config: NextConfig = {
  // Music is served from public URLs. Only the build reads the tracks.
  outputFileTracingExcludes: {"/*":["./public/audio/music/**/*.mp3"]},
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    // Restrict who can embed the portfolio without blocking the Turnstile iframe.
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
      {key:"X-Frame-Options",value:"SAMEORIGIN"},
      {key:"Content-Security-Policy",value:"frame-ancestors 'self'; object-src 'none'; base-uri 'self'"},
    ]}];
  },
  experimental: {cpus: 2},
  // Keep the dynamic homepage in sync with the static archive until the next build.
  env: {
    MAYUFM_CATALOG: JSON.stringify(musicCatalog()),
    COMPANION_MANIFEST: JSON.stringify(companionManifest()),
    WRITINGS_BUILD_DATE: new Date().toISOString().slice(0, 10),
    SITE_BUILD_COMMIT: buildCommit(),
  },
};
export default config;

