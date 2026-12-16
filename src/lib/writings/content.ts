import "server-only";
import { cache } from "react";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { site } from "@/config/site";

export const author = "Mayuresh Mhatre";
export const introduction = "Notes, experiments and lessons from building software and exploring the systems underneath it.";
export const preview = process.env.NODE_ENV === "development" && process.env.PREVIEW_WRITINGS === "true";
export type Writing = {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  scheduled: boolean;
  cover?: string;
  coverAlt?: string;
  canonicalUrl?: string;
  series?: string;
  seriesOrder?: number;
  readingTime: number;
};

export function localImage(src?: string) {
  if (!src || !/^\/assets\/[\w./-]+\.(webp|png|jpe?g|avif|svg|gif)$/i.test(src) || src.includes("..")) return false;
  const path = join(process.cwd(), "public", src);
  return existsSync(path) && statSync(path).isFile();
}

export const address = (item: Writing) => item.canonicalUrl ?? site.domain + "/writings/" + item.slug;
export const isPublic = (item: Writing) => !item.draft && !item.scheduled;
const directory = join(process.cwd(), "content/writings");
const today = () => process.env.NODE_ENV === "production" && process.env.WRITINGS_BUILD_DATE || new Date().toISOString().slice(0, 10);

function read(file: string, date: string) {
  const slug = file.slice(0,-4);
  function fail(message:string): never { throw new Error(file + ": " + message); }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail("Use a lowercase kebab-case filename.");
  const source = readFileSync(join(directory,file),"utf8").replace(/\r\n?/g,"\n");
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source);
  if (!match) fail("Missing YAML frontmatter");
  const meta: Record<string,unknown> = parse(match[1]);
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) fail("Expected a YAML mapping");
  function text(key:string) {
    const value = meta[key];
    if (typeof value !== "string" || !value.trim()) fail(key + " must be a non-empty string");
    return value.trim();
  }
  const optional = (key:string) => key in meta ? text(key) : undefined;
  function flag(key:string, fallback:boolean) {
    if (!(key in meta)) return fallback;
    const value = meta[key];
    if (typeof value !== "boolean") fail(key + " must be true or false");
    return value;
  }
  function day(key:string) {
    const value = text(key);
    if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0,10) !== value) fail(key + " must be a valid YYYY-MM-DD");
    return value;
  }
  const publishedAt = day("publishedAt");
  const updatedAt = "updatedAt" in meta ? day("updatedAt") : undefined;
  if (updatedAt && updatedAt < publishedAt) fail("updatedAt precedes publishedAt");
  const tags = "tags" in meta ? meta.tags : [];
  if (!Array.isArray(tags) || !tags.every(t=>typeof t==="string" && t.trim())) fail("tags must be a list of strings");
  const seriesOrder = meta.seriesOrder;
  if (seriesOrder !== undefined && (typeof seriesOrder !== "number" || !Number.isInteger(seriesOrder) || seriesOrder<1)) fail("Invalid seriesOrder");
  const canonicalUrl = optional("canonicalUrl");
  if (canonicalUrl && (!URL.canParse(canonicalUrl) || !/^https?:\/\//.test(canonicalUrl))) fail("Invalid canonicalUrl");
  const cover = optional("cover"), coverAlt = optional("coverAlt");
  const body = source.slice(match[0].length);
  const words = (s:string) => s.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  let code = 0;
  const prose = body.replace(/^(?:```|~~~)[^\n]*\n([\s\S]*?)^(?:```|~~~)/gm,(_,content:string)=>{
    code += words(content); return " ";
  }).replace(/<\/?[A-Za-z][^>]*>|\{\/\*[\s\S]*?\*\/\}|^import .*$/gm," ").replace(/\]\([^)]+\)/g,"]");
  const item: Writing = {
    slug, title:text("title"), description:text("description"), category:text("category"),
    publishedAt, updatedAt, tags, series:optional("series"), seriesOrder, canonicalUrl,
    cover:localImage(cover) ? cover : undefined, coverAlt,
    draft:flag("draft",true), featured:flag("featured",false), scheduled:publishedAt>date,
    readingTime:Math.max(1,Math.ceil((words(prose)+code*0.5)/220)),
  };
  return {item,body};
}

// The public index is always separate from development previews.
const collection = cache(() => {
  const date = today(), seen = new Set<string>();
  return readdirSync(directory).filter(f=>/\.mdx$/i.test(f)).map(file=>{
    const key = file.toLowerCase();
    if (seen.has(key)) throw new Error("Duplicate writing slug: "+file);
    seen.add(key);
    return read(file,date);
  }).sort((a,b)=>b.item.publishedAt.localeCompare(a.item.publishedAt) || a.item.slug.localeCompare(b.item.slug));
});
export function writings(includePreviews = false) {
  return collection().map(post=>post.item).filter(item=>isPublic(item) || (preview && includePreviews));
}
export function article(slug:string) {
  return collection().find(post=>post.item.slug===slug && (preview || isPublic(post.item)));
}
