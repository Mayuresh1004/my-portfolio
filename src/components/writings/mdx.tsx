import "server-only";
import Image from "next/image";
import { imageSize } from "image-size";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import GithubSlugger from "github-slugger";
import hljs from "highlight.js/lib/common";
import docker from "highlight.js/lib/languages/dockerfile";
import { type ComponentProps, type ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert, Bookmark, Terminal, Code2 } from "lucide-react";
import { localImage } from "@/lib/writings/content";
import { CopyButton, type Heading } from "./reader";

hljs.registerLanguage("dockerfile",docker);
hljs.registerAliases(["tsx"],{languageName:"typescript"});
hljs.registerAliases(["toml"],{languageName:"ini"});

type Node = {
  tagName?:string; value?:string; children?:Node[]; data?:{meta?:string};
  properties?:Record<string,unknown>;
};
function plain(n:Node):string {
  return n.value ?? n.children?.map(plain).join("") ?? "";
}

function outline(headings:Heading[]) {
  const slugger=new GithubSlugger();
  function walk(node:Node) {
    if (node.tagName==="h1") throw Error("Use ## or ### inside articles. The title supplies the H1.");
    if (node.tagName==="h2" || node.tagName==="h3") {
      const title=plain(node).trim();
      const id="section-"+slugger.slug(title || "heading");
      node.properties={...node.properties,id};
      headings.push({title,id,level:Number(node.tagName[1])});
    }
    if (node.tagName==="pre" && node.children?.[0]?.tagName==="code") {
      const code=node.children[0];
      const lang=String(code.properties?.className ?? "").replace(/^language-/,"");
      node.properties={"data-source":plain(code),"data-meta":code.data?.meta ?? "","data-lang":lang};
      node.children=[];
    }
    node.children?.forEach(walk);
  }
  return () => (tree:unknown)=>walk(tree as Node);
}

function CodeBlock(props:ComponentProps<"pre"> & {"data-source"?:string;"data-lang"?:string;"data-meta"?:string}) {
  const {"data-source":source,"data-lang":lang,"data-meta":meta=""}=props;
  if(source===undefined) return <pre {...props}/>;
  const language=lang && hljs.getLanguage(lang) ? lang : "plaintext";
  const filename=/filename="([^"]+)"/.exec(meta)?.[1];
  const marked=/\{([\d, -]+)\}/.exec(meta)?.[1].split(",").map(range=>range.split("-").map(Number)) ?? [];
  const lines=source.replace(/\n$/,"").split("\n");
  const numbers=/\bnumbered\b/.test(meta);
  const highlight=(code:string)=>hljs.highlight(code,{language,ignoreIllegals:true}).value;
  return <div className="code-block">
    <div className="code-bar"><Code2 size={15} aria-hidden="true"/>{filename && <span>{filename}</span>}
      <span>{language==="plaintext"?"text":language}</span><CopyButton/>
    </div>
    <pre tabIndex={0} aria-label={filename || language}><code className={numbers?"numbered":""}>
      {numbers || marked.length || language==="diff" ? lines.map((line,i)=>{
        const mark=marked.some(([a,b=a])=>a<=i+1 && i+1<=b);
        const kind=language==="diff" ? (line.startsWith("+")?"added":line.startsWith("-")?"removed":"") : "";
        return <span key={i} className={"code-line "+kind+(mark?" marked":"")}
          dangerouslySetInnerHTML={{__html:highlight(line)+"\n"}}/>;
      }) : <span dangerouslySetInnerHTML={{__html:highlight(source)}}/>}
    </code></pre>
  </div>;
}

const icons={note:Info,tip:Lightbulb,warning:TriangleAlert,important:Bookmark};
function Callout({type="note",children}:{type?:keyof typeof icons;children:ReactNode}) {
  const Icon=icons[type];
  return <aside className={"callout "+(type==="tip"?"kind-tip":type)}><strong><Icon size={17}/>{type}</strong>{children}</aside>;
}
function TerminalOutput({children}:{children:ReactNode}) {
  return <div className="terminal-output"><span><Terminal size={15}/>Output</span>{children}</div>;
}
export function Illustration({src,alt,className}:{src?:string|Blob;alt?:string;className?:string}) {
  const fallback = <span className="figure-fallback">{alt || "Illustration unavailable"}</span>;
  if (typeof src!=="string" || !localImage(src)) return fallback;
  let size;
  try {
    size=imageSize(readFileSync(join(process.cwd(),"public",src)));
  } catch {
    return fallback;
  }
  if (!size.width || !size.height) return fallback;
  return <Image src={src} alt={alt ?? ""} width={size.width} height={size.height} className={className}
    sizes="(max-width: 749px) 94vw, 700px" unoptimized={/\.(gif|svg)$/i.test(src)}/>;
}
function Figure({src,alt,caption}:{src:string;alt:string;caption?:string}) {
  return <figure><Illustration src={src} alt={alt}/>{caption && <figcaption>{caption}</figcaption>}</figure>;
}
const components={
  Callout,TerminalOutput,Figure,pre:CodeBlock,img:Illustration,
  table:({children}:ComponentProps<"table">)=><div className="table-scroll" tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
};

export async function renderArticle(body:string) {
  const headings:Heading[]=[];
  // Trusted repository content only. Never pass request input to evaluate.
  const {default:Content}=await evaluate(body,{...runtime,remarkPlugins:[remarkGfm],rehypePlugins:[outline(headings)]});
  return {headings,content:<Content components={components}/>};
}
