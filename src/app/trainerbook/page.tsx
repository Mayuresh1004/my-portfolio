import localFont from "next/font/local";
import {Navbar} from "@/components/navbar";
import {Book} from "@/components/trainerbook/book";
import "./book.css";

const pixel=localFont({src:"./pixel.ttf",variable:"--card-font",display:"swap"});
export const metadata={title:"Trainerbook — MayuLabs",alternates:{canonical:"/trainerbook"}};

export default function Trainerbook(){
  return <>
    <Navbar/>
    <main className={"tb "+pixel.variable}>
      <span className="command"><b>$</b> cat trainerbook.log</span>
      <h1>Trainerbook</h1>
      <p>Choose your partner, leave a message and become part of my journey.</p>
      <Book/>
    </main>
  </>;
}
