let products = [];
let shoeShelfLocations = {};

// ======================================================
// SUPABASE AYARLARI
// ======================================================
const SUPABASE_URL = "https://zjxphwqcmmmbikgrbhyn.supabase.co";
const SUPABASE_KEY = "sb_publishable_OF_6Dt6vWB3Z0XlyvOxIog_evFp_M57";

// ======================================================
// SUPABASE ARAMA KAYDI
// ======================================================
async function saveSearchLog(
    searchType,
    productCode,
    productName,
    size,
    searchText
) {
    try {
        const response = await fetch(
            SUPABASE_URL + "/rest/v1/search_logs",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": SUPABASE_KEY,
                    "Prefer": "return=minimal"
                },
                body: JSON.stringify({
                    search_type: searchType,
                    product_code: productCode || null,
                    product_name: productName || null,
                    size: size || null,
                    search_text: searchText || null
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("SUPABASE HATASI:", response.status, errorText);
            return false;
        }

        console.log("✅ ARAMA SUPABASE'E KAYDEDİLDİ:", searchType, searchText);
        return true;
    } catch (error) {
        console.error("❌ SUPABASE BAĞLANTI HATASI:", error);
        return false;
    }
}

// ======================================================
// YARDIMCI FONKSİYONLAR
// ======================================================
function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function tryNextImage(imgElement) {
    imgElement.onerror = null;
    imgElement.parentElement.style.display = 'none';
}

// ======================================================
// VERİ ALANLARI
// ======================================================
function getBarkod(item) {
    return String(
        item["BARKOD"] ?? item["Barkod"] ?? item["barcode"] ?? item["BARCODE"] ?? item["barkod"] ?? ""
    ).trim();
}

function getStokKodu(item) {
    return String(
        item["PRODUCTCODE"] ?? item["PRODUCT_CODE"] ?? item["PRODUCT CODE"] ?? item["productCode"] ?? 
        item["product_code"] ?? item["urunKodu"] ?? item["URUN_KODU"] ?? item["Ürün kodu"] ?? 
        item["Ürün Kodu"] ?? item["STOK KODU"] ?? item["Stok Kodu"] ?? item["code"] ?? ""
    ).trim();
}

function getUrun(item) {
    return String(
        item["PRODUCTNAME"] ?? item["PRODUCT_NAME"] ?? item["PRODUCT NAME"] ?? item["productName"] ?? 
        item["Ürün Adı"] ?? item["Ürün adı"] ?? item["product_name"] ?? ""
    ).trim();
}

function getBeden(item) {
    return String(
        item["BEDEN NO"] ?? item["BEDEN_NO"] ?? item["Beden No"] ?? item["bedenNo"] ?? 
        item["BEDEN"] ?? item["Beden"] ?? item["size"] ?? ""
    ).trim();
}

function getStok(item) {
    const value = Number(
        item["STOK ADEDİ"] ?? item["STOK_ADEDI"] ?? item["Stok Adedi"] ?? item["stokAdedi"] ?? 
        item["STOK"] ?? item["Stok"] ?? item["stock"] ?? item["stok"] ?? 0
    );
    return Number.isFinite(value) ? value : 0;
}

function getCinsiyet(item) {
    return String(
        item["CİNSİYET"] ?? item["Cinsiyet"] ?? item["CINSIYET"] ?? item["gender"] ?? ""
    ).trim();
}

function getKategori(item) {
    return String(
        item["PUMA KATEGORİ"] ?? item["PUMA_KATEGORI"] ?? item["PUMA KATEGORI"] ?? 
        item["Kategori"] ?? item["KATEGORI"] ?? item["category"] ?? ""
    ).trim();
}

function getSezon(item) {
    return String(
        item["SEZON"] ?? item["Sezon"] ?? item["season"] ?? ""
    ).trim();
}

function getRafLokasyon(item) {
    const code = getStokKodu(item).replace(/\D/g, "");
    const season = getSezon(item).trim().toUpperCase();
    const record = shoeShelfLocations[code];
    if (!record) return "";
    if (record[0] && season && record[0].toUpperCase() !== season) return "";
    return record[1] || "";
}

// ======================================================
// GÖRSEL
// ======================================================
function getGorsel(item) {
    let value =
        item["ÜRÜN RESMİ EXCEL"] ??
        item["URUN_RESIMI_EXCEL"] ??
        item["Ürün Görseli"] ??
        item["PRODUCT IMAGE"] ??
        item["image"] ??
        "";

    if (value === null || value === undefined) {
        return "";
    }

    let url = String(value).trim();
    const markdownMatch = url.match(/\((https?:\/\/[^)]+)\)/);

    if (markdownMatch) {
        url = markdownMatch[1];
    }

    url = url
        .replace(/^\[/, "")         .replace(/\]$/, "")
        .replace(/\\/g, "")
        .trim();

    if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }

    return "";
}

function findImage(product) {
    if (
        product.gorsel &&
        (product.gorsel.startsWith("http://") || product.gorsel.startsWith("https://"))
    ) {
        return product.gorsel;
    }
    return "";
}

// ======================================================
// DATA.JSON YÜKLE
// ======================================================
async function loadProducts() {
    try {
        const response = await fetch("./data.json?v=" + Date.now(), {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("data.json yüklenemedi. HTTP: " + response.status);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("data.json liste değil.");
        }

        products = data;

        try {
            const locationResponse = await fetch("./shoe-shelf-locations.json?v=20261213-2", { cache: "no-store" });
            if (locationResponse.ok) shoeShelfLocations = await locationResponse.json();
            else console.warn("Raf lokasyon dosyası yüklenemedi:", locationResponse.status);
        } catch (locationError) {
            console.warn("Raf lokasyonları yüklenemedi:", locationError);
            shoeShelfLocations = {};
        }

        console.log("====================================");
        console.log("PUMA SMART ASSISTANT");
        console.log("Toplam kayıt:", products.length);
        console.log("====================================");

        populateSizeFilter();
        populateProductFilters();
    } catch (error) {
        console.error("DATA.JSON HATASI:", error);

        const results = document.getElementById("results");

        if (results) {
            results.innerHTML =
                "<div class='notfound'>" +
                "❌ Stok verisi okunamadı.<br><br>" +
                escapeHTML(error.message) +
                "</div>";
        }
    }
}

// Sayfa yüklendiğinde verileri çek
document.addEventListener("DOMContentLoaded", function () {
    loadProducts();

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", function (e) {
            searchProducts(e.target.value);
        });
    }
});

// ======================================================
// ANA MENÜ
// ======================================================
function showStoreMenu() { showMainMenu(); }

