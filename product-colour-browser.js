/* Minimal circular colour carousel: images only on the orbit; stock detail stays below. */
(function(){
 if(typeof renderProducts!=="function")return;
 const original=renderProducts;
 const css=document.createElement("style");
 css.textContent=`
 #results .colour-showcase{width:100%;background:transparent;color:#fff}
 #results .colour-showcase-head{display:flex;justify-content:space-between;align-items:center;padding:6px 2px 10px;font-size:12px;letter-spacing:1px}
 #results .colour-showcase-head span{color:#aaa;letter-spacing:0}
 #results .colour-orbit{height:clamp(300px,72vw,470px);max-height:470px;position:relative;overflow:hidden;touch-action:pan-y;background:transparent;isolation:isolate}
 #results .colour-orbit-item{position:absolute;left:50%;top:50%;width:48%;height:45%;padding:0;margin:0;border:0;outline:0;background:transparent!important;box-shadow:none!important;border-radius:0!important;display:flex;align-items:center;justify-content:center;transition:transform .48s cubic-bezier(.2,.75,.2,1),opacity .35s;cursor:pointer}
 #results .colour-orbit-item img,#results .colour-orbit-item canvas{display:block;width:100%;height:100%;object-fit:contain;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;mix-blend-mode:normal;pointer-events:none}
 #results .colour-orbit-item:focus-visible{outline:1px solid #d5001c;outline-offset:2px}
 #results .colour-showcase-controls{display:flex;align-items:center;justify-content:space-between;padding:8px 0 12px}
 #results .colour-showcase-controls button{width:36px;height:36px;border:0;border-radius:50%;background:#252525;color:#fff;font-size:23px;cursor:pointer}
 #results .colour-showcase-dots{display:flex;gap:7px;align-items:center}
 #results .colour-showcase-dots i{width:7px;height:7px;border-radius:50%;background:#555}
 #results .colour-showcase-dots i.active{background:#e60023;box-shadow:0 0 0 3px #e6002333}
 #results .colour-current{padding:4px 0 12px}
 #results .colour-current-name{font-size:20px;font-weight:800;color:#e60023}
 #results .colour-current-code{font-size:12px;color:#aaa;margin-top:3px}
 #results .colour-stock-toggle{width:100%;border:0;border-radius:9px;background:#d5001c;color:#fff;padding:13px;font-weight:800;font-size:14px;cursor:pointer}
 #results .colour-stock-detail{padding:12px 0;background:transparent}
 #results .colour-stock-detail[hidden]{display:none}
 #results .colour-stock-detail .product-card{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:#fff!important;margin:0!important;padding:12px 0!important;max-width:none!important}
 #results .colour-stock-detail .product-image{display:none!important}
 #results .colour-stock-detail .product-name{font-size:18px;color:#fff}
 #results .colour-stock-detail .sizes{display:flex;flex-wrap:wrap;gap:7px}
 #results .colour-stock-detail .size-box{background:#191919;border:1px solid #444;border-radius:8px;padding:8px;min-width:50px}
 @media(max-width:600px){#results .colour-orbit{height:310px}#results .colour-orbit-item{width:62%;height:46%}}
 `;
 document.head.appendChild(css);
 function removeFlatBg(img){
  try{
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const c=document.createElement("canvas"),scale=Math.min(1,850/Math.max(w,h));c.width=Math.round(w*scale);c.height=Math.round(h*scale);
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
   const im=ctx.getImageData(0,0,c.width,c.height),p=im.data,W=c.width,H=c.height;
   const corners=[0,(W-1)*4,(H-1)*W*4,(W*H-1)*4],samples=corners.filter(i=>p[i+3]>20);
   if(samples.length<3)return;
   const bg=[0,1,2].map(ch=>samples.reduce((n,i)=>n+p[i+ch],0)/samples.length);
   if(samples.some(i=>Math.max(Math.abs(p[i]-bg[0]),Math.abs(p[i+1]-bg[1]),Math.abs(p[i+2]-bg[2]))>30))return;
   const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let head=0,tail=0;
   const add=n=>{if(n<0||n>=W*H||seen[n])return;seen[n]=1;const i=n*4;if(p[i+3]<15||(Math.abs(p[i]-bg[0])<32&&Math.abs(p[i+1]-bg[1])<32&&Math.abs(p[i+2]-bg[2])<32))queue[tail++]=n;};
   for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
   while(head<tail){const n=queue[head++],x=n%W;p[n*4+3]=0;if(x>0)add(n-1);if(x<W-1)add(n+1);add(n-W);add(n+W)}
   ctx.putImageData(im,0,0);c.setAttribute("role","img");c.setAttribute("aria-label",img.alt);img.replaceWith(c);
  }catch(e){/* If image host blocks canvas access, leave original product photo untouched. */}
 }
 function mountImage(host,url,label){
  if(!url)return;const img=document.createElement("img");img.alt=label;img.loading="lazy";img.referrerPolicy="no-referrer";img.crossOrigin="anonymous";
  img.onload=()=>removeFlatBg(img);img.onerror=()=>{img.onerror=null;img.onload=null;img.removeAttribute("crossorigin");img.src=url;};img.src=url;host.appendChild(img);
 }
 function keyOf(item){const code=String(getStokKodu(item)||"").replace(/\D/g,"");return /^\d{8}$/.test(code)?code.slice(0,6):getUrun(item).toLocaleLowerCase("tr-TR");}
 renderProducts=function(list,container){
  if(!container)return;
  const searched=list.filter(p=>getStok(p)>0);
  if(!searched.length){original(list,container);return;}
  const familyKeys=[...new Set(searched.map(keyOf))];
  const source=typeof products!=="undefined"&&Array.isArray(products)?products:searched;
  const queryCategory=document.getElementById("productCategoryFilter")?.value||"";
  const queryGender=document.getElementById("productGenderFilter")?.value||"";
  const querySize=(document.getElementById("productSizeFilter")?.value||"").trim().toLocaleLowerCase("tr-TR");
  const families=familyKeys.map(key=>{
   let rows=source.filter(p=>getStok(p)>0&&keyOf(p)===key);
   if(queryCategory)rows=rows.filter(p=>getKategori(p)===queryCategory);
   if(queryGender){rows=rows.filter(p=>{const g=getCinsiyet(p).toLocaleLowerCase("tr-TR");return queryGender==="erkek"?g.includes("erkek"):queryGender==="kadin"?(g.includes("kad")||g.includes("kız")||g.includes("kiz")):g==="unisex";});}
   if(querySize)rows=rows.filter(p=>getBeden(p).trim().toLocaleLowerCase("tr-TR")===querySize);
   const byColour=new Map();rows.forEach(p=>{const code=getStokKodu(p)||getBarkod(p);if(!byColour.has(code))byColour.set(code,[]);byColour.get(code).push(p);});
   const variants=[...byColour.values()].map(items=>{const temp=document.createElement("div");original(items,temp);return {items,card:temp.querySelector(".product-card"),name:getUrun(items[0]),code:getStokKodu(items[0]),image:getGorsel(items[0])};}).filter(v=>v.card);
   return {name:getUrun(rows[0]||searched[0]),variants};
  }).filter(f=>f.variants.length);
  if(!families.length){original(list,container);return;}
  const root=document.createElement("div");root.className="colour-showcase";
  families.forEach(family=>{
   const section=document.createElement("section");section.innerHTML='<div class="colour-showcase-head"><b>ÜRÜN RENKLERİ</b><span class="colour-counter"></span></div><div class="colour-orbit" aria-label="Dairesel renk galerisi"></div><div class="colour-showcase-controls"><button type="button" class="colour-back" aria-label="Önceki renk">‹</button><div class="colour-showcase-dots"></div><button type="button" class="colour-forward" aria-label="Sonraki renk">›</button></div><div class="colour-current"><div class="colour-current-name"></div><div class="colour-current-code"></div></div><button type="button" class="colour-stock-toggle">STOK DETAYLARINI GÖSTER</button><div class="colour-stock-detail" hidden></div>';
   const q=s=>section.querySelector(s),orbit=q(".colour-orbit"),dots=q(".colour-showcase-dots"),detail=q(".colour-stock-detail"),nodes=[];
   family.variants.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.className="colour-orbit-item";b.setAttribute("aria-label","Renk "+(i+1));mountImage(b,v.image,v.name);orbit.appendChild(b);nodes.push(b);const d=document.createElement("i");dots.appendChild(d);b.addEventListener("click",()=>select(i));});
   let active=0,opened=false;
   function select(i){active=(i+nodes.length)%nodes.length;opened=false;detail.hidden=true;detail.replaceChildren();q(".colour-stock-toggle").textContent="STOK DETAYLARINI GÖSTER";
    nodes.forEach((node,j)=>{let d=j-active;while(d>nodes.length/2)d-=nodes.length;while(d< -nodes.length/2)d+=nodes.length;const angle=d*(Math.PI*2/Math.max(5,nodes.length));const x=Math.sin(angle)*73;const y=(1-Math.cos(angle))*-43;const dist=Math.abs(d);const scale=dist===0?1:dist===1?.58:dist===2?.36:.23;node.style.transform="translate(-50%,-50%) translate("+x+"%, "+y+"%) scale("+scale+")";node.style.opacity=dist===0?1:dist===1?.72:dist===2?.35:0;node.style.zIndex=String(30-dist);node.style.pointerEvents=dist<=2?"auto":"none";});
    [...dots.children].forEach((d,j)=>d.className=j===active?"active":"");q(".colour-counter").textContent=(active+1)+" / "+nodes.length;q(".colour-current-name").textContent=family.variants[active].name;q(".colour-current-code").textContent="Ürün kodu: "+family.variants[active].code;
   }
   function toggle(){opened=!opened;detail.hidden=!opened;detail.replaceChildren();if(opened)detail.appendChild(family.variants[active].card);q(".colour-stock-toggle").textContent=opened?"STOK DETAYLARINI GİZLE":"STOK DETAYLARINI GÖSTER";}
   q(".colour-back").onclick=()=>select(active-1);q(".colour-forward").onclick=()=>select(active+1);q(".colour-stock-toggle").onclick=toggle;
   let x=null;orbit.addEventListener("touchstart",e=>x=e.touches[0].clientX,{passive:true});orbit.addEventListener("touchend",e=>{if(x===null)return;const dx=e.changedTouches[0].clientX-x;x=null;if(Math.abs(dx)>35)select(active+(dx<0?1:-1));},{passive:true});
   if(nodes.length<2)q(".colour-showcase-controls").style.display="none";select(0);root.appendChild(section);
  });
  container.replaceChildren(root);
 };
})();