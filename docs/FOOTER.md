# Footer configuration

Place the static transparent sleeping Snorlax PNG at `public/sprites/snorlax.png`. Crop transparent space below the sprite so the bottom touches the divider. Restart development or rebuild production after adding it. The footer omits the slot when the file is missing.

Edit email, social URLs and the public GitHub repository URL in `src/config/site.ts`. An empty social URL hides that contact link.

The build reads a validated commit from Vercel, Cloudflare Pages, Netlify, GitHub Actions, GitLab, Render or GIT_COMMIT, then tries local Git HEAD. Without a revision the centre stays empty. Static pages refresh the copyright year on rebuild.
