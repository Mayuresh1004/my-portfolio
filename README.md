# MayuLabs

Phase 1 of Mayuresh’s portfolio. The homepage is statically generated using the Next.js App Router, React, TypeScript and Tailwind CSS.

## Run locally

Use Node 22 and pnpm 10. From the project directory run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Run the production checks with

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

The project uses the hoisted pnpm layout and Webpack to work on Windows without dependency symlinks or Turbopack worker sockets. Versions were pinned using the available offline cache. Check for current security updates before public deployment. Geist Latin fonts come from the pinned Next package. Review those paths on framework upgrades.

## Personalize

- Set resume in src/config/site.ts to the path of a PDF under public, for example /resume.pdf. Set the three social URLs there as well. Empty values keep the controls unavailable.
- Edit src/app/globals.css for colors, spacing, motion and responsive crops. The original banner lives in public/assets/illustrations/workspace.webp. Its CSS container reserves space before loading.
- The avatar is public/assets/images/luffy.webp. The circular favicon embeds the same image in src/app/icon.svg.
- docs/design.md describes the longer-term vision. Only the project heading and its anchor ship in Phase 1. No analytics, audio or backend services are required.
