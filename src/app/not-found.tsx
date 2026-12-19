import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/navbar";

export const metadata = {
  title:"Route not found",
  description:"This MayuLabs page does not exist. Return home or browse Mayuresh’s projects.",
};

export default function NotFound() {
  return <>
    <Navbar/>
    <main id="main-content" tabIndex={-1} className="missing-route">
      <span className="command" aria-hidden="true"><b>$</b> cd unknown-route</span>
      <h1>404<Image src="/sprites/pokemon/143.png" alt="" width={96} height={96} unoptimized/></h1>
      <h2>Looks like you’re lost.</h2>
      <p>This route doesn’t exist. Let’s get you back to familiar territory.</p>
      <div>
        <Link className="btn primary" href="/"><ArrowLeft size={16} aria-hidden="true"/>Back to home</Link>
        <Link className="btn secondary" href="/projects">View projects</Link>
      </div>
    </main>
  </>;
}
