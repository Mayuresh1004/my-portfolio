import {redirect} from "next/navigation";
import {readPage,enabled,mock} from "@/components/trainerbook/repository";
import {pageNumber} from "@/components/trainerbook/model";
import localFont from "next/font/local";
import {Navbar} from "@/components/navbar";
import {Book} from "@/components/trainerbook/book";
import "./book.css";

const pixel=localFont({src:"./pixel.ttf",variable:"--card-font",display:"swap"});
export const metadata={title:"Trainerbook — MayuLabs",alternates:{canonical:"/trainerbook"}};

export default async function Trainerbook({searchParams}:{searchParams:Promise<{page?:string|string[]}>}){
  const raw=(await searchParams).page;
  const page=pageNumber(raw);
  if(raw!==undefined&&raw!==String(page)) redirect("/trainerbook");
  const data=await readPage(page);
  if(data&&page>1&&!data.rows.length) redirect("/trainerbook");
  return <>
    <Navbar/>
    <main className={"tb "+pixel.variable}>
      <span className="command"><b>$</b> cat trainerbook.log</span>
      <h1>Trainerbook</h1>
      <p>Choose your partner, leave a message and become part of my journey.</p>
      <Book data={data} page={page} enabled={enabled} mock={mock}/>
    </main>
  </>;
}
