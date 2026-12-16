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

## 4. Opening sequence

Use the uploaded Kalos Pokédex image for the closed and open silhouettes. The supplied clip around 1.8–3.1 seconds establishes the pacing. The upper and lower red shells slide vertically apart, revealing transparent glass and rotating segmented rings. The MayuLabs reveal is our adaptation.

| Proposed time | Motion |
| --- | --- |
| 0–300ms | The closed device rises into view against near-black. |
| 300–600ms | Both shells separate around the glowing centre. |
| 600–950ms | Cyan and white ring segments rotate across the glass. |
| 950–1,350ms | A trainer avatar and the MayuLabs wordmark resolve in the centre. |
| 1,350–2,100ms | The rings expand and fade into the workspace. The page is ready underneath. |

Play once on the first homepage visit. Offer **Skip intro** immediately and support Escape. Remember completion locally. Skip on direct project links, repeat visits and reduced motion. Offer manual replay through the small device icon. Avoid a mandatory click, boot log or artificial loading delay. Keep audio silent until requested.

Prefer layered SVG with CSS or a short GSAP timeline. Remove the overlay completely after completion or skip. If the animation fails, the page must remain usable.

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

## 7. Trainerbook

**/trainerbook replaces the guestbook at launch.** The homepage contains a preview. The full page lets visitors browse trainer cards and leave their own.

1. Choose an avatar and display name.
2. Pick up to six favourite Pokémon. Allow fewer so casual visitors can participate.
3. Add a short message, optional GitHub link and regional badge.
4. Preview the public card, then select **Sign Trainerbook**.
5. Confirm submission and show the assigned trainer ID or moderation status.

Make cards readable without hover. Stack them on phones. Provide an inviting empty state, clear validation and a retry that preserves the draft. A drawing canvas, random trainer discovery and community favourites can follow later.

Decide whether posting requires GitHub sign-in. Keep browsing public. Before enabling submissions, include spam controls, server-side validation, moderation and a removal request path. Explain which fields become public before submission.

## 8. MayuFM

The header opens a compact radio panel with cover art, track name, region, playback controls, volume and a playlist. Offer shuffle and repeat if space allows. Keep the panel dismissible with Escape.

- Start muted. Fetch audio only after the visitor chooses to play.
- Preserve playback across internal navigation. Remember volume and selected track without forcing playback on return.
- Support M for mute outside editable fields. Provide labelled buttons as well.
- Use Littleroot Town, Pokémon Center and National Park as mood references. Select original or cleared recordings for launch.
- Explore independent rain, keyboard, city and server ambience later. Keep all layers off by default.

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

The likely implementation is Next.js with TypeScript and Tailwind, MDX for writing, Go and PostgreSQL for the Trainerbook, and Docker, GitHub Actions, AWS and Nginx for deployment. Treat these as candidates for a later technical specification.

## 11. First prototype review

- [ ] Compare the static desktop and mobile hero before adding motion.
- [ ] Check whether a first-time visitor can find projects and the résumé immediately.
- [ ] Test a 2.1-second intro against direct entry and decide whether automatic playback earns its place.
- [ ] Choose final banner artwork, trainer avatar, sprite sources and music permissions.
- [ ] Confirm the project order, hero copy, social links and résumé.
- [ ] Decide on Trainerbook authentication, moderation and optional signatures.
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
