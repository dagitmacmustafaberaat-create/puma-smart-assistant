/* PUMA ANNUAL COMPARISON DASHBOARD · 2025 / 2026 */
(function () {
  "use strict";
  var BASE = "https://raw.githubusercontent.com/dagitmacmustafaberaat-create/puma-smart-assistant/main/";
  var originalShow = window.showDataDashboard;
  var monthNames = ["OCAK","ŞUBAT","MART","NİSAN","MAYIS","HAZİRAN","TEMMUZ","AĞUSTOS","EYLÜL","EKİM","KASIM","ARALIK"];
  var annualCache = null, metricKey = "revenue";
  var $ = function(id){ return document.getElementById(id); };
  var num = function(v){ return typeof v === "number" && isFinite(v) ? v : (v !== null && v !== "" && isFinite(Number(v)) ? Number(v) : null); };
  var fmt = function(v,d){ return v == null ? "—" : Number(v).toLocaleString("tr-TR",{minimumFractionDigits:d||0,maximumFractionDigits:d||0}); };
  var money = function(v){ return v == null ? "—" : "₺" + fmt(v); };
  var percent = function(v,d){ return v == null || !isFinite(v) ? "—" : (v > 0 ? "+" : "") + fmt(v,d==null?1:d) + "%"; };
  var esc = function(v){ return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); };
  var delta = function(a,b){ return a == null || b == null || a === 0 ? null : (b-a)/Math.abs(a)*100; };
  var sum = function(rows,key){ return rows.reduce(function(t,x){return t+(num(x[key])||0);},0); };
  function styles(){
    if($("annualDashboardStyles")) return;
    var s=document.createElement("style");s.id="annualDashboardStyles";
    s.textContent=`
      #dataDashboardArea{background:#050505!important;color:#fff!important;padding:0!important;font-family:Arial,Tahoma,sans-serif!important}
      #annualDash{max-width:1600px;margin:0 auto;padding:16px clamp(10px,2vw,28px) 42px;color:#fff}
      #annualDash *{box-sizing:border-box}
      #annualDash .an-back{padding:10px 15px;margin:0 0 13px;border:1px solid #444;border-left:4px solid #d5001c;background:#111;color:#fff;font-weight:900;cursor:pointer}
      #annualDash .an-hero{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:27px 30px;border:1px solid #333;border-bottom:5px solid #d5001c;background:radial-gradient(ellipse at 88% 15%,#d5001c33,transparent 35%),linear-gradient(110deg,#050505,#181818 68%,#26080d)}
      #annualDash .an-kicker{color:#d5001c;font-size:10px;font-weight:900;letter-spacing:3px}
      #annualDash h1{margin:8px 0 4px;color:#fff;font-size:clamp(28px,4vw,48px);font-weight:950;letter-spacing:-1px}
      #annualDash .an-hero p{margin:0;color:#ddd;font-size:10px;letter-spacing:1.1px}
      #annualDash .an-stamp{padding:9px 12px;border:1px solid #666;color:#fff;font-size:10px;font-weight:900;white-space:nowrap}
      #annualDash .an-basis{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0;padding:12px 15px;background:#111;border:1px solid #333;border-left:4px solid #d5001c}
      #annualDash .an-basis strong{color:#fff;font-size:11px}
      #annualDash .an-basis span{color:#bbb;font-size:10px}
      #annualDash .an-section{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:25px 0 11px;padding-bottom:9px;border-bottom:1px solid #333}
      #annualDash .an-section h2{margin:0;color:#d5001c;font-size:13px;letter-spacing:1px}
      #annualDash .an-section small{color:#bbb;font-size:9px}
      #annualDash .an-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
      #annualDash .an-card{min-width:0;padding:14px;background:#101010;border:1px solid #333;border-top:3px solid #d5001c}
      #annualDash .an-card label{display:block;color:#fff;font-size:10px;font-weight:900;letter-spacing:.7px}
      #annualDash .an-values{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
      #annualDash .an-values small{display:block;color:#bbb;font-size:9px;margin-bottom:5px}
      #annualDash .an-values b{display:block;color:#fff;font-size:clamp(14px,1.5vw,20px);white-space:nowrap}
      #annualDash .an-growth{display:inline-block;margin-top:10px;padding:5px 7px;border:1px solid #444;background:#1a1a1a;color:#fff;font-size:10px;font-weight:900}
      #annualDash .an-growth.up{border-color:#17683c;color:#54df91}
      #annualDash .an-growth.down{border-color:#7b2631;color:#ff6476}
      #annualDash .an-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:11px}
      #annualDash .an-panel{min-width:0;padding:15px;background:#0d0d0d;border:1px solid #333}
      #annualDash .an-panel h3{margin:0 0 13px;color:#d5001c;font-size:11px;letter-spacing:.8px}
      #annualDash .an-table-wrap{width:100%;overflow:auto;border:1px solid #333}
      #annualDash table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:10px}
      #annualDash th{padding:10px 9px;background:#202020;color:#fff;text-align:left;border-bottom:2px solid #d5001c;font-size:9px}
      #annualDash td{padding:9px;border-bottom:1px solid #292929;background:#101010;color:#fff}
      #annualDash tbody tr:nth-child(even) td{background:#171717}
      #annualDash .an-barline{display:grid;grid-template-columns:78px minmax(60px,1fr) 84px;align-items:center;gap:9px;margin:11px 0;color:#fff;font-size:10px}
      #annualDash .an-track{height:18px;display:flex;flex-direction:column;gap:2px;overflow:visible;background:none}#annualDash .an-track i{height:8px;flex:0 0 8px;max-width:100%}
      #annualDash .an-track i{display:block;height:100%}
      #annualDash .an-track .y25{background:#858585}
      #annualDash .an-track .y26{background:#d5001c}
      #annualDash .an-legend{display:flex;gap:16px;margin:8px 0 14px;color:#ddd;font-size:9px}
      #annualDash .an-legend span:first-child:before{content:"";display:inline-block;width:9px;height:9px;background:#858585;margin-right:6px}
      #annualDash .an-legend span:last-child:before{content:"";display:inline-block;width:9px;height:9px;background:#d5001c;margin-right:6px}
      #annualDash .an-filter{padding:8px 10px;border:1px solid #555;background:#080808;color:#fff;font-size:10px}
      #annualDash .an-share{height:9px;min-width:90px;background:#292929}
      #annualDash .an-share i{display:block;height:100%;background:#d5001c}
      #annualDash .an-note{margin-top:12px;padding:11px;border:1px solid #493036;background:#170d10;color:#ddd;font-size:10px;line-height:1.6}
      #annualDash .an-insights{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
      #annualDash .an-insight{padding:13px;background:#111;border:1px solid #333;border-left:3px solid #d5001c}
      #annualDash .an-insight b{display:block;color:#d5001c;font-size:10px}
      #annualDash .an-insight strong{display:block;margin:8px 0;color:#fff;font-size:17px}
      #annualDash .an-insight small{color:#ccc;font-size:9px;line-height:1.5}
      @media(max-width:900px){#annualDash .an-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#annualDash .an-grid{grid-template-columns:1fr}}
      @media(max-width:560px){#annualDash{padding:9px 9px 28px}#annualDash .an-hero{align-items:flex-start;flex-direction:column;padding:20px 16px}#annualDash .an-stamp{font-size:9px}#annualDash .an-card{padding:10px}#annualDash .an-values b{font-size:14px}#annualDash .an-panel{padding:10px}#annualDash .an-insights{grid-template-columns:1fr}#annualDash .an-barline{grid-template-columns:58px minmax(45px,1fr) 70px;gap:6px;font-size:9px}#annualDash th,#annualDash td{padding:8px 7px}}
    `;
    document.head.appendChild(s);
  }
  function cell(ws,r,c){return ws && ws[r-1] ? ws[r-1][c-1] : null;}
  function rowsFrom(sheet){return sheet.map(function(row){return row;});}
  async function loadAnnual(){
    if(annualCache)return annualCache;
    if(!window.XLSX)throw new Error("Excel okuma kütüphanesi yüklenemedi.");
    var url=BASE+encodeURIComponent("2025-2026 Yıllık Karşılaştırma.xlsx")+"?v="+Date.now();
    var res=await fetch(url,{cache:"no-store"});
    if(!res.ok)throw new Error("Yıllık Excel dosyası GitHub üzerinden okunamadı (HTTP "+res.status+").");
    var buf=await res.arrayBuffer(),book=window.XLSX.read(buf,{type:"array",cellDates:true});
    function sheet(name){var actual=book.SheetNames.find(function(x){return x.trim().toLocaleUpperCase("tr-TR")===name.toLocaleUpperCase("tr-TR");});if(!actual)return null;return window.XLSX.utils.sheet_to_json(book.Sheets[actual],{header:1,defval:null,raw:true});}
    var y25=sheet("2025 YILLIK"),y26=sheet("2026 YILLIK");
    if(!y25||!y26)throw new Error("Excel içinde 2025 YILLIK veya 2026 YILLIK sayfası bulunamadı.");
    var d25=monthNames.map(function(name,i){var r=10+i;return {month:name,target:num(cell(y25,r,4))||0,revenue:num(cell(y25,r,5))||0,invoices:num(cell(y25,r,6))||0,multiCount:num(cell(y25,r,7))||0,units:num(cell(y25,r,8))||0,visitors:num(cell(y25,r,9))||0,upt:num(cell(y25,r,13)),cr:num(cell(y25,r,14)),atv:num(cell(y25,r,15)),multis:num(cell(y25,r,16))};});
    var d26=monthNames.map(function(name,i){var r=10+i;return {month:name,target:num(cell(y26,r,4))||0,revenue:num(cell(y26,r,5))||0,invoices:num(cell(y26,r,6))||0,multiCount:num(cell(y26,r,7))||0,units:num(cell(y26,r,8))||0,visitors:num(cell(y26,r,9))||0,upt:num(cell(y26,r,13)),cr:num(cell(y26,r,14)),atv:num(cell(y26,r,15)),multis:num(cell(y26,r,16))};});
    var div25=[["FTW",3,4],["APP",6,7],["ACC",9,10]].map(function(x){return {name:x[0],revenue:num(cell(y25,39,x[1]))||0,units:num(cell(y25,39,x[2]))||0};});
    var div26=[["FTW",3,4],["APP",6,7],["ACC",9,10]].map(function(x){return {name:x[0],revenue:num(cell(y26,39,x[1]))||0,units:num(cell(y26,39,x[2]))||0};});
    annualCache={y25:y25,y26:y26,months25:d25,months26:d26,div25:div25,div26:div26};
    return annualCache;
  }
  function annualSummary(ws){
    var r=22,target=num(cell(ws,r,4))||0,revenue=num(cell(ws,r,5)),invoices=num(cell(ws,r,6)),multiCount=num(cell(ws,r,7)),units=num(cell(ws,r,8)),visitors=num(cell(ws,r,9));
    return {target:target,revenue:revenue,invoices:invoices,multiCount:multiCount,units:units,visitors:visitors,achievement:num(cell(ws,r,10)),upt:num(cell(ws,r,13)),cr:num(cell(ws,r,14)),atv:num(cell(ws,r,15)),multis:num(cell(ws,r,16)),asp:units?revenue/units:null};
  }
  function aggregate(rows){
    var target=sum(rows,"target"),revenue=sum(rows,"revenue"),invoices=sum(rows,"invoices"),units=sum(rows,"units"),visitors=sum(rows,"visitors"),multi=sum(rows,"multiCount");
    return {target:target,revenue:revenue,invoices:invoices,units:units,visitors:visitors,multiCount:multi,achievement:target?revenue/target*100:null,upt:invoices?units/invoices:null,cr:visitors?invoices/visitors*100:null,atv:invoices?revenue/invoices:null,asp:units?revenue/units:null,multis:invoices?multi/invoices*100:null};
  }
  function card(label,a,b,type){
    function v(x){if(x==null)return "—";if(type==="money")return money(x);if(type==="percent")return "%"+fmt(x,1);if(type==="ratio")return fmt(x,2);return fmt(x);}
    var g=delta(a,b),cls=g==null?"":g>0?"up":g<0?"down":"";
    return '<article class="an-card"><label>'+label+'</label><div class="an-values"><div><small>2025 · OCAK–ARALIK</small><b>'+v(a)+'</b></div><div><small>2026 · OCAK–ARALIK</small><b>'+v(b)+'</b></div></div><span class="an-growth '+cls+'">'+(g==null?"BÜYÜME —":percent(g))+'</span></article>';
  }
  function dashboard(d){
    var a=annualSummary(d.y25),b=annualSummary(d.y26);
    var metrics=[
      ["CİRO",a.revenue,b.revenue,"money"],["HEDEF",a.target,b.target,"money"],["HEDEF GERÇEKLEŞME",a.achievement,b.achievement,"percent"],
      ["FATURA",a.invoices,b.invoices,"number"],["ÜRÜN ADEDİ",a.units,b.units,"number"],["TRAFİK",a.visitors,b.visitors,"number"],
      ["UPT",a.upt,b.upt,"ratio"],["CR",a.cr,b.cr,"percent"],["ATV",a.atv,b.atv,"money"],["ASP",a.asp,b.asp,"money"],["MULTİS",a.multis,b.multis,"percent"]
    ];
    var cards=metrics.map(function(x){return card(x[0],x[1],x[2],x[3]);}).join("");
    var metricOptions=[["revenue","Ciro"],["target","Hedef"],["invoices","Fatura"],["units","Ürün Adedi"],["visitors","Trafik"],["upt","UPT"],["cr","CR"],["atv","ATV"],["asp","ASP"],["multis","MULTİS"]];
    var maxMonthly=Math.max(1,...d.months25.map(function(x){return x.revenue;}),...d.months26.map(function(x){return x.revenue;}));
    var monthlyBars=d.months25.map(function(x,i){var y=d.months26[i],w25=x.revenue/maxMonthly*100,w26=y.revenue/maxMonthly*100;return '<div class="an-barline"><span>'+x.month.slice(0,3)+'</span><div class="an-track"><i class="y25" style="width:'+w25+'%"></i><i class="y26" style="width:'+w26+'%"></i></div><b>'+percent(delta(x.revenue,y.revenue))+'</b></div>';}).join("");
    var monthRows=d.months25.map(function(x,i){var y=d.months26[i],g=delta(x.revenue,y.revenue),pending=i===11&&y.revenue===0;return '<tr><td><b>'+x.month+'</b></td><td>'+money(x.revenue)+'</td><td>'+(pending?"VERİ BEKLENİYOR":money(y.target))+'</td><td>'+(pending?"VERİ BEKLENİYOR":money(y.revenue))+'</td><td class="'+(g==null?"":g>=0?"":"")+'">'+(pending?"—":percent(g))+'</td><td>'+(pending?"—":fmt(y.invoices))+'</td><td>'+(pending?"—":fmt(y.units))+'</td><td>'+(pending?"—":fmt(y.upt,2))+'</td><td>'+(pending?"—":y.cr==null?"—":"%"+fmt(y.cr*100,1))+'</td><td>'+(pending?"—":y.atv==null?"—":money(y.atv))+'</td></tr>';}).join("");
    var divRows=d.div25.map(function(x,i){var y=d.div26[i],share25=a.revenue?x.revenue/a.revenue*100:0,share26=b.revenue?y.revenue/b.revenue*100:0;return '<tr><td><b>'+x.name+'</b></td><td>'+money(x.revenue)+'</td><td>'+money(y.revenue)+'</td><td>'+percent(delta(x.revenue,y.revenue))+'</td><td>'+fmt(x.units)+'</td><td>'+fmt(y.units)+'</td><td>%'+fmt(share25,1)+'</td><td>%'+fmt(share26,1)+'</td></tr>';}).join("");
    var winners=d.months25.map(function(x,i){return {month:x.month,g:delta(x.revenue,d.months26[i].revenue)};}).filter(function(x){return x.g!=null;}).sort(function(x,y){return y.g-x.g;});
    var upCount=winners.filter(function(x){return x.g>0;}).length;
    var insights=[
      ["EN GÜÇLÜ AYLIK BÜYÜME",winners.length?winners[0].month:"—",winners.length?percent(winners[0].g)+" · 2025 aynı ayına göre":"Karşılaştırılabilir veri yok"],
      ["CİROSU ARTAN AY SAYISI",upCount+" / 12","2026 Ocak–Kasım döneminde 2025'in aynı ayını geçen ay sayısı"],
      ["OCAK–KASIM CİRO FARKI",money(b.revenue-a.revenue),percent(delta(a.revenue,b.revenue))+" · aynı 11 aylık dönem karşılaştırması"]
    ].map(function(x){return '<article class="an-insight"><b>'+x[0]+'</b><strong>'+x[1]+'</strong><small>'+x[2]+'</small></article>';}).join("");
    var chartRows=d.months25.map(function(x,i){var y=d.months26[i],v25=x[metricKey],v26=y[metricKey],mx=Math.max(1,...d.months25.map(function(z){return z[metricKey]||0;}),...d.months26.map(function(z){return z[metricKey]||0;}));var fmtValue=function(v){if(v==null)return "—";if(metricKey==="revenue"||metricKey==="target"||metricKey==="atv"||metricKey==="asp")return money(v);if(metricKey==="upt")return fmt(v,2);if(metricKey==="cr"||metricKey==="multis")return "%"+fmt(v*100,1);return fmt(v);};return '<div class="an-barline"><span>'+x.month.slice(0,3)+'</span><div class="an-track"><i class="y25" style="width:'+((v25||0)/mx*100)+'%"></i><i class="y26" style="width:'+((v26||0)/mx*100)+'%"></i></div><b>'+fmtValue(v26)+'</b></div>';}).join("");
    return '<div id="annualDash"><button class="an-back" onclick="window.closeDataDashboard()">← ANA MENÜ</button><header class="an-hero"><div><span class="an-kicker">PUMA · BUYAKA / ANNUAL PERFORMANCE</span><h1>2025 — 2026 YEARLY COMPARISON</h1><p>YILLIK MAĞAZA PERFORMANSI · AYLIK BÜYÜME · KPI ANALİZİ</p></div><span class="an-stamp">ANNUAL REPORT / 2026</span></header><div class="an-basis"><strong>KARŞILAŞTIRMA ESASI</strong><span>2025 OCAK–ARALIK ↔ 2026 OCAK–ARALIK · Excel yıllık toplamları</span></div><div class="an-section"><h2>01 / YILLIK KPI KARŞILAŞTIRMASI</h2><small>2025 ve 2026 aynı dönem toplamları</small></div><section class="an-kpis">'+cards+'</section><div class="an-section"><h2>02 / AYLIK CİRO PERFORMANSI</h2><small>2025 gri · 2026 kırmızı</small></div><div class="an-grid"><section class="an-panel"><h3>AYLIK CİRO BÜYÜME GÖSTERGESİ · OCAK–KASIM</h3><div class="an-legend"><span>2025</span><span>2026</span></div>'+monthlyBars+'</section><section class="an-panel"><h3>AYLIK KPI TRENDİ</h3><select class="an-filter" onchange="window.changeAnnualMetric(this.value)">'+metricOptions.map(function(x){return '<option value="'+x[0]+'" '+(metricKey===x[0]?"selected":"")+'>'+x[1]+'</option>';}).join("")+'</select><div id="annualMetricChart" style="margin-top:12px">'+chartRows+'</div></section></div><div class="an-section"><h2>03 / AYLIK DETAY TABLOSU</h2><small>2026 Aralık gerçekleşmesi Excel yıllık sayfasında henüz boş</small></div><section class="an-panel"><div class="an-table-wrap"><table><thead><tr><th>AY</th><th>2025 CİRO</th><th>2026 HEDEF</th><th>2026 CİRO</th><th>YILLIK DEĞİŞİM</th><th>2026 FATURA</th><th>2026 ADET</th><th>2026 UPT</th><th>2026 CR</th><th>2026 ATV</th></tr></thead><tbody>'+monthRows+'</tbody></table></div></section><div class="an-section"><h2>04 / DIVISION PERFORMANSI</h2><small>FTW · APP · ACC / ciro ve adet</small></div><section class="an-panel"><div class="an-table-wrap"><table><thead><tr><th>KATEGORİ</th><th>2025 CİRO</th><th>2026 CİRO</th><th>CİRO BÜYÜME</th><th>2025 ADET</th><th>2026 ADET</th><th>2025 PAY</th><th>2026 PAY</th></tr></thead><tbody>'+divRows+'</tbody></table></div></section><div class="an-section"><h2>05 / YÖNETİCİ ÖZETİ</h2><small>Excel verisinden hesaplanan sonuçlar</small></div><section class="an-insights">'+insights+'</section><div class="an-note"><b>VERİ NOTU:</b> Yıllık karşılaştırmada 2025 ve 2026 için Ocak–Aralık yıllık toplamları kullanılmıştır. 2025 tam yıl toplamı ile 2026 yıl içi toplamı doğrudan büyüme hesabında karşılaştırılmamıştır. 2026 Aralık verisi Excel dosyasında mevcuttur ve karşılaştırmaya dahildir. UPT, CR, ATV, ASP ve MULTİS toplam adetler üzerinden yeniden hesaplanır.</div></div>';
  }
  window.changeAnnualMetric=function(key){metricKey=key;loadAnnual().then(function(d){var root=$("annualMetricChart");if(!root)return;var rows25=d.months25.slice(0,11),rows26=d.months26.slice(0,11),mx=Math.max(1,...rows25.map(function(x){return x[key]||0;}),...rows26.map(function(x){return x[key]||0;}));function val(v){if(v==null)return "—";if(key==="revenue"||key==="target"||key==="atv"||key==="asp")return money(v);if(key==="upt")return fmt(v,2);if(key==="cr"||key==="multis")return "%"+fmt(v*100,1);return fmt(v);}root.innerHTML=rows25.map(function(x,i){var y=rows26[i],a=x[key],b=y[key];return '<div class="an-barline"><span>'+x.month.slice(0,3)+'</span><div class="an-track"><i class="y25" style="width:'+((a||0)/mx*100)+'%"></i><i class="y26" style="width:'+((b||0)/mx*100)+'%"></i></div><b>'+val(b)+'</b></div>';}).join("");});};
  window.showDataDashboard=function(which){
    if(which!=="yearly"||!originalShow)return originalShow?originalShow.apply(this,arguments):undefined;
    document.body.classList.add("app-module-open");
    ["mainMenu","weeklyChampionsArea","storeTrackingArea","storeStatusArea","storeManagementArea","productSearchArea","sizeSearchArea","educationArea","shiftProgramArea","sdKarneArea","performanceLeagueArea","top5AnalysisArea","stockTurnoverArea","personnelManagementArea","servicePlanArea","fastPerakendeArea","dailyTasksArea","vmStandardsArea","personnelManagementArea"].forEach(function(id){var e=$(id);if(e)e.style.display="none";});
    var nav=$("appSideNav");if(nav){nav.classList.add("is-hidden");nav.style.setProperty("display","none","important");}
    var root=$("dataDashboardArea");if(!root){root=document.createElement("section");root.id="dataDashboardArea";document.body.appendChild(root);}
    root.style.display="block";root.innerHTML='<div style="padding:30px;text-align:center;background:#080808;color:#fff">Yıllık Excel verileri yükleniyor…</div>';
    window.scrollTo(0,0);
    loadAnnual().then(function(d){styles();root.innerHTML=dashboard(d);}).catch(function(e){root.innerHTML='<div style="padding:24px;background:#080808;color:#fff"><button class="an-back" onclick="window.closeDataDashboard()">← ANA MENÜ</button><h2 style="color:#d5001c">Yıllık veriler yüklenemedi</h2><p>'+esc(e.message)+'</p><button class="an-back" onclick="window.showDataDashboard(\'yearly\')">YENİDEN DENE</button></div>';console.error("Annual dashboard:",e);});
  };
})();
