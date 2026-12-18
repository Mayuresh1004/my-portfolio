# MayuLabs · Portfolio design

**First draft v0.1 · 14 December 2026 · mayulabs.dev**

Mayuresh’s personal portfolio for backend development, DevOps and the things he learns while building and deploying software.

> The site should feel alive when you explore it and stay quiet when you read it.

## 1. Direction

Picture a desk in Mumbai during a monsoon evening. Rain moves down the window. A terminal sits beside a Docker dashboard. A desk lamp lights up a stack of Linux books. A tiny companion waits beside the cursor. Just below the scene, visitors can see who Mayuresh is, what he builds and where to find his work.

The **Cozy Developer Workspace** anchors the homepage. Keep the typography and spacing restrained. Save the denser **PokéOps** visual language for the future infrastructure playground. Use the Kalos Pokédex as the entrance and the Trainerbook as the social feature.

The visual references suggest two useful principles. Give the page one memorable illustration and reward curiosity with small interactions. MayuLabs gets its own composition, artwork and navigation.

| Status | Scope |
| --- | --- |
| Launch direction | Workspace banner, profile, engineering work, journal, Trainerbook, short intro, section sprites, cursor companion and opt-in audio |
| Explore during prototyping | Banner hotspots, day/night lighting, companion choices, signatures, secrets and ambient sound layers |
| Long term | Infrastructure Playground, live monitoring, deployment history and an interactive architecture view |

Exact dimensions, copy, timings and mascot choices below are proposals. The first prototype should establish whether the hero reads clearly and scrolls smoothly before adding more effects.

## 2. Homepage composition

### Header

Use a small yellow pixel M beside **MayuLabs** on the left. Put **Work**, **Journal**, **Trainerbook** and the muted MayuFM control on the right. The wordmark returns home. On narrow screens keep audio accessible and collapse the text links into a labelled menu.

### Hero

Place a wide illustration above the introduction. Keep text outside the artwork so the night scene can stay detailed and the introduction remains readable.

| Area | Composition | Optional interaction |
| --- | --- | --- |
| Left | Books, plants, warm desk lamp, MayuLabs mug | Books open the journal. Lamp changes the lighting. |
| Centre | Dual monitors, code editor, Docker terminal, keyboard and a sleeping companion | Monitor jumps to selected projects. |
| Right | Home server, small LEDs, rain, Mumbai skyline and the Sea Link | Server links to an infrastructure write-up when available. |
| Foreground | A small folded red device on the desk | Open the trainer profile or replay the intro. |

Use a single illustrated base with subtle overlays. Restrict rain to the window. Let one or two LEDs blink occasionally. Keep large elements still. Every hotspot needs a visible keyboard focus state and a normal navigation equivalent. Omit inactive hotspots.

**Working hero copy**

> **Mayuresh**  
> Backend Developer & DevOps Enthusiast  
> I build web apps and write about what happens after deployment.

Place a small section sprite above the name. Follow the introduction with **View projects**, **Résumé**, and unboxed GitHub, LinkedIn, X and copy-email controls. Leave space on the right for the cursor companion. Mumbai and local time can appear as compact metadata if the layout feels balanced.

### Content order

Keep projects close to the introduction. This draft moves them ahead of the longer biography so visitors can reach engineering work quickly.

| Section | Content | Proposed mascot |
| --- | --- | --- |
| Introduction | Name, role, one sentence and primary links | Lucario |
| Selected projects | Three or four projects with engineering detail | Porygon-Z |
| About and experience | Mumbai, VESIT, internship, current learning and dated milestones | Dragonite |
| Tech stack | Group tools by use and distinguish current learning from practical experience | Metagross |
| Achievements | Verified milestones with small badge artwork | Charizard |
| Journal | Recent technical articles with dates and reading time | Alakazam |
| Trainerbook | A few recent trainer cards and a link to join | Smeargle |
| Footer | Email, social links, copyright, optional commit, Back to top and `$ exit` | Snorlax |

Keep labels familiar. Use a small Pokédex number such as #001 as a secondary detail on project cards. Avoid skill percentages and decorative uptime figures.

### Contact and footer

Writings flows directly into the global footer. The hero and footer share monochrome social icons with 44px targets, short monospace tooltips and subtle platform colours on hover. The hero mail icon copies the address. In the footer the address opens a mail client and its separate copy button gives the same two-second feedback. Keyboard focus reveals hints, Escape dismisses them and touch activates controls immediately.

