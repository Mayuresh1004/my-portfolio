import {pageMeta} from "@/lib/seo";
import Link from "next/link";
import {ArrowLeft} from "lucide-react";
import {Suspense} from "react";
import {Skeleton} from "@/components/trainerbook/skeleton";
import {redirect} from "next/navigation";
import {readPage,enabled,mock} from "@/components/trainerbook/repository";
import {pageNumber} from "@/components/trainerbook/model";
import localFont from "next/font/local";
import {Navbar} from "@/components/navbar";
import {Book} from "@/components/trainerbook/book";
import "./book.css";

const pixel=localFont({src:"./pixel.ttf",variable:"--card-font",display:"swap"});
export async function generateMetadata({searchParams}:{searchParams:Promise<Record<string,unknown>>}) {
  const hasQuery = Object.keys(await searchParams).length > 0;
  return {...pageMeta("trainerbook"),robots:hasQuery ? {index:false,follow:true} : undefined};
}

export default async function Trainerbook({searchParams}:{searchParams:Promise<{page?:string|string[]}>}){
  const raw=(await searchParams).page;
  const page=pageNumber(raw);
  if(raw!==undefined&&raw!==String(page)) redirect("/trainerbook");
  return <>
    <Navbar/>
    <main id="main-content" tabIndex={-1} className={"tb "+pixel.variable}>
      <Link href="/" className="home-link"><ArrowLeft size={15} aria-hidden="true"/>Back to home</Link>
      <h1><span className="command" aria-hidden="true"><b>$</b> cat trainerbook.log</span>Trainerbook</h1>
      <p>Choose your partner, leave a message and become part of my journey.</p>
      <Suspense fallback={<Skeleton/>}><Results page={page}/></Suspense>
    </main>
  </>;
}

async function Results({page}:{page:number}){
  const data=await readPage(page);
  if(data&&page>1&&!data.rows.length) redirect("/trainerbook");
  return <Book data={data} page={page} enabled={enabled} mock={mock}/>;
}
