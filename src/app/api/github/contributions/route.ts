import { load, supported } from "@/lib/github/server";

export async function GET(request:Request) {
  const params = new URL(request.url).searchParams;
  const period = params.get("year");
  try {
    if (!period || params.size !== 1 || !(await supported(period))) return new Response(null,{status:400});
    return Response.json(await load(period),{headers:{"Cache-Control":"private, no-store"}});
  } catch {
    return new Response(null,{status:503});
  }
}
