let products = [];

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
    const productSearchArea = document.getElementById("productSearchArea");
    const sizeSearchArea = document.getElementById("sizeSearchArea");
    const educationArea = document.getElementById("educationArea");
    const dailyTasksArea = document.getElementById("dailyTasksArea");
    const vmStandardsArea = document.getElementById("vmStandardsArea");
    if (mainMenu) mainMenu.style.display = "none";
    if (dailyTasksArea) dailyTasksArea.style.display = "none";
    if (vmStandardsArea) vmStandardsArea.style.display = "none";
    if (productSearchArea) productSearchArea.style.display = "block";
    if (sizeSearchArea) sizeSearchArea.style.display = "none";
    if (educationArea) educationArea.style.display = "none";
    const input = document.getElementById("searchInput");
    if (input) {
        input.value = "";
        setTimeout(function () { input.focus(); }, 100);
    }
    const results = document.getElementById("results");
    if (results) results.innerHTML = "";
}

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
function searchProducts(text) {
    const results = document.getElementById("results");
    if (!results) return;
    const search = String(text || "").trim().toLocaleLowerCase("tr-TR");
    const selectedCategory = document.getElementById("productCategoryFilter")?.value || "";
    const selectedGender = document.getElementById("productGenderFilter")?.value || "";
    const selectedSize = (document.getElementById("productSizeFilter")?.value || "").trim().toLocaleLowerCase("tr-TR");
    if (!search && !selectedCategory && !selectedGender && !selectedSize) {
        results.innerHTML = "";
        return;
    }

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

    list.forEach(function (item) {
        if (getStok(item) <= 0) return;

        const stokKodu = getStokKodu(item);
        const barkod = getBarkod(item);
        const urun = getUrun(item);
        const image = getGorsel(item);

        const key = stokKodu || barkod || urun;

        if (!grouped[key]) {
            grouped[key] = {
                urun: urun || "-",
                stokKodu: stokKodu || "-",
                barkod: barkod || "-",
                kategori: getKategori(item) || "-",
                cinsiyet: getCinsiyet(item) || "-",
                sezon: getSezon(item) || "-",
                gorsel: image || "",
                totalStock: 0,
                sizes: []
            };
        } else if (!grouped[key].gorsel && image) {
            grouped[key].gorsel = image;
        }

        grouped[key].sizes.push({
            beden: getBeden(item) || "-",
            stok: getStok(item)
        });
        grouped[key].totalStock += getStok(item);
    });

    let html = "";

    Object.values(grouped).forEach(function (product) {
        const sizeMap = {};

        product.sizes.forEach(function (size) {
            const key = String(size.beden).trim().toLocaleLowerCase("tr-TR");
            if (!sizeMap[key]) {
                sizeMap[key] = { beden: size.beden, stok: 0 };
            }
            sizeMap[key].stok += Number(size.stok) || 0;
        });

        product.sizes = Object.values(sizeMap).filter(size => size.stok > 0);

        if (product.sizes.length === 0) return;

        product.sizes.sort(function (a, b) {
            const aNum = parseFloat(String(a.beden).replace(",", "."));
            const bNum = parseFloat(String(b.beden).replace(",", "."));

            if (!isNaN(aNum) && !isNaN(bNum)) {
                return aNum - bNum;
            }
            return String(a.beden).localeCompare(String(b.beden), "tr-TR");
        });

        let sizeHTML = "";
        product.sizes.forEach(function (size) {
            let stockClass = size.stok <= 2 ? "low-stock" : "";
            sizeHTML += `
                <div class="size-box ${stockClass}">
                    <span class="size">${escapeHTML(size.beden)}</span>
                    <span class="quantity">${size.stok}</span>
                </div>
            `;
        });

        const image = findImage(product);

        html += `
            <div class="product-card">
                ${image ? `
                <div class="product-image">
                    <img src="${escapeHTML(image)}" alt="${escapeHTML(product.urun)}" loading="lazy" referrerpolicy="no-referrer" onerror="tryNextImage(this);">
                </div>
                ` : ""}
                <div class="product-name">${escapeHTML(product.urun)}</div>
                <div><strong>Ürün Kodu:</strong> ${escapeHTML(product.stokKodu)}</div>
                <div><strong>Barkod:</strong> ${escapeHTML(product.barkod)}</div>
                <div><strong>Kategori:</strong> ${escapeHTML(product.kategori)}</div>
                <div><strong>Cinsiyet:</strong> ${escapeHTML(product.cinsiyet)}</div>
                <div><strong>Sezon:</strong> ${escapeHTML(product.sezon)}</div>
                <div><strong>TOPLAM RENK STOĞU:</strong> ${product.totalStock}</div>
                <div class="size-title">BEDEN / STOK</div>
                <div class="sizes">${sizeHTML}</div>
            </div>
        `;
    });

    if (!html.trim()) {
        container.innerHTML = "<div class='notfound'>❌ Stokta ürün bulunamadı.</div>";
        return;
    }

    container.innerHTML = html;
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
   CANLI BARKOD OKUMA · SÜREKLİ ZXING TARAMA
   ====================================================== */
(function initBarcodeScanner(){
  "use strict";
  let stream=null, reader=null, scannerControls=null, libraryPromise=null;
  let scanning=false, opening=false;
  const $=id=>document.getElementById(id);

  function styles(){
    if($("barcodeScannerStyles"))return;
    const s=document.createElement("style");s.id="barcodeScannerStyles";
    s.textContent=`
      #productCameraTools{margin:0 0 16px;padding:15px;border:1px solid #5a1720;border-left:4px solid #d5001c;border-radius:12px;background:linear-gradient(135deg,#111,#1b090c);color:#fff}
      #productCameraTools .pc-title{font-size:13px;font-weight:900;letter-spacing:.6px;margin-bottom:6px}
      #productCameraTools .pc-help{font-size:11px;line-height:1.5;color:#c9c9c9;margin-bottom:12px}
      #productCameraTools button{min-height:43px;padding:10px 14px;border:1px solid #d5001c;border-radius:9px;background:#d5001c;color:#fff;font-weight:800;font-size:12px;cursor:pointer}
      #productCameraStatus{margin-top:10px;color:#eee;font-size:12px;line-height:1.5}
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
  function normalize(value){return String(value||"").replace(/[^0-9]/g,"");}
  function inventoryMatch(value){
    const code=normalize(value);
    if(!code||!Array.isArray(products))return [];
    // Önce okutulan barkodun tam kaydını bul; ardından aynı ürün koduna
    // (renk varyantına) ait tüm beden kayıtlarını getir.
    const scannedRecords=products.filter(item=>normalize(getBarkod(item))===code);
    if(!scannedRecords.length)return [];
    const productCodes=[...new Set(scannedRecords.map(item=>String(getStokKodu(item)||"").trim()).filter(Boolean))];
    let matches=[];
    if(productCodes.length){
      const codeSet=new Set(productCodes.map(v=>v.toLocaleLowerCase("tr-TR")));
      matches=products.filter(item=>codeSet.has(String(getStokKodu(item)||"").trim().toLocaleLowerCase("tr-TR")));
    }else{
      const names=[...new Set(scannedRecords.map(item=>getUrun(item).trim()).filter(Boolean))];
      matches=products.filter(item=>names.includes(getUrun(item).trim()));
    }
    return matches.filter(item=>getStok(item)>0);
  }
  function stop(){
    scanning=false;opening=false;
    try{scannerControls?.stop?.();}catch(error){}
    scannerControls=null;
    if(stream){stream.getTracks().forEach(track=>track.stop());stream=null;}
    const video=$("productCameraVideo");if(video){video.pause?.();video.srcObject=null;}
    try{reader?.reset?.();}catch(error){}
  }
  function close(){
    stop();$("productCameraModal")?.classList.remove("pc-open");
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
        let lastError;
        for(const src of sources){
          try{
            await new Promise((resolve,reject)=>{
              const script=document.createElement("script");
              let settled=false;
              const finish=(error)=>{
                if(settled)return;
                settled=true;
                clearTimeout(timer);
                if(error){script.remove();reject(error);}
                else if(window.ZXingBrowser?.BrowserMultiFormatReader)resolve();
                else{script.remove();reject(new Error("Barkod okuyucu modülü yüklenemedi."));}
              };
              const timer=setTimeout(()=>finish(new Error("Barkod okuyucu zaman aşımına uğradı.")),12000);
              script.async=true;
              script.src=src;
              script.onload=()=>finish();
              script.onerror=()=>finish(new Error("Kaynak yüklenemedi: "+src));
              document.head.appendChild(script);
            });
            return window.ZXingBrowser;
          }catch(error){lastError=error;}
        }
        throw new Error("Barkod okuyucu iki kaynaktan da yüklenemedi. Son hata: "+(lastError?.message||"bağlantı hatası"));
      })().catch(error=>{libraryPromise=null;throw error;});
    }
    const ZX=await libraryPromise;
    reader=new ZX.BrowserMultiFormatReader();
    return reader;
  }
  async function start(){
    if(scanning)return;
    const modal=$("productCameraModal"),video=$("productCameraVideo");
    if(!modal||!video)return;
    modal.classList.add("pc-open");
    status("Kamera bağlantısı kuruluyor…");
    try{
      if(!window.isSecureContext)throw new Error("Apple cihazında kamera için uygulamayı HTTPS adresinden Safari ile açın.");
      if(!navigator.mediaDevices||typeof navigator.mediaDevices.getUserMedia!=="function")throw new Error("Bu tarayıcı kamera erişimini desteklemiyor. Uygulamayı güncel Safari'de açın.");
      // iPhone/iPad Safari için arka kamera tercihi; desteklenmeyen kısıtlar sırayla gevşetilir.
      const constraints=[
        {audio:false,video:{facingMode:{exact:"environment"}}},
        {audio:false,video:{facingMode:{ideal:"environment"}}},
        {audio:false,video:true}
      ];
      let lastError=null;
      for(const constraint of constraints){
        try{stream=await navigator.mediaDevices.getUserMedia(constraint);break;}
        catch(error){lastError=error;if(error?.name==="NotAllowedError"||error?.name==="SecurityError")break;}
      }
      if(!stream)throw lastError||new Error("Kamera açılamadı.");
      video.pause();
      try{video.srcObject=null;}catch(error){}
      video.muted=true;
      video.defaultMuted=true;
      video.autoplay=true;
      video.playsInline=true;
      video.setAttribute("autoplay","");
      video.setAttribute("muted","");
      video.setAttribute("playsinline","");
      video.setAttribute("webkit-playsinline","");
      video.setAttribute("x-webkit-airplay","deny");
      video.style.cssText="display:block!important;visibility:visible!important;opacity:1!important;width:100%!important;height:auto!important;min-height:240px!important;max-height:62vh!important;object-fit:contain!important;background:#111!important;";
      // iPhone Safari: inline oynatmayı srcObject atanmadan önce garanti et.
      video.setAttribute("playsinline","");
      video.setAttribute("webkit-playsinline","");
      video.setAttribute("muted","");
      video.playsInline=true;
      video.muted=true;
      video.defaultMuted=true;
      video.autoplay=true;
      video.controls=false;
      video.srcObject=stream;

      const waitForRealFrame=(timeoutMs)=>new Promise((resolve,reject)=>{
        let frameCallbackId=null,settled=false;
        const timer=setTimeout(()=>{
          if(settled)return;settled=true;
          if(frameCallbackId!==null&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frameCallbackId);
          reject(new Error("Kamera izni alındı ancak iPhone video görüntüsü üretmedi. Safari sekmesini kapatıp yeniden açın."));
        },timeoutMs);
        const finish=()=>{
          if(settled)return;settled=true;clearTimeout(timer);
          if(frameCallbackId!==null&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frameCallbackId);
          resolve();
        };
        const check=()=>{
          if(settled)return;
          const track=stream?.getVideoTracks?.()[0];
          if(video.videoWidth>0&&video.videoHeight>0&&video.readyState>=2&&track?.readyState==="live"){
            if(typeof video.requestVideoFrameCallback==="function"){
              frameCallbackId=video.requestVideoFrameCallback(()=>finish());
              return;
            }
            finish();return;
          }
          requestAnimationFrame(check);
        };
        check();
      });
      const playInline=async()=>{
        const result=video.play();
        if(result&&typeof result.then==="function")await result;
      };
      await playInline();
      try{
        await waitForRealFrame(7000);
      }catch(firstFrameError){
        // WebKit bazen canlı MediaStream'i bağlasa da video katmanını siyah bırakır.
        // Akışı kapatmadan video katmanını yeniden oluşturup tekrar oynat.
        video.pause();
        video.srcObject=null;
        await new Promise(resolve=>setTimeout(resolve,180));
        video.srcObject=stream;
        await playInline();
        await waitForRealFrame(7000);
      }
      scanning=true;
      status("Kamera görüntüsü açık. Barkodu kadrajın ortasında tutun…");
      let nativeDetector=null;
      if("BarcodeDetector" in window){
        try{nativeDetector=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e","code_128","code_39","itf"]});}
        catch(error){nativeDetector=null;}
      }
      let decoderStarted=false;
      const handleDecodedCode=async(rawValue)=>{
        if(!scanning||opening)return;
        const code=normalize(rawValue);
        if(!code)return;
        const matches=inventoryMatch(code);
        if(matches.length){await openProduct(code);return;}
        status("Barkod algılandı: "+code+" · Yüklü stokta eşleşme bulunamadı. Okumaya devam ediliyor…");
      };
      const startZXingFallback=async()=>{
        if(decoderStarted||!scanning)return;
        decoderStarted=true;
        status("Alternatif barkod okuyucu devreye giriyor…");
        const ZX=await loadZXing();
        if(!scanning)return;
        const controls=await reader.decodeFromVideoElement(video,(result,error)=>{
          if(!scanning||opening||!result)return;
          handleDecodedCode(result.getText?.());
        });
        scannerControls=controls;
        status("Barkod okuyucu aktif. Barkodu kameraya yaklaştırın…");
      };
      if(nativeDetector){
        const detectLoop=async()=>{
          if(!scanning||!stream||decoderStarted)return;
          try{
            const found=await nativeDetector.detect(video);
            if(found?.length)await handleDecodedCode(found[0].rawValue);
          }catch(error){}
          if(scanning&&!decoderStarted)setTimeout(detectLoop,160);
        };
        detectLoop();
        // iOS'un yerleşik BarcodeDetector'ı sessizce sonuç üretmezse ZXing'e geç.
        setTimeout(()=>startZXingFallback().catch(error=>{
          if(scanning)status("Barkod okuyucu başlatılamadı: "+(error?.message||"Bilinmeyen hata"));
        }),2500);
      }else{
        await startZXingFallback();
      }
    }catch(error){
      stop();
      const cameraError=error?.name==="NotAllowedError"?"iPhone/iPad kamera izni reddedildi. Ayarlar > Safari > Kamera bölümünden İzin Ver'i seçin; ayrıca web sitesi ayarında Kamera > İzin Ver olduğundan emin olun.":error?.name==="NotFoundError"?"Cihazda kullanılabilir kamera bulunamadı.":error?.name==="NotReadableError"?"Kamera başka bir uygulama tarafından kullanılıyor. Diğer kamera uygulamalarını kapatıp yeniden deneyin.":error?.name==="OverconstrainedError"?"Arka kamera seçilemedi; cihazın varsayılan kamerası denenemedi.":error?.name==="SecurityError"?"Safari güvenlik ayarı kamera erişimini engelliyor. Uygulamayı doğrudan HTTPS adresinden Safari'de açın.":(error.message||"Bilinmeyen hata");
      status("Kamera hatası: "+cameraError);
      const modalStatus=$("productCameraModalStatus");
      if(modalStatus)modalStatus.textContent="Kamera açılamadı: "+cameraError;
    }
  }
  function mount(){
    const area=$("productSearchArea"),input=$("searchInput");
    if(!area||!input||$("productCameraTools"))return;
    styles();
    const panel=document.createElement("section");panel.id="productCameraTools";
    panel.innerHTML='<div class="pc-title">▦ CANLI BARKOD OKUTMA</div><div class="pc-help">Kamerayı açın ve ürünün barkodunu gösterin. Okunan barkod stok tablosundaki Barkod alanıyla eşleştiğinde ürün ve beden stokları otomatik açılır.</div><button type="button" id="productCameraOpen">BARKOD OKUT</button><div id="productCameraStatus" role="status" aria-live="polite">Barkod okutmak için kamerayı açın.</div>';
    input.insertAdjacentElement("afterend",panel);
    const modal=document.createElement("div");modal.id="productCameraModal";
    modal.innerHTML='<div class="pc-dialog"><video id="productCameraVideo" autoplay muted playsinline webkit-playsinline></video><p id="productCameraModalStatus" class="pc-guide" role="status" aria-live="polite">Kamera bağlantısı kuruluyor…</p><p class="pc-guide">Barkodu kameranın ortasında, düz ve net tutun. Okunduğunda ürün otomatik açılır.</p><div class="pc-modal-actions"><button type="button" id="productCameraClose">KAMERAYI KAPAT</button></div></div>';
    document.body.appendChild(modal);
    $("productCameraOpen").addEventListener("click",start);
    $("productCameraClose").addEventListener("click",close);
    modal.addEventListener("click",event=>{if(event.target===modal)close();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
  window.addEventListener("pagehide",stop);
})();