let activeStoreStatusView = "main";
function showStoreStatus() {
    const mainMenu = document.getElementById("mainMenu");
    const area = document.getElementById("storeStatusArea");
    if (mainMenu) mainMenu.style.display = "none";
    ["productSearchArea","sizeSearchArea","educationArea","shiftProgramArea","sdKarneArea","performanceLeagueArea","top5AnalysisArea","fastPerakendeArea","dailyTasksArea","vmStandardsArea"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
    if (area) area.style.display = "block";
    activeStoreStatusView = "main";
    const filter = document.getElementById("storeStatusFilter");
    if (filter) filter.value = "main";
    applyStoreStatusView();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function setStoreStatusView(view) {
    activeStoreStatusView = ["main","category","gender","stock","all"].includes(view) ? view : "main";
    applyStoreStatusView();
}

function applyStoreStatusView() {
    const root = document.getElementById("performanceSections");
    if (!root) return;
    const view = activeStoreStatusView || "main";
    const visibleGroups = {
        main: [".forecast-group"],
        category: [".category-group"],
        gender: [".gender-group"],
        stock: [".stock-group"],
        all: ["*"]
    };
    root.querySelectorAll(".performance-group").forEach(group => {
        const visible = view === "all" || visibleGroups[view].some(selector => group.matches(selector));
        group.hidden = !visible;
        if (visible) group.style.removeProperty("display");
        else group.style.setProperty("display", "none", "important");
    });

    const chartSelectors = {
        main: [".store-chart-kpi"],
        category: [".store-chart-category"],
        gender: [".store-chart-gender"],
        stock: [".store-chart-stock"],
        all: ["*"]
    };
    root.querySelectorAll(".store-chart-card").forEach(chart => {
        const visible = view === "all" || chartSelectors[view].some(selector => chart.matches(selector));
        chart.hidden = !visible;
        if (visible) chart.style.removeProperty("display");
        else chart.style.setProperty("display", "none", "important");
    });

    const chartGrid = root.querySelector(".store-charts-grid");
    if (chartGrid) {
        const hasVisibleChart = Boolean(chartGrid.querySelector(".store-chart-card:not([hidden])"));
        chartGrid.hidden = !hasVisibleChart;
        if (hasVisibleChart) chartGrid.style.removeProperty("display");
        else chartGrid.style.setProperty("display", "none", "important");
    }

    const summary = document.getElementById("storeActionSummary");
    if (summary) { summary.hidden = true; summary.innerHTML = ""; }
    const filter = document.getElementById("storeStatusFilter");
    if (filter && filter.value !== view) filter.value = view;
}

function closeStoreStatus() {
    showMainMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showMainMenu() {
    // Ana ekranı eksiksiz geri yükle; açık kalmış tüm modül panellerini kapat.
    document.body.classList.remove("app-module-open");

    const sideNav = document.getElementById("appSideNav");
    if (sideNav) {
        sideNav.classList.remove("is-hidden");
        sideNav.style.setProperty("display", "flex", "important");
        sideNav.querySelectorAll("button").forEach(function(button) {
            button.removeAttribute("aria-current");
        });
    }

    const pageIds = [
        "weeklyChampionsArea", "storeTrackingArea", "storeStatusArea",
        "storeManagementArea", "productSearchArea", "sizeSearchArea",
        "educationArea", "dailyTasksArea", "vmStandardsArea", "servicePlanArea",
        "fastPerakendeArea", "sdKarneArea", "shiftProgramArea",
        "performanceLeagueArea", "top5AnalysisArea", "stockTurnoverArea",
        "personnelManagementArea"
    ];
    pageIds.forEach(function(id) {
        const area = document.getElementById(id);
        if (area) area.style.display = "none";
    });

    const mainMenu = document.getElementById("mainMenu");
    if (mainMenu) {
        mainMenu.style.display = "flex";
        mainMenu.scrollTop = 0;
    }

    const results = document.getElementById("results");
    const sizeResults = document.getElementById("sizeResults");
    if (results) results.innerHTML = "";
    if (sizeResults) sizeResults.innerHTML = "";

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

// ÜRÜN SORGULAMA
// ======================================================
function showProductSearch() {
    const mainMenu = document.getElementById("mainMenu");
    const area = document.getElementById("productSearchArea");
    const sizeArea = document.getElementById("sizeSearchArea");
    if (mainMenu) mainMenu.style.display = "none";
    if (sizeArea) sizeArea.style.display = "none";
    if (!area) return;
    area.style.display = "block";
    area.style.position = "fixed";
    area.style.inset = "0";
    area.style.zIndex = "9000";
    area.style.overflow = "auto";
    area.style.padding = "0";
    area.style.margin = "0";
    area.style.width = "100%";
    area.style.maxWidth = "none";
    area.style.minHeight = "100vh";
    area.style.background = "#090909";
    if (!area.querySelector("#pumaStandaloneStore")) {
        area.innerHTML = '<iframe id="pumaStandaloneStore" title="PUMA Buyaka Ürün Mağazası" src="/product-store/index.html?v=2" style="display:block;width:100%;height:100vh;min-height:100vh;border:0;background:#090909" allow="camera; fullscreen" allowfullscreen></iframe>';
    }
    document.body.classList.add("app-module-open");
    window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("message", function(event) {
    if (event.origin !== window.location.origin) return;
    if (event.data && event.data.type === "PUMA_PORTAL_CLOSE") {
        showMainMenu();
    }
});

// ======================================================
// BEDEN SORGULAMA
// ======================================================
function showSizeSearch() {
    const mainMenu = document.getElementById("mainMenu");
    const productSearchArea = document.getElementById("productSearchArea");
    const sizeSearchArea = document.getElementById("sizeSearchArea");
    const educationArea = document.getElementById("educationArea");
    const dailyTasksArea = document.getElementById("dailyTasksArea");
    const vmStandardsArea = document.getElementById("vmStandardsArea");
    if (mainMenu) mainMenu.style.display = "none";
    if (dailyTasksArea) dailyTasksArea.style.display = "none";
    if (vmStandardsArea) vmStandardsArea.style.display = "none";
    if (productSearchArea) productSearchArea.style.display = "none";
    if (sizeSearchArea) sizeSearchArea.style.display = "block";
    if (educationArea) educationArea.style.display = "none";
    populateSizeFilter();
}

// ======================================================
// BEDENLERİ DOLDUR
// ======================================================
function populateSizeFilter() {
    const select = document.getElementById("sizeFilter");
    if (!select) return;

    const sizes = new Set();

    products.forEach(function (item) {
        const beden = getBeden(item);
        const stok = getStok(item);

        if (beden && stok > 0) {
            sizes.add(beden);
        }
    });

    const sortedSizes = Array.from(sizes).sort(function (a, b) {
        const aNum = parseFloat(String(a).replace(",", "."));
        const bNum = parseFloat(String(b).replace(",", "."));

        if (!isNaN(aNum) && !isNaN(bNum)) {
            return aNum - bNum;
        }

        return String(a).localeCompare(String(b), "tr-TR");
    });

    select.innerHTML = '<option value="">Beden seçiniz</option>';

    sortedSizes.forEach(function (size) {
        const option = document.createElement("option");
        option.value = size;
        option.textContent = size;
        select.appendChild(option);
    });
}

// ======================================================
// BEDEN ARAMA
// ======================================================
function searchBySize(selectedSize) {
    const results = document.getElementById("sizeResults");
    if (!results) return;

    const size = String(selectedSize || "")
        .trim()
        .toLocaleLowerCase("tr-TR");

    if (!size) {
        results.innerHTML = "";
        return;
    }

    const filtered = products.filter(function (item) {
        const beden = getBeden(item).toLocaleLowerCase("tr-TR");
        return beden === size && getStok(item) > 0;
    });

    if (filtered.length === 0) {
        results.innerHTML = "<div class='notfound'>❌ Bu bedende stok bulunamadı.</div>";
        return;
    }

    const first = filtered[0];
    saveSearchLog(
        "size",
        getStokKodu(first),
        getUrun(first),
        selectedSize,
        selectedSize
    );

    renderProducts(filtered, results);
}

// ======================================================
// ARAMA NORMALİZASYONU
// ======================================================
function normalizeSearch(value) {
    return String(value || "").toLocaleLowerCase("tr-TR").trim().replace(/\s+/g, "");
}

function normalizeCode(value) {
    return String(value || "").toLocaleLowerCase("tr-TR").trim().replace(/[\s\-_.\/]/g, "");
}

// ======================================================
// ÜRÜN ARAMA
// ======================================================
let lastLoggedSearch = "";
let searchTimer = null;

function populateProductFilters() {
    const categorySelect = document.getElementById("productCategoryFilter");
    const sizeSelect = document.getElementById("productSizeFilter");
    if (categorySelect) {
        const selected = categorySelect.value;
        const categories = [...new Set(products.filter(item => getStok(item) > 0).map(getKategori).filter(Boolean))].sort((a,b) => a.localeCompare(b,"tr-TR"));
        categorySelect.innerHTML = '<option value="">Tüm kategoriler</option>' + categories.map(v => '<option value="' + escapeHTML(v) + '">' + escapeHTML(v) + '</option>').join("");
        if (categories.includes(selected)) categorySelect.value = selected;
    }
    if (sizeSelect) {
        const selected = sizeSelect.value;
        const sizes = [...new Set(products.filter(item => getStok(item) > 0).map(getBeden).filter(Boolean))].sort((a,b) => {
            const an=parseFloat(String(a).replace(",",".")), bn=parseFloat(String(b).replace(",","."));
            if (!Number.isNaN(an) && !Number.isNaN(bn)) return an-bn;
            return String(a).localeCompare(String(b),"tr-TR");
        });
        sizeSelect.innerHTML = '<option value="">Tüm bedenler</option>' + sizes.map(v => '<option value="' + escapeHTML(v) + '">' + escapeHTML(v) + '</option>').join("");
        if (sizes.includes(selected)) sizeSelect.value = selected;
    }
}
function setProductCategory(category) {
    const select=document.getElementById("productCategoryFilter");
    if(select){
        const wanted=String(category||"").toLocaleLowerCase("tr-TR");
        const option=[...select.options].find(o=>String(o.value).toLocaleLowerCase("tr-TR")===wanted);
        select.value=option?option.value:"";
    }
    const active=String(category||"").toLocaleLowerCase("tr-TR");
    document.querySelectorAll("#productSearchArea .puma-store-main-nav button,#productSearchArea .puma-store-category-strip button").forEach(button=>{
        const match=button.getAttribute("onclick")||"";
        button.classList.toggle("active",match.includes("setProductCategory('"+(category||"")+"')"));
    });
    searchProducts(document.getElementById("searchInput")?.value||"");
}
function setProductGender(gender) {
    const select=document.getElementById("productGenderFilter");
    if(select)select.value=gender||"";
    document.querySelectorAll("#productSearchArea .puma-store-audience button").forEach(button=>{
        const match=button.getAttribute("onclick")||"";
        button.classList.toggle("active",match.includes("setProductGender('"+(gender||"")+"')"));
    });
    searchProducts(document.getElementById("searchInput")?.value||"");
}

function searchProducts(text) {
    const results = document.getElementById("results");
    if (!results) return;
    const search = String(text || "").trim().toLocaleLowerCase("tr-TR");
    const selectedCategory = document.getElementById("productCategoryFilter")?.value || "";
    const selectedGender = document.getElementById("productGenderFilter")?.value || "";
    const selectedSize = (document.getElementById("productSizeFilter")?.value || "").trim().toLocaleLowerCase("tr-TR");
    // Mağaza görünümünde boş arama tüm stoklu koleksiyonu gösterir.

    const searchNormal = normalizeSearch(search);
    const searchCode = normalizeCode(search);

    const filtered = products.filter(function (item) {
        if (getStok(item) <= 0) return false;
        if (selectedCategory && getKategori(item) !== selectedCategory) return false;
        if (selectedGender) {
            const gender = getCinsiyet(item).toLocaleLowerCase("tr-TR").trim();
            const isMale = gender === "erkek" || gender === "erkek çocuk" || gender === "erkek cocuk";
            const isFemale = gender === "kadın" || gender === "kadin" || gender === "kız" || gender === "kiz" ||
                gender === "kadın-kız" || gender === "kadin-kiz" || gender === "kız çocuk" || gender === "kiz cocuk" ||
                gender === "kadın çocuk" || gender === "kadin cocuk";
            if (selectedGender === "erkek" && !isMale) return false;
            if (selectedGender === "kadin" && !isFemale) return false;
            if (selectedGender === "unisex" && gender !== "unisex") return false;
        }
        if (selectedSize && getBeden(item).trim().toLocaleLowerCase("tr-TR") !== selectedSize) return false;
        if (!search) return true;
        const barkod = getBarkod(item).toLocaleLowerCase("tr-TR");
        const stokKodu = getStokKodu(item).toLocaleLowerCase("tr-TR");
        const urun = getUrun(item).toLocaleLowerCase("tr-TR");
        const beden = getBeden(item).toLocaleLowerCase("tr-TR");
        const cinsiyet = getCinsiyet(item).toLocaleLowerCase("tr-TR");
        const kategori = getKategori(item).toLocaleLowerCase("tr-TR");
        const sezon = getSezon(item).toLocaleLowerCase("tr-TR");

        const barkodNormal = normalizeCode(barkod);
        const stokKoduNormal = normalizeCode(stokKodu);
        const urunNormal = normalizeSearch(urun);
        const bedenNormal = normalizeSearch(beden);
        const cinsiyetNormal = normalizeSearch(cinsiyet);
        const kategoriNormal = normalizeSearch(kategori);
        const sezonNormal = normalizeSearch(sezon);

        return (
            barkod.includes(search) || barkodNormal.includes(searchCode) ||
            stokKodu.includes(search) || stokKoduNormal.includes(searchCode) ||
            urun.includes(search) || urunNormal.includes(searchNormal) ||
            beden.includes(search) || bedenNormal.includes(searchNormal) ||
            cinsiyet.includes(search) || cinsiyetNormal.includes(searchNormal) ||
            kategori.includes(search) || kategoriNormal.includes(searchNormal) ||
            sezon.includes(search) || sezonNormal.includes(searchNormal)
        );
    });

    if (filtered.length === 0) {
        results.innerHTML = "<div class='notfound'>❌ Ürün bulunamadı.</div>";
        return;
    }

    if (search) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        if (lastLoggedSearch === search) return;
        lastLoggedSearch = search;

        const first = filtered[0];
        saveSearchLog(
            "product",
            getStokKodu(first),
            getUrun(first),
            null,
            text
        );
      }, 700);
    }
    renderProducts(filtered, results);
}

// ======================================================
// ÜRÜNLERİ GRUPLA VE GÖSTER
// ======================================================
function renderProducts(list, container) {
    const grouped = {};
    (list || []).forEach(function(item) {
        if (getStok(item) <= 0) return;
        const code=getStokKodu(item), barcode=getBarkod(item), name=getUrun(item);
        const key=code||barcode||name;
        if(!grouped[key]) grouped[key]={urun:name||"PUMA Ürün",stokKodu:code||"-",barkod:barcode||"-",kategori:getKategori(item)||"-",cinsiyet:getCinsiyet(item)||"-",sezon:getSezon(item)||"-",rafLokasyonNo:getRafLokasyon(item),gorsel:getGorsel(item)||"",totalStock:0,sizes:[]};
        if(!grouped[key].gorsel&&getGorsel(item))grouped[key].gorsel=getGorsel(item);
        grouped[key].totalStock+=getStok(item);
        grouped[key].sizes.push({beden:getBeden(item)||"-",stok:getStok(item)});
    });
    const catalog=Object.values(grouped).map(p=>{
        const map={};
        p.sizes.forEach(s=>{const k=String(s.beden).trim().toLocaleLowerCase("tr-TR");if(!map[k])map[k]={beden:s.beden,stok:0};map[k].stok+=Number(s.stok)||0;});
        p.sizes=Object.values(map).filter(s=>s.stok>0).sort((a,b)=>{const x=parseFloat(String(a.beden).replace(",",".")),y=parseFloat(String(b.beden).replace(",","."));return !Number.isNaN(x)&&!Number.isNaN(y)?x-y:String(a.beden).localeCompare(String(b.beden),"tr-TR");});
        p.gorsel=findImage(p)||p.gorsel;
        return p;
    }).filter(p=>p.sizes.length);
    const sort=document.getElementById("productSort")?.value||"featured";
    if(sort==="name")catalog.sort((a,b)=>a.urun.localeCompare(b.urun,"tr"));
    if(sort==="stock")catalog.sort((a,b)=>b.totalStock-a.totalStock);
    container._pumaCatalog=catalog;

    function grid(){
        const category=document.getElementById("productCategoryFilter")?.value||"";
        const gender=document.getElementById("productGenderFilter")?.value||"";
        const genderLabel={kadin:"KADIN",erkek:"ERKEK",unisex:"UNISEX"}[gender]||"";
        container.innerHTML=`
          <div class="puma-shop-controls">
            <span class="puma-shop-result-context">${escapeHTML(category||genderLabel||"KOLEKSİYON")}</span>
            <label for="productSort">SIRALA
              <select id="productSort">
                <option value="featured">Öne çıkanlar</option>
                <option value="name">Ürün adı</option>
                <option value="stock">Stok miktarı</option>
              </select>
            </label>
          </div>
          <div class="puma-shop-grid" aria-label="PUMA ürün koleksiyonu">${catalog.map((p,i)=>`
            <article class="puma-shop-item">
              <button type="button" class="puma-shop-product" data-store-product="${i}" aria-label="${escapeHTML(p.urun)} ürün detayını aç">
                <span class="puma-shop-image">${p.gorsel?`<img src="${escapeHTML(p.gorsel)}" alt="${escapeHTML(p.urun)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';this.parentElement.classList.add('no-photo')">`:''}<span class="puma-shop-image-mark">PUMA</span></span>
                <span class="puma-shop-copy"><small>${escapeHTML(p.kategori)} · ${escapeHTML(p.cinsiyet)}</small><strong>${escapeHTML(p.urun)}</strong><span>Style: ${escapeHTML(p.stokKodu)}</span></span>
              </button>
            </article>`).join("")}</div>`;
        const select=container.querySelector("#productSort");
        if(select){select.value=sort;select.addEventListener("change",()=>{renderProducts(list,container);});}
    }
    function detail(index){
        const p=catalog[index];if(!p)return;
        const sizes=p.sizes.map(s=>`<button type="button" class="puma-shop-size" data-size="${escapeHTML(s.beden)}"><b>${escapeHTML(s.beden)}</b><small>${s.stok} adet</small></button>`).join("");
        container.innerHTML=`
          <button type="button" class="puma-shop-back" data-store-back>← ÜRÜNLERE DÖN</button>
          <div class="puma-shop-detail">
            <div class="puma-shop-gallery"><div class="puma-shop-main-photo">${p.gorsel?`<img src="${escapeHTML(p.gorsel)}" alt="${escapeHTML(p.urun)}" referrerpolicy="no-referrer" onerror="this.style.display='none';this.parentElement.classList.add('no-photo')">`:''}<span class="puma-shop-image-mark">PUMA</span></div></div>
            <section class="puma-shop-product-info"><small>${escapeHTML(p.kategori)} · ${escapeHTML(p.cinsiyet)}</small><h2>${escapeHTML(p.urun)}</h2><p class="puma-shop-style">STYLE NO. ${escapeHTML(p.stokKodu)}</p><div class="puma-shop-rule"></div><h3>BEDENİNİ SEÇ</h3><div class="puma-shop-sizes">${sizes}</div><div class="puma-shop-stock-panel"><div><span>BUYAKA MAĞAZA STOĞU</span><strong>${p.totalStock} <small>ADET</small></strong></div><div><span>RAF LOKASYONU</span><strong>${p.rafLokasyonNo?escapeHTML(p.rafLokasyonNo):"—"}</strong></div></div><div class="puma-shop-data"><span>SEZON</span><b>${escapeHTML(p.sezon)}</b><span>BARKOD</span><b>${escapeHTML(p.barkod)}</b></div><p class="puma-shop-footnote">Beden adetleri ve raf lokasyonu güncel Buyaka stok verisinden gösterilir.</p></section>
          </div>`;
        container.querySelectorAll("[data-size]").forEach(btn=>btn.addEventListener("click",()=>{container.querySelectorAll("[data-size]").forEach(x=>x.classList.remove("selected"));btn.classList.add("selected");}));
    }
    container.onclick=function(e){const item=e.target.closest("[data-store-product]");if(item){detail(Number(item.dataset.storeProduct));return;}if(e.target.closest("[data-store-back]"))grid();};
    if(!catalog.length){container.innerHTML="<div class='puma-store-empty'>Bu filtrelerde stokta ürün bulunamadı.</div>";return;}
    grid();
}

// ======================================================
// EĞİTİM DÖKÜMANI AÇMA
// ======================================================
function openEducationPDF() {
    const pdfPath = 'egitim.pdf';
    window.open(pdfPath, '_blank');
}


/* ======================================================
   MAĞAZA PERFORMANS PANELİ
   Kaynak Excel'deki değerleri okur; hiçbir formülü değiştirmez.
   ====================================================== */
async function loadPerformanceDashboard() {
    const root = document.getElementById("performanceSections");
    if (!root) return;

    try {
        if (!window.XLSX) throw new Error("Excel okuma kütüphanesi yüklenemedi.");
        const excelUrl = "https://raw.githubusercontent.com/dagitmacmustafaberaat-create/puma-smart-assistant/main/Kas%C4%B1m%202026%20Data.xlsx";
        const response = await fetch(excelUrl + "?v=" + Date.now(), { cache: "no-store" });
        if (!response.ok) throw new Error("GitHub'daki Kasım 2026 Data.xlsx dosyasına erişilemedi.");
        const workbook = XLSX.read(await response.arrayBuffer(), { type: "array", cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!sheet) throw new Error("Excel sayfası bulunamadı.");

        const cells = {};
        const range = XLSX.utils.decode_range(sheet["!ref"] || "A1");
        for (let row = range.s.r; row <= range.e.r; row++) {
            for (let column = range.s.c; column <= range.e.c; column++) {
                const address = XLSX.utils.encode_cell({ r: row, c: column });
                const sourceCell = sheet[address];
                if (!sourceCell) continue;
                const value = sourceCell.t === "e" ? (sourceCell.w || "#EXCEL HATASI") : sourceCell.v;
                if (value === undefined || value === null || value === "") continue;
                cells[address] = { value, number_format: sourceCell.z || "General" };
            }
        }
        const get = address => cells[address] || null;
        const raw = address => { const c = get(address); return c ? c.value : null; };
        const safe = value => escapeHTML(value === null || value === undefined || value === "" ? "—" : value);
        const format = cell => {
            if (!cell || cell.value === null || cell.value === undefined || cell.value === "") return "—";
            const value = cell.value;
            if (typeof value === "string") return escapeHTML(value);
            const fmt = String(cell.number_format || "");
            if (fmt.includes("%")) {
                return new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 2 }).format(value);
            }
            if (fmt.includes("₺") || /TL/i.test(fmt)) {
                return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 }).format(value);
            }
            return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
        };
        const card = (label, valueCell, extraClass = "") => `
            <article class="metric-card ${extraClass}">
              <span class="metric-label">${safe(label)}</span>
              <strong class="metric-value">${format(valueCell)}</strong>
            </article>`;
        const section = (title, subtitle, cards, extraClass = "") => `
            <section class="performance-group ${extraClass}">
              <div class="performance-group-heading"><h3>${safe(title)}</h3></div>
              <div class="metric-card-grid">${cards.join("")}</div>
            </section>`;

        const targets = [
            ["Ciro", "C8"], ["UPT", "C9"], ["CR", "C10"], ["ASP", "C11"],
            ["Fatura", "C12"], ["Ürün Adedi", "C13"], ["Trafik", "C14"]
        ];
        const daily = [
            ["Ciro", "F8"], ["UPT", "F9"], ["CR", "F10"], ["ASP", "F11"],
            ["Fatura", "F12"], ["Ürün Adedi", "F13"], ["Trafik", "F14"]
        ];
        const kpiRows = [
            ["Ciro", 17], ["UPT", 18], ["CR", 19], ["ASP", 20],
            ["Fatura", 21], ["Ürün Adedi", 22], ["Trafik", 23]
        ];
        const kpiCards = kpiRows.map(([label, row]) => {
            const targetValue = Number(raw("C" + row));
            const actualValue = Number(raw("D" + row));
            const statusClass = Number.isFinite(targetValue) && Number.isFinite(actualValue)
                ? (actualValue >= targetValue ? "status-positive" : "status-negative")
                : "status-neutral";
            const kpiFormat = (address, field) => {
                const cell = get(address);
                if (!cell) return "—";
                if ((label === "Ciro" || label === "ASP") && field !== "Sapma") {
                    const amount = Number(cell.value);
                    if (Number.isFinite(amount)) return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(amount) + " TL";
                }
                if (field === "Sapma") return new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 1 }).format(Number(cell.value));
                return format(cell);
            };
            return `
            <article class="kpi-row-card ${statusClass}">
              <h4>${safe(label)}</h4>
              <div class="kpi-values">
                <div><span>Gerçekleşmesi Gereken</span><strong>${kpiFormat("C" + row, "Hedef")}</strong></div>
                <div><span>Gerçekleşen</span><strong>${kpiFormat("D" + row, "Gerçekleşen")}</strong></div>
                <div><span>Fark</span><strong>${kpiFormat("E" + row, "Fark")}</strong></div>
                <div><span>Sapma</span><strong>${kpiFormat("F" + row, "Sapma")}</strong></div>
              </div>
            </article>`;
        });

        const comparisonCard = (name, oldAddress, currentAddress, growthAddress, currency = false) => {
            const oldValue = Number(get(oldAddress)?.value);
            const currentValue = Number(get(currentAddress)?.value);
            const validOld = Number.isFinite(oldValue) ? oldValue : null;
            const validCurrent = Number.isFinite(currentValue) ? currentValue : null;
            const max = Math.max(1, validOld || 0, validCurrent || 0);
            const oldWidth = validOld === null ? 0 : Math.max(0, validOld / max * 100);
            const currentWidth = validCurrent === null ? 0 : Math.max(0, validCurrent / max * 100);
            const valueText = address => {
                const value = get(address);
                if (!value) return "—";
                if (currency && Number.isFinite(Number(value.value))) return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(Number(value.value)) + " TL";
                return format(value);
            };
            return `<article class="comparison-card store-compare-card">
              <h4>${safe(name)}</h4>
              <div class="store-compare-values">
                <div class="store-compare-line"><span>2025</span><div class="store-compare-track"><i class="previous" style="width:${oldWidth}%"></i></div><strong>${valueText(oldAddress)}</strong></div>
                <div class="store-compare-line"><span>2026</span><div class="store-compare-track"><i class="actual" style="width:${currentWidth}%"></i></div><strong>${valueText(currentAddress)}</strong></div>
              </div>
              ${growthAddress ? `<div class="store-compare-growth"><span>BÜYÜME</span><strong>${format(get(growthAddress))}</strong></div>` : ""}
            </article>`;
        };
        const categoryCards = [
            {name: raw("H4"), old: "I5", current: "J5", growth: "I6"},
            {name: raw("H7"), old: "I8", current: "J8", growth: "I9"},
            {name: raw("H10"), old: "I11", current: "J11", growth: "I12"}
        ].filter(item => item.name !== null && item.name !== undefined)
         .map(item => comparisonCard(item.name, item.old, item.current, item.growth, true));

        const genderCards = [15,16,17,18,19].map(row => {
            const name = raw("H" + row);
            return name === null || name === undefined ? "" : comparisonCard(name, "I" + row, "J" + row, "K" + row, true);
        }).filter(Boolean);

        const stockCards = [24,25,26,27].map(row => {
            const name = raw("H" + row);
            return name === null || name === undefined ? "" : comparisonCard(name, "I" + row, "J" + row, null, false);
        }).filter(Boolean);

        const groups = [];
        groups.push(section("Tahmini Kapanış", "Tablodaki mevcut tahmin ve HGO değeri", [
            card("Tahmini Kapanış Cirosu", get("C25"), "metric-card-featured"),
            card(String(raw("E25") || "HGO"), { ...get("F25"), number_format: "0.00%" }, "metric-card-featured")
        ], "forecast-group"));
        groups.push(section("Kategori Bazlı Ciro Karşılaştırması", "Tabloda bulunan 2025 / 2026 ve büyüme değerleri", categoryCards, "comparison-group category-group"));
        groups.push(section("Cinsiyet Bazlı Karşılaştırma", "Tablodaki değerler olduğu gibi gösterilir", genderCards, "comparison-group gender-group"));
        groups.push(section("Kategori Bazlı Stok Karşılaştırması", "2025 ve 2026 değerleri", stockCards, "comparison-group stock-group"));


        const numeric = address => {
            const value = Number(raw(address));
            return Number.isFinite(value) ? value : null;
        };
        const chartNumber = (value, currency = false) => {
            if (value === null || value === undefined) return "—";
            return new Intl.NumberFormat("tr-TR", {
                maximumFractionDigits: currency ? 0 : 2
            }).format(value) + (currency ? " TL" : "");
        };
        const safeChartLabel = value => escapeHTML(value === null || value === undefined ? "—" : value);
        const kpiChartRows = kpiRows.map(([label, row]) => ({
            name: label,
            old: numeric("C" + row),
            current: numeric("D" + row),
            currency: label === "Ciro" || label === "ASP"
        })).filter(item => item.old !== null && item.current !== null).map(item => ({
            ...item,
            rate: item.old === 0 ? 0 : item.current / item.old * 100
        }));
        const attainmentChart = () => {
            const valid = kpiChartRows.filter(item => item.old !== null && item.current !== null);
            if (!valid.length) return '<article class="store-chart-card store-chart-kpi"><div class="store-chart-heading"><div><span class="store-chart-kicker">HEDEF / GERÇEKLEŞEN</span><h3>KPI Hedef Gerçekleşme</h3></div></div><div class="store-chart-empty">KPI verisi bulunamadı.</div></article>';
            return '<article class="store-chart-card store-chart-kpi"><div class="store-chart-heading"><div><span class="store-chart-kicker">HEDEF / GERÇEKLEŞEN</span><h3>KPI Hedef Gerçekleşme</h3></div><div class="store-chart-legend"><i class="previous"></i> Hedef <i class="actual"></i> Gerçekleşen</div></div><div class="store-kpi-card-grid">' +
                valid.map(item => {
                    const attainment = item.old > 0 ? item.current / item.old * 100 : 0;
                    const width = Math.max(0, Math.min(100, attainment));
                    const suffix = item.currency ? ' TL' : '';
                    return '<section class="store-kpi-compare-card"><h4>' + safeChartLabel(item.name) + '</h4><div class="store-kpi-values"><div><span>HEDEF</span><strong>' + chartNumber(item.old, item.currency) + suffix + '</strong></div><div><span>GERÇEKLEŞEN</span><strong>' + chartNumber(item.current, item.currency) + suffix + '</strong></div></div><div class="store-kpi-progress-track"><span style="width:' + width + '%"></span></div><div class="store-kpi-progress-meta"><span>Hedef gerçekleşme</span><b>' + chartNumber(attainment) + '%</b></div></section>';
                }).join("") + '</div></article>';
        };
        const compareChart = (title, kicker, entries, oldLabel, newLabel, currency = false, extraClass = "") => {
            const valid = entries.filter(item => item.old !== null || item.current !== null);
            if (!valid.length) return '<article class="store-chart-card ' + extraClass + '"><div class="store-chart-heading"><div><span class="store-chart-kicker">' + kicker + '</span><h3>' + title + '</h3></div></div><div class="store-chart-empty">Karşılaştırma verisi bulunamadı.</div></article>';
            const max = Math.max(1, ...valid.flatMap(item => [item.old || 0, item.current || 0]));
            return '<article class="store-chart-card ' + extraClass + '"><div class="store-chart-heading"><div><span class="store-chart-kicker">' + kicker + '</span><h3>' + title + '</h3></div><div class="store-chart-legend"><i class="previous"></i> ' + oldLabel + '<i class="actual"></i> ' + newLabel + '</div></div><div class="store-demo-chart">' +
                valid.map(item => {
                    const oldWidth = Math.max(0, (item.old || 0) / max * 100);
                    const currentWidth = Math.max(0, (item.current || 0) / max * 100);
                    const change = item.rate !== undefined ? item.rate : (item.old ? ((item.current || 0) / item.old - 1) * 100 : 0);
                    const changeLabel = (change > 0 ? "+" : "") + chartNumber(change) + "%";
                    return '<div class="store-demo-row"><div class="store-demo-label"><strong>' + safeChartLabel(item.name) + '</strong><small>' + oldLabel + ' / ' + newLabel + '</small><span class="store-demo-rate">' + changeLabel + '</span></div><div class="store-demo-bars"><div class="store-demo-barline"><div class="store-demo-track"><i class="previous" style="width:' + oldWidth + '%"></i></div><b>' + chartNumber(item.old, item.currency ?? currency) + '</b></div><div class="store-demo-barline"><div class="store-demo-track"><i class="actual" style="width:' + currentWidth + '%"></i></div><b>' + chartNumber(item.current, item.currency ?? currency) + '</b></div></div></div>';
                }).join("") +
                '</div></article>';
        };
        const categoryChartEntries = [
            {name:raw("H4"),old:numeric("I5"),current:numeric("J5")},
            {name:raw("H7"),old:numeric("I8"),current:numeric("J8")},
            {name:raw("H10"),old:numeric("I11"),current:numeric("J11")}
        ].filter(item => item.name !== null && item.name !== undefined);
        const genderChartEntries = [15,16,17,18,19].map(row => ({
            name:raw("H"+row),old:numeric("I"+row),current:numeric("J"+row)
        })).filter(item => item.name !== null && item.name !== undefined);
        const stockChartEntries = [24,25,26,27].map(row => ({
            name:raw("H"+row),old:numeric("I"+row),current:numeric("J"+row)
        })).filter(item => item.name !== null && item.name !== undefined);
        const charts = '<section class="store-charts-grid" aria-label="KPI hedef gerçekleşme">' +
            attainmentChart() +
            '</section>';

        root.innerHTML = `
          <div class="store-status-filter-bar">
            <label for="storeStatusFilter">MAĞAZA VERİ FİLTRESİ</label>
            <select id="storeStatusFilter" onchange="setStoreStatusView(this.value)">
              <option value="main">Mağaza Ana Verileri</option>
              <option value="category">Kategori</option>
              <option value="gender">Cinsiyet</option>
              <option value="stock">Stok</option>
              <option value="all">Tüm Veriler</option>
            </select>
          </div>` + charts + groups.join("");
        const kpiSection = root.querySelector(".kpi-group");
        const kpiHeading = kpiSection && kpiSection.querySelector(".performance-group-heading");
        const kpiGrid = kpiSection && kpiSection.querySelector(".metric-card-grid");
        if (kpiHeading && kpiGrid) {
            const filter = document.createElement("select");
            filter.className = "kpi-filter-select";
            filter.setAttribute("aria-label", "KPI seç");
            filter.innerHTML = '<option value="all">Tüm KPI’lar</option>' +
                kpiRows.map(([label]) => '<option value="' + escapeHTML(label) + '">' + escapeHTML(label) + '</option>').join("");
            filter.addEventListener("change", () => {
                const selected = filter.value;
                kpiGrid.querySelectorAll(".kpi-row-card").forEach(item => {
                    item.hidden = selected !== "all" && item.querySelector("h4")?.textContent !== selected;
                });
                const summary = document.getElementById("storeActionSummary");
                if (summary) { summary.hidden = true; summary.innerHTML = ""; }
                applySelectedKpiLayout(kpiGrid, summary, selected);
            });
            kpiHeading.appendChild(filter);
        }
        const actionSummary = document.getElementById("storeActionSummary");
        if (actionSummary) { actionSummary.hidden = true; actionSummary.innerHTML = ""; }
        organizeStoreStatusTabs();
        renderStoreStatusVerticalDashboard(cells);
        applyStoreStatusView();
    } catch (error) {
        console.error("MAĞAZA PERFORMANS VERİSİ HATASI:", error);
        root.innerHTML = '<div class="performance-loading">Mağaza verisi şu anda okunamadı. Excel verisi ve otomatik güncelleme kontrol edilmeli.</div>';
    }
}

