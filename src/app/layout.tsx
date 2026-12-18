import { SkipToContent } from "@/components/footer-controls";
import {RadioProvider} from "@/components/mayufm/radio";
import { Footer } from "@/components/footer";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {site} from "@/config/site";
import "./globals.css";

const sans = localFont({src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", weight: "100 900", variable: "--geist"});
const mono = localFont({src: "../../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2", weight: "100 900", variable: "--mono"});
const title = site.name + " — " + site.role;
const description = "Mayuresh's personal portfolio exploring backend engineering, DevOps, cloud infrastructure and distributed systems.";
const images = [{url: site.banner, alt: site.alt}];

export const metadata: Metadata = {
  metadataBase: new URL(site.domain), title, description,
  alternates: {canonical: "/", types: {"application/rss+xml": "/rss.xml"}},
  openGraph: {type:"website", siteName:site.brand, url:"/", title, description, images},
  twitter: {card:"summary_large_image", title, description, images},
};
export const viewport: Viewport = {themeColor:"#09090B"};

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en" className={sans.variable + " " + mono.variable}>
    <body id="top" className="mx-auto max-w-[968px] px-4 sm:px-6">
      <SkipToContent/>
      <RadioProvider>{children}</RadioProvider>
      <Footer />
    </body>
  </html>;
}
