import {homeTitle,sections,feed} from "@/lib/seo";
import {author} from "@/lib/writings/content";
import { SkipToContent } from "@/components/footer-controls";
import {RadioProvider} from "@/components/mayufm/radio";
import { Footer } from "@/components/footer";
import type { Metadata } from "next";
import localFont from "next/font/local";
import {site} from "@/config/site";
import "./globals.css";

const sans = localFont({src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", weight: "100 900", variable: "--geist"});
const mono = localFont({src: "../../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2", weight: "100 900", variable: "--mono"});
const png = (size:number)=>({url:"/icons/luffy-"+size+".png",sizes:size+"x"+size,type:"image/png"});
export const metadata: Metadata = {
  metadataBase:new URL(site.domain),
  title:{default:homeTitle,template:"%s — "+site.brand},
  description:sections.home.description,applicationName:site.brand,
  authors:[{name:author,url:site.domain}],creator:author,
  alternates:{types:feed},
  icons:{icon:[16,32,48,192,512].map(png),apple:png(180)},
};
// Parser-blocking, constant source. The root layout survives client navigation.
const restoreTheme = `try{if(localStorage.getItem("mayulabs-theme")==="light")document.documentElement.dataset.theme="light"}catch{}`;

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en" suppressHydrationWarning className={sans.variable + " " + mono.variable}>
    <head><script dangerouslySetInnerHTML={{__html:restoreTheme}}/></head>
    <body id="top" className="mx-auto max-w-[968px] px-4 sm:px-6">
      <SkipToContent/>
      <RadioProvider>{children}</RadioProvider>
      <Footer />
    </body>
  </html>;
}