function applySelectedKpiLayout(kpiGrid, summaryRoot, selectedKpi) {
    if (!kpiGrid) return;
    const cards = [...kpiGrid.querySelectorAll(".kpi-row-card")];
    cards.forEach(card => {
        const oldLayout = card.querySelector(".kpi-selected-layout");
        if (oldLayout) {
            const values = oldLayout.querySelector(".kpi-values");
            if (values) card.insertBefore(values, oldLayout);
            oldLayout.remove();
        }
        card.classList.remove("kpi-card-selected");
    });
    kpiGrid.classList.toggle("kpi-grid-filtered", selectedKpi !== "all");
    if (summaryRoot) { summaryRoot.hidden = true; summaryRoot.innerHTML = ""; }
    if (selectedKpi === "all") return;
    const selectedCard = cards.find(card => card.querySelector("h4")?.textContent.trim() === selectedKpi);
    if (selectedCard) selectedCard.classList.add("kpi-card-selected");
}

function renderStoreActionSummary(cells, selectedKpi = "all") {
    const root = document.getElementById("storeActionSummary");
    if (!root) return;
    const getValue = address => {
        const cell = cells[address];
        if (!cell || cell.value === null || cell.value === undefined || cell.value === "") return null;
        const value = Number(cell.value);
        return Number.isFinite(value) ? value : null;
    };
    const definitions = [
        {name:"Ciro", target:"C17", actual:"D17", gap:"F17", action:"Ciro açığını kapatmak için yüksek potansiyelli ürünlere, müşteri ihtiyaç analizine ve satış fırsatlarına odaklan."},
        {name:"UPT", target:"C18", actual:"D18", gap:"F18", action:"Tamamlayıcı ürün önerilerini artır; ana ürünle uyumlu ikinci ürün fırsatlarını her müşteride değerlendir."},
        {name:"CR", target:"C19", actual:"D19", gap:"F19", action:"Müşteri karşılama, ihtiyaç analizi ve deneme sürecini güçlendirerek dönüşüm fırsatlarını artır."},
        {name:"ASP", target:"C20", actual:"D20", gap:"F20", action:"Ürün faydalarını doğru anlat; ihtiyaca uygun daha yüksek değerli alternatifleri karşılaştırmalı sun."},
        {name:"Fatura", target:"C21", actual:"D21", gap:"F21", action:"Müşteri trafiğini satışa dönüştürmek için aktif karşılama ve satış takibini güçlendir."},
        {name:"Ürün Adedi", target:"C22", actual:"D22", gap:"F22", action:"Birlikte kullanım ve tamamlayıcı ürün önerileriyle ürün adedini artır."},
        {name:"Trafik", target:"C23", actual:"D23", gap:"F23", action:"Mağaza içi karşılama ve dönüşüm hazırlığını güçlendir; trafik verisi tek başına müşteri davranışının nedenini göstermez."}
    ];
    const fmtNumber = (n, digits=1) => new Intl.NumberFormat("tr-TR", {maximumFractionDigits:digits}).format(n);
    const fmtPercent = n => new Intl.NumberFormat("tr-TR", {style:"percent",maximumFractionDigits:1}).format(n);
    const insights = [];
    definitions.filter(item => selectedKpi === "all" || item.name === selectedKpi).forEach(item => {
        const target = getValue(item.target);
        const actual = getValue(item.actual);
        const gap = getValue(item.gap);
        if (target === null || actual === null || target <= 0) return;
        const ratio = actual / target;
        const shortfall = gap !== null ? gap : ratio - 1;
        if (Math.abs(shortfall) < 0.02) {
            insights.push({type:"neutral",title:"🎯 "+item.name+" hedefe yakın",text:item.name+" gerçekleşmesi gereken seviyeye yakın. Mevcut ritmi koru ve veriyi takip et.",detail:"Gerçekleşen "+fmtNumber(actual,2)+" · Beklenen "+fmtNumber(target,2)});
        } else if (shortfall < 0) {
            insights.push({type:"warning",title:"⚠️ "+item.name+" hedefin gerisinde",text:item.action,detail:"Gerçekleşen "+fmtNumber(actual,2)+" · Beklenen "+fmtNumber(target,2)+" · Sapma "+fmtPercent(shortfall)});
        } else {
            insights.push({type:"positive",title:"😊 "+item.name+" hedefin üzerinde",text:item.name+" gerçekleşmesi gereken seviyenin üzerinde. Bu performansı koru ve diğer KPI'lara da odaklan.",detail:"Gerçekleşen "+fmtNumber(actual,2)+" · Beklenen "+fmtNumber(target,2)+" · Fark +"+fmtPercent(shortfall)});
        }
    });
    if (!insights.length) {
        root.innerHTML = '<div class="action-summary-empty">Günlük yorum oluşturmak için gerekli hedef ve gerçekleşen veriler bulunamadı. Veri mevcut olduğunda yorum otomatik hazırlanır.</div>';
        return;
    }
    const priority = {warning:0,neutral:1,positive:2};
    insights.sort((a,b)=>priority[a.type]-priority[b.type]);
    root.innerHTML = '<div class="action-summary-grid">'+insights.map(item=>'<article class="action-insight '+item.type+'"><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(item.text)+'</p><small>'+escapeHTML(item.detail)+'</small></article>').join("")+'</div>';
}



/* MAĞAZA DURUMU — onaylanan dört sekmeli premium rapor */
function organizeStoreStatusTabs() {
    const panel = document.querySelector(".store-status-panel");
    const source = document.getElementById("performanceSections");
    const summary = document.getElementById("storeActionSummary");
    if (!panel || !source) return;
    const oldPage = document.getElementById("storePerformancePage");
    if (oldPage) oldPage.remove();
    source.hidden = false;
    source.style.display = "grid";
    source.classList.add("store-status-horizontal");
    if (summary) {
        summary.hidden = false;
        summary.style.display = "block";
    }
}
function renderStoreStatusVerticalDashboard(cells) {
    const root = document.getElementById("performanceSections");
    if (!root || !cells) return;
    const rows = [17,18,19,20,21,22,23];
    root.querySelectorAll(".kpi-row-card").forEach((card,index) => {
        const row = rows[index];
        if (!row) return;
        const targetCell = cells["C"+row];
        const actualCell = cells["D"+row];
        const target = Number(targetCell?.value);
        const actual = Number(actualCell?.value);
        if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(actual)) return;
        const rate = Math.max(0, Math.min(100, actual / target * 100));
        const bar = document.createElement("div");
        bar.className = "store-status-progress";
        bar.setAttribute("role","img");
        bar.setAttribute("aria-label","Hedef gerçekleşmesi yüzde "+rate.toFixed(1));
        bar.innerHTML = '<span style="width:'+rate+'%"></span>';
        card.appendChild(bar);
        card.classList.add("store-status-kpi-horizontal");
    });
    root.querySelectorAll(".metric-card").forEach(card => card.classList.add("store-status-metric-horizontal"));
    root.querySelectorAll(".comparison-card").forEach(card => card.classList.add("store-status-comparison-horizontal"));
}
document.addEventListener("DOMContentLoaded", loadPerformanceDashboard);


