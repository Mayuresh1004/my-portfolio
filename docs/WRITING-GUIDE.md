# MayuLabs writing guide

## Start a draft

From the repository root in Git Bash, copy the template and give the file a short, stable name.

```bash
cp docs/article-template.mdx content/writings/reading-a-request.mdx
```

Immediately replace the template date with a real calendar date. Filenames use lowercase letters, digits and single hyphens. Keep each file directly inside `content/writings/`. The example becomes `/writings/reading-a-request`. Changing the filename changes its URL and feed identifier.

Only use trusted MDX stored in this repository. MDX can execute JavaScript on the server. Review contributions before building them. A draft in a public Git repository or a file under `public/` is visible to others even when the publishing system hides the article.

## Set the metadata

Use YAML between two lines of three hyphens. Here is a valid starting point with illustrative dates.

```yaml
---
title: "Reading a request"
description: "How to follow a request from a browser to a local HTTP handler."
publishedAt: "2026-12-16"
category: "Networking"
tags: [HTTP, Go]
cover: "/assets/writings/reading-a-request/cover.webp"
coverAlt: "A terminal and a browser connected by a request arrow"
draft: true
---
```

| Field | Usage |
| --- | --- |
| title, description | Required nonempty strings. Quote titles with punctuation. The title supplies the page H1. |
| publishedAt | Required YYYY-MM-DD using UTC. Set it to the actual publication date when ready. |
| category | Required string. Use a consistent spelling. A new category automatically creates a filter when its article appears. |
| draft | Boolean. Missing means draft. Only an explicit false permits publication. |
| updatedAt | Optional date on or after publication. Only a distinct update date is shown. |
| tags | Optional list of strings for RSS and metadata. |
| cover, coverAlt | Local public path and a brief description of the image. |
| canonicalUrl | Absolute HTTP or HTTPS URL of the original if cross-published. |
| featured | Optional boolean, reserved for future use. The homepage always uses the newest three. |
| series, seriesOrder | Optional name and positive integer. No separate series page is generated. |

## Preview locally

Run the following in Git Bash. Keep this server on your own computer.

```bash
PREVIEW_WRITINGS=true pnpm dev -H 127.0.0.1
```

Open [the archive](http://127.0.0.1:3000/writings) and select the draft. Local previews label drafts and scheduled articles. Stop the process and run `pnpm dev` to check the public view. Refresh after editing content. Restart the server if a new filename is missing. The preview flag has no effect in production. The three included examples are drafts with illustrative dates.

## Write the article

Use level two and three headings for the outline. Two or more produce an automatic table of contents. Inspect the generated links before sharing them. Duplicate headings receive numbered suffixes. Use H4 for smaller subsections.

```mdx
## Follow the request

Read the [archive](/writings) or jump to [the example](#section-an-example).

### An example

Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop the process.

- [ ] Check the response
- [ ] Compare headers
```

The server estimates reading time at 220 words per minute, gives fenced code half weight and rounds up to at least one minute.

## Add illustrations

Place the cover at `public/assets/writings/reading-a-request/cover.webp`. Use a wide composition with important details near the centre. Thumbnails crop to 16 by 9. The article preserves the original proportions. Set both cover fields above. Without a usable cover, the list shows a local category illustration and the article omits the cover.

Store figures in the same folder. Use local paths under `/assets/` and provide meaningful alt text. Prefer optimized WebP or PNG for photos and screenshots and trusted SVG for diagrams.

```mdx
![The browser sending a request to the handler](/assets/writings/reading-a-request/flow.webp)

<Figure
  src="/assets/writings/reading-a-request/architecture.svg"
  alt="A reverse proxy forwards requests to one application process"
  caption="The example has two separate connections."
/>
```

## Format code

Use a fenced block. Add a language, an optional quoted filename, optional `numbered` and optional one-based line ranges in braces.

````mdx
```go filename="main.go" numbered {3,5-7}
package main

import "fmt"

func main() {
    fmt.Println("hello")
}
```

```diff
- const port = 3000;
+ const port = 8080;
```
````

Use `bash` for commands, `shell` for sessions, and `text` for plain output. Unknown languages fall back to plain text. Line numbers stay out of the clipboard. The numbered and highlighted modes colour lines independently, so multiline tokens can differ from ordinary code fences.

## Use the built-in components

```mdx
<Callout type="note">
  This example runs locally.
</Callout>

<Callout type="tip">
  Compare the two responses side by side.
</Callout>

<Callout type="warning">
  Remove secrets before sharing a trace.
</Callout>

<Callout type="important">
  Record which environment you used.
</Callout>

<TerminalOutput>
Server listening on port 8080
</TerminalOutput>
```

To add a component, define it or import it in `src/components/writings/mdx.tsx`, then add its name to the `components` object. Use that name directly in MDX. Put interactive logic in a dedicated client component and pass serializable props. Keep the compiler and highlighting on the server.

## Publish and update

1. Replace sample copy and dates, verify commands, and check links and alt text. Link other articles by their public path such as `[Reading a request](/writings/reading-a-request)`.
2. Set `draft: false` and confirm `publishedAt` is today or earlier in UTC.
3. Run the checks below. Open the archive, the article, the homepage, [RSS](http://localhost:3000/rss.xml) and [the sitemap](http://localhost:3000/sitemap.xml).
4. Add the MDX and artwork through your normal Git workflow. Rebuild and deploy when ready. Future-dated posts require a fresh build on or after the publication date. There is no timer or scheduled job.
5. For a revision, keep the slug and publication date, edit the body and add `updatedAt`. Rebuild after changes.

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

RSS and the sitemap are generated at build time. Draft and future entries are excluded from both. Cross-published articles can use `canonicalUrl: "https://example.org/original"`. The original becomes the canonical and RSS link, the local slug remains the feed identifier, and externally canonical articles are omitted from the sitemap. Leave the field out when MayuLabs is the original.