The footer keeps contact details above the copyright row and the left-aligned `$ exit` sign-off. Show a linked revision only when build metadata is available. The optional static `public/sprites/snorlax.png` rests on the right end of the dashed divider. Omit the sprite when absent. On narrow screens stack the contact rows, keeping copyright and Back to top together. Respect reduced motion throughout.

## 3. Visual system

| Element | Starting value |
| --- | --- |
| Background | #09090B |
| Raised surfaces | #121215 |
| Dividers | #27272A |
| Main text | #FAFAFA |
| Secondary text | #A1A1AA |
| Accent | #FFCB05 for the brand, focus and selected details |
| Intro | Deep red casing and luminous cyan glass |
| Typography | Geist Sans for headings and body, JetBrains Mono for metadata and commands |
| Pixel lettering | Optional for tiny decorative labels only |
| Layout | Centred column, 880px maximum width, 24px desktop and 16px mobile gutters |
| Spacing | 8px base rhythm, 64–88px between desktop sections and 40–56px on mobile |
| Type scale | Name 40–52px desktop and 32–38px mobile, headings 24px, body 16–18px |
| Artwork | Approximately 3.5 to 1 on desktop, separately composed 2 to 1 crop on mobile |

Use thin rules, modest corner radii and generous whitespace. The artwork and sprites carry most of the colour. Avoid glass panels outside the intro, heavy shadows, persistent glow and animated backgrounds behind text.

On mobile preserve the sleeping companion, terminal and part of the rainy skyline. Stack cards, wrap actions naturally and keep touch targets at least 44px wide and tall. Check the layout at 320px, 390px, 768px and desktop widths.

## 4. Opening sequence · Phase 10

The Kalos reference supplies the contours and the clip guides the short mechanical slide. Two rigid instances of one SVG shell surround a cyan lens and expanding glass. The scanner uses the same monochrome asset as the navbar. All identification data is decorative and local.

| Time | Motion |
| --- | --- |
| 0–250 ms | The closed device settles into view. |
| 250–500 ms | The lens lights and the seam catches the light. |
| 500–950 ms | The two halves slide apart and settle. |
| 950–1,650 ms | A single scan crosses the portrait. |
| 1,650–2,050 ms | The display searches. |
| 2,050–3,350 ms | Mint brackets lock and three trainer fields resolve. |
| 3,350–3,850 ms | Hardware separates and the portrait travels to the measured navbar bounds. |

Phase 10.1 uses a homepage-only script before the navbar. It checks session eligibility before paint and briefly exposes the existing Skip control over a dark background. Hydration takes over in one task. A separate five-second timeout removes the cover if hydration stalls and prevents a late start. Without JavaScript the dialog stays closed. Only the selected workspace image loads until lamp interaction.

Edit `config.automatic` in `src/components/intro/startup.ts` and the timeline, easing and trainer fields in `timeline.ts`. Age is a manually maintained value. Hardware proportions use a 280 × 572 viewBox. Display colors and viewport limits live in `intro.css`.

A direct home visit plays once per session using `mayulabs-intro-seen-v1`. Deep links, internal returns and unavailable storage bypass automatic playback. The desk device replays without navigation. Reduced motion or paused sprites give a static manual view. A native modal contains focus. Skip, Escape, route changes, visibility loss and a five-second watchdog share cleanup. The workspace controller and cursor companion suspend without writing preferences. The navbar remains in layout for measurement and returns immediately on exit. No audio or identification service runs.

## 5. Sprites and companion

The section sprites follow the Phase 8.1 assignments below. Their pause control and GitHub Activity’s theme selector are independent of the cursor companion.

### Phase 8.2 — Cursor companion

- On Home, Projects and Writings, a fine pointer with hover and normal motion enables the companion by default. The Poké Ball beside MayuFM saves only the enabled preference in `mayulabs-companion-enabled`. Articles never mount the controller.
- The first mouse movement brings the companion into view. It follows a short delayed path, catches up directly over 195px and settles at 44px. Motion resumes past 56px. Quiet periods progress from glances to sitting, occasional snacks and sleep after 25 seconds.
- Double-click empty space to walk there, sit briefly and sleep at that document position. Double-click empty space again to recall, including during the walk. Recall from outside the viewport starts at the nearest edge. Navigation resets the temporary state.
- Next config runs `scripts/companion.ts` to validate frame sizes, rows and durations against local PNGs and AnimData.xml under `public/sprites/companion/`. Restart after changing sheets. Walk and Idle load first. Eight optional sheets load on demand. Missing essentials disable the companion. Unavailable special poses fall back to Idle.
- The renderer uses PMD rows S, SE, E, NE, N, NW, W, SW and 60 ticks per second. The sheet center anchors each frame, with foot adjustments for Sit, Sleep and Wake. Only movement uses requestAnimationFrame. Timers advance stationary frames. Hidden tabs and offscreen sleepers suspend playback. The noninteractive layer sits below navigation.
- Tune speed, delay, scale, distance thresholds, idle times, direction hysteresis and probabilities in `src/components/companion/motion.ts`. The controller uses viewport coordinates while following and document coordinates during Stay.

