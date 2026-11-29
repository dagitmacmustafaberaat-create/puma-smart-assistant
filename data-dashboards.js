/* PUMA DECEMBER DATA DASHBOARDS */
(function(){
"use strict";
var BASE="https://raw.githubusercontent.com/dagitmacmustafaberaat-create/puma-smart-assistant/main/";
var data=null,stock=null,mode="overview",coach=false,stockQ="",stockCat="Tümü",refMetric="revenue";
var $=function(id){return document.getElementById(id);};
var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var norm=function(v){return String(v==null?"":v).toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").trim();};
var num=function(v){if(typeof v==="number"&&Number.isFinite(v))return v;if(typeof v==="string"&&v.trim()!==""&&Number.isFinite(Number(v)))return Number(v);return null;};
var f=function(v,d){return v==null?"—":Number(v).toLocaleString("tr-TR",{minimumFractionDigits:d||0,maximumFractionDigits:d||0});};
var tl=function(v){return v==null?"—":f(v)+" TL";};
var change=function(a,b){return a==null||b==null||!a?null:(b-a)/Math.abs(a)*100;};
var pct=function(v){return v==null?"—":(v>0?"+":"")+f(v,1)+"%";};
function keyName(v){return String(v==null?"":v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").toLocaleLowerCase("tr-TR").replace(/\s*\(\d+\)$/,"").replace(/[^a-z0-9]/g,"");}
function source(file){if(!data)return null;var wanted=keyName(file);return data.sources.find(function(s){return keyName(s.source)===wanted;})||null;}
function sh(file,name){var s=source(file);if(!s)return null;var wanted=keyName(name);return s.sheets.find(function(x){return keyName(x.name)===wanted;})||null;}
function cell(sheet,row,col){if(!sheet)return null;var r=sheet.rows.find(function(x){return x.row===row;});if(!r)return null;var c=r.cells.find(function(x){return x.column===col;});return c?c.value:null;}
function n(sheet,row,col){return num(cell(sheet,row,col));}
function referenceStyles(){if($("pdxReferenceStyle"))return;var s=document.createElement("style");s.id="pdxReferenceStyle";s.textContent=".pr-growth-indicator{display:flex;align-items:center;gap:9px;min-width:155px}.pr-growth-track{display:block;flex:1;min-width:70px;max-width:112px;height:9px;overflow:hidden;border-radius:99px;background:#303030;border:1px solid #555}.pr-growth-bar{display:block;height:100%;border-radius:99px;transition:width .25s ease}.pr-growth-bar.positive{background:#20b86b}.pr-growth-bar.negative{background:#e5394f}.pr-growth-bar.neutral{background:#888}.pr-growth-label{font-size:10px;min-width:52px}.pr-growth-label.positive{color:#20b86b!important}.pr-growth-label.negative{color:#ff5265!important}.pr-growth-label.neutral{color:#aaa!important}.pr-panel td:last-child{min-width:175px}.pr-dashboard{min-height:100vh;background:#f3f3f3;color:#161616;font:12px Arial,sans-serif;padding-bottom:30px}.pr-header{background:#080808;color:#fff;border-bottom:3px solid #d5001c;padding:9px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px}.pr-header>div{display:flex;align-items:center;gap:12px}.pr-header strong{font-size:13px}.pr-head-actions{display:flex;align-items:center;gap:10px}.pr-head-actions span{font-size:10px;font-weight:bold}.pr-head-actions button{background:#d5001c;color:#fff;border:0;border-radius:4px;padding:7px 10px;font-size:9px;font-weight:bold;cursor:pointer}.pr-logo{background:#d5001c;padding:4px 9px;font-size:17px;font-style:italic}.pr-tabs{display:flex;gap:7px;padding:9px 15px;background:#fff;border-bottom:1px solid #ddd;overflow:auto}.pr-tabs button{border:1px solid #aaa;border-radius:16px;background:#fff;padding:7px 12px;white-space:nowrap;font-size:10px;font-weight:bold}.pr-tabs button.active{background:#111;color:white;border-color:#d5001c}.pr-content{max-width:1420px;margin:18px auto;padding:0 16px}.pr-title{font-size:12px;border-left:4px solid #d5001c;padding:6px 9px;margin:0 0 10px}.pr-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin-bottom:12px}.pr-kpi,.pr-panel{background:#fff;border:1px solid #d5d5d5;border-radius:5px}.pr-kpi{border-top:3px solid #d5001c;padding:11px;min-width:0}.pr-kpi-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.pr-kpi-head>b{font-size:10px}.pr-kpi-sticker{display:inline-flex;align-items:center;justify-content:center;width:27px;height:27px;border-radius:8px;background:#242424;font-size:16px}.pr-kpi>div:not(.pr-kpi-head){display:grid;grid-template-columns:1fr;gap:5px;margin-top:8px}.pr-kpi>div:not(.pr-kpi-head)>span{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;padding:5px 0;border-bottom:1px solid #333}.pr-kpi small{display:inline-block;color:#aaa;font-size:10px;margin:0;flex:0 0 auto}.pr-kpi strong{font-size:clamp(13px,1.4vw,19px);white-space:nowrap;text-align:right}.pr-kpi .pr-kpi-growth{border-bottom:0!important;padding-top:7px!important}.pr-kpi .pr-kpi-growth strong{font-size:clamp(12px,1.2vw,16px)}.pr-panel{padding:11px;margin-bottom:12px}.pr-panel h3{font-size:10px;margin:0 0 9px}.pr-scroll{overflow:auto}.pr-panel table{width:100%;border-collapse:collapse;font-size:10px;white-space:nowrap}.pr-panel th{background:#080808!important;color:#fff!important;text-align:left;padding:8px;border-bottom:2px solid #d5001c}.pr-panel td{padding:7px 8px;border-bottom:1px solid #e5e5e5;color:#171717!important;background-color:transparent!important}.pr-panel tbody tr:nth-child(even){background:#fafafa}.pr-up{color:#08783b;font-weight:bold}.pr-down{color:#b00020;font-weight:bold}.pr-neutral{color:#777}.pr-chart-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.pr-chart-head h3{margin:0 0 3px}.pr-chart-head small{color:#777;font-size:9px}.pr-chart-head label{font-size:10px;font-weight:bold}.pr-chart-head select{margin-left:6px;padding:5px;border:1px solid #999;border-radius:4px;background:white}.pr-legend{font-size:9px;display:flex;gap:15px;margin:10px 0 0}.pr-legend span:first-child{color:#111}.pr-legend span:last-child{color:#d5001c}.pr-chart{width:100%;height:auto;display:block}.pr-source{font-size:9px;color:#777}@media(max-width:850px){.pr-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:600px){.pr-header{align-items:flex-start;flex-direction:column;padding:8px 10px}.pr-header strong{font-size:11px}.pr-tabs{padding:8px}.pr-content{padding:0 8px;margin:12px auto}.pr-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.pr-kpi{padding:8px}.pr-kpi strong{font-size:13px}.pr-panel{padding:8px}.pr-panel table{font-size:9px}.pr-panel th,.pr-panel td{padding:6px}.pr-chart-head{align-items:flex-start;flex-direction:column}.pr-chart{min-height:190px}}";s.textContent += ".pr-dashboard .pr-kpi .pr-kpi-growth strong.pr-up{color:#20b86b!important;-webkit-text-fill-color:#20b86b!important}.pr-dashboard .pr-kpi .pr-kpi-growth strong.pr-down{color:#ff5265!important;-webkit-text-fill-color:#ff5265!important}.pr-dashboard .pr-kpi .pr-kpi-growth strong.pr-neutral{color:#aaa!important;-webkit-text-fill-color:#aaa!important}.pr-dashboard .pr-kpi .pr-kpi-growth small{color:#aaa!important;-webkit-text-fill-color:#aaa!important}";s.textContent += ".pr-dashboard .pr-panel td.pr-up{color:#20b86b!important;-webkit-text-fill-color:#20b86b!important;font-weight:800}.pr-dashboard .pr-panel td.pr-down{color:#ff5265!important;-webkit-text-fill-color:#ff5265!important;font-weight:800}.pr-dashboard .pr-panel td.pr-neutral{color:#aaa!important;-webkit-text-fill-color:#aaa!important}";document.head.appendChild(s);}function styles(){if($("pdxStyle"))return;var s=document.createElement("style");s.id="pdxStyle";s.textContent="#dataDashboardArea{min-height:100vh;background:#f4f4f4;color:#171717;padding:12px 15px 40px;font-family:Arial,sans-serif}#dataDashboardArea *{box-sizing:border-box}.pdx{max-width:1450px;margin:auto}.pdx-back{border:0;border-radius:8px;background:#171717;color:white;padding:10px 15px;font-weight:800;margin:2px 0 13px}.pdx-head{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#171717;color:white;border-left:6px solid #d5001c;border-radius:13px;padding:21px 22px;margin-bottom:14px}.pdx-head small{color:#ff5365;font-size:10px;font-weight:900;letter-spacing:2px}.pdx-head h1{margin:7px 0 0;font-size:clamp(22px,3vw,34px)}.pdx-period{border:1px solid #d5001c;border-radius:8px;padding:10px;font-size:10px;font-weight:900;white-space:nowrap}.pdx-tabs{display:flex;gap:8px;overflow:auto;margin:10px 0 14px}.pdx-tab{border:1px solid #ddd;background:white;color:#222;border-radius:8px;padding:10px 15px;font-size:10px;font-weight:900;white-space:nowrap}.pdx-tab.active{background:#d5001c;color:white;border-color:#d5001c}.pdx-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0}.pdx-card,.pdx-panel{background:white;border:1px solid #ddd;border-radius:11px;padding:14px;min-width:0}.pdx-card>span{font-size:10px;font-weight:900}.pdx-values{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px}.pdx-values small{display:block;color:#777;font-size:10px;margin-bottom:4px}.pdx-values b{font-size:clamp(14px,1.8vw,22px);white-space:nowrap}.pdx-delta{display:inline-block;margin-top:10px;padding:5px 7px;border-radius:6px;font-size:10px;font-weight:900}.pdx-up{background:#e4f5eb;color:#08783b}.pdx-down{background:#fde8ea;color:#b00020}.pdx-neutral{background:#eee;color:#555}.pdx-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:12px;margin:12px 0}.pdx-panel h2{margin:0 0 12px;font-size:13px;font-weight:900}.pdx-panel h2 i{color:#d5001c;font-style:normal}.pdx-tablebox{overflow:auto;border:1px solid #e4e4e4;border-radius:8px}.pdx-table{border-collapse:collapse;width:100%;font-size:11px;white-space:nowrap}.pdx-table th{background:#202020!important;color:#fff!important;padding:9px;text-align:left;font-size:10px}.pdx-table td{padding:8px 9px;border-bottom:1px solid #eee;color:#171717!important;background-color:transparent!important}.pdx-table tbody tr:nth-child(even){background:#f8f8f8!important}.pr-panel tbody td,#dataDashboardArea .pdx-table tbody td{color:#171717!important}.pr-panel thead th,#dataDashboardArea .pdx-table thead th{color:#fff!important;background:#202020!important}.pdx-chart{width:100%;height:auto;display:block}.pdx-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.pdx-input,.pdx-select{min-height:39px;padding:9px 11px;border:1px solid #ccc;border-radius:8px;background:white;color:#222;font-size:12px}.pdx-input{flex:1;min-width:180px}.pdx-select{min-width:140px}.pdx-insights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pdx-insight{background:white;border:1px solid #ddd;border-left:4px solid #d5001c;border-radius:9px;padding:14px}.pdx-insight b{font-size:11px}.pdx-insight p{font-size:12px;line-height:1.5;color:#555;margin:7px 0 0}.pdx-foot{font-size:10px;color:#777;margin:10px 2px}@media(max-width:850px){.pdx-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.pdx-grid{grid-template-columns:1fr}}@media(max-width:600px){#dataDashboardArea{padding:9px}.pdx-head{align-items:flex-start;flex-direction:column;padding:17px}.pdx-period{align-self:flex-start}.pdx-card,.pdx-panel{padding:10px}.pdx-values b{font-size:14px}.pdx-insights{grid-template-columns:1fr}.pdx-table{font-size:10px}.pdx-table th,.pdx-table td{padding:7px}}";
s.textContent += "#dataDashboardArea .pdx-card,#dataDashboardArea .pdx-panel,#dataDashboardArea .pdx-insight{background:#090909!important;color:#fff!important;border-color:#444!important}#dataDashboardArea .pdx-card *,#dataDashboardArea .pdx-panel *,#dataDashboardArea .pdx-insight *{color:#fff!important;-webkit-text-fill-color:#fff!important}#dataDashboardArea .pdx-panel h2,#dataDashboardArea .pdx-head h1{color:#d5001c!important;-webkit-text-fill-color:#d5001c!important}#dataDashboardArea .pdx-table tbody tr,#dataDashboardArea .pdx-table tbody td{background:#111!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#333!important}#dataDashboardArea .pdx-table thead th{background:#050505!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-bottom:2px solid #d5001c!important}#dataDashboardArea .pdx-values small,#dataDashboardArea .pdx-insight p,#dataDashboardArea .pdx-foot{color:#fff!important;-webkit-text-fill-color:#fff!important}#dataDashboardArea .pdx-up,#dataDashboardArea .pdx-down,#dataDashboardArea .pdx-neutral{background:#202020!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid #555!important}#dataDashboardArea .pdx-input,#dataDashboardArea .pdx-select{background:#050505!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#555!important}#dataDashboardArea .pdx-head{background:#050505!important;color:#fff!important}#dataDashboardArea .pdx-back{background:#050505!important;color:#fff!important}#dataDashboardArea .pdx-head small{color:#fff!important}#dataDashboardArea .pdx-panel h2 i{color:#d5001c!important}";
s.textContent += ".pr-dashboard{background:#050505!important;color:#fff!important}.pr-dashboard .pr-kpi,.pr-dashboard .pr-panel{background:#090909!important;color:#fff!important;border-color:#444!important}.pr-dashboard .pr-kpi *,.pr-dashboard .pr-panel *{color:#fff!important;-webkit-text-fill-color:#fff!important}.pr-dashboard .pr-title,.pr-dashboard .pr-panel h3{color:#d5001c!important;-webkit-text-fill-color:#d5001c!important}.pr-dashboard .pr-panel td{background:#111!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#333!important}.pr-dashboard .pr-panel th{background:#050505!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-bottom:2px solid #d5001c!important}.pr-dashboard .pr-chart line{stroke:#555!important}.pr-dashboard .pr-chart text{fill:#fff!important}.pr-dashboard .pr-chart rect[fill='#171717']{fill:#fff!important}.pr-dashboard .pr-chart rect[fill='#d5001c']{fill:#d5001c!important}.pr-dashboard .pr-legend span,.pr-dashboard .pr-source,.pr-dashboard .pr-chart-head small{color:#fff!important}";
s.textContent += " #dataDashboardArea .pdx-table td.pdx-up{color:#20b86b!important;-webkit-text-fill-color:#20b86b!important;font-weight:900}#dataDashboardArea .pdx-table td.pdx-down{color:#ff5265!important;-webkit-text-fill-color:#ff5265!important;font-weight:900}#dataDashboardArea .pdx-table td.pdx-neutral{color:#aaa!important;-webkit-text-fill-color:#aaa!important;font-weight:800}";
document.head.appendChild(s);}
function root(){var r=$("dataDashboardArea");if(!r){r=document.createElement("section");r.id="dataDashboardArea";document.body.appendChild(r);}return r;}
function hidePages(){["mainMenu","weeklyChampionsArea","storeTrackingArea","storeStatusArea","storeManagementArea","productSearchArea","sizeSearchArea","educationArea","shiftProgramArea","sdKarneArea","performanceLeagueArea","top5AnalysisArea","stockTurnoverArea","personnelManagementArea","servicePlanArea","fastPerakendeArea","dailyTasksArea","vmStandardsArea"].forEach(function(id){var e=$(id);if(e)e.style.display="none";});}
function card(label,a,b,type){var fmt=function(v){return type==="tl"?tl(v):type==="pct"?(v==null?"—":"%"+f(v,1)):type==="ratio"?f(v,2):f(v);};var d=change(a,b);return '<article class="pdx-card"><span>'+label+'</span><div class="pdx-values"><div><small>2025</small><b>'+fmt(a)+'</b></div><div><small>2026</small><b>'+fmt(b)+'</b></div></div><strong class="pdx-delta '+(d==null?"pdx-neutral":d>=0?"pdx-up":"pdx-down")+'">'+pct(d)+'</strong></article>';}
function header(title,sub){return '<div class="pdx"><button class="pdx-back" onclick="window.closeDataDashboard()">← Ana Menü</button><header class="pdx-head"><div><small>PUMA · BUYAKA STORE INTELLIGENCE</small><h1>'+title+'</h1></div><span class="pdx-period">'+sub+'</span></header>';}
function overview(){
var s=sh("Uygulama Verileri.xlsx","2025 2026 Karşılaştırma"),R=37;
if(!s)return '<div class="pr-dashboard">Karşılaştırma tablosu bulunamadı.</div>';
var lastDay=0;
for(var rr=5;rr<=35;rr++){var has26=[6,10,14,18,26,30,34,39,41,43,45,47,49,51,53,55,57,59,61].some(function(c){return (n(s,rr,c)||0)>0;});if(cell(s,rr,1)&&has26)lastDay=rr;}
if(!lastDay){for(var rr=5;rr<=35;rr++)if(cell(s,rr,1))lastDay=rr;}
var sumCol=function(col){var z=0,found=false;for(var rr=5;rr<=(lastDay||4);rr++){var q=n(s,rr,col);if(q!=null){z+=q;found=true;}}return found?z:null;};
var v=function(col,row){if(row)return n(s,row,col);var rev=sumCol(col===5||col===6?col:col===29?5:6),inv=sumCol(col===9||col===10?col:col===21?9:10),units=sumCol(col===13||col===14?col:col===33?13:14),traffic=sumCol(col===17||col===18?col:col===25?17:18);if([3,4,5,6,9,10,13,14,17,18,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61].indexOf(col)>=0)return sumCol(col);if(col===21||col===22)return inv&&units!=null?units/inv:null;if(col===25||col===26)return traffic&&inv!=null?inv/traffic:null;if(col===29||col===30)return inv&&rev!=null?rev/inv:null;if(col===33||col===34)return units&&rev!=null?rev/units:null;return sumCol(col);},actual26=function(col){var z=v(col);return z===0?null:z;},money=function(x){return x==null?"—":tl(x);},pctv=function(x){return x==null?"—":"%"+f(x*100,1);},ratio=function(x){return x==null?"—":f(x,2);};
var metrics=[
["HEDEF",3,4,"tl"],["CİRO",5,6,"tl",7,8],["HEDEF GERÇEKLEŞME",0,0,"pct"],["FATURA",9,10,"num",11,12],["ADET",13,14,"num",15,16],["TRAFİK",17,18,"num",19,20],["UPT",21,22,"ratio",23,24],["CR (DÖNÜŞÜM)",25,26,"pct",27,28],["ATV",29,30,"tl",31,32],["ASP",33,34,"tl",35,36],["FTW TL (AYAKKABI)",38,39,"tl",40,41],["FTW ADET (AYAKKABI)",42,43,"num",44,45],["APP TL (TEKSTİL)",46,47,"tl",48,49],["APP ADET (TEKSTİL)",50,51,"num",52,53],["ACC TL (AKSESUAR)",54,55,"tl",56,57],["ACC ADET (AKSESUAR)",58,59,"num",60,61]
];
var show=function(x,k){if(x==null)return "—";return k==="tl"?money(x):k==="pct"?pctv(x):k==="ratio"?ratio(x):f(x);};
var growth=function(a,b){return a==null||b==null||a===0?null:(b-a)/Math.abs(a);};
var cards=[
["CİRO","💰",v(5),actual26(6),"tl"],
["HEDEF GERÇEKLEŞME","🎯",v(3)&&v(5)!=null?v(5)/v(3):null,actual26(4)&&actual26(6)!=null?actual26(6)/actual26(4):null,"pct"],
["CR DÖNÜŞÜM","🔄",v(25),actual26(26),"pct"],
["UPT","🛍️",v(21),actual26(22),"ratio"],
["ATV","🧾",v(29),actual26(30),"tl"],
["ASP","🏷️",v(33),actual26(34),"tl"]
].map(function(x){var g=growth(x[2],x[3]),state=g==null?"pr-neutral":g>0?"pr-up":g<0?"pr-down":"pr-neutral";return '<article class="pr-kpi"><div class="pr-kpi-head"><b>'+x[0]+'</b><span class="pr-kpi-sticker" aria-hidden="true">'+x[1]+'</span></div><div><span><small>2025</small><strong>'+show(x[2],x[4])+'</strong></span><span><small>2026</small><strong>'+show(x[3],x[4])+'</strong></span><span class="pr-kpi-growth"><small>BÜYÜME</small><strong class="'+state+'">'+(g==null?"Veri bekleniyor":f(Math.abs(g)*100,1)+"%")+'</strong></span></div></article>';}).join("");
var rows=metrics.map(function(m){var a,b,d=null,g=null;if(m[0]==="HEDEF GERÇEKLEŞME"){a=v(3)&&v(5)!=null?v(5)/v(3):null;b=actual26(4)&&actual26(6)!=null?actual26(6)/actual26(4):null;}else{a=v(m[1]);b=v(m[2]);if(b===0)b=null;if(a!=null&&b!=null){d=b-a;g=growth(a,b);}}return '<tr><td><b>'+m[0]+'</b></td><td>'+show(a,m[3])+'</td><td>'+show(b,m[3])+'</td><td>'+show(d,m[3])+'</td><td class="'+(g==null?"pr-neutral":g>=0?"pr-up":"pr-down")+'">'+(g==null?"—":f(Math.abs(g*100),1)+"%")+'</td><td>'+(b==null?"Veri bekleniyor":g==null?"—":g>=0?"Artış":"Azalış")+'</td></tr>';}).join("");
var opts=[["revenue","Ciro",5,6,"tl"],["target","Hedef",3,4,"tl"],["invoice","Fatura",9,10,"num"],["units","Adet",13,14,"num"],["traffic","Trafik",17,18,"num"],["upt","UPT",21,22,"ratio"],["cr","CR",25,26,"pct"],["atv","ATV",29,30,"tl"],["asp","ASP",33,34,"tl"]];
var sel=opts.find(function(x){return x[0]===refMetric;})||opts[0],days=[];
for(var r=5;r<=35;r++){var dt=cell(s,r,1);if(dt)days.push({date:String(dt).slice(0,10),day:cell(s,r,2),a:v(sel[2],r),b:v(sel[3],r)});}
var max=1;days.forEach(function(x){max=Math.max(max,x.a||0,x.b||0);});
var W=1000,H=260,L=62,T=16,B=30,iw=W-L-12,ih=H-T-B,step=iw/days.length,bw=Math.min(12,step*.35),svg="";
for(var i=0;i<=4;i++){var y=T+ih-i*ih/4;svg+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-12)+'" y2="'+y+'" stroke="#e5e5e5"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" fill="#777" font-size="10">'+(sel[4]==="tl"?f(max*i/4/1000)+"K":f(max*i/4))+'</text>';}
days.forEach(function(x,i){var cx=L+(i+.5)*step,ha=(x.a||0)/max*ih,hb=(x.b||0)/max*ih;if(x.a!=null)svg+='<rect x="'+(cx-bw-1)+'" y="'+(T+ih-ha)+'" width="'+bw+'" height="'+ha+'" fill="#171717"><title>'+x.date+' 2025 '+show(x.a,sel[4])+'</title></rect>';if(x.b!=null)svg+='<rect x="'+(cx+1)+'" y="'+(T+ih-hb)+'" width="'+bw+'" height="'+hb+'" fill="#d5001c"><title>'+x.date+' 2026 '+show(x.b,sel[4])+'</title></rect>';if(i%2===0||i===days.length-1)svg+='<text x="'+cx+'" y="'+(H-7)+'" text-anchor="middle" fill="#555" font-size="9">'+x.date.slice(8,10)+'/12</text>';});
var growthValues=days.map(function(x){return growth(x.a,x.b);}).filter(function(v){return v!=null&&Number.isFinite(v);}),growthScale=Math.max(0.01,...growthValues.map(function(v){return Math.abs(v);}));var daily=days.map(function(x){var d=x.a!=null&&x.b!=null?x.b-x.a:null,g=growth(x.a,x.b),w=g==null?0:Math.max(2,Math.min(100,Math.abs(g)/growthScale*100)),cls=g==null?"neutral":g>0?"positive":g<0?"negative":"neutral";return '<tr><td>'+x.date.split("-").reverse().join(".")+'</td><td>'+esc(x.day||"")+'</td><td>'+show(x.a,sel[4])+'</td><td>'+show(x.b,sel[4])+'</td><td>'+show(d,sel[4])+'</td><td><div class="pr-growth-indicator"><div class="pr-growth-track" role="img" aria-label="'+(g==null?"Veri yok":pct(g*100))+'"><span class="pr-growth-bar '+cls+'" style="width:'+w+'%"></span></div><strong class="pr-growth-label '+cls+'">'+(g==null?"—":pct(g*100))+'</strong></div></td></tr>';}).join("");
return '<main class="pr-dashboard"><header class="pr-header"><div><b class="pr-logo">PUMA</b><strong>MAĞAZA KPI KARŞILAŞTIRMA PANOSU</strong></div><div class="pr-head-actions"><span>2025 / 2026 · AYNI GÜN KÜMÜLATİF</span><button onclick="window.closeDataDashboard()">← ANA MENÜ</button></div></header><div class="pr-content"><h2 class="pr-title">2025 – 2026 GENEL TABLO · GÜNLÜK KPI KARŞILAŞTIRMASI</h2><section class="pr-kpis">'+cards+'</section><section class="pr-panel"><h3>TÜM PARAMETRELER VE KPI’LAR</h3><div class="pr-scroll"><table><thead><tr><th>Parametre / KPI</th><th>2025</th><th>2026</th><th>Fark</th><th>Büyüme</th><th>Durum</th></tr></thead><tbody>'+rows+'</tbody></table></div></section><section class="pr-panel"><div class="pr-chart-head"><div><h3>GÜNLÜK DEĞER</h3><small>Günlük karşılaştırma grafiği</small></div><label>Gösterge <select onchange="window.setReferenceMetric(this.value)">'+opts.map(function(x){return '<option value="'+x[0]+'" '+(x[0]===refMetric?"selected":"")+'>'+x[1]+'</option>';}).join("")+'</select></label></div><div class="pr-legend"><span>■ 2025</span><span>■ 2026</span></div><svg class="pr-chart" viewBox="0 0 1000 260">'+svg+'</svg></section><section class="pr-panel"><h3>GÜNLÜK DETAY</h3><div class="pr-scroll"><table><thead><tr><th>Tarih</th><th>Gün</th><th>2025</th><th>2026</th><th>Fark</th><th>Büyüme</th></tr></thead><tbody>'+daily+'</tbody></table></div></section><p class="pr-source">Kaynak: Uygulama Verileri.xlsx · 2025 2026 Karşılaştırma · Günlük satırlar · aynı takvim günü karşılaştırması</p></div></main>';
}

function weekly(){
var shw=sh("Uygulama Verileri.xlsx","Haftalık Karşılaştırma"),starts=[3,14,25,36,47],weeks=[];
if(!shw)return header("HAFTALIK KARŞILAŞTIRMA","W48 – W52")+ '<section class="pdx-panel"><h2>Haftalık veri tablosu bulunamadı</h2></section></div>';
function weekData(start){
 var name=String(cell(shw,1,start)||("W"+(48+weeks.length))),days=[];
 for(var r=5;r<=11;r++){
  var date=cell(shw,r,start-2);if(!date)continue;
  var vals=[];for(var c=0;c<9;c++)vals.push(n(shw,r,start+c));
  days.push({date:date,day:cell(shw,r,start-1),v:vals});
 }
 var populated=days.filter(function(d){return d.v.some(function(x){return x!=null&&x!==0;});});
 return {name:name,days:days,populated:populated};
}
starts.forEach(function(st){var w=weekData(st);weeks.push(w);});
var active=weeks.filter(function(w){return w.populated.length>0;}),last=active.length?active[active.length-1]:null,prev=last?weeks[weeks.indexOf(last)-1]:null;
var metrics=[
 {name:"Hedef",idx:0,type:"tl",sum:true},{name:"Ciro",idx:1,type:"tl",sum:true},
 {name:"Hedef Gerçekleşme",calc:"att",type:"pct"},{name:"Fatura",idx:2,type:"num",sum:true},
 {name:"Adet",idx:3,type:"num",sum:true},{name:"Trafik",idx:4,type:"num",sum:true},
 {name:"UPT",calc:"upt",type:"ratio"},{name:"CR (Dönüşüm)",calc:"cr",type:"pct"},
 {name:"ATV",calc:"atv",type:"tl"},{name:"ASP",calc:"asp",type:"tl"}
];
function aggregate(w,count){
 if(!w)return null;var rows=w.populated.slice(0,count==null?7:count),sums=[0,0,0,0,0,0,0,0,0],seen=[false,false,false,false,false,false,false,false,false];
 rows.forEach(function(d){d.v.forEach(function(v,i){if(v!=null){sums[i]+=v;seen[i]=true;}});});
 var v=sums.map(function(x,i){return seen[i]?x:null;}),rev=v[1],inv=v[2],qty=v[3],traffic=v[4];
 return {rows:rows,v:v,metric:function(m){
  if(m.idx!=null)return v[m.idx];
  if(m.calc==="att")return v[0]&&rev!=null?rev/v[0]:null;
  if(m.calc==="upt")return inv&&qty!=null?qty/inv:null;
  if(m.calc==="cr")return traffic&&inv!=null?inv/traffic:null;
  if(m.calc==="atv")return inv&&rev!=null?rev/inv:null;
  if(m.calc==="asp")return qty&&rev!=null?rev/qty:null;
  return null;
 }};
}
function fmt(v,t){if(v==null)return "–";if(t==="tl")return tl(v);if(t==="pct")return "%"+f(v*100,1);if(t==="ratio")return f(v,2);return f(v);}
function diff(a,b,t){if(a==null||b==null)return "–";var d=b-a;if(t==="pct")return (d>=0?"+":"")+f(d*100,1)+" puan";return (d>=0?"+":"")+fmt(d,t);}
function growth(a,b){return a==null||b==null||a===0?null:(b-a)/Math.abs(a);}
var latestCount=last?last.populated.length:0,priorCount=prev?Math.min(latestCount,prev.populated.length):0;
var latest=aggregate(last),previous=aggregate(prev,priorCount);
var latestValues=metrics.map(function(m){return latest?latest.metric(m):null;}),prevValues=metrics.map(function(m){return previous?previous.metric(m):null;});
var validWeeks=active.length,weekNames=weeks.map(function(w){return w.name;});
var cards=[
 ["VERİ GİRİLEN HAFTA",validWeeks+" / "+weeks.length,weekNames[0]+" – "+weekNames[weeks.length-1]],
 ["SON HAFTA CİRO",fmt(latestValues[1],"tl"),last?last.name:"—"],
 ["SON HAFTA HEDEF GERÇEKLEŞME",fmt(latestValues[2],"pct"),"Hedef: "+fmt(latestValues[0],"tl")],
 ["SON HAFTA UPT",fmt(latestValues[6],"ratio"),last?last.name:"—"],
 ["SON HAFTA CR",fmt(latestValues[7],"pct"),last?last.name:"—"]
].map(function(x){return '<article class="pdx-card"><span>'+x[0]+'</span><h2 style="margin:9px 0 4px;font-size:20px">'+x[1]+'</h2><small>'+x[2]+'</small></article>';}).join("");
var matrix='<div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Parametre / KPI</th>'+weeks.map(function(w){return '<th>'+esc(w.name)+'</th>';}).join("")+'<th>Son hafta Fark</th><th>Son hafta Büyüme</th></tr></thead><tbody>';
metrics.forEach(function(m,i){
 var vals=weeks.map(function(w){var ag=aggregate(w);return ag?ag.metric(m):null;}),g=growth(prevValues[i],latestValues[i]),isUp=g!=null&&g>0;
 matrix+='<tr><td><b>'+m.name+'</b></td>'+vals.map(function(v){return '<td>'+fmt(v,m.type)+'</td>';}).join("")+'<td><b>'+diff(prevValues[i],latestValues[i],m.type)+'</b></td><td class="'+(g==null?"pdx-neutral":g>0?"pdx-up":g<0?"pdx-down":"pdx-neutral")+'">'+(g==null?"–":f(Math.abs(g*100),1)+"%")+'</td></tr>';
});
matrix+='</tbody></table></div>';
var trend='<div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Parametre / KPI</th>'+weeks.slice(1).map(function(w){return '<th>'+esc(w.name)+' / '+esc(weeks[weeks.indexOf(w)-1].name)+'</th>';}).join("")+'</tr></thead><tbody>';
metrics.forEach(function(m){trend+='<tr><td><b>'+m.name+'</b></td>'+weeks.slice(1).map(function(w){var i=weeks.indexOf(w),a=aggregate(weeks[i-1],Math.min(weeks[i].populated.length,weeks[i-1].populated.length)),b=aggregate(w,Math.min(weeks[i].populated.length,weeks[i-1].populated.length)),g=growth(a?a.metric(m):null,b?b.metric(m):null);return '<td class="'+(g==null?"pdx-neutral":g>0?"pdx-up":g<0?"pdx-down":"pdx-neutral")+'">'+(g==null?"–":f(Math.abs(g*100),1)+"%")+'</td>';}).join("")+'</tr>';});
trend+='</tbody></table></div>';
var chart='<div class="pdx-bars">';
weeks.forEach(function(w){var ag=aggregate(w),val=ag?ag.metric(metrics[1]):null,max= Math.max(1,...weeks.map(function(x){var z=aggregate(x);return z?z.metric(metrics[1])||0:0;}));chart+='<div class="pdx-barline"><span>'+esc(w.name)+'</span><div class="pdx-bartrack"><div class="pdx-barfill" style="width:'+Math.max(0,(val||0)/max*100)+'%"></div></div><b>'+fmt(val,"tl")+'</b></div>';});
chart+='</div>';
var dayTable=function(metricIndex){
 var m=metrics[metricIndex]||metrics[1],out='<div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Gün</th>'+weeks.map(function(w){return '<th>'+esc(w.name)+'</th>';}).join("")+'</tr></thead><tbody>';
 var dayNames=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"];
 for(var d=0;d<7;d++){out+='<tr><td><b>'+dayNames[d]+'</b></td>'+weeks.map(function(w){var row=w.populated[d];if(!row)return '<td>–</td>';var ag=aggregate({populated:[row]});return '<td>'+fmt(ag.metric(m),m.type)+'</td>';}).join("")+'</tr>';}
 return out+'</tbody></table></div>';
};
var dayFilter='<div class="pdx-toolbar"><label style="font-weight:800">GÖSTERGE</label><select class="pdx-select" id="pdxWeekMetric" onchange="window.changeWeekMetric(this.value)">'+metrics.map(function(m,i){return '<option value="'+i+'" '+(i===1?"selected":"")+'>'+m.name+'</option>';}).join("")+'</select></div><div id="pdxWeekDayTable">'+dayTable(1)+'</div>';
window.changeWeekMetric=function(v){var el=$("pdxWeekDayTable");if(el)el.innerHTML=dayTable(Number(v));};
return header("HAFTALIK KARŞILAŞTIRMA","HAFTA HAFTA KPI · AYNI GÜN SAYISI")+ '<section class="pdx-kpis">'+cards+'</section><section class="pdx-panel"><h2><i>▥</i> HAFTALIK KPI MATRİSİ · SON HAFTA / ÖNCEKİ HAFTA</h2><p class="pdx-foot" style="margin:0 0 10px">Verisi girilmiş hafta: <b>'+validWeeks+'/'+weeks.length+'</b>. Son hafta ile önceki hafta farkı aynı sayıda gün üzerinden hesaplanır.</p>'+matrix+'</section><section class="pdx-panel" style="margin-top:12px"><h2><i>↗</i> HAFTADAN HAFTAYA DEĞİŞİM (%)</h2>'+trend+'</section><section class="pdx-panel" style="margin-top:12px"><h2><i>▥</i> HAFTA BAZINDA HEDEF VE CİRO</h2><p class="pdx-foot">Haftalık hedef ve ciro karşılaştırması</p>'+chart+'</section><section class="pdx-panel" style="margin-top:12px"><h2><i>▤</i> GÜN BAZINDA HAFTA KARŞILAŞTIRMASI</h2><p class="pdx-foot">Göstergeyi seçerek haftaları aynı haftanın günleri üzerinden karşılaştır.</p>'+dayFilter+'</section><p class="pdx-foot">Kaynak: Uygulama Verileri.xlsx · Haftalık Karşılaştırma. UPT = Adet/Fatura · CR = Fatura/Trafik · ATV = Ciro/Fatura · ASP = Ciro/Adet.</p></div>';
}
function yearly(){
var y26=sh("Mağaza Datası.xlsx","2026 yıllık"),y25=sh("Mağaza Datası.xlsx","2025 yıllık");
if(!y26||!y25)return header("YILLIK MAĞAZA PERFORMANSI","2025 / 2026")+ '<section class="pdx-panel"><h2>Yıllık mağaza tabloları henüz bağlı değil</h2><p>2025 ve 2026 yıllık karşılaştırma için Mağaza Datası.xlsx dosyasını GitHub ana dizinine yükleyin. Mevcut 2025 günlük ve KPI verileri Genel Bakış ekranında, ürün satışları Aylık Satış Verileri ekranında, stok kayıtları Stok ekranında kullanılabilir.</p></section>';
var metrics=[["YILLIK CİRO",n(y25,23,5),n(y26,21,5),"tl"],["UPT",n(y25,23,13),n(y26,21,13),"ratio"],["CR",n(y25,23,14)*100,n(y26,21,14)*100,"pct"],["ATV",n(y25,23,15),n(y26,21,15),"tl"],["FATURA",n(y25,23,6),n(y26,21,6),"n"],["ÜRÜN ADEDİ",n(y25,23,8),n(y26,21,8),"n"],["TRAFİK",n(y25,23,9),n(y26,21,9),"n"],["YILLIK HEDEF",n(y25,7,3),n(y26,5,3),"tl"]];
var cards=metrics.map(function(x){return card(x[0],x[1],x[2],x[3]);}).join("");
var months=[],names=[];for(var r=9;r<=20;r++){var name=cell(y26,r,2);if(!name)continue;var oldRow=r+2;var actual=n(y26,r,5),old=n(y25,oldRow,5),target=n(y26,r,4),blankMonth=(actual===0&&target===0);months.push('<tr><td>'+esc(name)+'</td><td>'+tl(old)+'</td><td>'+(blankMonth?"—":tl(target))+'</td><td>'+(blankMonth?"—":tl(actual))+'</td><td>'+(blankMonth?"—":pct(change(old,actual)))+'</td><td>'+(blankMonth?"—":f(n(y26,r,6)))+'</td><td>'+(blankMonth?"—":f(n(y26,r,8)))+'</td><td>'+(blankMonth?"—":f(n(y26,r,13),2))+'</td><td>'+(blankMonth?"—":(n(y26,r,14)==null?"—":"%"+f(n(y26,r,14)*100,1)))+'</td></tr>');}
var splits=[];[["FTW",3,4,5],["APP",6,7,8],["ACC",9,10,11]].forEach(function(x){var a=n(y25,40,x[0]==="FTW"?3:x[0]==="APP"?6:9),b=n(y26,38,x[1]);var au=n(y25,40,x[2]),bu=n(y26,38,x[2]);splits.push('<tr><td>'+x[0]+'</td><td>'+tl(a)+'</td><td>'+tl(b)+'</td><td>'+pct(change(a,b))+'</td><td>'+f(au)+'</td><td>'+f(bu)+'</td></tr>');});
return header("YILLIK MAĞAZA PERFORMANSI","MAĞAZA DATASI · 2025 / 2026")+ '<section class="pdx-kpis">'+cards+'</section><section class="pdx-panel"><h2><i>▤</i> AYLIK CİRO VE KPI TAKİBİ</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Ay</th><th>2025 Ciro</th><th>2026 Hedef</th><th>2026 Gerçekleşen</th><th>LY Değişim</th><th>Fatura</th><th>Adet</th><th>UPT</th><th>CR</th></tr></thead><tbody>'+months.join("")+'</tbody></table></div></section><section class="pdx-panel" style="margin-top:12px"><h2><i>▦</i> DIVISION / GENDER SPLIT · KATEGORİ DAĞILIMI</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Division</th><th>2025 Ciro</th><th>2026 Ciro</th><th>Değişim</th><th>2025 Adet</th><th>2026 Adet</th></tr></thead><tbody>'+splits.join("")+'</tbody></table></div></section><p class="pdx-foot">Kaynak: Mağaza Datası.xlsx · 2025 yıllık / 2026 yıllık. Aralık 2026 gerçekleşmesi girilmediği için yıllık toplamlar mevcut gerçekleşen dönem üzerinden gösterilir.</p></div>';
}
function personnel(){
var s=sh("Uygulama Verileri.xlsx","Personel"),rows="";
for(var r=5;r<=11;r++){var name=cell(s,r,1);if(!name)continue;var target=n(s,r,2),actual=n(s,r,3);rows+='<tr><td><b>'+esc(name)+'</b></td><td>'+tl(target)+'</td><td>'+tl(actual)+'</td><td>'+(target&&actual!=null?"%"+f(actual/target*100,1):"—")+'</td><td>'+f(n(s,r,4))+'</td><td>'+f(n(s,r,5))+'</td><td>'+f(n(s,r,6),2)+'</td>'+[8,11,14].map(function(c){return '<td>'+tl(n(s,r,c))+'</td><td>'+f(n(s,r,c+1))+'</td><td>'+(n(s,r,c+2)==null?"—":"%"+f(n(s,r,c+2)*100,1))+'</td>';}).join("")+'</tr>';}
return header("PERSONEL PERFORMANSI","ARALIK 2026 · PERSONEL")+ '<section class="pdx-panel"><h2><i>♙</i> PERSONEL HEDEF / GERÇEKLEŞEN</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Personel</th><th>Hedef</th><th>Gerçekleşen</th><th>Hedef Gerç.</th><th>Fatura</th><th>Adet</th><th>UPT</th><th>FTW Ciro</th><th>FTW Adet</th><th>FTW Pay</th><th>APP Ciro</th><th>APP Adet</th><th>APP Pay</th><th>ACC Ciro</th><th>ACC Adet</th><th>ACC Pay</th></tr></thead><tbody>'+rows+'</tbody></table></div></section><p class="pdx-foot">Kaynak: Uygulama Verileri.xlsx · Personel</p></div>';
}
function monthly(){
var s=sh("Aylık Satış Verileri.xlsx","Sayfa1"),a=[];
if(!s)return header("AYLIK SATIŞ ANALİZİ","AYLIK SATIŞ VERİLERİ")+'<section class="pdx-panel"><h2>Aylık satış tablosu bulunamadı</h2><p>Beklenen kaynak: Aylık Satış Verileri.xlsx · Sayfa1</p></section>';
for(var r=3;r<=s.max_row;r++){var code=cell(s,r,4),name=cell(s,r,5);if(code==null||name==null)continue;a.push({gender:String(cell(s,r,1)||"Belirsiz"),cat:String(cell(s,r,2)||"Diğer"),bu:String(cell(s,r,3)||"Diğer"),code:String(code),name:String(name),qty:n(s,r,6)||0,amount:n(s,r,7)||0});}
var sum=function(k){return a.reduce(function(t,x){return t+x[k];},0);},rev=sum("amount"),qty=sum("qty"),sku=new Set(a.map(function(x){return x.code;})).size;
var group=function(k){var m={};a.forEach(function(x){var key=x[k];m[key]=m[key]||{name:key,amount:0,qty:0};m[key].amount+=x.amount;m[key].qty+=x.qty;});return Object.keys(m).map(function(k){return m[k];}).sort(function(x,y){return y.amount-x.amount;});};
var cat=group("cat"),gender=group("gender"),bu=group("bu"),top=a.slice().sort(function(x,y){return y.amount-x.amount;}).slice(0,10);
var tbl=function(arr){return '<div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Grup</th><th>Net Ciro</th><th>Adet</th><th>Ciro Payı</th></tr></thead><tbody>'+arr.map(function(x){return '<tr><td>'+esc(x.name)+'</td><td>'+tl(x.amount)+'</td><td>'+f(x.qty)+'</td><td>'+(rev?"%"+f(x.amount/rev*100,1):"—")+'</td></tr>';}).join("")+'</tbody></table></div>';};
var topTable='<div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>#</th><th>Stok Kodu</th><th>Ürün</th><th>Kategori</th><th>Business Unit</th><th>Adet</th><th>Net Ciro</th></tr></thead><tbody>'+top.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.cat)+'</td><td>'+esc(x.bu)+'</td><td>'+f(x.qty)+'</td><td>'+tl(x.amount)+'</td></tr>';}).join("")+'</tbody></table></div>';
var detail='<div class="pdx-toolbar"><input class="pdx-input" id="pdxMSearch" placeholder="Ürün adı veya stok kodu ara..." oninput="window.filterMonthlyData()"><select class="pdx-select" id="pdxMCat" onchange="window.filterMonthlyData()"><option value="">Tüm kategoriler</option>'+cat.map(function(x){return '<option>'+esc(x.name)+'</option>';}).join("")+'</select><select class="pdx-select" id="pdxMGen" onchange="window.filterMonthlyData()"><option value="">Tüm cinsiyetler</option>'+gender.map(function(x){return '<option>'+esc(x.name)+'</option>';}).join("")+'</select></div><div class="pdx-tablebox"><table class="pdx-table" id="pdxMTable"><thead><tr><th>Cinsiyet</th><th>PUMA Kategori</th><th>Business Unit</th><th>Stok Kodu</th><th>Stok Adı</th><th>Net Satış Adedi</th><th>Net Satış Tutarı (KDV Hariç)</th></tr></thead><tbody>'+a.map(function(x){return '<tr data-cat="'+esc(x.cat)+'" data-gen="'+esc(x.gender)+'" data-q="'+esc(norm(x.name+" "+x.code))+'"><td>'+esc(x.gender)+'</td><td>'+esc(x.cat)+'</td><td>'+esc(x.bu)+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.name)+'</td><td>'+f(x.qty)+'</td><td>'+tl(x.amount)+'</td></tr>';}).join("")+'</tbody></table></div>';
return header("AYLIK SATIŞ ANALİZİ","AYLIK SATIŞ VERİLERİ")+ '<section class="pdx-kpis"><article class="pdx-card"><span>NET CİRO</span><h2>'+tl(rev)+'</h2></article><article class="pdx-card"><span>NET SATIŞ ADEDİ</span><h2>'+f(qty)+'</h2></article><article class="pdx-card"><span>SKU SAYISI</span><h2>'+f(sku)+'</h2></article><article class="pdx-card"><span>ÜRÜN BAŞI ORT. TUTAR</span><h2>'+tl(qty?rev/qty:null)+'</h2></article></section><div class="pdx-grid"><section class="pdx-panel"><h2><i>▦</i> KATEGORİ DAĞILIMI</h2>'+tbl(cat)+'</section><section class="pdx-panel"><h2><i>♙</i> CİNSİYET DAĞILIMI</h2>'+tbl(gender)+'</section></div><section class="pdx-panel"><h2><i>▤</i> BUSINESS UNIT</h2>'+tbl(bu)+'</section><section class="pdx-panel" style="margin-top:12px"><h2><i>★</i> CİROYA GÖRE İLK 10 ÜRÜN</h2>'+topTable+'</section><section class="pdx-panel" style="margin-top:12px"><h2><i>⌕</i> ÜRÜN DETAY TABLOSU</h2>'+detail+'</section><p class="pdx-foot">Kaynak: Aylık Satış Verileri.xlsx · '+f(a.length)+' ürün satırı</p></div>';
}
window.filterMonthlyData=function(){var q=norm($("pdxMSearch")&&$("pdxMSearch").value||""),cat=$("pdxMCat")&&$("pdxMCat").value||"",gen=$("pdxMGen")&&$("pdxMGen").value||"";document.querySelectorAll("#pdxMTable tbody tr").forEach(function(tr){tr.style.display=(!q||tr.dataset.q.indexOf(q)>=0)&&(!cat||tr.dataset.cat===cat)&&(!gen||tr.dataset.gen===gen)?"":"none";});};
function stockView(){
if(!Array.isArray(stock)||!stock.length)return header("STOK ANALİZİ","STOK.xlsx · BEDEN BAZLI")+'<section class="pdx-panel"><h2>Stok verisi yüklenemedi</h2><p>Stok.xlsx dosyasından data.json üretilmesini kontrol edin.</p></section>';
var total=stock.reduce(function(t,x){return t+(Number(x.stock)||0);},0),codes=new Set(stock.map(function(x){return x.productCode;})).size,cats={},genders={},seasons={};
stock.forEach(function(x){var c=x.category||"Diğer",g=x.gender||"Belirsiz",s=x.season||"Belirsiz";cats[c]=(cats[c]||0)+(Number(x.stock)||0);genders[g]=(genders[g]||0)+(Number(x.stock)||0);seasons[s]=(seasons[s]||0)+(Number(x.stock)||0);});
var filtered=stock.filter(function(x){return (stockCat==="Tümü"||norm(x.category)===norm(stockCat))&&(!stockQ||norm(x.productName+" "+x.productCode+" "+x.barcode).indexOf(norm(stockQ))>=0);});
var categoryCards=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a];}).map(function(k){return '<article class="pdx-card"><span>'+esc(k)+'</span><h2>'+f(cats[k])+' adet</h2><small>%'+f(cats[k]/(total||1)*100,1)+' stok payı</small></article>';}).join("");
var dist=function(obj){return Object.keys(obj).sort(function(a,b){return obj[b]-obj[a];}).map(function(k){return '<tr><td>'+esc(k)+'</td><td>'+f(obj[k])+'</td><td>'+(total?"%"+f(obj[k]/total*100,1):"—")+'</td></tr>';}).join("");};
return header("STOK ANALİZİ","STOK.xlsx · BEDEN BAZLI")+ '<section class="pdx-kpis"><article class="pdx-card"><span>TOPLAM STOK</span><h2>'+f(total)+'</h2></article><article class="pdx-card"><span>BEDEN KAYDI</span><h2>'+f(stock.length)+'</h2></article><article class="pdx-card"><span>ÜRÜN KODU</span><h2>'+f(codes)+'</h2></article><article class="pdx-card"><span>KATEGORİ</span><h2>'+f(Object.keys(cats).length)+'</h2></article></section><section class="pdx-panel"><h2><i>▦</i> KATEGORİ STOK DAĞILIMI</h2><div class="pdx-kpis">'+categoryCards+'</div></section><div class="pdx-grid"><section class="pdx-panel"><h2><i>♙</i> CİNSİYET DAĞILIMI</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Cinsiyet</th><th>Stok</th><th>Pay</th></tr></thead><tbody>'+dist(genders)+'</tbody></table></div></section><section class="pdx-panel"><h2><i>◷</i> SEZON DAĞILIMI</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Sezon</th><th>Stok</th><th>Pay</th></tr></thead><tbody>'+dist(seasons)+'</tbody></table></div></section></div><section class="pdx-panel" style="margin-top:12px"><h2><i>⌕</i> ÜRÜN / BEDEN STOK TABLOSU</h2><div class="pdx-toolbar"><input class="pdx-input" placeholder="Ürün adı, kod veya barkod ara..." value="'+esc(stockQ)+'" oninput="window.setStockQuery(this.value)"><select class="pdx-select" onchange="window.setStockCategory(this.value)">'+["Tümü"].concat(Object.keys(cats)).map(function(x){return '<option '+(x===stockCat?"selected":"")+'>'+esc(x)+'</option>';}).join("")+'</select></div><p class="pdx-foot">'+f(filtered.length)+' / '+f(stock.length)+' beden kaydı</p><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Ürün Kodu</th><th>Ürün Adı</th><th>Kategori</th><th>Cinsiyet</th><th>Sezon</th><th>Beden</th><th>Stok</th></tr></thead><tbody>'+filtered.map(function(x){return '<tr data-q="'+esc(norm(x.productName+" "+x.productCode+" "+x.barcode))+'"><td>'+esc(x.productCode)+'</td><td>'+esc(x.productName)+'</td><td>'+esc(x.category)+'</td><td>'+esc(x.gender)+'</td><td>'+esc(x.season)+'</td><td>'+esc(x.size)+'</td><td>'+f(x.stock)+'</td></tr>';}).join("")+'</tbody></table></div></section><p class="pdx-foot">Kaynak: Stok.xlsx → data.json</p></div>';
}
function coachDashboard(){
var s=sh('Uygulama Verileri.xlsx','2025 2026 Karşılaştırma'),m=sh('Aylık Satış Verileri.xlsx','Sayfa1'),p=sh('Uygulama Verileri.xlsx','Personel');
if(!s||!m)return header('AKILLI MAĞAZA KOÇU','VERİ ANALİZİ')+'<section class="pdx-panel"><h2>Veri kaynağı bekleniyor</h2><p>GÜNCEL UYGULAMA TABLOLARI.xlsx dosyasını Excel Veri Merkezi üzerinden yükleyin.</p></section></div>';
var rev25=n(s,37,5),target26=n(s,37,4),rev26=n(s,37,6),inv25=n(s,37,9),upt25=n(s,37,21),cr25=n(s,37,25),rows=[],cats={},products={},qty=0,rev=0,staff=0;
for(var r=3;r<=m.max_row;r++){var code=cell(m,r,4),name=cell(m,r,5);if(code==null||name==null)continue;var q=n(m,r,6)||0,a=n(m,r,7)||0,c=String(cell(m,r,2)||'Diğer');qty+=q;rev+=a;cats[c]=(cats[c]||0)+a;var k=String(code);products[k]=products[k]||{code:k,name:String(name),cat:c,qty:0,amount:0};products[k].qty+=q;products[k].amount+=a;}
if(p)for(var z=5;z<=9;z++)if(n(p,z,3)!=null&&n(p,z,3)!==0)staff++;
var category=Object.keys(cats).map(function(k){return {name:k,amount:cats[k]};}).sort(function(a,b){return b.amount-a.amount;});
var top=Object.keys(products).map(function(k){return products[k];}).sort(function(a,b){return b.amount-a.amount;}).slice(0,8);
var missing=rev26==null||rev26===0;
var catRows=category.map(function(x){return '<tr><td>'+esc(x.name)+'</td><td>'+tl(x.amount)+'</td><td>%'+f(rev?x.amount/rev*100:0,1)+'</td></tr>';}).join('');
var topRows=top.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.cat)+'</td><td>'+f(x.qty)+'</td><td>'+tl(x.amount)+'</td></tr>';}).join('');
var actions=[['2026 KPI girişleri',missing?'2026 hedef ve gerçekleşen alanları boş. Hedef açığı, tempo ve performans önerisi hesaplanabilmesi için Genel Tablo sayfasına veri girin.':'2026 KPI verileri mevcut; hedef ve gerçekleşen farkları izlenebilir.'],['Personel koçluğu',staff?'Personel gerçekleşen verisi bulunan '+staff+' kayıt var.':'Personel tablosunda gerçekleşen değerleri henüz girilmemiş.'],['Haftalık takip','W48–W52 tablolarında hedef, ciro, fatura, adet ve trafik alanlarını doldurun.'],['Ürün karması',category.length?category[0].name+' kategorisi '+(rev?f(category[0].amount/rev*100,1):'0')+'% ciro payıyla ilk sırada.':'Kategori verisi bulunamadı.']];
return header('AKILLI MAĞAZA KOÇU','KPI · ÜRÜN KARMASI · AKSİYON')+'<section class="pdx-kpis"><article class="pdx-card"><span>2025 CİRO BAZI</span><h2>'+tl(rev25)+'</h2></article><article class="pdx-card"><span>2026 CİRO HEDEFİ</span><h2>'+tl(target26)+'</h2></article><article class="pdx-card"><span>2026 GERÇEKLEŞEN</span><h2>'+(missing?'Veri bekleniyor':tl(rev26))+'</h2></article><article class="pdx-card"><span>AYLIK SATIŞ KAYDI</span><h2>'+f(Object.keys(products).length)+' ürün kodu</h2></article></section><section class="pdx-panel"><h2><i>✦</i> MAĞAZA KOÇU · ÖNCELİKLİ AKSİYONLAR</h2><div class="pdx-insights">'+actions.map(function(x,i){return '<article class="pdx-insight"><b>0'+(i+1)+' · '+x[0]+'</b><p>'+x[1]+'</p></article>';}).join('')+'</div></section><div class="pdx-grid"><section class="pdx-panel"><h2><i>▦</i> KATEGORİ CİRO PAYI</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>Kategori</th><th>Net Ciro</th><th>Pay</th></tr></thead><tbody>'+catRows+'</tbody></table></div></section><section class="pdx-panel"><h2><i>♙</i> 2025 KPI REFERANSI</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>KPI</th><th>2025</th><th>2026</th></tr></thead><tbody><tr><td>Ciro</td><td>'+tl(rev25)+'</td><td>'+(missing?'Bekleniyor':tl(rev26))+'</td></tr><tr><td>Fatura</td><td>'+f(inv25)+'</td><td>Bekleniyor</td></tr><tr><td>UPT</td><td>'+f(upt25,2)+'</td><td>Bekleniyor</td></tr><tr><td>CR</td><td>'+(cr25==null?'—':'%'+f(cr25*100,1))+'</td><td>Bekleniyor</td></tr></tbody></table></div></section></div><section class="pdx-panel"><h2><i>★</i> CİROYA GÖRE İLK 8 ÜRÜN</h2><div class="pdx-tablebox"><table class="pdx-table"><thead><tr><th>#</th><th>Ürün Kodu</th><th>Ürün</th><th>Kategori</th><th>Adet</th><th>Net Ciro</th></tr></thead><tbody>'+topRows+'</tbody></table></div></section><p class="pdx-foot">Koç önerileri yalnızca Excel dosyasındaki mevcut değerlere dayanır. Boş 2026/personel alanları için veri üretilmez.</p></div>';
}
function workbookView(){
var publicFile="https://puma-smart-assistant.vercel.app/dashboard-workbook.xlsx";var src="https://view.officeapps.live.com/op/embed.aspx?src="+encodeURIComponent(publicFile);
return '<main class="pdx-dashboard" style="min-height:100dvh;background:#fff;color:#171717"><header style="position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:#111;color:#fff"><strong style="font-size:14px;letter-spacing:.6px">PUMA · EXCEL DASHBOARD</strong><button onclick="window.closeDataDashboard()" style="border:0;border-radius:8px;background:#d5001c;color:#fff;padding:10px 14px;font-weight:800">← ANA MENÜ</button></header><iframe title="Güncel Uygulama Tabloları Excel Dashboard" src="'+src+'" style="display:block;width:100%;height:calc(100dvh - 52px);min-height:600px;border:0;background:#fff" allowfullscreen></iframe></main>';
}
function render(){styles();referenceStyles();if(mode==="coach")coachStyles();var r=root();r.style.display="block";var views={overview:overview,kpi:overview,coach:coachDashboard,weekly:weekly,yearly:yearly,personnel:personnel,monthly:monthly,stock:stockView,workbook:workbookView};r.innerHTML=(views[mode]||overview)();}
async function load(){if(stock)return;var res=await fetch(BASE+"data.json?v="+Date.now(),{cache:"no-store"});if(!res.ok)throw Error("Stok verisi yüklenemedi.");stock=await res.json();}
window.setReferenceMetric=function(v){refMetric=v;render();};
window.setCoach=function(v){coach=!!v;render();};
window.setStockQuery=function(v){stockQ=v;var count=0;document.querySelectorAll("#dataDashboardArea .pdx-tablebox tbody tr[data-q]").forEach(function(tr){var show=tr.dataset.q.indexOf(norm(v))>=0;tr.style.display=show?"":"none";if(show)count++;});var meta=document.querySelector("#dataDashboardArea .pdx-panel .pdx-foot");if(meta)meta.textContent=f(count)+" / "+f(stock.length)+" beden kaydı";};
window.setStockCategory=function(v){stockCat=v;render();};
async function ensureXLSX(){
 if(window.XLSX)return;
 var urls=["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"];
 for(var i=0;i<urls.length;i++){
  try{await new Promise(function(resolve,reject){var script=document.createElement("script");script.src=urls[i];script.onload=resolve;script.onerror=function(){script.remove();reject(Error("CDN yüklenemedi"));};document.head.appendChild(script);});if(window.XLSX)return;}catch(e){}
 }
 throw Error("Excel okuma kütüphanesi iki kaynaktan da yüklenemedi. İnternet/CDN erişimini kontrol edin.");
}
async function fetchWorkbook(){
 var urls=[BASE+encodeURIComponent("GÜNCEL UYGULAMA TABLOLARI.xlsx")+"?v="+Date.now(),"https://github.com/dagitmacmustafaberaat-create/puma-smart-assistant/raw/refs/heads/main/G%C3%9CNCEL%20UYGULAMA%20TABLOLARI.xlsx?raw=1"];
 var lastError=null;
 for(var i=0;i<urls.length;i++){
  try{var response=await fetch(urls[i],{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);var buffer=await response.arrayBuffer();if(buffer&&buffer.byteLength>100)return buffer;throw Error("Dosya boş döndü");}catch(e){lastError=e;}
 }
 throw Error("GitHub'daki GÜNCEL UYGULAMA TABLOLARI.xlsx indirilemedi: "+(lastError?lastError.message:"Bilinmeyen ağ hatası"));
}
async function loadDashboardSources(){
 await ensureXLSX();
 var buffer=await fetchWorkbook();
 var book=window.XLSX.read(buffer,{type:"array",cellDates:true});
 var sheets=book.SheetNames.map(function(sheetName){
  var matrix=window.XLSX.utils.sheet_to_json(book.Sheets[sheetName],{header:1,defval:null,raw:true});
  var cleanName=String(sheetName).trim(),normalized=keyName(cleanName);
  var alias=normalized==="20252026geneltablo"?"2025 2026 Karşılaştırma":normalized==="ayliksatisverileri"?"Sayfa1":cleanName;
  return {name:alias,originalName:cleanName,max_row:matrix.length,rows:matrix.map(function(row,index){return {row:index+1,cells:row.map(function(value,column){return {column:column+1,value:value instanceof Date?(value.getFullYear()+"-"+String(value.getMonth()+1).padStart(2,"0")+"-"+String(value.getDate()).padStart(2,"0")):value};}).filter(function(cell){return cell.value!==null&&cell.value!=="";})};})};
 });
 var required=["2025 2026 Karşılaştırma","Personel","Haftalık Karşılaştırma","Sayfa1"],found=sheets.map(function(x){return keyName(x.name);});
 var missing=required.filter(function(x){return found.indexOf(keyName(x))<0;});
 if(missing.length)throw Error("GitHub Excel dosyası açıldı fakat şu sayfalar bulunamadı: "+missing.join(", ")+". Dosyadaki sayfalar: "+book.SheetNames.join(" | "));
 data={sources:[{source:"Uygulama Verileri.xlsx",sheets:sheets.filter(function(x){return ["2025 2026 Karşılaştırma","Personel","Haftalık Karşılaştırma"].indexOf(x.name)>=0;})},{source:"Aylık Satış Verileri.xlsx",sheets:sheets.filter(function(x){return x.name==="Sayfa1";})}]};
 return data;
}
window.reloadDataDashboardSources=async function(){data=null;stock=null;await loadDashboardSources();var area=$("dataDashboardArea");if(area&&area.style.display!=="none"&&area.innerHTML.indexOf("Veriler yükleniyor")<0)render();return data.sources.map(function(s){return {source:s.source,sheets:s.sheets.map(function(x){return {name:x.name,rows:x.max_row,originalName:x.originalName};})};});};
window.showDataDashboard=async function(which){mode=which||"overview";window.__activeDataDashboard=mode;hidePages();var r=root();r.style.display="block";document.body.classList.add("app-module-open");var nav=$("appSideNav");if(nav){nav.classList.add("is-hidden");nav.style.setProperty("display","none","important");}r.innerHTML='<div style="padding:24px;text-align:center;color:#222">Veriler yükleniyor…</div>';try{if(mode==="stock"){await load();}else if(mode==="kpi"||mode==="overview"||mode==="coach"){await loadDashboardSources();if(mode==="coach"){try{await load();}catch(e){console.warn("Stok kaynağı yüklenemedi",e);}}}else if(mode!=="workbook"){await loadDashboardSources();}render();}catch(e){r.innerHTML='<div style="padding:25px;color:#222;background:#fff">Veri yüklenemedi: '+esc(e.message)+'</div>';console.error(e);}};
window.closeDataDashboard=function(){var r=$("dataDashboardArea");if(r)r.style.display="none";if(window.showMainMenu)window.showMainMenu();else if($("mainMenu"))$("mainMenu").style.display="block";};

/* Premium nine-section Store Performance Intelligence dashboard */
function piPremiumStyles(){
 if($("piPremiumStyles"))return;
 var s=document.createElement("style");s.id="piPremiumStyles";
 s.textContent=`
 #dataDashboardArea{background:#070809!important;color:#fff!important;padding:0 0 36px!important;font-family:Arial,sans-serif!important}
 #dataDashboardArea .pi-wrap{max-width:1500px;margin:auto;padding:18px clamp(10px,2vw,28px)}
 #dataDashboardArea .pi-hero{position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:end;gap:15px;padding:26px;border:1px solid #333;border-bottom:4px solid #d5001c;border-radius:16px;background:radial-gradient(ellipse at 85% 15%,#d5001c44,transparent 35%),linear-gradient(120deg,#191b1e,#08090a);box-shadow:0 16px 40px #0008}
 #dataDashboardArea .pi-hero:after{content:"PUMA";position:absolute;right:16px;top:-25px;color:#ffffff09;font-size:clamp(90px,15vw,180px);font-weight:1000;font-style:italic;letter-spacing:-12px}
 #dataDashboardArea .pi-eyebrow{color:#ff4057;font-size:10px;font-weight:900;letter-spacing:2.5px}
 #dataDashboardArea .pi-hero h1{position:relative;z-index:1;margin:8px 0 3px;color:#fff;font-size:clamp(25px,4vw,42px);font-weight:950}
 #dataDashboardArea .pi-hero p{margin:0;color:#aaa;font-size:10px;letter-spacing:1px}
 #dataDashboardArea .pi-live{position:relative;z-index:1;padding:8px 11px;border:1px solid #54212a;border-radius:99px;background:#240d12;color:#ff6678;font-size:9px;font-weight:900;white-space:nowrap}
 #dataDashboardArea .pi-live:before{content:"●";margin-right:7px;color:#e31b35}
 #dataDashboardArea .pi-periods{display:flex;gap:7px;flex-wrap:wrap;margin:13px 0}
 #dataDashboardArea .pi-periods button{border:1px solid #383838;border-radius:7px;padding:9px 16px;background:#151719;color:#aaa;font-size:10px;font-weight:900}
 #dataDashboardArea .pi-periods button.active{background:#d5001c;border-color:#d5001c;color:white}
 #dataDashboardArea .pi-sec{display:flex;justify-content:space-between;align-items:end;gap:10px;margin:23px 0 11px}
 #dataDashboardArea .pi-sec b{color:#fff;font-size:14px;letter-spacing:.8px}
 #dataDashboardArea .pi-sec em{color:#e31b35;font-style:normal;margin-right:8px}
 #dataDashboardArea .pi-sec small{color:#777;font-size:9px}
 #dataDashboardArea .pi-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
 #dataDashboardArea .pi-card{position:relative;overflow:hidden;padding:15px;border:1px solid #303236;border-radius:11px;background:linear-gradient(145deg,#191b1e,#0d0e10);min-width:0}
 #dataDashboardArea .pi-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#d5001c}
 #dataDashboardArea .pi-card small{display:block;color:#aaa;font-size:9px;font-weight:900;letter-spacing:1px}
 #dataDashboardArea .pi-card strong{display:block;margin:8px 0 5px;color:#fff;font-size:clamp(19px,2vw,29px);font-weight:950;white-space:nowrap}
 #dataDashboardArea .pi-card span{color:#888;font-size:9px}
 #dataDashboardArea .pi-delta{display:inline-block;margin-top:9px;padding:5px 8px;border-radius:5px;background:#292b2e;color:#aaa;font-size:9px;font-weight:900}
 #dataDashboardArea .pi-up{background:#103522;color:#6ce49c}.pi-down{background:#3b1119;color:#ff7888}
 #dataDashboardArea .pi-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:11px}
 #dataDashboardArea .pi-panel{min-width:0;padding:15px;border:1px solid #303236;border-radius:11px;background:linear-gradient(145deg,#17191b,#0d0e10)}
 #dataDashboardArea .pi-panel h3{margin:0 0 12px;color:#eee;font-size:11px;letter-spacing:.7px}
 #dataDashboardArea .pi-panel h3 i{color:#e31b35;font-style:normal;margin-right:7px}
 #dataDashboardArea .pi-table-wrap{overflow:auto;border:1px solid #303236;border-radius:8px}
 #dataDashboardArea .pi-table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:10px}
 #dataDashboardArea .pi-table th{padding:9px;background:#26282b;color:#fff;text-align:left;font-size:9px}
 #dataDashboardArea .pi-table td{padding:8px 9px;border-top:1px solid #292b2e;color:#ddd}
 #dataDashboardArea .pi-table tr:nth-child(even) td{background:#111315}
 #dataDashboardArea .pi-bars{display:grid;gap:11px}
 #dataDashboardArea .pi-bar{display:grid;grid-template-columns:minmax(75px,1fr) 2fr 55px;align-items:center;gap:9px;color:#bbb;font-size:9px}
 #dataDashboardArea .pi-track{height:8px;border-radius:20px;background:#303236;overflow:hidden}
 #dataDashboardArea .pi-fill{height:100%;border-radius:20px;background:linear-gradient(90deg,#8d0017,#f32643)}
 #dataDashboardArea .pi-donuts{display:flex;align-items:center;gap:15px;flex-wrap:wrap}
 #dataDashboardArea .pi-donut{width:132px;height:132px;flex:0 0 132px;border-radius:50%;position:relative}
 #dataDashboardArea .pi-donut:after{content:"";position:absolute;inset:25px;border-radius:50%;background:#111315}
 #dataDashboardArea .pi-donut-center{position:absolute;z-index:1;inset:0;display:grid;place-content:center;text-align:center;color:#fff;font-weight:900;font-size:13px}
 #dataDashboardArea .pi-donut-center small{color:#888;font-size:8px}
 #dataDashboardArea .pi-legend{flex:1;min-width:130px}
 #dataDashboardArea .pi-legend div{display:flex;justify-content:space-between;gap:8px;margin:7px 0;color:#bbb;font-size:9px}
 #dataDashboardArea .pi-gauges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #dataDashboardArea .pi-gauge{display:grid;justify-items:center;gap:6px;padding:11px 4px;border-radius:8px;background:#101214}
 #dataDashboardArea .pi-ring{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(#e31b35 calc(var(--v)*1%),#333 0)}
 #dataDashboardArea .pi-ring:before{content:"";position:absolute;inset:7px;border-radius:50%;background:#101214}
 #dataDashboardArea .pi-ring b{position:relative;color:#fff;font-size:13px}
 #dataDashboardArea .pi-gauge strong{color:#ddd;font-size:9px}
 #dataDashboardArea .pi-gauge small{color:#888;font-size:8px}
 #dataDashboardArea .pi-insights{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
 #dataDashboardArea .pi-insight{padding:13px;border:1px solid #393034;border-top:3px solid #d5001c;border-radius:9px;background:#171416}
 #dataDashboardArea .pi-insight b{color:#ff5c70;font-size:9px;letter-spacing:1px}
 #dataDashboardArea .pi-insight strong{display:block;margin:8px 0;color:#fff;font-size:15px}
 #dataDashboardArea .pi-insight p{margin:0;color:#aaa;font-size:10px;line-height:1.5}
 #dataDashboardArea .pi-note{margin-top:14px;padding:11px;border:1px solid #3d292e;border-radius:8px;background:#170e11;color:#c7b9bc;font-size:9px}
 @media(max-width:850px){#dataDashboardArea .pi-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#dataDashboardArea .pi-grid{grid-template-columns:1fr}#dataDashboardArea .pi-insights{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:560px){#dataDashboardArea .pi-wrap{padding:9px}#dataDashboardArea .pi-hero{padding:19px 15px;align-items:flex-start;flex-direction:column}#dataDashboardArea .pi-periods button{flex:1;padding:10px 7px}#dataDashboardArea .pi-card{padding:11px}#dataDashboardArea .pi-card strong{font-size:19px}#dataDashboardArea .pi-panel{padding:10px}#dataDashboardArea .pi-insights{grid-template-columns:1fr}#dataDashboardArea .pi-ring{width:66px;height:66px}}

 /* KPI DASHBOARD REDESIGN · executive presentation */
 #dataDashboardArea .pi-wrap{max-width:1600px;padding:20px clamp(12px,2.4vw,36px) 48px}
 #dataDashboardArea .pi-back{display:inline-flex;align-items:center;gap:8px;margin:0 0 14px;padding:11px 16px;border:1px solid #444;border-left:3px solid #d5001c;border-radius:3px;background:#111;color:#fff;font:800 11px Arial,sans-serif;letter-spacing:1px;cursor:pointer}
 #dataDashboardArea .pi-back:hover{background:#d5001c;border-color:#d5001c}
 #dataDashboardArea .pi-hero{min-height:166px;padding:30px 34px;border:1px solid #292929;border-bottom:5px solid #d5001c;border-radius:4px;background:linear-gradient(105deg,#050505 0%,#101010 58%,#24070c 100%);box-shadow:0 18px 45px #0009}
 #dataDashboardArea .pi-hero:after{right:28px;top:-44px;color:#ffffff0b;font-size:clamp(120px,19vw,230px);letter-spacing:-16px}
 #dataDashboardArea .pi-eyebrow{color:#d5001c;font-size:11px;letter-spacing:3px}
 #dataDashboardArea .pi-hero h1{font-size:clamp(30px,4.6vw,54px);letter-spacing:-1.6px}
 #dataDashboardArea .pi-hero p{color:#fff;font-size:11px;font-weight:700;letter-spacing:1.4px}
 #dataDashboardArea .pi-live{border-color:#555;background:#111;color:#fff}
 #dataDashboardArea .pi-live:before{color:#d5001c}
 #dataDashboardArea .pi-periods{padding:0 0 12px;border-bottom:1px solid #333}
 #dataDashboardArea .pi-periods button{min-width:100px;border-radius:2px;background:#111;color:#fff;border:1px solid #333;letter-spacing:1px}
 #dataDashboardArea .pi-periods button.active{background:#d5001c;border-color:#d5001c;color:#fff}
 #dataDashboardArea .pi-sec{margin:30px 0 13px;padding:0 0 9px;border-bottom:1px solid #383838;align-items:center}
 #dataDashboardArea .pi-sec b{color:#d5001c;font-size:15px;font-weight:950;letter-spacing:1.1px}
 #dataDashboardArea .pi-sec em{color:#fff;font-size:11px}
 #dataDashboardArea .pi-sec small{color:#fff;font-size:10px}
 #dataDashboardArea .pi-kpis{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
 #dataDashboardArea .pi-card{min-height:132px;padding:17px 18px;border:1px solid #333;border-radius:3px;background:#101010;box-shadow:inset 0 3px 0 #d5001c}
 #dataDashboardArea .pi-card:before{display:none}
 #dataDashboardArea .pi-card small{color:#fff;font-size:10px;letter-spacing:1.2px}
 #dataDashboardArea .pi-card strong{margin:13px 0 8px;font-size:clamp(20px,2.1vw,30px);color:#fff}
 #dataDashboardArea .pi-card span{color:#fff;font-size:10px}
 #dataDashboardArea .pi-delta{border:1px solid #444;border-radius:2px;background:#181818;color:#fff}
 #dataDashboardArea .pi-up,#dataDashboardArea .pi-down{background:#181818;color:#fff;border-color:#555}
 #dataDashboardArea .pi-panel{padding:18px;border:1px solid #333;border-radius:3px;background:#0d0d0d}
 #dataDashboardArea .pi-panel h3{padding-bottom:10px;border-bottom:1px solid #333;color:#d5001c;font-size:12px;letter-spacing:1px}
 #dataDashboardArea .pi-panel h3 i{color:#fff}
 #dataDashboardArea .pi-table-wrap{border-color:#333;border-radius:2px}
 #dataDashboardArea .pi-table{font-size:11px}
 #dataDashboardArea .pi-table th{padding:11px 10px;background:#1c1c1c;color:#fff;border-bottom:2px solid #d5001c;font-size:10px}
 #dataDashboardArea .pi-table td{padding:10px;color:#fff;border-top:1px solid #292929}
 #dataDashboardArea .pi-table tr:nth-child(even) td{background:#151515}
 #dataDashboardArea .pi-bars{gap:14px}
 #dataDashboardArea .pi-bar{grid-template-columns:minmax(85px,1fr) 2.2fr 72px;color:#fff;font-size:10px}
 #dataDashboardArea .pi-track{height:10px;background:#292929;border-radius:0}
 #dataDashboardArea .pi-fill{border-radius:0;background:#d5001c}
 #dataDashboardArea .pi-legend div{color:#fff;font-size:10px}
 #dataDashboardArea .pi-donut-center{color:#fff}
 #dataDashboardArea .pi-gauge{background:#151515;border:1px solid #333;border-radius:2px}
 #dataDashboardArea .pi-gauge strong,#dataDashboardArea .pi-gauge small{color:#fff}
 #dataDashboardArea .pi-insight{padding:16px;border:1px solid #333;border-top:3px solid #d5001c;border-radius:2px;background:#111}
 #dataDashboardArea .pi-insight b{color:#d5001c}
 #dataDashboardArea .pi-insight strong,#dataDashboardArea .pi-insight p{color:#fff}
 #dataDashboardArea .pi-note{border-color:#444;border-radius:2px;background:#111;color:#fff}
 @media(max-width:850px){#dataDashboardArea .pi-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:560px){
  #dataDashboardArea .pi-wrap{padding:9px 9px 30px}
  #dataDashboardArea .pi-hero{min-height:145px;padding:22px 17px;border-radius:2px}
  #dataDashboardArea .pi-hero h1{font-size:30px;letter-spacing:-.8px}
  #dataDashboardArea .pi-hero:after{right:8px;top:-12px;font-size:100px}
  #dataDashboardArea .pi-sec{margin:24px 0 10px;align-items:flex-start;flex-direction:column;gap:4px}
  #dataDashboardArea .pi-sec b{font-size:13px}
  #dataDashboardArea .pi-sec small{font-size:9px}
  #dataDashboardArea .pi-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  #dataDashboardArea .pi-card{min-height:116px;padding:12px 10px}
  #dataDashboardArea .pi-card small{font-size:9px}
  #dataDashboardArea .pi-card strong{font-size:17px;white-space:normal;overflow-wrap:anywhere}
  #dataDashboardArea .pi-card span{font-size:8px;line-height:1.4}
  #dataDashboardArea .pi-panel{padding:10px}
  #dataDashboardArea .pi-table{font-size:9px}
  #dataDashboardArea .pi-table th,#dataDashboardArea .pi-table td{padding:8px 7px}
  #dataDashboardArea .pi-bars{gap:12px}
  #dataDashboardArea .pi-bar{grid-template-columns:65px minmax(55px,1fr) 58px;gap:6px;font-size:9px}
  #dataDashboardArea .pi-gauges{gap:5px}
  #dataDashboardArea .pi-ring{width:62px;height:62px}
  #dataDashboardArea .pi-ring b{font-size:11px}
 }
 @media(max-width:360px){#dataDashboardArea .pi-kpis{grid-template-columns:1fr}#dataDashboardArea .pi-card{min-height:0}}

 `;
 document.head.appendChild(s);
}
function piV(v,t){if(v==null)return "—";if(t==="tl")return tl(v);if(t==="pct")return "%"+f(v*100,1);if(t==="ratio")return f(v,2);return f(v);}
function piCh(a,b){return a==null||b==null||!a?null:(b-a)/Math.abs(a)*100;}
function piMetricCard(label,a,b,t){var d=piCh(a,b);return '<article class="pi-card"><small>'+label+'</small><strong>'+piV(b,t)+'</strong><span>2025 · '+piV(a,t)+'　 /　 2026 ACTUAL</span><br><b class="pi-delta '+(d==null?'':d>=0?'pi-up':'pi-down')+'">'+(d==null?'DEĞİŞİM —':(d>=0?'▲ ':'▼ ')+pct(d))+'</b></article>';}
function piTbl(h,rows){return '<div class="pi-table-wrap"><table class="pi-table"><thead><tr>'+h.map(function(x){return '<th>'+x+'</th>';}).join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';}
function piSec(n,t,sub){return '<div class="pi-sec" id="pi-sec-'+n+'"><b><em>'+n+' /</em> '+t+'</b><small>'+sub+'</small></div>';}
function piDonut(items,total){var colors=['#d5001c','#f04b60','#85888d','#c3c5c8','#74202d','#4a4c50'];var p=0,parts=items.map(function(x,i){var q=total?x.v/total*100:0,a=p;p+=q;return colors[i%colors.length]+' '+a+'% '+p+'%';});return '<div class="pi-donuts"><div class="pi-donut" style="background:conic-gradient('+parts.join(',')+')"><div class="pi-donut-center">'+tl(total)+'<small>NET CİRO</small></div></div><div class="pi-legend">'+items.slice(0,7).map(function(x,i){return '<div><span><i style="display:inline-block;width:7px;height:7px;background:'+colors[i%colors.length]+';margin-right:6px"></i>'+esc(x.n)+'</span><b>%'+f(total?x.v/total*100:0,1)+'</b></div>';}).join('')+'</div></div>';}
function piGauge(label,v){var x=v==null?0:Math.max(0,Math.min(100,v));return '<div class="pi-gauge"><div class="pi-ring" style="--v:'+x+'"><b>'+(v==null?'—':f(v,0)+'%')+'</b></div><strong>'+label+'</strong><small>LY / TARGET INDEX</small></div>';}
function piView(coach){
 piPremiumStyles();
 var s=sh("Uygulama Verileri.xlsx","2025 2026 Karşılaştırma"),m=sh("Aylık Satış Verileri.xlsx","Sayfa1"),p=sh("Uygulama Verileri.xlsx","Personel");
 if(!s)return '<div class="pi-wrap">Karşılaştırma tablosu bulunamadı.</div>';
 // Compare cumulative data through the latest populated 2026 calendar day, never the full-month total row.
 var lastDay=0;
 for(var rr=5;rr<=35;rr++){
  var has26=[4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,39,41,43,45,47,49,51,53,55,57,59,61].some(function(c){return n(s,rr,c)!=null;});
  if(cell(s,rr,1)&&has26)lastDay=rr;
 }
 if(!lastDay){for(var rr=5;rr<=35;rr++)if(cell(s,rr,1))lastDay=rr;}
 var sumCol=function(c){var z=0,found=false;for(var rr=5;rr<=(lastDay||4);rr++){var q=n(s,rr,c);if(q!=null){z+=q;found=true;}}return found?z:null;};
 var totalMetric=function(col){
  var revenue=sumCol(col===5||col===6?col:col===29?5:6);
  var invoices=sumCol(col===9||col===10?col:col===21?9:10);
  var units=sumCol(col===13||col===14?col:col===33?13:14);
  var traffic=sumCol(col===17||col===18?col:col===25?17:18);
  if([3,4,5,6,9,10,13,14,17,18].indexOf(col)>=0)return sumCol(col);
  if(col===21||col===22)return invoices&&units!=null?units/invoices:null;
  if(col===25||col===26)return traffic&&invoices!=null?invoices/traffic:null;
  if(col===29||col===30)return invoices&&revenue!=null?revenue/invoices:null;
  if(col===33||col===34)return units&&revenue!=null?revenue/units:null;
  return sumCol(col);
 };
 var k=[["CİRO",5,6,"tl"],["FATURA",9,10,"num"],["ÜRÜN",13,14,"num"],["TRAFİK",17,18,"num"],["UPT",21,22,"ratio"],["CR",25,26,"pct"],["ATV",29,30,"tl"],["ASP",33,34,"tl"]].map(function(x){return {name:x[0],a:totalMetric(x[1]),b:totalMetric(x[2]),type:x[3]};});
 var target=sumCol(4),rev25=sumCol(5),rev26=sumCol(6),att=target&&rev26!=null?rev26/target*100:null;
 var cats=[["FTW",38,39,42,43],["APP",46,47,50,51],["ACC",54,55,58,59]].map(function(x){var aa=sumCol(x[1]),bb=sumCol(x[2]);return {name:x[0],a:aa,b:bb,qty:sumCol(x[4]),delta:piCh(aa,bb)};});
 var rows=[],gender={},bu={},products={},total=0,stockTotal=Array.isArray(stock)?stock.reduce(function(t,x){return t+(Number(x.stock)||0);},0):null,stockCats={};
 if(m)for(var r=3;r<=m.max_row;r++){var code=cell(m,r,4),name=cell(m,r,5);if(code==null||name==null)continue;var g=String(cell(m,r,1)||"Belirsiz"),c=String(cell(m,r,2)||"Diğer"),b=String(cell(m,r,3)||"Diğer"),q=n(m,r,6)||0,a=n(m,r,7)||0;total+=a;gender[g]=(gender[g]||0)+a;bu[b]=(bu[b]||0)+a;products[code]=products[code]||{code:code,name:name,cat:c,qty:0,amount:0};products[code].qty+=q;products[code].amount+=a;}
 if(Array.isArray(stock))stock.forEach(function(x){var c=x.category||"Diğer";stockCats[c]=(stockCats[c]||0)+(Number(x.stock)||0);});
 var groupList=Object.keys(bu).map(function(x){return {n:x,v:bu[x]};}).sort(function(a,b){return b.v-a.v;}),genderList=Object.keys(gender).map(function(x){return {n:x,v:gender[x]};}).sort(function(a,b){return b.v-a.v;});
 var prod=Object.keys(products).map(function(x){return products[x];}).sort(function(a,b){return b.amount-a.amount;}),topRows=prod.slice(0,10).map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.cat)+'</td><td>'+f(x.qty)+'</td><td>'+tl(x.amount)+'</td></tr>';});
 var staff=[];if(p)for(var z=5;z<=Math.min(9,p.max_row);z++){var nm=cell(p,z,1)||cell(p,z,2)||("Personel "+(z-4));var rev=n(p,z,3),inv=n(p,z,4),qty=n(p,z,5);if(rev!=null||inv!=null||qty!=null)staff.push('<tr><td>'+esc(nm)+'</td><td>'+tl(rev)+'</td><td>'+f(inv)+'</td><td>'+f(qty)+'</td><td>'+(inv&&qty!=null?f(qty/inv,2):"—")+'</td></tr>');}
 var stockRows=Object.keys(stockCats).map(function(x){return '<tr><td>'+esc(x)+'</td><td>'+f(stockCats[x])+'</td><td>%'+f(stockTotal?stockCats[x]/stockTotal*100:0,1)+'</td></tr>';});
 var catRows=cats.map(function(x){return '<tr><td><b>'+x.name+'</b></td><td>'+tl(x.b)+'</td><td>'+tl(x.a)+'</td><td>%'+f(cats.reduce(function(t,y){return t+(y.b||0);},0)?x.b/cats.reduce(function(t,y){return t+(y.b||0);},0)*100:0,1)+'</td><td>'+(x.delta==null?'—':pct(x.delta))+'</td><td>'+f(x.qty)+'</td></tr>';});
 var insight=function(title,value,desc){return '<article class="pi-insight"><b>'+title+'</b><strong>'+esc(value||"—")+'</strong><p>'+desc+'</p></article>';};
 var daily=[];for(var d=5;d<=35;d++){var dt=cell(s,d,1),a=n(s,d,5),b=n(s,d,6);if(dt)daily.push({day:String(dt).slice(8,10),a:a,b:b});}
 var max=Math.max(1,...daily.map(function(x){return Math.max(x.a||0,x.b||0);}));
 var bars=daily.map(function(x){return '<div class="pi-bar"><span>'+x.day+'</span><div class="pi-track"><div class="pi-fill" style="width:'+Math.max(0,(x.b||0)/max*100)+'%"></div></div><b>'+tl(x.b)+'</b></div>';}).join('');
 var insights=insight("EN GÜÇLÜ KPI",k.filter(function(x){return x.a!=null&&x.b!=null;}).sort(function(a,b){return piCh(b.a,b.b)-piCh(a.a,a.b);})[0]?.name,"Yıllık KPI değişiminde en yüksek artış.")+insight("EN ZAYIF KPI",k.filter(function(x){return x.a!=null&&x.b!=null;}).sort(function(a,b){return piCh(a.a,a.b)-piCh(b.a,b.b);})[0]?.name,"Yıllık KPI değişiminde en yüksek gerileme.")+insight("EN ÇOK BÜYÜYEN KATEGORİ",cats.slice().sort(function(a,b){return (b.delta||-999)-(a.delta||-999);})[0]?.name,"Kategori ciro büyümesi.")+insight("SATIŞ KARMASI",groupList[0]?.n,"En yüksek ciro katkısı sağlayan ürün grubu.")+insight("TOPLAM STOK",stockTotal==null?"—":f(stockTotal)+" ADET","GitHub stok kaynağından okunan toplam.")+insight("FORECAST","—","Dönem sonu tahmini için kalan gün ve günlük hedef temposu gerekir.");
 var html='<div class="pi-wrap"><button class="pi-back" type="button" onclick="window.closeDataDashboard()">← ANA MENÜ</button><header class="pi-hero"><div><div class="pi-eyebrow">PUMA · BUYAKA / INTELLIGENCE CENTER 2026</div><h1>STORE PERFORMANCE</h1><p>MAĞAZA PERFORMANS ANALİZİ · '+(coach?"EXECUTIVE COACH":"LIVE KPI DASHBOARD")+'</p></div><div class="pi-live">DATA CONNECTED</div></header><nav class="pi-periods"><button class="active" type="button">GÜN GÜN</button><button type="button" disabled>AYLIK</button><button type="button" disabled>HAFTALIK</button><button type="button" disabled>GÜNLÜK</button></nav><div class="pi-note" style="margin-top:8px"><b>KARŞILAŞTIRMA DÖNEMİ</b> · Her iki yıl için ayın ilk gününden aynı son veri gününe kadar kümülatif</div>';
 if(coach){
 html+=piSec("01","EXECUTIVE INSIGHTS","Otomatik yönetici değerlendirmesi")+'<div class="pi-insights">'+insights+'</div>';
 html+=piSec("02","KPI PERFORMANCE","Hedef / gerçekleşen / LY")+'<div class="pi-kpis">'+k.map(function(x){return piMetricCard(x.name,x.a,x.b,x.type);}).join('')+'</div>';
 html+=piSec("03","COACHING PRIORITIES","Öncelikli performans alanları")+'<div class="pi-grid"><article class="pi-panel"><h3><i>↗</i> KPI DEĞİŞİM GÖSTERGELERİ</h3><div class="pi-bars">'+k.map(function(x){var d=piCh(x.a,x.b);return '<div class="pi-bar"><span>'+x.name+'</span><div class="pi-track"><div class="pi-fill" style="width:'+Math.min(100,Math.abs(d||0))+'%"></div></div><b>'+(d==null?'—':pct(d))+'</b></div>';}).join('')+'</div></article><article class="pi-panel"><h3><i>◎</i> HEDEF VE LY GÖSTERGELERİ</h3><div class="pi-gauges"><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,att||0))+'"><b>'+(att==null?'—':f(att,0)+'%')+'</b></div><strong>CİRO HEDEFİ</strong></div><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,100+(piCh(k[4].a,k[4].b)||0)))+'"><b>'+(k[4].a==null?'—':f(100+(piCh(k[4].a,k[4].b)||0),0)+'%')+'</b></div><strong>UPT LY INDEX</strong></div><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,100+(piCh(k[5].a,k[5].b)||0)))+'"><b>'+(k[5].a==null?'—':f(100+(piCh(k[5].a,k[5].b)||0),0)+'%')+'</b></div><strong>CR LY INDEX</strong></div></div></article></div>';
 }else{
 html+=piSec("01","GENEL PERFORMANS","2026 veri girilen son güne kadar · 2025 aynı gün aralığı")+'<div class="pi-kpis">'+piMetricCard("TOPLAM CİRO",rev25,rev26,"tl")+piMetricCard("HEDEF GERÇEKLEŞME",target&&rev25!=null?rev25/target:null,target&&rev26!=null?rev26/target:null,"pct")+piMetricCard("GEÇEN YIL CİRO",rev25,rev26,"tl")+piMetricCard("FORECAST",null,null,"tl")+'</div>';
 html+=piSec("02","KPI PERFORMANCE","Aynı gün aralığı · kümülatif hedef / gerçekleşen / LY değişimi")+'<div class="pi-kpis">'+k.map(function(x){return piMetricCard(x.name,x.a,x.b,x.type);}).join('')+'</div><div class="pi-grid" style="margin-top:11px"><article class="pi-panel"><h3><i>◎</i> PERFORMANS GÖSTERGELERİ</h3><div class="pi-gauges"><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,att||0))+'"><b>'+(att==null?'—':f(att,0)+'%')+'</b></div><strong>CİRO HEDEFİ</strong></div><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,100+(piCh(k[4].a,k[4].b)||0)))+'"><b>'+(k[4].a==null?'—':f(100+(piCh(k[4].a,k[4].b)||0),0)+'%')+'</b></div><strong>UPT LY INDEX</strong></div><div class="pi-gauge"><div class="pi-ring" style="--v:'+Math.min(100,Math.max(0,100+(piCh(k[5].a,k[5].b)||0)))+'"><b>'+(k[5].a==null?'—':f(100+(piCh(k[5].a,k[5].b)||0),0)+'%')+'</b></div><strong>CR LY INDEX</strong></div></div></article><article class="pi-panel"><h3><i>↗</i> KPI TREND</h3><div class="pi-bars">'+k.map(function(x){var d=piCh(x.a,x.b);return '<div class="pi-bar"><span>'+x.name+'</span><div class="pi-track"><div class="pi-fill" style="width:'+Math.min(100,Math.abs(d||0))+'%"></div></div><b>'+(d==null?'—':pct(d))+'</b></div>';}).join('')+'</div></article></div>';
 }
 html+=piSec("03","CATEGORY PERFORMANCE","Kategori ciro / pay / büyüme")+'<div class="pi-panel">'+piTbl(["KATEGORİ","2026 CİRO","2025 CİRO","2026 PAY","LY Δ","ADET"],catRows)+'</div>';
 html+=piSec("04","GENDER & PRODUCT ANALYSIS","Cinsiyet ve ürün grubu dağılımı")+'<div class="pi-grid"><article class="pi-panel"><h3><i>◉</i> GENDER MIX</h3>'+piDonut(genderList,total)+'</article><article class="pi-panel"><h3><i>◉</i> BUSINESS UNIT / COLLECTION</h3>'+piDonut(groupList,total)+'</article></div>';
 html+=piSec("05","PERSONNEL PERFORMANCE","Kişi bazlı satış katkısı")+'<div class="pi-panel">'+piTbl(["PERSONEL","CİRO","FATURA","ÜRÜN","UPT"],staff)+'</div>';
 html+=piSec("06","STOCK INTELLIGENCE","Stok sağlığı ve kategori dağılımı")+'<div class="pi-grid"><article class="pi-panel"><h3><i>▦</i> TOPLAM STOK</h3><div style="font-size:30px;font-weight:900;margin:8px 0">'+(stockTotal==null?'—':f(stockTotal))+' <small style="font-size:10px;color:#888">ADET</small></div>'+piTbl(["KATEGORİ","STOK","PAY"],stockRows)+'</article><article class="pi-panel"><h3><i>✦</i> STOK SAĞLIĞI</h3><p style="color:#aaa;font-size:11px;line-height:1.7">Stok devir hızı, stok günü ve beden eksikleri için tarihsel stok hareketi gerekir. Mevcut stok verisinden bu değerler uydurulmaz.</p></article></div>';
 html+=piSec("07","TOP 10 & PRODUCT RANKING","Ciroya göre ilk 10 ürün")+'<div class="pi-panel">'+piTbl(["SIRA","ÜRÜN KODU","ÜRÜN","KATEGORİ","ADET","CİRO"],topRows)+'</div>';
 html+=piSec("08","TRAFFIC & CONVERSION","Ziyaretçi ve dönüşüm karşılaştırması")+'<div class="pi-grid"><article class="pi-panel"><h3><i>▥</i> GÜNLÜK CİRO TRENDİ</h3><div class="pi-bars">'+bars+'</div><p style="color:#888;font-size:9px">Gri: 2025 · Kırmızı: 2026</p></article><article class="pi-panel"><h3><i>◎</i> TRAFİK / DÖNÜŞÜM</h3>'+piTbl(["KPI","2025","2026","LY Δ"],k.filter(function(x){return ["TRAFİK","CR","FATURA"].indexOf(x.name)>=0;}).map(function(x){return '<tr><td>'+x.name+'</td><td>'+piV(x.a,x.type)+'</td><td>'+piV(x.b,x.type)+'</td><td>'+pct(piCh(x.a,x.b))+'</td></tr>';}))+'</article></div>';
 html+=piSec("09","EXECUTIVE INSIGHTS","Otomatik mağaza değerlendirmesi")+'<div class="pi-insights">'+insights+'</div><div class="pi-note"><b>DATA STATUS</b> · GitHub Excel ve stok kaynakları okundu. Dosyada bulunmayan günlük trafik kırılımı, forecast, multis, detaylı stok yaşlandırma ve ürün bazlı LY verileri boş bırakılır.</div></div>';
 return html;
}
function coachDashboard(){
 var gs=sh("Uygulama Verileri.xlsx","2025 2026 Karşılaştırma"),ws=sh("Uygulama Verileri.xlsx","Haftalık Karşılaştırma"),ps=sh("Uygulama Verileri.xlsx","Personel"),ms=sh("Aylık Satış Verileri.xlsx","Sayfa1"),alerts=[],daily=[],cats={},genders={},products={},negative=[],blankBU=0,blankAmount=0,total=0,qtyTotal=0;
 function add(l,s,t,d,a){alerts.push({l:l,s:s,t:t,d:d,a:a});}
 function money(v){return v==null?"—":tl(v);}
 if(gs){
  for(var r=5;r<=35;r++){var date=cell(gs,r,1);if(date)daily.push({date:date,target:n(gs,r,3),actual:n(gs,r,5),traffic:n(gs,r,17),invoices:n(gs,r,9),upt:n(gs,r,21),cr:n(gs,r,25)});}
  var target=n(gs,37,3),actual=n(gs,37,5),target26=n(gs,37,4),actual26=n(gs,37,6),upt=n(gs,37,21),cr=n(gs,37,25),has26=daily.filter(function(x){var rr=daily.indexOf(x)+5;return n(gs,rr,6)!=null||n(gs,rr,10)!=null||n(gs,rr,14)!=null;}).length;
  if(!has26)add("BİLGİ","2025 2026 Genel Tablo","2026 verisi henüz girilmemiş ("+daily.length+" günün 0'ı)","Geçen yıl (2025 tam ay) CR %"+f((cr||0)*100,1)+" · UPT "+f(upt,2)+" · Bu yıl (2026) —","Her gün kapanışta 2026 sütunlarını doldur; koç aynı günleri otomatik kıyaslar.");
  if(!target26)add("DİKKAT","2025 2026 Genel Tablo","2026 hedefi girilmemiş","2025 hedefi (toplam) "+money(target)+" · 2026 hedefi —","Günlük 2026 hedeflerini gir; koç hedef sapmalarını otomatik izler.");
  if(target&&actual!=null){var achievement=actual/target*100;if(achievement<85)add("KRİTİK","2025 2026 Genel Tablo","2025 hedef gerçekleşme: %"+f(achievement,1),"2025 hedef "+money(target)+" · 2025 gerçekleşen "+money(actual)+" · hedefin %"+f(100-achievement,1)+" altında.","2026'da hedefi tutturmak için geçen yıl hedefin altında kalan günleri önceden planla.");}
  var weekday=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"],days={};
  daily.forEach(function(x){if(x.target&&x.actual!=null){var dt=x.date instanceof Date?x.date:new Date(x.date);if(!isNaN(dt.getTime())){var k=weekday[dt.getDay()];days[k]=days[k]||{t:0,a:0};days[k].t+=x.target;days[k].a+=x.actual;}}});
  var ranked=Object.keys(days).map(function(k){return {k:k,v:days[k].a/days[k].t*100};}).sort(function(a,b){return a.v-b.v;});
  if(ranked.length)add("DİKKAT","2025 2026 Genel Tablo","Hedefe en uzak gün: "+ranked[0].k,"2025'te gün bazında hedef gerçekleşme (en düşükten yükseğe): "+ranked.map(function(x){return x.k+" %"+f(x.v,1);}).join(" · "),"Bu günlere ekstra personel ve kampanya planla; hedefi güne göre yeniden dağıt.");
  var misses=daily.filter(function(x){return x.target>0&&x.actual!=null;}).map(function(x){return {x:x,d:(x.actual-x.target)/x.target*100};}).sort(function(a,b){return a.d-b.d;}).slice(0,3);
  if(misses.length)add("DİKKAT","2025 2026 Genel Tablo","Hedefi en çok kaçıran 3 gün (2025)",misses.map(function(z){return String(z.x.date)+" hedef "+money(z.x.target)+" · gerçekleşen "+money(z.x.actual)+" ("+pct(z.d)+")";}).join(" | "),"Yüksek hedefli günlerde vardiya ve stok hazırlığını önceden yap.");
  var crRows=daily.filter(function(x){return x.cr!=null;}).sort(function(a,b){return a.cr-b.cr;}).slice(0,3),uptRows=daily.filter(function(x){return x.upt!=null;}).sort(function(a,b){return a.upt-b.upt;}).slice(0,3);
  if(crRows.length)add("DİKKAT","2025 2026 Genel Tablo","Geçen yıl CR'nin en düşük kaldığı günler","2025 ortalama CR %"+f((cr||0)*100,1)+" · En düşük gün %"+f(crRows[0].cr*100,1)+" · "+crRows.map(function(x){return String(x.date)+": %"+f(x.cr*100,1)+" · trafik "+f(x.traffic)+" · fatura "+f(x.invoices);}).join(" | "),"Trafiğin yüksek, dönüşümün düşük olduğu günlerde karşılama ve deneme alanı kadrosunu güçlendir.");
  if(uptRows.length)add("DİKKAT","2025 2026 Genel Tablo","Geçen yıl UPT'nin en düşük kaldığı günler","2025 ortalama UPT "+f(upt,2)+" · En düşük gün "+f(uptRows[0].upt,2)+" · "+uptRows.map(function(x){return String(x.date)+": "+f(x.upt,2);}).join(" | "),"Her satışta ikinci ürün ve tamamlayıcı ürün önerisini hedef koy.");
  var acc=n(gs,37,54),all=n(gs,37,5);if(acc!=null&&all)add("DİKKAT","2025 2026 Genel Tablo","Aksesuar payı: %"+f(acc/all*100,1),"2025 aksesuar cirosu "+money(acc)+" · ciro payı %"+f(acc/all*100,1),"Kasa önü ve eşlik ürün önerisini standartlaştır.");
  if(upt!=null)add("BİLGİ","2025 2026 Genel Tablo","Fırsat: UPT +0,10 artarsa","2025 UPT "+f(upt,2)+" · ek adet ve ciro potansiyeli mevcut satış hacmi üzerinden hesaplanır.","Her satışta ikinci ürün önerisini standartlaştır.");
  if(cr!=null)add("BİLGİ","2025 2026 Genel Tablo","Fırsat: CR +1 puan artarsa","2025 CR %"+f(cr*100,1)+" · trafik bazında ek fatura fırsatı.","Karşılama, ihtiyaç analizi ve deneme takibini güçlendir.");
 }
 if(ws){var filled=0;for(var r=1;r<=ws.max_row;r++)for(var c=2;c<=8;c++){var v=cell(ws,r,c);if(typeof v==="number"&&v!==0)filled++;}if(!filled)add("DİKKAT","Haftalık Karşılaştırma","Haftalık sayfada veri yok","Beklenen 5 hafta (W48–W52) · Girilen 0 hafta. Hedef, Ciro, Fatura, Adet ve Trafik hücreleri boş.","Haftalık verileri girdiğinde hafta hafta düşüş uyarıları otomatik oluşur.");}
 if(ps){var sumT=0,sumA=0,sumI=0,sumQ=0,count=0;for(var r=5;r<=Math.min(9,ps.max_row);r++){var name=cell(ps,r,1)||cell(ps,r,2),goal=n(ps,r,2),rev=n(ps,r,3),inv=n(ps,r,4),q=n(ps,r,5);if(name&&rev!=null){count++;sumT+=goal||0;sumA+=rev;sumI+=inv||0;sumQ+=q||0;}}
  if(count&&sumT){var rate=sumA/sumT*100;if(rate<85)add("KRİTİK","Personel","Ekip hedef gerçekleşme: %"+f(rate,1),"Ekip hedefi "+money(sumT)+" · Gerçekleşen "+money(sumA)+" · "+pct(rate-100),"Ekip hedef açığını vardiya ve günlük takip planıyla kapat.");}
  if(count)add("BİLGİ","Personel","Ekip UPT: "+f(sumI?sumQ/sumI:null,2),"Adet "+f(sumQ)+" · Fatura "+f(sumI)+".","Her satışta tamamlayıcı ürün önerisiyle sepet adedini artır.");
  add("BİLGİ","Personel","Not","Koç kişi bazlı sıralama veya performans yorumu yapmaz; yalnızca ekip toplamı ve veri durumu uyarıları üretir.","");
 }
 if(ms){for(var r=3;r<=ms.max_row;r++){var code=cell(ms,r,4),name=cell(ms,r,5);if(code==null||name==null)continue;var gender=String(cell(ms,r,1)||"Belirsiz"),cat=String(cell(ms,r,2)||"Diğer"),bu=cell(ms,r,3),q=num(cell(ms,r,6))||0,a=num(cell(ms,r,7))||0;total+=a;qtyTotal+=q;cats[cat]=(cats[cat]||0)+a;genders[gender]=(genders[gender]||0)+a;if(!bu){blankBU++;}if(q<0||a<0)negative.push(String(name)+" ("+String(code)+")");var k=String(code);products[k]=products[k]||{code:code,name:name,qty:0,amount:0,cat:cat};products[k].qty+=q;products[k].amount+=a;}
  if(negative.length)add("KRİTİK","Aylık Satış Verileri","Negatif tutar/adet içeren "+negative.length+" satır","İade veya hatalı giriş olabilir: "+negative.slice(0,5).join(", "),"Negatif satırları kontrol et.");
  var ck=Object.keys(cats),accKey=ck.find(function(k){return /aksesuar|accessor/i.test(norm(k));}),shoe=ck.find(function(k){return /ayakk|footwear|ftw/i.test(norm(k));}),app=ck.find(function(k){return /tekstil|apparel|app/i.test(norm(k));});
  if(accKey&&total){var share=cats[accKey]/total*100;if(share<5)add("DİKKAT","Aylık Satış Verileri","Aksesuar payı: %"+f(share,1),"Tutar payı %"+f(share,1)+" · Ayakkabı %"+f(shoe?cats[shoe]/total*100:0,1)+" · Tekstil %"+f(app?cats[app]/total*100:0,1),"Kasa önü ve eşlik ürün önerisiyle UPT'yi büyüt.");}
  var gk=Object.keys(genders),female=gk.find(function(k){return /kadin|kiz|female|women/i.test(norm(k));});if(female&&total)add("DİKKAT","Aylık Satış Verileri","Kadın / Kız payı: %"+f(genders[female]/total*100,1),"Cinsiyet dağılımı: "+gk.map(function(k){return k+" %"+f(genders[k]/total*100,1);}).join(" · "),"Kadın kategorisinde vitrin ve stok görünürlüğünü artır.");
  if(blankBU)add("DİKKAT","Aylık Satış Verileri",blankBU+" satırda Business Unit boş","Boş BU satırı "+blankBU+" · BU kırılımı eksik kalıyor.","Stok kodlarına BU ata ki kategori analizi tam olsun.");
  var pa=Object.keys(products).map(function(k){return products[k];}).sort(function(a,b){return b.amount-a.amount;}),top=pa.slice(0,10).reduce(function(a,x){return a+x.amount;},0),ones=pa.filter(function(x){return x.qty===1;}).length;
  if(pa.length)add("BİLGİ","Aylık Satış Verileri","İlk 10 ürün cironun %"+f(total?top/total*100:0,1)+"'ini yapıyor","En çok ciro getiren 3 ürün: "+pa.slice(0,3).map(function(x){return x.name+" ("+x.code+"): "+money(x.amount);}).join(" · "),"Bu ürünlerde beden/renk bütünlüğünü ve stok sürekliliğini koru.");
  if(ones)add("BİLGİ","Aylık Satış Verileri","Tek adet satan ürün: "+ones+" / "+pa.length,"Ürün çeşidinin %"+f(ones/pa.length*100,1)+"'i ayda yalnızca 1 adet satmış.","Yavaş dönen ürünleri vitrin/kampanya ile hareketlendir.");
  var avg=Object.keys(cats).map(function(k){var q=pa.reduce(function(a,x){return a+(x.cat===k?x.qty:0);},0);return k+": "+money(q?cats[k]/q:null);});if(avg.length)add("BİLGİ","Aylık Satış Verileri","Ortalama birim fiyat",avg.join(" · "),"Kategori bazında fiyat ve ürün karmasını takip et.");
 }
 if(stock==null)add("DİKKAT","Stok","Stok sayfası okunamadı","Sayfa adı veya aralığı değişmiş olabilir.","Stok kaynağını ve data.json dosyasını kontrol et.");else{var sc=Array.isArray(stock)?stock.reduce(function(a,x){return a+(Number(x.stock)||0);},0):0;add("BİLGİ","Stok","Toplam stok: "+f(sc)+" adet","Stok verisi başarıyla okundu.","Satış hızı ve ana beden bulunurluğunu takip et.");}
 var levels=["KRİTİK","DİKKAT","BİLGİ","İYİ"],cnt=levels.map(function(l){return alerts.filter(function(x){return x.l===l;}).length;}),groups=["2025 2026 Genel Tablo","Haftalık Karşılaştırma","Personel","Aylık Satış Verileri","Stok"];
 var cards=[["Kritik uyarı",cnt[0],"Hemen aksiyon"],["Dikkat",cnt[1],"Takip et"],["Bilgi / fırsat",cnt[2],"Referans ve fırsatlar"],["İyi giden",cnt[3],"Geçen yılı geçenler"]].map(function(x){return '<article class="sc-count"><small>'+x[0]+'</small><strong>'+x[1]+'</strong><span>'+x[2]+'</span></article>';}).join("");
 var priorities=alerts.slice().sort(function(a,b){return levels.indexOf(a.l)-levels.indexOf(b.l);}).slice(0,8).map(function(x){return '<li><b>['+esc(x.s)+']</b> '+esc(x.t)+' — '+esc(x.a||x.d)+'</li>';}).join("");
 var sections=groups.map(function(g){var aa=alerts.filter(function(x){return x.s===g;});if(!aa.length)return "";return '<section class="sc-section"><header><h2>'+g+'</h2><b>'+levels.map(function(l){return aa.filter(function(x){return x.l===l;}).length+" "+l.toLowerCase();}).join(" · ")+'</b></header><div class="sc-alerts">'+aa.map(function(x){return '<article class="sc-alert" data-level="'+x.l+'"><span class="sc-level '+(x.l==="KRİTİK"?"red":x.l==="DİKKAT"?"amber":x.l==="İYİ"?"green":"blue")+'">'+x.l+'</span><h3>'+esc(x.t)+'</h3><small>'+g+'</small><p>'+esc(x.d)+'</p>'+(x.a?'<div class="sc-action"><b>Koç önerisi:</b> '+esc(x.a)+'</div>':'')+'</article>';}).join("")+'</div></section>';}).join("");
 return '<div class="sc-wrap"><button class="sc-back" onclick="window.closeDataDashboard()">← ANA MENÜ</button><header class="sc-hero"><div><small>PUMA · BUYAKA / STORE INTELLIGENCE</small><h1>AKILLI MAĞAZA KOÇU</h1><p>VERİ KALİTESİ · RİSK TESPİTİ · GÜNLÜK AKSİYONLAR</p></div><span>LIVE DATA AUDIT</span></header><div class="sc-counts">'+cards+'</div><section class="sc-priority"><h2>BUGÜNÜN ÖNCELİKLİ AKSİYONLARI</h2><ol>'+priorities+'</ol></section><div class="sc-filters"><button class="active" onclick="window.filterCoachAlerts(\'Tümü\',this)">Göster: Tümü</button>'+levels.map(function(l){return '<button onclick="window.filterCoachAlerts(\''+l+'\',this)">'+l+'</button>';}).join("")+'</div>'+sections+'<section class="sc-rules"><h2>UYARI KURALLARI (ŞEFFAFLIK)</h2><ul><li><b>Genel Tablo:</b> 2026 verisi 2025 aynı günle kıyaslanır. Düşüş ≥ %10 KRİTİK, ≥ %3 DİKKAT; artış ≥ %5 İYİ. Hedef gerçekleşme %85 altı KRİTİK, %100 altı DİKKAT.</li><li><b>Haftalık:</b> Son girilen hafta önceki haftayla aynı gün sayısı üzerinden kıyaslanır.</li><li><b>Personel:</b> Yalnızca ekip toplamı değerlendirilir; kişi sıralaması yapılmaz.</li><li><b>Stok:</b> Stok bitişi, ana beden eksiği ve 14 gün altı stok günü izlenir.</li><li><b>Aylık Satış:</b> Kategori/cinsiyet karması, boş BU, negatif satır ve ürün yoğunlaşması taranır; aksesuar payı %5 altı DİKKAT.</li><li><b>Referans:</b> 2025 verisinden çıkan başlangıç noktalarıdır; fırsat hesapları tahmindir.</li></ul></section></div>';
}
window.filterCoachAlerts=function(level,btn){document.querySelectorAll("#dataDashboardArea .sc-filters button").forEach(function(x){x.classList.remove("active");});if(btn)btn.classList.add("active");document.querySelectorAll("#dataDashboardArea .sc-alert").forEach(function(x){x.style.display=level==="Tümü"||x.getAttribute("data-level")===level?"":"none";});};
function coachStyles(){if($("scStyles"))return;var st=document.createElement("style");st.id="scStyles";st.textContent='#dataDashboardArea{background:#08090b!important;color:#f5f5f5!important;padding:14px!important;font-family:Arial,sans-serif!important}#dataDashboardArea .sc-wrap{max-width:1440px;margin:auto}#dataDashboardArea .sc-back{background:#17191d;color:#fff;border:1px solid #444;border-left:3px solid #d5001c;padding:10px 15px;font-weight:900;margin-bottom:13px}#dataDashboardArea .sc-hero{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:22px;border:1px solid #303238;border-bottom:4px solid #d5001c;background:linear-gradient(120deg,#1b1d21,#090a0c);border-radius:10px}#dataDashboardArea .sc-hero small{color:#ff4057;font-weight:900;letter-spacing:2px}#dataDashboardArea .sc-hero h1{font-size:clamp(24px,4vw,38px);margin:9px 0}#dataDashboardArea .sc-hero p{color:#aaa;font-size:10px}#dataDashboardArea .sc-counts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:13px 0}#dataDashboardArea .sc-count{padding:14px;background:#15171b;border:1px solid #303238;border-top:3px solid #d5001c;border-radius:7px}#dataDashboardArea .sc-count small,#dataDashboardArea .sc-count span{display:block;color:#aaa;font-size:10px}#dataDashboardArea .sc-count strong{display:block;font-size:32px;margin:7px 0}#dataDashboardArea .sc-priority,#dataDashboardArea .sc-section,#dataDashboardArea .sc-rules{background:#121418;border:1px solid #303238;border-radius:8px;padding:15px;margin:12px 0}#dataDashboardArea .sc-priority h2,#dataDashboardArea .sc-section h2,#dataDashboardArea .sc-rules h2{font-size:13px;margin:0}#dataDashboardArea .sc-priority ol{padding-left:22px}#dataDashboardArea .sc-priority li{padding:8px 0;border-bottom:1px solid #292c31;color:#ddd;font-size:11px;line-height:1.5}#dataDashboardArea .sc-filters{display:flex;gap:7px;overflow:auto;padding:6px 0}#dataDashboardArea .sc-filters button{white-space:nowrap;border:1px solid #45484e;background:#17191d;color:#ddd;padding:9px 13px;font-size:10px}#dataDashboardArea .sc-filters button.active{background:#d5001c;color:white}#dataDashboardArea .sc-section>header{display:flex;justify-content:space-between;gap:10px;margin-bottom:12px}#dataDashboardArea .sc-section>header b{font-size:9px;color:#aaa}#dataDashboardArea .sc-alerts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#dataDashboardArea .sc-alert{background:#1a1c21;border:1px solid #34373d;border-radius:6px;padding:13px}#dataDashboardArea .sc-alert h3{font-size:13px;margin:9px 0 4px}#dataDashboardArea .sc-alert small{color:#888;font-size:9px}#dataDashboardArea .sc-alert p{font-size:11px;line-height:1.6;color:#ccc}#dataDashboardArea .sc-level{display:inline-block;font-size:9px;font-weight:900;padding:5px 7px}.sc-level.red{background:#481a22;color:#ff7181}.sc-level.amber{background:#45351b;color:#ffc45c}.sc-level.blue{background:#1b3449;color:#79c5ff}.sc-level.green{background:#1a3b2b;color:#78dfa5}#dataDashboardArea .sc-action{border-top:1px solid #34373d;padding-top:9px;font-size:10px;color:#fff;line-height:1.5}#dataDashboardArea .sc-action b{color:#ff5365}#dataDashboardArea .sc-rules ul{padding-left:18px;color:#aaa;font-size:10px;line-height:1.8}@media(max-width:700px){#dataDashboardArea .sc-counts{grid-template-columns:repeat(2,minmax(0,1fr))}#dataDashboardArea .sc-hero{align-items:flex-start;flex-direction:column;padding:15px}#dataDashboardArea .sc-alerts{grid-template-columns:1fr}}';document.head.appendChild(st);}

// KPI Dashboard piView(false) olarak kalır. Akıllı Mağaza Koçu kendi aksiyon odaklı coachDashboard() görünümünü kullanır.

})();

