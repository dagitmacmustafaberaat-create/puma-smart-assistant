/* Interactive product showroom. Uses the existing inventory renderer. */
(function(){
  if(typeof renderProducts!=="function") return;
  const original=renderProducts;
  const style=document.createElement("style");
  style.textContent=`
  .showroom{font-family:Tahoma,Arial,sans-serif;color:#fff;background:#101010;border:1px solid #333;border-radius:20px;overflow:hidden;margin:14px 0;min-width:0}
  .showroom *{box-sizing:border-box}
  .sr-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;gap:8px}
  .sr-head strong{font-size:15px;letter-spacing:1.5px;color:#ff2941}
  .sr-count{font-size:12px;color:#bbb}
  .sr-stage{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#252525 0%,#080808 72%,#000 100%);height:clamp(260px,43vw,470px);touch-action:pan-y;isolation:isolate}
  .sr-shoe{position:absolute;top:50%;left:50%;width:57%;height:75%;border:0;background:none;padding:0;cursor:pointer;transition:transform .45s cubic-bezier(.2,.75,.2,1),opacity .4s;display:flex;align-items:center;justify-content:center}
  .sr-shoe img{width:100%;height:100%;object-fit:contain;mix-blend-mode:screen;pointer-events:none;filter:drop-shadow(0 10px 8px #0005)}
  .sr-shoe:focus-visible{outline:2px solid #d5001c;outline-offset:-4px}
  .sr-missing{color:#555;font-weight:bold;font-size:14px;text-align:center}
  .sr-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:#191919}
  .sr-nav button,.sr-open,.sr-close{font:inherit;cursor:pointer;border:0;color:white}
  .sr-arrow{background:#333;border-radius:50%;width:38px;height:38px;font-size:22px!important;flex-shrink:0}
  .sr-dots{display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap}
  .sr-dot{width:10px;height:10px;border-radius:50%;background:#666;padding:0}
  .sr-dot[aria-current=true]{background:#ff2941;box-shadow:0 0 0 2px #ff294155}
  .sr-info{padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px}
  .sr-info h3{margin:0 0 5px;color:#fff;font-size:clamp(20px,4vw,32px);font-weight:900;line-height:1.1}
  .sr-code{color:#bbb;font-size:13px}
  .sr-open{background:#d5001c;border-radius:10px;padding:12px 15px;font-weight:bold;white-space:nowrap}
  .sr-detail{padding:0 12px 14px}
  .sr-detail[hidden]{display:none}
  .sr-detail .product-card{margin:0;max-width:none;width:100%}
  .sr-detail .product-image{display:none}
  .sr-close{background:#333;border-radius:8px;padding:9px 12px;margin:0 0 10px}
  @media(max-width:550px){.sr-shoe{width:76%;height:76%}.sr-info{align-items:stretch;flex-direction:column}.sr-open{width:100%}.sr-stage{height:340px}.sr-head,.sr-info{padding:12px}}
  @media(prefers-reduced-motion:reduce){.sr-shoe{transition:none}}
  `;
  document.head.appendChild(style);
  renderProducts=function(list,container){
    original(list,container);
    if(!container||container.id!=="results")return;
    const cards=Array.from(container.querySelectorAll(".product-card"));
    if(!cards.length)return;
    const data=cards.map(card=>{
      const lines=Array.from(card.querySelectorAll("div"));
      const field=label=>{const el=lines.find(d=>d.children.length===1&&d.querySelector("strong")?.textContent===label);return el?el.textContent.replace(label,"").trim():"";};
      return {card,name:card.querySelector(".product-name")?.textContent||"Ürün",code:field("Ürün Kodu:"),image:card.querySelector("img")?.src||""};
    });
    const root=document.createElement("section");root.className="showroom";
    root.setAttribute("aria-label","Ürün keşif vitrini");
    root.innerHTML='<div class="sr-head"><strong>ÜRÜN KEŞFİ</strong><span class="sr-count"></span></div><div class="sr-stage" tabindex="0" aria-label="Ürünler arasında gezin"></div><div class="sr-nav"><button type="button" class="sr-arrow sr-prev" aria-label="Önceki renk">‹</button><div class="sr-dots"></div><button type="button" class="sr-arrow sr-next" aria-label="Sonraki renk">›</button></div><div class="sr-info"><div><h3></h3><div class="sr-code"></div></div><button type="button" class="sr-open">Stok detayları →</button></div><div class="sr-detail" hidden></div>';
    const q=s=>root.querySelector(s),stage=q(".sr-stage"),dots=q(".sr-dots"),detail=q(".sr-detail");
    let current=0,opened=false;
    const shoes=[],markers=[];
    data.forEach((p,i)=>{
      const b=document.createElement("button");b.type="button";b.className="sr-shoe";b.setAttribute("aria-label",p.name+" "+p.code);
      if(p.image){const img=document.createElement("img");img.src=p.image;img.alt=p.name;img.draggable=false;img.onerror=()=>{img.remove();const t=document.createElement("span");t.className="sr-missing";t.textContent=p.name;b.appendChild(t);};b.appendChild(img);}
      else{const t=document.createElement("span");t.className="sr-missing";t.textContent=p.name;b.appendChild(t);}
      b.addEventListener("click",()=>{if(i!==current)select(i);showDetail();});stage.appendChild(b);shoes.push(b);
      const dot=document.createElement("button");dot.type="button";dot.className="sr-dot";dot.setAttribute("aria-label",p.name+" "+p.code);dot.addEventListener("click",()=>select(i));dots.appendChild(dot);markers.push(dot);
    });
    function select(i){
      current=(i+data.length)%data.length;opened=false;detail.hidden=true;detail.replaceChildren();
      shoes.forEach((b,j)=>{
        const d=j-current, visible=Math.abs(d)<=2;
        b.style.transform="translate(-50%,-50%) translate("+d*49+"%, "+Math.abs(d)*-12+"%) scale("+ (d===0?1:Math.abs(d)===1?.48:.28)+")";
        b.style.opacity=visible?(d===0?"1":".65"):"0";b.style.zIndex=String(10-Math.abs(d));b.style.pointerEvents=visible?"auto":"none";b.tabIndex=visible?0:-1;
        b.setAttribute("aria-pressed",String(d===0));
      });
      markers.forEach((m,j)=>m.setAttribute("aria-current",String(j===current)));
      q(".sr-count").textContent=(current+1)+" / "+data.length;
      q(".sr-info h3").textContent=data[current].name;
      q(".sr-code").textContent="Stok kodu: "+data[current].code;
      q(".sr-open").textContent="Stok detayları →";
    }
    function showDetail(){
      if(opened){detail.hidden=true;opened=false;q(".sr-open").textContent="Stok detayları →";return;}
      detail.replaceChildren(data[current].card);detail.hidden=false;opened=true;q(".sr-open").textContent="Detayı kapat ↑";
    }
    q(".sr-prev").onclick=()=>select(current-1);q(".sr-next").onclick=()=>select(current+1);q(".sr-open").onclick=showDetail;
    let start=null;
    stage.addEventListener("touchstart",e=>{start=e.touches[0].clientX;},{passive:true});
    stage.addEventListener("touchend",e=>{if(start===null)return;const dx=e.changedTouches[0].clientX-start;start=null;if(Math.abs(dx)>45){select(current+(dx<0?1:-1));}},{passive:true});
    stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();select(current+(e.key==="ArrowRight"?1:-1));}});
    if(data.length===1){q(".sr-nav").style.display="none";}
    container.replaceChildren(root);select(0);if(data.length===1)showDetail();
  };
})();