## 6. Projects and writing

Start with Duel Code, GitHub Stats Tracker and TruthSpotter. Consider the CUDA N-body simulation for a systems-focused fourth entry. Verify the implementation and project status before publishing any stack or performance claims.

Each preview gets a title, one sentence about the problem, a few technology labels and available links. On the detail page show the architecture, one engineering decision, a failure or constraint, how it was tested and what remains unfinished.

For example, Duel Code could explain the path from submission to Judge0 and how the result reaches the user. A journal article could trace a request through Cloudflare, Nginx and the Node service on EC2.

Use /journal for writing and /projects/<slug> for deeper case studies. Hide empty sections until they have useful content.

## 7. Trainerbook · Phase 12.3

The navbar links to `/trainerbook`. A server page loads Silkscreen locally under its bundled OFL license. Geist Mono handles the inset identity rows and Geist Sans keeps the dialogue readable. Six independent themes use stepped frames, horizontal texture and a faint ball watermark. Show twelve cards per page, two columns above 760px, newest first. Long messages expand in place.

The client book opens a lazy native modal. The five steps cover optional name and trainer, partner, color, required message and final review. Both views render the same TrainerCard. Names default to Anonymous Trainer. The limits are 24 and 280 respectively. Blank messages cannot be saved. Unsaved previews show dashes for their ID. Dates use Mumbai time.

The server reads one uncached page with an exact visible count. The owner (0001, Red and the database-selected partner, currently Charizard, Obsidian) sorts first, followed by creation time and ID descending. The page lives in the URL. Only public fields cross the server boundary. Entries are signatures, not unique visitors.

Final review loads a dark managed Turnstile widget. A Server Action checks the strict Zod schema, honeypot, verification result and trusted proxy address. PostgreSQL serializes inserts per HMAC digest and deduplicates request UUIDs. Success refreshes the book and highlights the saved entry. Failures preserve the draft. Dashboard moderation controls visibility. Missing credentials disable signing. Explicit development mock mode retains one preview in memory. Old previews remain private. See [setup and moderation](trainerbook-setup.md).

The empty second column invites visitors only while the owner is the sole entry and signing is available. Partner buttons support keyboard, pointer and touch greetings. The pause control and reduced-motion preference suppress sprite movement while preserving text feedback. The editor shows five progress segments, reveals random picks and keeps drafts through verification retries. In-page confirmation uses the returned trainer ID. Page changes use the router and keep the shared player mounted.

Apply `002_trainerbook_cooldown.sql` after 001 and before deploying the new action. The timed RPC wraps the original signing function under its transaction lock and returns the later of the short and rolling daily deadlines. The browser remembers only an expiration timestamp for display. The database enforces both limits. The countdown stops at expiry or unmount and never polls Supabase.

Run `pnpm generate:pokemon` to refresh the 1,025-species snapshot using the paginated PokéAPI species endpoint. Normal builds use the checked-in data. The picker searches locally and renders 24 choices per page. The 24 popular sprites are local copies of the static front sprites from https://github.com/PokeAPI/sprites. Other IDs load from that repository on demand. Change the sprite resolver in `model.ts` to switch hosts. Failed images use a neutral fallback. Credit and review the artwork permissions before public release.

The visitor picker uses twelve local 80 × 80 PNGs under `public/sprites/trainers/` with six columns on desktop and four on mobile. Filename stems are stable IDs. Red is reserved for the owner. The card scales each sprite from its visible pixel bounds to a shared baseline. Popular partner bounds are local. Other partners use browser pixel measurements when available and a centered fallback otherwise.

## 8. MayuFM · Phase 11.2

