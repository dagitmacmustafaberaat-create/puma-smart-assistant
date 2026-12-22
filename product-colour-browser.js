/* Product showroom: light studio, animated collection and product detail. */
(function(){
 if(typeof renderProducts!=="function")return;
 const original=renderProducts;
 const style=document.createElement("style");
 style.textContent=`
 .studio{background:#f5f4f0;color:#161616;border-radius:18px;overflow:hidden;margin:16px 0;font-family:Tahoma,Arial,sans-serif;isolation:isolate}
 .studio *{box-sizing:border-box}
 .studio button{font:inherit;cursor:pointer}
 .studio-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #ddd;letter-spacing:1.4px;font-size:12px;font-weight:bold}
 .studio-body{position:relative;display:grid;grid-template-columns:1fr 1.35fr;align-items:center;min-height:340px;overflow:hidden}
 .studio-stage{position:relative;min-height:340px;touch-action:pan-y;overflow:hidden}
 .studio-shoe{position:absolute;left:50%;top:50%;width:58%;height:74%;border:0;background:transparent;padding:0;transition:transform .55s cubic-bezier(.2,.75,.2,1),opacity .45s;display:flex;align-items:center;justify-content:center}
 .studio-shoe img,.studio-shoe canvas{width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 12px 7px #0003)}
 .studio-shoe span{color:#555}
 .studio-info{padding:24px;position:relative;z-index:15;pointer-events:none}
 .studio-info>*{pointer-events:auto}
 .studio-info h3{font-size:clamp(26px,4vw,48px);line-height:1.02;letter-spacing:-1.5px;text-transform:uppercase;margin:0 0 12px;color:#111}
 .studio-code{font-size:13px;color:#555;margin-bottom:15px}
 .studio-open{background:#171717;color:white;border:0;border-radius:24px;padding:13px 22px;font-weight:bold!important}
 .studio-thumbs{display:flex;gap:7px;align-items:center;overflow-x:auto;padding:12px 16px;border-top:1px solid #ddd}
 .studio-thumb{flex:0 0 50px;height:42px;border:1px solid #d2d0ca;border-radius:6px;background:#fff;padding:3px}
 .studio-thumb[aria-current=true]{border:2px solid #d5001c}
 .studio-thumb img{width:100%;height:100%;object-fit:contain}
 .studio-nav{display:flex;align-items:center;gap:10px;margin-left:auto;white-space:nowrap}
 .studio-nav button{border:1px solid #bbb;border-radius:50%;width:32px;height:32px;background:transparent;font-size:20px}
 .studio-detail{padding:12px 16px;background:#fff;color:#111}
 .studio-detail[hidden]{display:none}
 .studio-detail .product-card{margin:0;width:100%;max-width:none;color:#111;background:#fff}
 .studio-detail .product-image{display:none}
 @media(max-width:650px){.studio-body{display:flex;flex-direction:column;align-items:stretch;min-height:0}.studio-stage{min-height:250px}.studio-info{padding:8px 18px 20px}.studio-info h3{font-size:32px}.studio-open{width:100%}.studio-shoe{width:72%}.studio-head{padding:12px 16px}}
 @media(prefers-reduced-motion:reduce){.studio-shoe{transition:none}}
 `;
 document.head.appendChild(style);
 // Remove only a connected, near-uniform image border when the image server permits CORS.
 function cutout(img){
  try{
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const c=document.createElement("canvas");const scale=Math.min(1,600/Math.max(w,h));c.width=Math.round(w*scale);c.height=Math.round(h*scale);
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
   const p=ctx.getImageData(0,0,c.width,c.height),a=p.data,W=c.width,H=c.height;
   const corners=[0,(W-1)*4,(H-1)*W*4,(W*H-1)*4];
   const bg=corners.map(i=>[a[i],a[i+1],a[i+2]]);
   if(bg.some(v=>Math.max(...v)-Math.min(...v)>18)||bg.some(v=>Math.abs(v[0]-bg[0][0])>18))return;
   const b=bg[0][0];if(b>35&&b<225)return;
   const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let head=0,tail=0;
   function add(n){if(n<0||n>=W*H||seen[n])return;seen[n]=1;const i=n*4;if(a[i+3]<10||(Math.abs(a[i]-b)<25&&Math.abs(a[i+1]-b)<25&&Math.abs(a[i+2]-b)<25))queue[tail++]=n;}
   for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
   while(head<tail){const n=queue[head++],x=n%W; a[n*4+3]=0;if(x>0)add(n-1);if(x<W-1)add(n+1);add(n-W);add(n+W)}
   ctx.putImageData(p,0,0);c.setAttribute("aria-label",img.alt);img.replaceWith(c);
  }catch(e){/* Cross-origin images remain usable without pixel access. */}
 }
 renderProducts=function(list,container){
  original(list,container);
  if(!container||container.id!=="results")return;
  const cards=Array.from(container.querySelectorAll(".product-card"));if(!cards.length)return;
  const data=cards.map(card=>{
   const field=label=>{const el=Array.from(card.children).find(d=>d.querySelector("strong")?.textContent===label);return el?el.textContent.replace(label,"").trim():"";};
   return {card,name:card.querySelector(".product-name")?.textContent||"Ürün",code:field("Ürün Kodu:"),image:card.querySelector("img")?.src||""};
  });
  const root=document.createElement("section");root.className="studio";
  root.innerHTML='<div class="studio-head"><span>ÜRÜN KEŞFİ</span><span class="studio-count"></span></div><div class="studio-body"><div class="studio-stage" tabindex="0" aria-label="Ürünler arasında gezin"></div><div class="studio-info"><h3></h3><div class="studio-code"></div><button type="button" class="studio-open">Stok detayları →</button></div></div><div class="studio-thumbs"><div class="studio-nav"><button type="button" class="studio-prev" aria-label="Önceki">‹</button><button type="button" class="studio-next" aria-label="Sonraki">›</button></div></div><div class="studio-detail" hidden></div>';
  const q=s=>root.querySelector(s),stage=q(".studio-stage"),thumbs=q(".studio-thumbs"),nav=q(".studio-nav"),detail=q(".studio-detail");
  let current=0,opened=false;const shoes=[],marks=[];
  data.forEach((p,i)=>{
   const b=document.createElement("button");b.type="button";b.className="studio-shoe";b.setAttribute("aria-label",p.name);
   if(p.image){const img=document.createElement("img");img.alt=p.name;img.crossOrigin="anonymous";img.referrerPolicy="no-referrer";img.onload=()=>cutout(img);img.onerror=()=>{img.onerror=null;img.removeAttribute("crossorigin");img.src=p.image;img.onload=null;};img.src=p.image;b.appendChild(img);}
   else{const t=document.createElement("span");t.textContent=p.name;b.appendChild(t);}
   b.onclick=()=>{if(i!==current)select(i);else toggle()};stage.appendChild(b);shoes.push(b);
   const t=document.createElement("button");t.type="button";t.className="studio-thumb";t.setAttribute("aria-label",p.name);
   if(p.image){const img=document.createElement("img");img.src=p.image;img.alt=p.name;t.appendChild(img);}else t.textContent=String(i+1);
   t.onclick=()=>select(i);thumbs.insertBefore(t,nav);marks.push(t);
  });
  function select(i){
   current=(i+data.length)%data.length;opened=false;detail.hidden=true;detail.replaceChildren();q(".studio-open").textContent="Stok detayları →";
   shoes.forEach((b,j)=>{const d=j-current,dist=Math.abs(d);b.style.transform="translate(-50%,-50%) translate("+d*63+"%, "+(-dist*15)+"%) scale("+(dist===0?1:dist===1?.63:.4)+")";b.style.opacity=dist===0?1:dist===1?.75:0;b.style.zIndex=String(10-dist);b.style.pointerEvents=dist<=1?"auto":"none";b.tabIndex=dist<=1?0:-1;});
   marks.forEach((m,j)=>m.setAttribute("aria-current",String(j===current)));
   q(".studio-count").textContent=(current+1)+" / "+data.length;q(".studio-info h3").textContent=data[current].name;q(".studio-code").textContent="Ürün kodu: "+data[current].code;
  }
  function toggle(){if(opened){detail.hidden=true;opened=false;q(".studio-open").textContent="Stok detayları →";}else{detail.replaceChildren(data[current].card);detail.hidden=false;opened=true;q(".studio-open").textContent="Detayı kapat ↑";}}
  q(".studio-prev").onclick=()=>select(current-1);q(".studio-next").onclick=()=>select(current+1);q(".studio-open").onclick=toggle;
  let start=null;stage.addEventListener("touchstart",e=>{start=e.touches[0].clientX},{passive:true});stage.addEventListener("touchend",e=>{if(start===null)return;const dx=e.changedTouches[0].clientX-start;start=null;if(Math.abs(dx)>40)select(current+(dx<0?1:-1));},{passive:true});
  stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();select(current+(e.key==="ArrowRight"?1:-1));}});
  if(data.length===1)nav.style.display="none";
  container.replaceChildren(root);select(0);if(data.length===1)toggle();
 };
})();