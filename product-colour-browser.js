/* Product family colour orbit: one curved colour carousel per searched model. */
(function(){
 if(typeof renderProducts!=="function")return;
 const original=renderProducts;
 const css=document.createElement("style");
 css.textContent=`
 .colour-family{background:#090909;border:1px solid #343434;border-radius:18px;margin:0 0 18px;overflow:hidden;color:#fff}
 .colour-family-head{display:flex;justify-content:space-between;align-items:center;padding:12px 15px;border-bottom:1px solid #282828}
 .colour-family-head strong{font-size:13px;letter-spacing:1px}.colour-family-head span{font-size:11px;color:#aaa}
 .colour-orbit{height:clamp(255px,34vw,370px);position:relative;overflow:hidden;perspective:850px;touch-action:pan-y;background:radial-gradient(ellipse at 50% 52%,#242424 0%,#111 48%,#080808 78%,#050505 100%)}
 .colour-orbit-item{position:absolute;left:50%;top:50%;width:58%;height:64%;border:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .55s cubic-bezier(.18,.76,.2,1),opacity .4s;filter:drop-shadow(0 14px 10px #0008)}
 .colour-orbit-item img,.colour-orbit-item canvas{width:100%;height:100%;object-fit:contain;background:transparent!important;mix-blend-mode:normal;pointer-events:none}
 .colour-orbit-item .colour-no-image{font-size:12px;color:#bbb}
 .colour-orbit-meta{padding:12px 15px 15px}
 .colour-orbit-name{font-size:clamp(18px,3vw,25px);font-weight:900;color:#ef1734;margin-bottom:4px}
 .colour-orbit-code{font-size:12px;color:#bbb}
 .colour-orbit-controls{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-top:1px solid #292929}
 .colour-orbit-controls button{width:34px;height:34px;border:0;border-radius:50%;background:#292929;color:white;font-size:22px;cursor:pointer}
 .colour-orbit-dots{display:flex;gap:7px;align-items:center;justify-content:center}
 .colour-orbit-dots i{width:7px;height:7px;border-radius:50%;background:#555}
 .colour-orbit-dots i.active{background:#ef1734;box-shadow:0 0 0 3px #ef173433}
 .colour-stock-detail{padding:12px;border-top:1px solid #333;background:#111}
 .colour-stock-detail[hidden]{display:none}
 .colour-stock-detail .product-card{background:transparent;color:#fff;border:0;box-shadow:none;margin:0;padding:0;max-width:none}
 .colour-stock-detail .product-image{display:none}
 .colour-stock-detail .product-card>div{margin-bottom:7px}
 .colour-stock-detail .sizes{display:flex;flex-wrap:wrap;gap:6px}
 .colour-stock-detail .size-box{background:#202020;border:1px solid #444;border-radius:7px;padding:8px;min-width:48px}
 @media(max-width:650px){.colour-orbit{height:255px}.colour-orbit-item{width:78%;height:65%}.colour-family-head{padding:10px 12px}}
 `;
 document.head.appendChild(css);
 function stripBackground(img){
  try{
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const c=document.createElement("canvas"),scale=Math.min(1,800/Math.max(w,h));c.width=Math.round(w*scale);c.height=Math.round(h*scale);
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
   const im=ctx.getImageData(0,0,c.width,c.height),a=im.data,W=c.width,H=c.height;
   const corners=[0,(W-1)*4,(H-1)*W*4,(W*H-1)*4].filter(i=>a[i+3]>20);
   if(corners.length<3)return;
   const bg=[0,1,2].map(ch=>corners.reduce((sum,i)=>sum+a[i+ch],0)/corners.length);
   if(corners.some(i=>Math.max(...[0,1,2].map(ch=>Math.abs(a[i+ch]-bg[ch])))>32))return;
   const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let head=0,tail=0;
   function add(n){if(n<0||n>=W*H||seen[n])return;seen[n]=1;const p=n*4;if(a[p+3]<16||(Math.abs(a[p]-bg[0])<34&&Math.abs(a[p+1]-bg[1])<34&&Math.abs(a[p+2]-bg[2])<34))queue[tail++]=n;}
   for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
   while(head<tail){const n=queue[head++],x=n%W;a[n*4+3]=0;if(x)add(n-1);if(x<W-1)add(n+1);add(n-W);add(n+W)}
   ctx.putImageData(im,0,0);c.setAttribute("role","img");c.setAttribute("aria-label",img.alt);img.replaceWith(c);
  }catch(e){/* Remote image host may disallow canvas access. */}
 }
 function addImage(host,url,name){
  if(!url)return;const img=document.createElement("img");img.alt=name;img.loading="lazy";img.referrerPolicy="no-referrer";img.crossOrigin="anonymous";
  img.onload=()=>stripBackground(img);img.onerror=()=>{img.onerror=null;img.onload=null;img.removeAttribute("crossorigin");img.src=url;};img.src=url;host.appendChild(img);
 }
 function familyKey(item){
  const code=String(getStokKodu(item)||"").replace(/\s/g,"");
  return /^\d{8}$/.test(code)?code.slice(0,6):String(getUrun(item)||code).toLocaleLowerCase("tr-TR");
 }
 function makeColourCard(rows){
  const holder=document.createElement("div");original(rows,holder);return holder.querySelector(".product-card");
 }
 renderProducts=function(list,container){
  if(!container)return;
  const families=new Map();
  list.forEach(item=>{if(getStok(item)<=0)return;const key=familyKey(item);if(!families.has(key))families.set(key,[]);families.get(key).push(item);});
  if(!families.size){original(list,container);return;}
  const allFamilies=[];
  families.forEach((matched,key)=>{
   // Expand a searched colour/barcode to every stocked colour sharing the same 6-digit PUMA style prefix.
   let rows=matched;
   const sample=matched[0],code=String(getStokKodu(sample)||"").replace(/\s/g,"");
   if(/^\d{8}$/.test(code)){
    rows=products.filter(p=>getStok(p)>0&&familyKey(p)===key);
    const category=document.getElementById("productCategoryFilter")?.value||"";
    const gender=document.getElementById("productGenderFilter")?.value||"";
    if(category)rows=rows.filter(p=>getKategori(p)===category);
    if(gender){rows=rows.filter(p=>{const g=getCinsiyet(p).toLocaleLowerCase("tr-TR");return gender==="erkek"?g.includes("erkek"):gender==="kadin"?(g.includes("kad")||g.includes("kız")||g.includes("kiz")):g==="unisex";});}
   }
   const colours=new Map();rows.forEach(p=>{const k=String(getStokKodu(p)||getBarkod(p));if(!colours.has(k))colours.set(k,[]);colours.get(k).push(p);});
   const cards=[];
   colours.forEach(items=>{const card=makeColourCard(items);if(card)cards.push({items,card,code:getStokKodu(items[0]),name:getUrun(items[0]),image:getGorsel(items[0])});});
   if(cards.length)allFamilies.push({key,name:getUrun(sample)||"Ürün",cards});
  });
  if(!allFamilies.length){original(list,container);return;}
  const root=document.createElement("div");
  allFamilies.forEach(family=>{
   const section=document.createElement("section");section.className="colour-family";
   section.innerHTML='<div class="colour-family-head"><strong>🎨 RENK SEÇENEKLERİ</strong><span class="colour-count"></span></div><div class="colour-orbit" tabindex="0" aria-label="Ürünün renkleri arasında kavisli gezinme"></div><div class="colour-orbit-controls"><button type="button" class="colour-prev" aria-label="Önceki renk">‹</button><div class="colour-orbit-dots"></div><button type="button" class="colour-next" aria-label="Sonraki renk">›</button></div><div class="colour-orbit-meta"><div class="colour-orbit-name"></div><div class="colour-orbit-code"></div><button type="button" class="arc-detail-btn" style="margin-top:12px;width:100%;padding:12px;border:0;border-radius:9px;background:#d5001c;color:#fff;font-weight:800">📦 Stok detaylarını göster</button></div><div class="colour-stock-detail" hidden></div>';
   const q=s=>section.querySelector(s),orbit=q(".colour-orbit"),dots=q(".colour-orbit-dots"),detail=q(".colour-stock-detail");
   const nodes=[];
   family.cards.forEach((c,i)=>{
    const b=document.createElement("button");b.type="button";b.className="colour-orbit-item";b.setAttribute("aria-label",c.name+" renk "+(i+1));
    addImage(b,c.image,c.name);if(!c.image){const t=document.createElement("span");t.className="colour-no-image";t.textContent=c.code;b.appendChild(t)}
    b.onclick=()=>{if(i!==active)select(i);};orbit.appendChild(b);nodes.push(b);
    const d=document.createElement("i");dots.appendChild(d);
   });
   let active=0,showDetail=false;
   function select(i){
    active=(i+nodes.length)%nodes.length;showDetail=false;detail.hidden=true;detail.replaceChildren();q(".arc-detail-btn").textContent="📦 Stok detaylarını göster";
    nodes.forEach((node,j)=>{let d=j-active;while(d>nodes.length/2)d-=nodes.length;while(d< -nodes.length/2)d+=nodes.length;
     const angle=d*.62,x=Math.sin(angle)*88,y=(1-Math.cos(angle))*-62,dist=Math.abs(d),scale=dist===0?1:dist===1?.62:dist===2?.4:.26;
     node.style.transform="translate(-50%,-50%) translate("+x+"%, "+y+"%) rotate("+(-d*8)+"deg) scale("+scale+")";
     node.style.opacity=dist===0?1:dist===1?.82:dist===2?.38:0;node.style.zIndex=String(20-dist);node.style.pointerEvents=dist<=1?"auto":"none";
    });
    Array.from(dots.children).forEach((d,j)=>d.className=j===active?"active":"");
    q(".colour-count").textContent=(active+1)+" / "+nodes.length;q(".colour-orbit-name").textContent=family.cards[active].name;q(".colour-orbit-code").textContent="Ürün kodu: "+family.cards[active].code;
   }
   function toggle(){showDetail=!showDetail;detail.hidden=!showDetail;detail.replaceChildren();if(showDetail)detail.appendChild(family.cards[active].card);q(".arc-detail-btn").textContent=showDetail?"Detayları gizle ↑":"📦 Stok detaylarını göster";}
   q(".colour-prev").onclick=()=>select(active-1);q(".colour-next").onclick=()=>select(active+1);q(".arc-detail-btn").onclick=toggle;
   let x0=null;orbit.addEventListener("touchstart",e=>x0=e.touches[0].clientX,{passive:true});orbit.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>35)select(active+(dx<0?1:-1));},{passive:true});
   orbit.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();select(active+(e.key==="ArrowRight"?1:-1));}});
   if(nodes.length===1)q(".colour-orbit-controls").style.display="none";select(0);root.appendChild(section);
  });
  container.replaceChildren(root);
 };
})();