// SOL ÜST HIZLI MODÜL MENÜSÜ
function toggleModuleMenu() {
    const menu = document.getElementById("moduleQuickMenu");
    const toggle = document.getElementById("moduleMenuToggle");
    if (!menu || !toggle) return;
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    toggle.setAttribute("aria-expanded", String(willOpen));
    toggle.setAttribute("aria-label", willOpen ? "Modül menüsünü kapat" : "Modül menüsünü aç");
}
function chooseModule(openModule) {
    const menu = document.getElementById("moduleQuickMenu");
    const toggle = document.getElementById("moduleMenuToggle");
    if (menu) menu.hidden = true;
    if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Modül menüsünü aç");
    }
    if (typeof openModule === "function") openModule();
    window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("click", function(event) {
    const menu = document.getElementById("moduleQuickMenu");
    const toggle = document.getElementById("moduleMenuToggle");
    if (!menu || !toggle || menu.hidden) return;
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Modül menüsünü aç");
    }
});


// Günlük görevler ve VM standartları
function showDailyTasks() {
  ["mainMenu","productSearchArea","sizeSearchArea","educationArea","vmStandardsArea"].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
  const el=document.getElementById("dailyTasksArea");if(el)el.style.display="block";
  window.scrollTo({top:0,behavior:"smooth"});
}
function showVmStandards() {
  ["mainMenu","productSearchArea","sizeSearchArea","educationArea","dailyTasksArea"].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
  const el=document.getElementById("vmStandardsArea");if(el)el.style.display="block";
  window.scrollTo({top:0,behavior:"smooth"});
}
function updateDailyTaskProgress() {
  const items=[...document.querySelectorAll("#dailyTaskList .work-task")];
  const done=items.filter(item=>item.querySelector("select")?.value && item.querySelector("textarea")?.value.trim()).length;
  const total=items.length;
  const label=document.getElementById("dailyTaskProgress"),bar=document.getElementById("dailyTaskProgressBar");
  if(label)label.textContent=done+" / "+total+" yanıtlandı";
  if(bar)bar.style.width=(total?done/total*100:0)+"%";
  items.forEach(item=>item.classList.toggle("done",!!item.querySelector("select")?.value && !!item.querySelector("textarea")?.value.trim()));
}
async function saveDailyTasks() {
  const button = document.getElementById("saveDailyTasksButton");
  const status = document.getElementById("dailyTaskSaveStatus");
  const firstName = document.getElementById("dailyTaskFirstName")?.value.trim() || "";
  const lastName = document.getElementById("dailyTaskLastName")?.value.trim() || "";
  const items = [...document.querySelectorAll("#dailyTaskList .work-task")];
  if (!firstName || !lastName) {
    if (status) status.textContent = "Lütfen kaydetmeden önce adınızı ve soyadınızı yazın.";
    document.getElementById(!firstName ? "dailyTaskFirstName" : "dailyTaskLastName")?.focus();
    return;
  }
  const tasks = items.map(item => ({
    task: item.querySelector("strong")?.textContent.trim() || "Görev",
    result: item.querySelector("select")?.value || "",
    note: item.querySelector("textarea")?.value.trim() || ""
  }));
  const unanswered = tasks.filter(task => !task.result || !task.note);
  if (unanswered.length) {
    if (status) status.textContent = "Göndermeden önce tüm maddeler için kontrol sonucu seçin ve açıklama yazın. Eksik madde: " + unanswered.length;
    items.find(item => !item.querySelector("select")?.value || !item.querySelector("textarea")?.value.trim())?.scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  if (button) { button.disabled = true; button.textContent = "Gönderiliyor…"; }
  if (status) status.textContent = "Kontrol listesi GitHub’a tarihli dosya olarak kaydediliyor…";
  try {
    const response = await fetch("/api/daily-task-notification", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        firstName, lastName,
        submittedAt: new Date().toISOString(),
        tasks
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "GitHub kaydı yapılamadı.");
    if (status) status.textContent = "✓ Görevler GitHub’a " + data.date + " tarihli dosya olarak kaydedildi.";
    if (window.alert) alert("Günlük görev kontrol listeniz GitHub’a kaydedildi: " + data.path);
  } catch (error) {
    if (status) status.textContent = "Gönderim başarısız: " + (error.message || "Lütfen tekrar deneyin.");
  } finally {
    if (button) { button.disabled = false; button.textContent = "✓ Görevleri Kaydet ve Bildir"; }
  }
}
function updateVmProgress() {
  const boxes=[...document.querySelectorAll("#vmTaskList input[type=checkbox]")],count=boxes.filter(x=>x.checked).length;
  const label=document.getElementById("vmProgress"),bar=document.getElementById("vmProgressBar");
  if(label)label.textContent=count+" / "+boxes.length+" tamamlandı";if(bar)bar.style.width=(count/boxes.length*100)+"%";
  boxes.forEach(x=>x.closest(".work-task")?.classList.toggle("done",x.checked));
}



/* ======================================================
   YENİ KAMERA SİSTEMİ · TEK AKIŞ / ZXING
   ====================================================== */
(function initBarcodeScanner(){
  "use strict";
  let stream=null, reader=null, scannerControls=null, libraryPromise=null;
  let scanning=false, opening=false, starting=false;
  const $=id=>document.getElementById(id);

  function styles(){
    if($("barcodeScannerStyles"))return;
    const s=document.createElement("style");s.id="barcodeScannerStyles";
    s.textContent=`
      #productCameraTools{display:inline-flex;margin:4px 0;padding:0;border:0;background:transparent;color:#fff;vertical-align:middle}
      #productCameraTools .pc-camera-icon{display:grid;place-items:center;width:43px;height:43px;min-height:43px;padding:0;border:1px solid #d5001c;border-radius:12px;background:#d5001c;color:#fff;font-size:23px;line-height:1;cursor:pointer}
      #productCameraTools .pc-status-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
      #productCameraStatus{display:none}
      #productCameraModal{position:fixed;inset:0;z-index:20000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.9)}
      #productCameraModal.pc-open{display:flex}
      #productCameraModal .pc-dialog{width:min(100%,560px);padding:14px;border:1px solid #4b2228;border-radius:15px;background:#101010;color:#fff}
      #productCameraModal video{display:block!important;width:100%!important;height:min(58vh,440px)!important;min-height:230px!important;max-height:62vh!important;object-fit:contain!important;border-radius:10px;background:#000}
      #productCameraModal .pc-guide{margin:12px 0;color:#ddd;font-size:12px;line-height:1.5;text-align:center}
      #productCameraModal .pc-modal-actions button{width:100%;min-height:46px;border:1px solid #555;border-radius:8px;background:#222;color:#fff;font-weight:800}
      @media(max-width:520px){#productCameraTools{padding:12px}#productCameraModal{padding:8px}#productCameraModal .pc-dialog{padding:11px}}
    `;
    document.head.appendChild(s);
  }
  function status(message){
    const el=$("productCameraStatus");if(el)el.textContent=message;
    const modalEl=$("productCameraModalStatus");if(modalEl)modalEl.textContent=message;
  }
  function normalize(value){return String(value??"").trim().replace(/[^0-9]/g,"");}
  function barcodeKeys(value){
    const code=normalize(value);
    if(!code)return [];
    // UPC-A 12 haneli barkodlar, Excel'deki EAN-13 kaydının başındaki 0 olmadan gelebilir.
    const keys=[code];
    if(code.length===12)keys.push("0"+code);
    if(code.length===13&&code.startsWith("0"))keys.push(code.slice(1));
    return [...new Set(keys)];
  }
  function inventoryMatch(value){
    const keys=barcodeKeys(value);
    if(!keys.length||!Array.isArray(products)||!products.length)return [];
    const keySet=new Set(keys);
    // Barkodun yanında Puma ürün/stok koduyla basılmış etiketi de eşleştir.
    const scanned=products.filter(item=>
      keySet.has(normalize(getBarkod(item))) ||
      keySet.has(normalize(getStokKodu(item)))
    );
    if(!scanned.length)return [];
    const codes=[...new Set(scanned.map(item=>String(getStokKodu(item)||"").trim()).filter(Boolean))];
    let matches=[];
    if(codes.length){
      const set=new Set(codes.map(v=>v.toLocaleLowerCase("tr-TR")));
      matches=products.filter(item=>set.has(String(getStokKodu(item)||"").trim().toLocaleLowerCase("tr-TR")));
    }else{
      const names=[...new Set(scanned.map(item=>getUrun(item).trim()).filter(Boolean))];
      matches=products.filter(item=>names.includes(getUrun(item).trim()));
    }
    return matches.filter(item=>getStok(item)>0);
  }
  function stop(){
    scanning=false;starting=false;opening=false;
    try{scannerControls?.stop?.();}catch(e){}
    scannerControls=null;
    if(stream){stream.getTracks().forEach(t=>{try{t.stop();}catch(e){}});stream=null;}
    const video=$("productCameraVideo");
    if(video){try{video.pause();}catch(e){};video.srcObject=null;}
  }
  function close(){
    stop();
    $("productCameraModal")?.classList.remove("pc-open");
  }
  async function openProduct(barcode){
    const code=normalize(barcode),matches=inventoryMatch(code);
    if(!matches.length)return false;
    const input=$("searchInput"),results=$("results");
    if(!input||!results){status("Ürün arama ekranı bulunamadı.");return false;}
    opening=true;
    status(code+" barkodu bulundu · Ürün açılıyor…");
    close();
    input.value=code;
    ["productCategoryFilter","productGenderFilter","productSizeFilter"].forEach(id=>{const el=$(id);if(el)el.value="";});
    renderProducts(matches,results);
    status(code+" barkodlu ürün bulundu.");
    $("productSearchArea")?.scrollIntoView({behavior:"smooth",block:"start"});
    return true;
  }
  async function loadZXing(){
    if(reader)return reader;
    if(!libraryPromise){
      libraryPromise=(async()=>{
        const sources=[
          "https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js",
          "https://unpkg.com/@zxing/browser@0.1.5/umd/zxing-browser.min.js"
        ];
        let last;
        for(const src of sources){
          try{
            await new Promise((resolve,reject)=>{
              const script=document.createElement("script");let done=false;
              const finish=err=>{
                if(done)return;done=true;clearTimeout(timer);
                if(err){script.remove();reject(err);}
                else if(window.ZXingBrowser?.BrowserMultiFormatReader)resolve();
                else{script.remove();reject(new Error("ZXing modülü yüklenemedi."));}
              };
              const timer=setTimeout(()=>finish(new Error("Barkod modülü zaman aşımı.")),10000);
              script.async=true;script.src=src;script.onload=()=>finish();script.onerror=()=>finish(new Error("CDN bağlantısı başarısız."));
              document.head.appendChild(script);
            });
            return window.ZXingBrowser;
          }catch(e){last=e;}
        }
        throw last||new Error("Barkod okuyucu yüklenemedi.");
      })().catch(e=>{libraryPromise=null;throw e;});
    }
    const ZX=await libraryPromise;
    const hints=new Map();
    if(ZX.DecodeHintType&&ZX.BarcodeFormat){
      hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS,[
        ZX.BarcodeFormat.EAN_13,ZX.BarcodeFormat.EAN_8,
        ZX.BarcodeFormat.UPC_A,ZX.BarcodeFormat.UPC_E,
        ZX.BarcodeFormat.CODE_128,ZX.BarcodeFormat.CODE_39,
        ZX.BarcodeFormat.ITF,ZX.BarcodeFormat.CODABAR
      ]);
      hints.set(ZX.DecodeHintType.TRY_HARDER,true);
    }
    reader=new ZX.BrowserMultiFormatReader(hints);
    return reader;
  }
  async function start(){
    if(scanning||starting)return;
    const modal=$("productCameraModal"),video=$("productCameraVideo");
    if(!modal||!video)return;
    starting=true;modal.classList.add("pc-open");
    status("Kamera hazırlanıyor…");
    try{
      if(!window.isSecureContext)throw new Error("Kamera için uygulamayı HTTPS üzerinden açın.");
      // Bazı iPhone tarayıcı/iç tarayıcı sürümlerinde getUserMedia sunulmaz.
      // Bu durumda iOS'un yerel kamera yakalama ekranını aç ve çekilen barkodu çöz.
      if(!navigator.mediaDevices?.getUserMedia){
        starting=false;
        const picker=document.createElement("input");
        picker.type="file";picker.accept="image/*";picker.setAttribute("capture","environment");
        picker.style.position="fixed";picker.style.left="-10000px";
        document.body.appendChild(picker);
        picker.addEventListener("change",async()=>{
          const file=picker.files?.[0];picker.remove();
          if(!file)return;
          status("Fotoğraftaki barkod okunuyor…");
          try{
            const ZX=await loadZXing();
            const url=URL.createObjectURL(file);
            try{
              const result=await reader.decodeFromImageUrl(url);
              const code=normalize(result?.getText?.());
              if(code&&inventoryMatch(code).length)await openProduct(code);
              else status(code?"Barkod okundu: "+code+" · Stok eşleşmesi bulunamadı.":"Barkod okunamadı. Daha net ve yakından tekrar deneyin.");
            }finally{URL.revokeObjectURL(url);}
          }catch(e){status("Barkod fotoğrafı okunamadı: "+(e?.message||"Tekrar deneyin."));}
        },{once:true});
        picker.click();
        return;
      }
      // iOS Safari: Kamera iznini kullanıcı dokunuşunun hemen ardından iste.
      // Ağdan barkod kütüphanesi yüklemeyi kamera izninden SONRA yap.
      let lastError=null;
      const constraints=[
        {audio:false,video:{facingMode:{exact:"environment"},width:{ideal:1280},height:{ideal:720}}},
        {audio:false,video:{facingMode:{ideal:"environment"}}},
        {audio:false,video:true}
      ];
      for(const c of constraints){
        try{stream=await navigator.mediaDevices.getUserMedia(c);break;}
        catch(e){lastError=e;if(e.name==="NotAllowedError"||e.name==="SecurityError")break;}
      }
      if(!stream)throw lastError||new Error("Kamera açılamadı.");
      if(!starting){stream.getTracks().forEach(t=>t.stop());stream=null;return;}
      video.pause();
      video.removeAttribute("src");
      video.setAttribute("autoplay","");
      video.setAttribute("muted","");
      video.setAttribute("playsinline","");
      video.setAttribute("webkit-playsinline","");
      video.autoplay=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.controls=false;
      video.srcObject=stream;
      const activeTrack=stream.getVideoTracks?.()[0];
      if(activeTrack?.applyConstraints){
        try{
          const caps=activeTrack.getCapabilities?.()||{};
          const advanced=[];
          if(Array.isArray(caps.focusMode)&&caps.focusMode.includes("continuous"))advanced.push({focusMode:"continuous"});
          if(caps.zoom&&typeof caps.zoom.max==="number")advanced.push({zoom:Math.min(caps.zoom.max,Math.max(caps.zoom.min||1,1.35))});
          if(advanced.length)await activeTrack.applyConstraints({advanced});
        }catch(e){}
      }
      await new Promise((resolve,reject)=>{
        let settled=false;
        const finish=err=>{if(settled)return;settled=true;clearTimeout(timer);video.removeEventListener("loadedmetadata",ready);if(err)reject(err);else resolve();};
        const ready=()=>{if(video.videoWidth>0)finish();};
        const timer=setTimeout(()=>finish(new Error("Kamera görüntüsü alınamadı. Safari'de kamera iznini kontrol edin.")),9000);
        video.addEventListener("loadedmetadata",ready);
        if(video.readyState>=1&&video.videoWidth>0)ready();
      });
      await video.play();
      if(video.videoWidth===0)throw new Error("Kamera görüntüsü başlatılamadı.");
      if(!starting)return;
      // Kamera akışı başladıktan sonra barkod motorunu yükle; ikinci kamera isteği yok.
      const ZX=await loadZXing();
      if(!starting)return;
      scanning=true;starting=false;
      status("Kamera açık · Barkodu kadrajın ortasına tutun.");
      // iOS Safari: canlı videoyu küçük bir canvas'a çizerek çöz.
      // Video elementini doğrudan çözümlemek yerine her kareyi ayrı oku.
      const canvas=document.createElement("canvas");
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      if(!ctx)throw new Error("Barkod görüntüsü hazırlanamadı.");
      let misses=0;
      const scanFrames=async()=>{
        while(scanning&&!opening){
          try{
            if(video.readyState>=2&&video.videoWidth&&video.videoHeight){
              // Barkod alanını merkezden kırpıp büyüt: iPhone'un geniş kamera
              // görüntüsünde küçük kalan EAN barkodlarını daha kolay algılar.
              const cropW=Math.round(video.videoWidth*.90);
              const cropH=Math.round(video.videoHeight*.76);
              const sx=Math.round((video.videoWidth-cropW)/2);
              const sy=Math.round((video.videoHeight-cropH)/2);
              const scale=Math.min(1.5,1280/cropW);
              const w=Math.max(1,Math.round(cropW*scale)),h=Math.max(1,Math.round(cropH*scale));
              if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
              ctx.drawImage(video,sx,sy,cropW,cropH,0,0,w,h);
              const result=reader.decodeFromCanvas(canvas);
              const code=normalize(result?.getText?.());
              if(code&&scanning&&!opening){
                if(inventoryMatch(code).length){await openProduct(code);break;}
                status("Okunan kod: "+code+" · Stokta eşleşme yok. Tarama sürüyor.");
              }
              misses=0;
            }
          }catch(err){
            const name=err?.name||"";
            if(!/NotFound|Checksum|Format/i.test(name)){
              misses++;
              if(misses===1||misses%20===0)status("Okuyucu: "+(err?.message||name||"Kare okunamadı")+" · Tekrar deneniyor.");
            }
          }
          if(scanning&&!opening)await new Promise(resolve=>setTimeout(resolve,150));
        }
      };
      scannerControls={stop:()=>{scanning=false;}};
      status("Kamera açık · Barkodu düz ve net tutun.");
      scanFrames().catch(err=>{status("Tarama hatası: "+(err?.message||"Tekrar deneyin."));});

    }catch(error){
      stop();
      const message=error?.name==="NotAllowedError"?"Kamera izni reddedildi. iPhone Ayarlar > Safari > Kamera bölümünden izin verin.":error?.name==="NotReadableError"?"Kamera başka bir uygulama tarafından kullanılıyor.":error?.name==="NotFoundError"?"Cihazda kamera bulunamadı.":(error?.message||"Bilinmeyen kamera hatası");
      status("Kamera açılamadı: "+message);
    }
  }
  function mount(){
    const area=$("productSearchArea"),input=$("searchInput");
    if(!area||!input||$("productCameraTools"))return;
    styles();
    const panel=document.createElement("section");panel.id="productCameraTools";
    panel.innerHTML='<button type="button" id="productCameraOpen" class="pc-camera-icon" aria-label="Kamerayla barkod okut" title="Kamerayla barkod okut">📷</button><span id="productCameraStatus" role="status" aria-live="polite" class="pc-status-sr"></span>';
    input.insertAdjacentElement("afterend",panel);
    const modal=document.createElement("div");modal.id="productCameraModal";
    modal.innerHTML='<div class="pc-dialog"><video id="productCameraVideo" autoplay muted playsinline webkit-playsinline></video><p id="productCameraModalStatus" class="pc-guide" role="status" aria-live="polite">Kamera hazırlanıyor…</p><p class="pc-guide">Barkodu kameranın ortasında, düz ve net tutun. Okunduğunda ürün otomatik açılır.</p><div class="pc-modal-actions"><button type="button" id="productCameraClose">KAMERAYI KAPAT</button></div></div>';
    document.body.appendChild(modal);
    $("productCameraOpen").addEventListener("click",start);
    $("productCameraClose").addEventListener("click",close);
    modal.addEventListener("click",e=>{if(e.target===modal)close();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    window.addEventListener("pagehide",stop);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
