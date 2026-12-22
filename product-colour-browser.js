/* Image-only curved colour stage. Product cards are never rendered in the gallery. */
(function(){
 if(typeof window.renderProducts!=="function")return;
 const original=window.renderProducts;
 const css=document.createElement("style");
 css.textContent=`
 #results .colour-showcase{width:100%;background:transparent!important;border:0!important;box-shadow:none!important;color:inherit}
 #results .colour-showcase-head{display:none!important}
 #results .colour-orbit{height:390px;max-height:70vh;min-height:290px;position:relative;overflow:hidden;touch-action:pan-y;background:transparent!important;border:0!important;box-shadow:none!important}
 #results .colour-orbit-item{position:absolute;left:50%;top:50%;width:66%;height:70%;padding:0!important;margin:0!important;border:0!important;outline:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;display:block;transition:transform .5s cubic-bezier(.2,.75,.2,1),opacity .35s;cursor:pointer}
 #results .colour-orbit-item img{display:block;width:100%;height:100%;object-fit:contain;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;filter:none!important;pointer-events:none}
 #results .colour-showcase-controls{display:flex;justify-content:center;align-items:center;gap:22px;padding:6px 0 12px;background:transparent!important}
 #results .colour-showcase-controls button{border:0!important;border-radius:50%;background:transparent!important;box-shadow:none!important;color:inherit;font-size:26px;width:34px;height:34px}
 #results .colour-showcase-dots{display:flex;gap:7px}
 #results .colour-showcase-dots i{width:6px;height:6px;border-radius:50%;background:#777}
 #results .colour-showcase-dots i.active{background:#e60023}
 #results .colour-current{text-align:center;padding:2px 0 12px}
 #results .colour-current-name{font-size:17px;font-weight:700}
 #results .colour-current-code{font-size:11px;opacity:.7;margin-top:3px}
 #results .colour-stock-toggle{display:block;margin:0 auto;width:auto;padding:9px 15px;border:0!important;border-radius:5px;background:#d5001c;color:#fff;font-weight:700}
 #results .colour-stock-detail{margin-top:14px;background:transparent!important;border:0!important;box-shadow:none!important}
 #results .colour-stock-detail[hidden]{display:none}
 #results .colour-stock-detail .product-card{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}
 #results .colour-stock-detail .product-image{display:none!important}
 @media(max-width:600px){#results .colour-orbit{height:310px;min-height:280px}#results .colour-orbit-item{width:82%;height:68%}}
 `;
 document.head.appendChild(css);
 const get=(name,obj)=>{try{return typeof window[name]==="function"?window[name](obj):""}catch(e){return ""}};
 const codeOf=p=>String(get("getStokKodu",p)||get("getBarkod",p)||"").replace(/\s/g,"");
 const styleOf=p=>{const c=codeOf(p);return /^\d{8}$/.test(c)?c.slice(0,6):String(get("getUrun",p)||"").toLocaleLowerCase("tr-TR")};
 function buildCard(rows){const temp=document.createElement("div");original(rows,temp);return temp.querySelector(".product-card")}
 window.renderProducts=function(list,container){
  if(!container)return;
  const positive=(list||[]).filter(p=>Number(get("getStok",p))>0);
  if(!positive.length){original(list,container);return}
  const keys=[...new Set(positive.map(styleOf))];
  const stock=Array.isArray(window.products)?window.products:positive;
  const category=document.getElementById("productCategoryFilter")?.value||"";
  const gender=document.getElementById("productGenderFilter")?.value||"";
  const families=keys.map(key=>{
   let rows=stock.filter(p=>Number(get("getStok",p))>0&&styleOf(p)===key);
   if(category)rows=rows.filter(p=>get("getKategori",p)===category);
   if(gender)rows=rows.filter(p=>{const g=String(get("getCinsiyet",p)).toLocaleLowerCase("tr-TR");return gender==="erkek"?g.includes("erkek"):gender==="kadin"?(g.includes("kad")||g.includes("kız")||g.includes("kiz")):g==="unisex"});
   const byColor=new Map();rows.forEach(p=>{const c=codeOf(p);if(!byColor.has(c))byColor.set(c,[]);byColor.get(c).push(p)});
   const variants=[...byColor.values()].map(items=>{
    const card=buildCard(items);const img=card?.querySelector(".product-image img, img");
    return {items,card,image:img?.getAttribute("src")||img?.src||"",name:String(get("getUrun",items[0])||""),code:codeOf(items[0])};
   }).filter(v=>v.card&&v.image);
   return {variants};
  }).filter(f=>f.variants.length);
  if(!families.length){container.innerHTML="<div class='notfound'>Stokta görselli ürün bulunamadı.</div>";return}
  const root=document.createElement("div");root.className="colour-showcase";
  families.forEach(f=>{
   const section=document.createElement("section");
   section.innerHTML='<div class="colour-orbit"></div><div class="colour-showcase-controls"><button type="button" class="prev" aria-label="Önceki renk">‹</button><div class="colour-showcase-dots"></div><button type="button" class="next" aria-label="Sonraki renk">›</button></div><div class="colour-current"><div class="colour-current-name"></div><div class="colour-current-code"></div></div><button type="button" class="colour-stock-toggle">Stok detayları</button><div class="colour-stock-detail" hidden></div>';
   const q=s=>section.querySelector(s),orbit=q(".colour-orbit"),dots=q(".colour-showcase-dots"),detail=q(".colour-stock-detail"),nodes=[];
   f.variants.forEach((v,i)=>{const holder=document.createElement("div");holder.className="colour-orbit-item";const img=document.createElement("img");img.src=v.image;img.alt=v.name;img.draggable=false;holder.appendChild(img);orbit.appendChild(holder);nodes.push(holder);const dot=document.createElement("i");dots.appendChild(dot)});
   let active=0,opened=false;
   function select(i){active=(i+nodes.length)%nodes.length;opened=false;detail.hidden=true;detail.replaceChildren();nodes.forEach((n,j)=>{let d=j-active;while(d>nodes.length/2)d-=nodes.length;while(d< -nodes.length/2)d+=nodes.length;const angle=d*.67;const x=Math.sin(angle)*75,y=(1-Math.cos(angle))*-39,dist=Math.abs(d);n.style.transform="translate(-50%,-50%) translate("+x+"%, "+y+"%) scale("+(dist===0?1:dist===1?.57:dist===2?.32:.2)+")";n.style.opacity=dist===0?1:dist===1?.7:dist===2?.28:0;n.style.zIndex=String(20-dist)});[...dots.children].forEach((d,j)=>d.className=j===active?"active":"");q(".colour-current-name").textContent=f.variants[active].name;q(".colour-current-code").textContent=f.variants[active].code?"Ürün kodu: "+f.variants[active].code:""}
   q(".prev").onclick=()=>select(active-1);q(".next").onclick=()=>select(active+1);
   q(".colour-stock-toggle").onclick=()=>{opened=!opened;detail.hidden=!opened;detail.replaceChildren();if(opened)detail.appendChild(f.variants[active].card);q(".colour-stock-toggle").textContent=opened?"Detayları gizle":"Stok detayları"};
   let x=null;orbit.addEventListener("touchstart",e=>x=e.touches[0].clientX,{passive:true});orbit.addEventListener("touchend",e=>{if(x===null)return;const dx=e.changedTouches[0].clientX-x;x=null;if(Math.abs(dx)>35)select(active+(dx<0?1:-1))},{passive:true});
   if(nodes.length<2)q(".colour-showcase-controls").style.display="none";select(0);root.appendChild(section);
  });
  container.replaceChildren(root);
 };
})();