import fs from "node:fs/promises";
const source = "https://mydramalist.com/list/LlPBqrML";
const response = await fetch(source, {headers:{"user-agent":"Mozilla/5.0 (compatible; FavoritesWidget/1.0)","accept":"text/html,application/xhtml+xml"},redirect:"follow",signal:AbortSignal.timeout(60000)});
if (!response.ok) throw new Error(`MyDramaList respondió HTTP ${response.status}`);
const html = await response.text();
if (!html || /captcha|access denied|cloudflare/i.test(html.slice(0,12000))) throw new Error("MyDramaList bloqueó la lectura automática de la lista pública.");
const decode = s => s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const items=[], seen=new Set();
const anchorRe=/<a\b([^>]*href=["'](?:https?:\/\/www\.)?mydramalist\.com\/\d+[^"']*["'][^>]*)>([\s\S]*?)<\/a>/gi;
for (const m of html.matchAll(anchorRe)) {
 const attrs=m[1], body=m[2], href=attrs.match(/href=["']([^"']+)["']/i)?.[1];
 const url=href?new URL(href,source).href.split("?")[0]:"";
 if(!url||seen.has(url)) continue;
 const titleAttr=attrs.match(/title=["']([^"']+)["']/i)?.[1], img=body.match(/<img\b[^>]*>/i)?.[0]||"";
 const image=img.match(/(?:src|data-src|data-original)=["']([^"']+)["']/i)?.[1]||"", alt=img.match(/alt=["']([^"']+)["']/i)?.[1]||"";
 const title=decode(titleAttr||alt||body);
 if(!title||title.length<2||title.length>160) continue;
 seen.add(url); items.push({title,url,image:image?new URL(image,source).href:""});
 if(items.length===10) break;
}
if(!items.length){const pageTitle=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"sin título";throw new Error(`No se encontraron títulos en la lista (página: ${decode(pageTitle)}).`);}
await fs.mkdir("favorites",{recursive:true});
await fs.writeFile("favorites/data.json",JSON.stringify({source,updated:new Date().toISOString().replace("T"," ").slice(0,16)+" UTC",items},null,2)+"\n");
console.log(`Guardados ${items.length} favoritos.`);
