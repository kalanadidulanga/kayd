import { llmsFull } from "@/lib/llms";

export const dynamic = "force-static";

export const GET = () => new Response(llmsFull(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
