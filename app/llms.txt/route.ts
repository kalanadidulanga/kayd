import { llms } from "@/lib/llms";

export const dynamic = "force-static";

export const GET = () => new Response(llms(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