The Hybrid layout uses a 352px floating surface below the existing speaker button. At widths below 640px it becomes a modal bottom sheet with a safe-area inset. The artwork, track details, transport, speaker slider and expandable queue share a single surface. Geist Mono labels and yellow controls match the portfolio. Four CSS bars animate when visible during playback and respect reduced motion.

The server layout mounts a small RadioProvider with one persistent audio element. Navigation and dismissal leave playback intact. The panel loads on demand. Only the seek control listens to time updates. Audio begins on Play or explicit playlist selection. Playback pauses on reload. Storage key `mayulabs-fm-v1` retains track ID, last nonzero volume, mute, shuffle and repeat. Pokédex replay temporarily silences the output without changing preferences.

The music-only player starts at 30% for new listeners. Clicking the speaker toggles mute and restores the last nonzero level. Rain and sound effects are outside this player. The queue draws shuffled tracks without replacement and keeps a history for Previous. It scrolls to the active row on expansion.

| # | Track | Region | Version |
| --- | --- | --- | --- |
| 01 | Littleroot Town | Hoenn | Lo-fi |
| 02 | Pokémon Center | Sinnoh | Original |
| 03 | National Park | Johto | Lo-fi |
| 04 | Ecruteak City | Johto | Lo-fi |
| 05 | Route 209 | Sinnoh | Lo-fi |
| 06 | Driftveil City | Unova | Original |
| 07 | Accumula Town | Unova | Original |
| 08 | Twinleaf Town | Sinnoh | Lo-fi |
| 09 | Pokémon League | Sinnoh | Lo-fi |
| 10 | Laverre City | Kalos | Lo-fi |

For each entry in `src/components/mayufm/tracks.ts`, supply `public/audio/music/<id>.mp3` and `public/images/mayufm/<id>.webp`. Use 884 × 340 covers. Only the selected image is decoded on opening or changing tracks. It crossfades over 300 ms unless reduced motion is enabled.

Restart development or rebuild after asset changes. At startup `scripts/mayufm.ts` checks filenames, empty files and identical MP3 bytes. When ffprobe is on PATH it checks the codec and collects durations. Without it the player learns durations from native metadata during playback. Missing tracks remain listed for browsing their artwork. The player suppresses requests for known failures and stops on a new media error. Album versions are editorial labels.

## 9. Performance and accessibility

**Native scrolling and immediate access to content take priority over decorative motion.** Use a static readable page as the baseline. Provide a single quiet mode that stops decorative movement and a separate audio control.

| Measurement | Draft target |
| --- | --- |
| Active movement | Aim for 60 FPS on target devices, about 16.7ms per frame at 60Hz |
| Largest Contentful Paint | Under 2 seconds |
| Interaction to Next Paint | Under 200ms |
| Cumulative Layout Shift | Under 0.1 |
| Initial compressed JavaScript | Under 150 KB |
| Initial page transfer | Under 1 MB before optional audio |
| Lighthouse performance | 95+ as a lab target |

These goals require measurement. Test a production build on a slower phone and a throttled desktop as well as the development laptop. Compare first visit, repeat visit and reduced motion. Measure the intro’s effect on the time until the hero is visible.

- Prioritize a responsive WebP or AVIF hero with reserved dimensions. Defer below-fold media and Trainerbook data.
- Animate transforms and opacity where possible. Use sprite sheets and a single requestAnimationFrame loop for pointer movement without per-frame React renders.
- Pause hidden tabs and offscreen animations. Keep rain local to the banner and remove it first if scrolling stutters.
- Check keyboard navigation, focus visibility, contrast, zoom, touch, audio failure and slow image loading.
- Verify that projects, résumé and contact remain reachable with all optional effects disabled.

## 10. Longer-term direction

Reserve **/playground** for a Go-powered infrastructure simulation. Visitors can send requests, increase traffic, stop a server, enable caching and trigger a rolling deployment. Show packet movement and explain how routing, latency and recovery change. Rotom can introduce the playground.

Keep simulated results clearly labelled. A separate read-only infrastructure view could later show actual public uptime, deployment history, architecture and measured costs. Leave these links out of launch navigation until ready.

The likely implementation is Next.js with TypeScript and Tailwind, MDX for writing, Next.js Server Actions and Supabase PostgreSQL for the Trainerbook, and Docker, GitHub Actions, AWS and Nginx for deployment. Treat these as candidates for a later technical specification.

## 11. First prototype review

