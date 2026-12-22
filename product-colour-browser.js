/* Product search: colour carousel, using the existing stock renderer. */
(function(){
  if(typeof renderProducts !== "function") return;
  const original=renderProducts;
  renderProducts=function(list,container){
    original(list,container);
    if(!container || container.id!=="results") return;
    const cards=Array.from(container.querySelectorAll(".product-card"));
    if(!cards.length) return;
    const root=document.createElement("section");
    root.className="colour-browser";
    const heading=document.createElement("h2");
    heading.textContent="Ürün / Renk Seçimi";
    root.appendChild(heading);
    const hint=document.createElement("p");
    hint.textContent="Renkler arasında kaydırın, istediğiniz ürüne dokunun.";
    root.appendChild(hint);
    const rail=document.createElement("div");
    rail.className="colour-rail";
    const detail=document.createElement("div");
    detail.className="colour-detail";
    const buttons=[];
    function choose(i){
      buttons.forEach((b,j)=>{b.setAttribute("aria-pressed",String(i===j));});
      detail.replaceChildren(cards[i]);
      detail.hidden=false;
    }
    cards.forEach((card,i)=>{
      const b=document.createElement("button");
      b.type="button"; b.className="colour-option";
      b.setAttribute("aria-pressed","false");
      const img=card.querySelector("img");
      if(img){
        const copy=document.createElement("img");
        copy.src=img.src;copy.alt="";copy.loading="lazy";
        copy.onerror=()=>{copy.hidden=true;};b.appendChild(copy);
      }
      const name=document.createElement("strong");
      name.textContent=card.querySelector(".product-name")?.textContent||"Ürün";
      b.appendChild(name);
      const code=document.createElement("small");
      const line=Array.from(card.querySelectorAll("div")).find(d=>d.children.length===1 && d.querySelector("strong")?.textContent==="Ürün Kodu:");
      code.textContent=line?.textContent.replace("Ürün Kodu:","").trim()||"";
      b.appendChild(code);
      b.addEventListener("click",()=>choose(i));
      buttons.push(b);rail.appendChild(b);
    });
    root.append(rail,detail);
    container.replaceChildren(root);
    if(cards.length===1) choose(0);
    else {
      const prompt=document.createElement("p");
      prompt.textContent="Stok ve beden bilgileri için bir renk seçin.";
      detail.appendChild(prompt);
    }
  };
  const style=document.createElement("style");
  style.textContent=`
  .colour-browser{color:#fff;background:#111;border:1px solid #333;border-radius:16px;padding:14px;margin:12px 0;font-family:Tahoma,Arial,sans-serif;min-width:0}
  .colour-browser h2{color:#e40024;margin:0 0 6px;font-size:20px}
  .colour-browser p{color:#ddd;font-size:13px}
  .colour-rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 2px 14px;overscroll-behavior-x:contain}
  .colour-option{flex:0 0 155px;scroll-snap-align:start;background:#202020;color:#fff;border:1px solid #555;border-radius:12px;padding:10px;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:6px;min-width:0}
  .colour-option[aria-pressed=true]{border:2px solid #e40024;background:#292020}
  .colour-option img{width:100%;height:100px;object-fit:contain;background:#fff;border-radius:7px}
  .colour-option strong,.colour-option small{overflow-wrap:anywhere}
  .colour-option small{color:#ccc}
  .colour-detail{margin-top:10px}
  .colour-detail .product-card{margin:0;max-width:none}
  @media(max-width:600px){.colour-option{flex-basis:135px}.colour-browser{padding:10px}}
  `;
  document.head.appendChild(style);
})();