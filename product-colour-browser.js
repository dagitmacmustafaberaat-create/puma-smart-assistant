/* Curved product explorer with compact left navigation */
(function(){
 if(typeof renderProducts!=="function")return;
 const original=renderProducts;
 const style=document.createElement("style");
 style.textContent=`
 .arc-explorer{font-family:Tahoma,Arial,sans-serif;color:#fff;display:grid;grid-template-columns:76px minmax(0,1fr);gap:12px;margin:16px 0;align-items:start}
 .arc-explorer *{box-sizing:border-box}
 .arc-rail{display:flex;flex-direction:column;gap:8px;max-height:490px;overflow-y:auto;scrollbar-width:thin;padding:4px}
 .arc-rail button{background:#181818;border:1px solid #444;border-radius:10px;color:#fff;padding:5px;min-height:64px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px}
 .arc-rail button[aria-current=true]{border:2px solid #ef1734;background:#2a1115}
 .arc-rail img,.arc-rail canvas{width:100%;height:38px;object-fit:contain}
 .arc-rail small{font-size:9px;overflow:hidden;text-overflow:ellipsis;max-width:100%;white-space:nowrap}
 .arc-main{min-width:0;position:relative}
 .arc-header{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:1px;color:#ddd;padding:8px 0}
 .arc-stage{height:clamp(290px,40vw,430px);position:relative;overflow:hidden;touch-action:pan-y;perspective:900px;isolation:isolate}
 .arc-item{position:absolute;left:50%;top:45%;width:72%;height:60%;padding:0;border:0;background:transparent;cursor:pointer;transition:transform .55s cubic-bezier(.2,.75,.2,1),opacity .4s;display:flex;align-items:center;justify-content:center;color:white}
 .arc-item img,.arc-item canvas{width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 10px 8px #0005)}
 .arc-item span{font-size:13px}
 .arc-nav{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .arc-nav button,.arc-detail-btn{border:0;color:white;cursor:pointer;font:inherit}
 .arc-nav button{background:#242424;border-radius:50%;width:36px;height:36px;font-size:22px}
 .arc-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
 .arc-dots i{width:7px;height:7px;border-radius:50%;background:#555}
 .arc-dots i.active{background:#ef1734}
 .arc-name{font-size:clamp(20px,4vw,32px);font-weight:900;color:#ef1734;margin:12px 0 4px;line-height:1.15}
 .arc-code{font-size:13px;color:#ddd;margin-bottom:12px}
 .arc-detail-btn{background:#d5001c;border-radius:10px;padding:12px;width:100%;font-weight:bold}
 .arc-details{margin-top:10px}.arc-details[hidden]{display:none}
 .arc-details .product-card{width:100%;margin:0;max-width:none}
 .arc-details .product-image{display:none}
 @media(max-width:550px){.arc-explorer{grid-template-columns:54px minmax(0,1fr);gap:6px}.arc-rail{max-height:370px}.arc-rail button{min-height:50px}.arc-rail img,.arc-rail canvas{height:28px}.arc-stage{height:250px}.arc-item{width:80%}}
 @media(prefers-reduced-motion:reduce){.arc-item{transition:none}}
 `;
 document.head.appendChild(style);
 // Flood-fill only the connected outer background, preserving interior details.
 function clean(img){
  try{
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const c=document.createElement("canvas"),k=Math.min(1,700/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
   const p=ctx.getImageData(0,0,c.width,c.height),a=p.data,W=c.width,H=c.height;
   const corners=[0,(W-1)*4,(H-1)*W*4,(W*H-1)*4];
   if(corners.every(i=>a[i+3]<20))return;
   const b=a[0];if(b>35&&b<225)return;
   if(corners.some(i=>a[i+3]>20&&(Math.abs(a[i]-b)>20||Math.abs(a[i+1]-b)>20||Math.abs(a[i+2]-b)>20)))return;
   const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let head=0,tail=0;
   function add(n){if(n<0||n>=W*H||seen[n])return;seen[n]=1;const i=n*4;if(a[i+3]<20||(Math.abs(a[i]-b)<24&&Math.abs(a[i+1]-b)<24&&Math.abs(a[i+2]-b)<24))queue[tail++]=n;}
   for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
   while(head<tail){const n=queue[head++],x=n%W;a[n*4+3]=0;if(x>0)add(n-1);if(x<W-1)add(n+1);add(n-W);add(n+W)}
   ctx.putImageData(p,0,0);c.setAttribute("role","img");c.setAttribute("aria-label",img.alt);img.replaceWith(c);
  }catch(e){/* Browser blocks cross-origin pixel access. */}
 }
 function picture(parent,url,name){
  const img=document.createElement("img");img.alt=name;img.referrerPolicy="no-referrer";img.crossOrigin="anonymous";
  img.onload=()=>clean(img);
  img.onerror=()=>{img.onerror=null;img.onload=null;img.removeAttribute("crossorigin");img.src=url;};
  img.src=url;parent.appendChild(img);
 }
 renderProducts=function(list,container){
  original(list,container);if(!container||container.id!=="results")return;
  const cards=Array.from(container.querySelectorAll(".product-card"));if(!cards.length)return;
  const data=cards.map(card=>{const el=Array.from(card.children).find(d=>d.querySelector("strong")?.textContent==="Ürün Kodu:");return {card,name:card.querySelector(".product-name")?.textContent||"Ürün",code:el?el.textContent.replace("Ürün Kodu:","").trim():"",image:card.querySelector("img")?.src||""}});
  const root=document.createElement("section");root.className="arc-explorer";
  root.innerHTML='<aside class="arc-rail" aria-label="Ürün listesi"></aside><div class="arc-main"><div class="arc-header"><b>ÜRÜN KEŞFİ</b><span class="arc-count"></span></div><div class="arc-stage" tabindex="0" aria-label="Kavisli ürün vitrini"></div><div class="arc-nav"><button type="button" class="arc-prev" aria-label="Önceki ürün">‹</button><div class="arc-dots"></div><button type="button" class="arc-next" aria-label="Sonraki ürün">›</button></div><div class="arc-name"></div><div class="arc-code"></div><button type="button" class="arc-detail-btn">Stok detayları →</button><div class="arc-details" hidden></div></div>';
  const q=s=>root.querySelector(s),stage=q(".arc-stage"),rail=q(".arc-rail"),details=q(".arc-details"),items=[],tabs=[],dots=[];let current=0,opened=false;
  data.forEach((p,i)=>{
   const b=document.createElement("button");b.type="button";b.className="arc-item";b.setAttribute("aria-label",p.name+" "+p.code);
   if(p.image)picture(b,p.image,p.name);else{const t=document.createElement("span");t.textContent=p.name;b.appendChild(t)}
   b.onclick=()=>{if(i!==current)select(i);else toggle()};stage.appendChild(b);items.push(b);
   const t=document.createElement("button");t.type="button";t.setAttribute("aria-label",p.name+" "+p.code);
   if(p.image)picture(t,p.image,p.name);const label=document.createElement("small");label.textContent=p.code||p.name;t.appendChild(label);t.onclick=()=>select(i);rail.appendChild(t);tabs.push(t);
   const d=document.createElement("i");q(".arc-dots").appendChild(d);dots.push(d);
  });
  function select(i){
   current=(i+data.length)%data.length;opened=false;details.hidden=true;details.replaceChildren();q(".arc-detail-btn").textContent="Stok detayları →";
   items.forEach((b,j)=>{
    const d=j-current,dist=Math.abs(d),visible=dist<=2;
    // Elliptical orbit: adjacent products rise along the arc, not a straight row.
    const x=Math.sin(d*.85)*83,y=(1-Math.cos(d*.85))*-52;
    const scale=dist===0?1:dist===1?.56:.32;
    b.style.transform="translate(-50%,-50%) translate("+x+"%, "+y+"%) rotate("+(-d*9)+"deg) scale("+scale+")";
    b.style.opacity=visible?(dist===0?1:dist===1?.72:.32):0;b.style.zIndex=String(10-dist);b.style.pointerEvents=visible?"auto":"none";b.tabIndex=visible?0:-1;
   });
   tabs.forEach((t,j)=>t.setAttribute("aria-current",String(j===current)));dots.forEach((d,j)=>d.className=j===current?"active":"");
   q(".arc-count").textContent=(current+1)+" / "+data.length;q(".arc-name").textContent=data[current].name;q(".arc-code").textContent="Ürün kodu: "+data[current].code;
   const t=tabs[current];if(t.offsetTop<rail.scrollTop||t.offsetTop+t.offsetHeight>rail.scrollTop+rail.clientHeight)rail.scrollTop=t.offsetTop-rail.offsetTop;
  }
  function toggle(){opened=!opened;details.hidden=!opened;if(opened)details.replaceChildren(data[current].card);else details.replaceChildren();q(".arc-detail-btn").textContent=opened?"Detayı kapat ↑":"Stok detayları →";}
  q(".arc-prev").onclick=()=>select(current-1);q(".arc-next").onclick=()=>select(current+1);q(".arc-detail-btn").onclick=toggle;
  let start=null;stage.addEventListener("touchstart",e=>{start=e.touches[0].clientX},{passive:true});stage.addEventListener("touchend",e=>{if(start===null)return;const dx=e.changedTouches[0].clientX-start;start=null;if(Math.abs(dx)>40)select(current+(dx<0?1:-1));},{passive:true});
  stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();select(current+(e.key==="ArrowRight"?1:-1));}});
  if(data.length===1)q(".arc-nav").style.display="none";container.replaceChildren(root);select(0);if(data.length===1)toggle();
 };
})();