- [ ] Compare the static desktop and mobile hero before adding motion.
- [ ] Check whether a first-time visitor can find projects and the résumé immediately.
- [ ] Test the 3.85-second intro against direct entry and decide whether automatic playback earns its place.
- [ ] Choose final banner artwork, trainer avatar, sprite sources and music permissions.
- [ ] Confirm the project order, hero copy, social links and résumé.
- [x] Accept anonymous signatures and moderate through Supabase Dashboard.
- [ ] Profile scrolling with rain, companion and audio active together. Simplify effects before adding more.

## Phase 8.1: Section sprites

- Homepage: Lucario above the greeting alongside `$ whoami`; Eevee on the About divider; Rotom beside Tech Stack; Gliscor on the Selected Projects divider; Charizard in Experience’s right-hand heading space; Mew beside Writings. GitHub Activity retains its existing independent theme system.
- Sleeping Snorlax rests on the footer divider, using both 40×24 frames from the supplied 80×24 sheet. It cycles every 2.6 seconds and stops when offscreen or the document is hidden.
- Use local artwork from `public/assets/sprites/`. Below-fold GIFs use native lazy loading. Reserve artwork boxes and adjust their relative positions for transparent padding at narrow widths. Never substitute missing originals or show a broken image.
- Reduced motion selects locally generated first-frame PNGs, stops the sheet and disables tooltip movement. The footer control pauses these decorative section sprites for the session. Pokémon are decorative, open no links, and add no tab stops. Hover labels use the shared tooltip.

## Phase 9.1 — Living workspace

The banner uses the paired 2151 × 731 originals in `public/images/workspace/hero-lamp-on.png` and `hero-lamp-off.png`. Next Image serves responsive optimized variants. A small pre-hydration request selects the saved light from `mayulabs-workspace-lamp` (default on). The second image loads at low priority after the first loads or on interaction. Keep `public/assets/illustrations/workspace.webp` for image failures and browsers without JavaScript.

The outer frame retains 2048:695 on desktop and 2:1 below 640px. The inner plane fits the artwork at 45% horizontal positioning. Apply hover scale to this plane as a unit. Its overlays, pointer target and clipped rain share source coordinates. The 380 ms opacity change excludes both monitor faces and the skyline, fading out before the rack. The initial image stays beneath the mask.

In `src/components/workspace/config.ts`, use `scene.enabled` to switch individual effects on or off. The lamp center is (470,352), the mug opening is (512,565), and the LED, caret and pane geometry use the same grid. Update the mask and geometry if replacing the art. Keep the lamp button at least 44px across. The lights are decorative.

The workspace pause button controls only ambient motion. Reduced motion, document visibility and intersection gate the canvas and CSS animations. Rain is confined to the glass with 44 desktop or 20 mobile streaks, targeting 22 fps with DPR capped at 2 or 1.5. Mobile uses one steam path and three LEDs. Data saver and devices reporting 1 GB of memory or less use static lighting. Keep the companion and sprite controls independent.

## Phase 9.2 — Workspace discoveries

The seven controls in `src/components/workspace/hotspots.ts` use the existing 2151 × 731 plane. Each entry specifies its label, hover text, action, source rectangle, local clip shape and enabled flag. Their shared cover-plane bounds are measured on resize only; fully cropped controls leave the DOM and tab order. On narrow screens the books are cropped, and the remaining visible part of the postcard frame is still interactive.

The left display is a normal Projects link. The right display and technical books scroll to the existing GitHub Activity and Tech Stack anchors, preserving the theme and filter. The lamp retains the Phase 9.1 lighting controls. The mug adds a short steam burst and announces the next coffee message. The hat reveals a line of dialogue, with a special fifth discovery. The postcard mounts the existing Mumbai clock only while open.

`WorkspaceObjects` owns one disclosure at a time. It places the shared tooltip bubble or nonmodal panel outside the cropped artwork. Escape, outside interactions, scrolling and resizing dismiss it. Controls use native links or buttons and visible keyboard focus. Motion preferences suppress transitions and steam. The companion ignores controls and disclosures through its existing exclusion selector and the data-companion-ignore attribute.

Session keys are `mayulabs-coffee-count` and `mayulabs-hat-count`, with a `-last` suffix for the most recent line. Local storage records `mayulabs-workspace-discovered` to retire the wide-screen hint. Storage failures fall back to mounted component state. Edit the message arrays, timing, milestone and hint switch in `hotspots.ts`. Future objects can reuse the same geometry and disclosure controller without another render loop or artwork copy.
