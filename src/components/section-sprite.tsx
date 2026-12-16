import { existsSync } from "node:fs";
import { join } from "node:path";
import { PokemonSprite } from "./pokemon-sprite";
import "./pokemon-sprites.css";

const path = "/assets/sprites/";
const sprites = {
  hero: { file: "lucario.gif", name: "Lucario", number: "0448", eager: true },
  about: { file: "eevee.gif", name: "Eevee", number: "0133" },
  stack: { file: "rotom.gif", name: "Rotom", number: "0479" },
  projects: { file: "gliscor.gif", name: "Gliscor", number: "0472" },
  experience: { file: "charizard.gif", name: "Charizard", number: "0006" },
  writings: { file: "mew.gif", name: "Mew", number: "0151" },
  footer: { file: "snorlax-sleep.png", name: "Snorlax", number: "0143", sheet: true },
} as const;
function hasFile(file: string) {
  return existsSync(join(process.cwd(), "public", "assets", "sprites", file));
}
export function hasSectionSprites() {
  return Object.values(sprites).some(item => hasFile(item.file));
}
export function SectionSprite({ placement }: { placement: keyof typeof sprites }) {
  const item = sprites[placement];
  if (!hasFile(item.file)) return null;
  const { file, ...props } = item;
  const fallback = file.replace(/\.gif$/, "-still.png");
  const still = fallback !== file && hasFile(fallback) ? path + fallback : undefined;
  if (file.endsWith(".gif") && !still) return null;
  return <PokemonSprite {...props} className={`pokemon-${placement}`} src={path + file} still={still} />;
}
