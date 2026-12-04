import { getAskMarvelKnowledge } from "../../../data/askMarvelKnowledge.js";

export const prerender = true;
export function GET() {
  return new Response(JSON.stringify(getAskMarvelKnowledge()), {headers:{"Content-Type":"application/json; charset=utf-8"}});
}
