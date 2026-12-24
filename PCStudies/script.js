// ==================================
// PCSTUDIES - MAIN JAVASCRIPT
// ==================================

// Google AdSense Configuration:
// Run .agents/skills/pcstudies-publisher/scripts/configure-adsense.ps1 once approved,
// or fill in your Publisher ID ("ca-pub-...") and optional Ad Unit slot IDs below.
const PCSTUDIES_ADSENSE_CONFIG = {
    client: "",
    slots: {
        leaderboard: "",
        inArticle: "",
        sidebar: ""
    }
};

(function initAdSenseSlots() {
    const client = PCSTUDIES_ADSENSE_CONFIG.client;
    if (!client) return;

    const alreadyLoaded = document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]');
    if (!alreadyLoaded) {
        const adScript = document.createElement("script");
        adScript.async = true;
        adScript.crossOrigin = "anonymous";
        adScript.src =
            "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
            encodeURIComponent(client);
        document.head.appendChild(adScript);
    }

    const slots = document.querySelectorAll(".ad-slot");
    slots.forEach(function (slot) {
        let slotId = "";
        if (slot.classList.contains("ad-slot--leaderboard")) slotId = PCSTUDIES_ADSENSE_CONFIG.slots.leaderboard;
        else if (slot.classList.contains("ad-slot--in-article")) slotId = PCSTUDIES_ADSENSE_CONFIG.slots.inArticle;
        else if (slot.classList.contains("ad-slot--sidebar")) slotId = PCSTUDIES_ADSENSE_CONFIG.slots.sidebar;

        if (!slotId) return;

        slot.classList.add("is-active");
        const ins = slot.querySelector("ins.adsbygoogle");
        if (ins) {
            ins.setAttribute("data-ad-client", client);
            ins.setAttribute("data-ad-slot", slotId);
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (e) {
                // AdSense initializes asynchronously once script loads.
            }
        }
    });
})();

// 1. Mobile Navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        const isOpen = navLinks.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll(".nav-links a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// 2. Course Search on Home / Track pages
const searchInput = document.getElementById("courseSearch");
const courseCards = document.querySelectorAll(".course-card");

if (searchInput && courseCards.length) {
    searchInput.addEventListener("input", function () {
        const searchText = searchInput.value.toLowerCase().trim();

        courseCards.forEach(function (card) {
            const cardText = card.textContent.toLowerCase();
            card.style.display = cardText.includes(searchText) ? "" : "none";
        });
    });
}

// 3. Course Information & Dynamic Resources (course.html)
const courses = {
    class6: {
        title: "Classes 6–8 Foundation",
        description: "Build strong fundamentals in Mathematics, Science, English, and Coding.",
        materials: [
            { label: "PCStudies Library Index (PDF)", href: "materials/pdfs/00_PCStudies_Library_Index.pdf" },
            { label: "HTML & CSS Beginner Web Guide", href: "articles/html-css-responsive-web-design.html" },
            { label: "Python Basics for Beginners", href: "articles/python-basics-for-beginners.html" }
        ]
    },
    class10: {
        title: "Classes 9–10 SSC & Board Prep",
        description: "Prepare for Class 10 board examinations with structured notes and formula sheets.",
        materials: [
            { label: "Class 10 SSC Mathematics Notes (PDF)", href: "materials/pdfs/Class-10-SSC-Mathematics-Notes.pdf" },
            { label: "Class 10 SSC Science Notes (PDF)", href: "materials/pdfs/Class-10-SSC-Science-Notes.pdf" },
            { label: "Class 10 Science Clear Formula Reference (PDF)", href: "materials/pdfs/PCStudies-Class-10-Science-Clear-Formula-Reference.pdf" },
            { label: "Quadratic Equations Complete Guide", href: "articles/class-10-mathematics-quadratic-equations.html" }
        ]
    },
    intermediate: {
        title: "Classes 11–12 Intermediate",
        description: "Strengthen core concepts in MPC, BiPC, and Computer Science.",
        materials: [
            { label: "C Programming Fundamentals & Pointers", href: "articles/c-programming-fundamentals-pointers.html" },
            { label: "Python Basics for Beginners", href: "articles/python-basics-for-beginners.html" },
            { label: "General Science Notes (PDF)", href: "materials/pdfs/05_General_Science.pdf" }
        ]
    },
    college: {
        title: "College & Programming Studies",
        description: "Master Python, JavaScript, HTML/CSS, C, and core Computer Science skills.",
        materials: [
            { label: "Python Basics for Beginners", href: "articles/python-basics-for-beginners.html" },
            { label: "JavaScript DOM & Events Guide", href: "articles/javascript-dom-and-events-guide.html" },
            { label: "HTML & CSS Responsive Design", href: "articles/html-css-responsive-web-design.html" },
            { label: "C Programming & Pointers Guide", href: "articles/c-programming-fundamentals-pointers.html" }
        ]
    },
    tspsc: {
        title: "TSPSC / APPSC State Exams",
        description: "Comprehensive General Studies, Telangana & AP GK, and Polity preparation.",
        materials: [
            { label: "01 Indian Polity (PDF)", href: "materials/pdfs/01_Indian_Polity.pdf" },
            { label: "06 Telangana & AP GK (PDF)", href: "materials/pdfs/06_Telangana_AP_GK.pdf" },
            { label: "Fundamental Rights Exam Guide", href: "articles/indian-polity-fundamental-rights-guide.html" }
        ]
    },
    upsc: {
        title: "UPSC Civil Services",
        description: "Structured preparation across Indian Polity, History, Geography, Economy, and Environment.",
        materials: [
            { label: "01 Indian Polity (PDF)", href: "materials/pdfs/01_Indian_Polity.pdf" },
            { label: "02 Indian History (PDF)", href: "materials/pdfs/02_Indian_History.pdf" },
            { label: "03 Indian Geography (PDF)", href: "materials/pdfs/03_Indian_Geography.pdf" },
            { label: "04 Indian Economy (PDF)", href: "materials/pdfs/04_Indian_Economy.pdf" },
            { label: "08 Environment & Current Affairs (PDF)", href: "materials/pdfs/08_Environment_Disaster_Current_Affairs_Guide.pdf" }
        ]
    },
    ssc: {
        title: "SSC / Railway / Banking",
        description: "Sharpen Quantitative Aptitude, General Awareness, and Reasoning speed.",
        materials: [
            { label: "07 General Studies & Aptitude (PDF)", href: "materials/pdfs/07_General_Studies_Aptitude.pdf" },
            { label: "05 General Science (PDF)", href: "materials/pdfs/05_General_Science.pdf" },
            { label: "Quadratic Equations Quick Methods", href: "articles/class-10-mathematics-quadratic-equations.html" }
        ]
    },
    neet: {
        title: "NEET / JEE Preparation",
        description: "Concept revision, formula sheets, and science problem-solving guides.",
        materials: [
            { label: "Science Formula Reference (PDF)", href: "materials/pdfs/PCStudies-Class-10-Science-Clear-Formula-Reference.pdf" },
            { label: "General Science Concept Notes (PDF)", href: "materials/pdfs/05_General_Science.pdf" }
        ]
    },
    defence: {
        title: "Police / Defence Recruitment",
        description: "GK, Aptitude, and General Studies essentials for recruitment tests.",
        materials: [
            { label: "06 Telangana & AP GK (PDF)", href: "materials/pdfs/06_Telangana_AP_GK.pdf" },
            { label: "07 General Studies & Aptitude (PDF)", href: "materials/pdfs/07_General_Studies_Aptitude.pdf" }
        ]
    }
};

const params = new URLSearchParams(window.location.search);
const courseId = params.get("course");
const courseTitle = document.getElementById("courseTitle");
const courseDescription = document.getElementById("courseDescription");
const courseMaterialsList = document.getElementById("courseMaterialsList");

if (courseTitle && courseDescription) {
    const course = courses[courseId];
    if (course) {
        courseTitle.textContent = course.title;
        courseDescription.textContent = course.description;
        document.title = course.title + " | PCStudies";

        if (courseMaterialsList && course.materials) {
            courseMaterialsList.innerHTML = "";
            course.materials.forEach(function (item) {
                const li = document.createElement("li");
                const span = document.createElement("span");
                span.textContent = item.label;

                if (item.href.toLowerCase().endsWith(".pdf")) {
                    const actions = document.createElement("div");
                    actions.className = "material-actions";
                    const fileName = item.href.split("/").pop();

                    const dlLink = document.createElement("a");
                    dlLink.href = item.href;
                    dlLink.className = "download-btn";
                    dlLink.setAttribute("download", fileName);
                    dlLink.textContent = "Download PDF";

                    const openLink = document.createElement("a");
                    openLink.href = item.href;
                    openLink.className = "view-pdf-btn";
                    openLink.target = "_blank";
                    openLink.rel = "noopener noreferrer";
                    openLink.textContent = "Open";

                    actions.append(dlLink, openLink);
                    li.append(span, actions);
                } else {
                    const link = document.createElement("a");
                    link.href = item.href;
                    link.className = "download-btn";
                    link.textContent = "Read Guide →";
                    li.append(span, link);
                }
                courseMaterialsList.appendChild(li);
            });
        }
    } else if (courseId) {
        courseTitle.textContent = "Course Not Found";
        courseDescription.textContent = "Please choose a valid track from PCStudies.";
    }
}

// 4. Reliable PDF Download Helper + IndexedDB Store for Admin-Added PDFs
function triggerBlobDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const tempLink = document.createElement("a");
    tempLink.href = url;
    tempLink.download = fileName || "study-material.pdf";
    document.body.appendChild(tempLink);
    tempLink.click();
    tempLink.remove();
    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 4000);
}

document.addEventListener("click", async function (event) {
    const link = event.target.closest("a.download-btn[download]");
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("blob:") || !href.toLowerCase().includes(".pdf")) return;

    // On HTTP/HTTPS servers, fetch as Blob so browsers always save the PDF instead of opening inline.
    // Falls back to root /<filename>.pdf if materials/pdfs/ is not yet uploaded.
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        event.preventDefault();
        const fileName = link.getAttribute("download") || href.split("/").pop() || "material.pdf";
        const candidates = [href];
        if (!href.startsWith("/") && href.includes("/")) {
            candidates.push("/" + href.split("/").pop());
        }
        for (const url of candidates) {
            try {
                const response = await fetch(url);
                if (!response.ok) continue;
                const blob = await response.blob();
                triggerBlobDownload(blob, fileName);
                return;
            } catch (err) {
                // Try next candidate
            }
        }
        window.open(href, "_blank", "noopener,noreferrer");
    }
});

const PCStudiesMaterialDB = (function () {
    const DB_NAME = "pcstudies_materials_db";
    const STORE_NAME = "materials";

    function openDB() {
        return new Promise(function (resolve, reject) {
            if (!("indexedDB" in window)) {
                reject(new Error("IndexedDB not supported"));
                return;
            }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = function () {
                const db = req.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: "id" });
                }
            };
            req.onsuccess = function () { resolve(req.result); };
            req.onerror = function () { reject(req.error); };
        });
    }

    async function getAll() {
        const db = await openDB();
        return new Promise(function (resolve, reject) {
            const tx = db.transaction(STORE_NAME, "readonly");
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = function () { resolve(req.result || []); };
            req.onerror = function () { reject(req.error); };
        });
    }

    async function add(record) {
        const db = await openDB();
        return new Promise(function (resolve, reject) {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).put(record);
            tx.oncomplete = function () { resolve(record); };
            tx.onerror = function () { reject(tx.error); };
        });
    }

    async function remove(id) {
        const db = await openDB();
        return new Promise(function (resolve, reject) {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = function () { resolve(); };
            tx.onerror = function () { reject(tx.error); };
        });
    }

    return { getAll: getAll, add: add, remove: remove };
})();

// Study Materials Search, Filter & IndexedDB Loader (materials.html)
const materialSearch = document.getElementById("materialSearch");
const categoryFilter = document.getElementById("categoryFilter");
const materialsGrid = document.getElementById("materialsGrid");
const noMaterials = document.getElementById("noMaterials");

function filterMaterials() {
    if (!materialSearch || !categoryFilter) return;

    const searchText = materialSearch.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const cards = document.querySelectorAll(".material-card");
    let visibleCount = 0;

    cards.forEach(function (card) {
        const cardText = card.textContent.toLowerCase();
        const cardCategory = card.dataset.category;
        const matchesSearch = cardText.includes(searchText);
        const matchesCategory = selectedCategory === "all" || cardCategory === selectedCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "flex";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    if (noMaterials) {
        noMaterials.hidden = visibleCount !== 0;
    }
}

if (materialSearch) {
    materialSearch.addEventListener("input", filterMaterials);
}
if (categoryFilter) {
    categoryFilter.addEventListener("change", filterMaterials);
}

async function renderCustomMaterialsOnLibrary() {
    if (!materialsGrid) return;
    try {
        const records = await PCStudiesMaterialDB.getAll();
        records.sort(function (a, b) { return (b.addedAt || 0) - (a.addedAt || 0); });

        records.forEach(function (item) {
            const card = document.createElement("div");
            card.className = "material-card";
            card.dataset.category = item.categoryKey || "school";

            const title = document.createElement("h3");
            title.textContent = item.name;

            const catP = document.createElement("p");
            catP.textContent = "Category: " + item.categoryLabel;

            const subP = document.createElement("p");
            subP.textContent = "Subject: " + item.subject;

            const badge = document.createElement("span");
            badge.className = "pdf-label";
            badge.textContent = "Added PDF Material";

            const actions = document.createElement("div");
            actions.className = "material-actions";

            const blobUrl = URL.createObjectURL(item.blob);

            const dlBtn = document.createElement("a");
            dlBtn.href = blobUrl;
            dlBtn.className = "download-btn";
            dlBtn.download = item.fileName;
            dlBtn.textContent = "Download PDF";

            const openBtn = document.createElement("a");
            openBtn.href = blobUrl;
            openBtn.className = "view-pdf-btn";
            openBtn.target = "_blank";
            openBtn.rel = "noopener noreferrer";
            openBtn.textContent = "Open";

            actions.append(dlBtn, openBtn);
            card.append(title, catP, subP, badge, actions);
            materialsGrid.prepend(card);
        });

        filterMaterials();
    } catch (err) {
        // IndexedDB unavailable; static PDFs still work.
    }
}

renderCustomMaterialsOnLibrary();

// 5. Dynamic Daily Articles Loader (index.html, articles.html, programming.html)
async function loadArticlesFeed() {
    const container = document.getElementById("articlesFeed");
    if (!container) return;

    const filterSelect = document.getElementById("articleCategoryFilter");
    const searchBox = document.getElementById("articleSearch");
    const defaultCategory = container.dataset.category || "all";

    try {
        const response = await fetch("data/content.json", { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to load content feed");
        const data = await response.json();
        const items = Array.isArray(data.articles) ? data.articles : [];

        function render() {
            const selectedCat = filterSelect ? filterSelect.value : defaultCategory;
            const query = searchBox ? searchBox.value.toLowerCase().trim() : "";

            const filtered = items.filter(function (item) {
                const catMatch = selectedCat === "all" || item.category === selectedCat;
                const textBlob = (
                    item.title + " " + item.subject + " " + item.summary + " " + (item.tags || []).join(" ")
                ).toLowerCase();
                const searchMatch = !query || textBlob.includes(query);
                return catMatch && searchMatch;
            });

            const limit = Number(container.dataset.limit || 0);
            const displayItems = limit > 0 ? filtered.slice(0, limit) : filtered;

            container.innerHTML = "";
            if (!displayItems.length) {
                const empty = document.createElement("p");
                empty.className = "no-materials";
                empty.textContent = "No articles match your filter yet.";
                container.appendChild(empty);
                return;
            }

            displayItems.forEach(function (item) {
                const card = document.createElement("article");
                card.className = "article-card";

                const badge = document.createElement("span");
                badge.className = "badge badge-" + item.category;
                badge.textContent = item.subject || item.category;

                const title = document.createElement("h3");
                title.textContent = item.title;

                const meta = document.createElement("div");
                meta.className = "article-meta";
                meta.textContent = item.date + " • " + item.readTime;

                const summary = document.createElement("p");
                summary.textContent = item.summary;

                const link = document.createElement("a");
                link.href = item.url;
                link.className = "card-link";
                link.textContent = "Read Full Tutorial →";

                card.append(badge, title, meta, summary, link);
                container.appendChild(card);
            });
        }

        if (filterSelect) filterSelect.addEventListener("change", render);
        if (searchBox) searchBox.addEventListener("input", render);
        render();
    } catch (err) {
        // Keep static fallback content if opened directly via file:// and filter DOM cards
        function filterStaticCards() {
            const selectedCat = filterSelect ? filterSelect.value : defaultCategory;
            const query = searchBox ? searchBox.value.toLowerCase().trim() : "";
            container.querySelectorAll(".article-card").forEach(function (card) {
                const badge = card.querySelector(".badge");
                const matchesCat =
                    selectedCat === "all" ||
                    (badge && badge.classList.contains("badge-" + selectedCat));
                const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
                card.style.display = matchesCat && matchesQuery ? "flex" : "none";
            });
        }
        if (filterSelect) filterSelect.addEventListener("change", filterStaticCards);
        if (searchBox) searchBox.addEventListener("input", filterStaticCards);
    }
}

loadArticlesFeed();

// 6. Copy Code Buttons on Programming Tutorials
document.querySelectorAll(".copy-code-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
        const block = btn.closest(".code-block");
        const codeEl = block ? block.querySelector("pre code") : null;
        if (!codeEl || !navigator.clipboard) return;

        navigator.clipboard.writeText(codeEl.textContent).then(function () {
            const original = btn.textContent;
            btn.textContent = "Copied!";
            setTimeout(function () {
                btn.textContent = original;
            }, 1500);
        });
    });
});

// 7. Cookie Consent Banner (Google AdSense Transparency)
(function initCookieConsent() {
    if (localStorage.getItem("pcstudies_cookie_consent")) return;

    const isArticleSubdir = window.location.pathname.includes("/articles/");
    const privacyHref = isArticleSubdir ? "../privacy-policy.html" : "privacy-policy.html";

    const banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie notice");

    const text = document.createElement("p");
    text.innerHTML =
        'PCStudies uses cookies for analytics and Google AdSense personalization. Read our <a href="' +
        privacyHref +
        '">Privacy Policy</a>.';

    const acceptBtn = document.createElement("button");
    acceptBtn.type = "button";
    acceptBtn.textContent = "Accept";
    acceptBtn.addEventListener("click", function () {
        localStorage.setItem("pcstudies_cookie_consent", "accepted");
        banner.remove();
    });

    banner.append(text, acceptBtn);
    document.body.appendChild(banner);
})();

// 8. Admin Dashboard Persistent PDF Manager & Article JSON Generator (admin.html)
const materialForm = document.getElementById("materialForm");

function mapAdminCategoryToKey(categoryLabel) {
    if (categoryLabel === "Competitive Exams") return "competitive";
    if (categoryLabel === "Programming & College") return "college";
    return "school";
}

async function renderAdminSavedMaterials() {
    const list = document.getElementById("adminMaterialList");
    if (!list) return;

    try {
        const records = await PCStudiesMaterialDB.getAll();
        records.sort(function (a, b) { return (b.addedAt || 0) - (a.addedAt || 0); });

        list.innerHTML = "";
        if (!records.length) {
            const empty = document.createElement("p");
            empty.textContent = "No materials added in this browser yet.";
            list.appendChild(empty);
            return;
        }

        records.forEach(function (item) {
            const card = document.createElement("div");
            card.className = "admin-preview-card";

            const title = document.createElement("h3");
            title.textContent = item.name;

            const details = document.createElement("p");
            details.textContent = item.categoryLabel + " | " + item.subject;

            const filename = document.createElement("p");
            filename.textContent = "File: " + item.fileName;

            const actions = document.createElement("div");
            actions.className = "material-actions";
            actions.style.marginTop = "12px";

            const blobUrl = URL.createObjectURL(item.blob);

            const dlBtn = document.createElement("a");
            dlBtn.href = blobUrl;
            dlBtn.className = "download-btn";
            dlBtn.download = item.fileName;
            dlBtn.textContent = "Download PDF";

            const openBtn = document.createElement("a");
            openBtn.href = blobUrl;
            openBtn.className = "view-pdf-btn";
            openBtn.target = "_blank";
            openBtn.rel = "noopener noreferrer";
            openBtn.textContent = "Open";

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "view-pdf-btn";
            delBtn.style.cursor = "pointer";
            delBtn.textContent = "Remove";
            delBtn.addEventListener("click", async function () {
                await PCStudiesMaterialDB.remove(item.id);
                renderAdminSavedMaterials();
            });

            actions.append(dlBtn, openBtn, delBtn);
            card.append(title, details, filename, actions);
            list.appendChild(card);
        });
    } catch (err) {
        // Ignore if IndexedDB is blocked
    }
}

if (materialForm) {
    renderAdminSavedMaterials();

    materialForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("materialName").value.trim();
        const category = document.getElementById("materialCategory").value;
        const subject = document.getElementById("materialSubject").value.trim();
        const file = document.getElementById("materialFile").files[0];

        const message = document.getElementById("adminMessage");

        if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
            message.textContent = "Please select a valid PDF file.";
            return;
        }

        const categoryKey = mapAdminCategoryToKey(category);
        const record = {
            id: "mat_" + Date.now(),
            name: name,
            categoryKey: categoryKey,
            categoryLabel: category,
            subject: subject,
            fileName: file.name,
            blob: file,
            addedAt: Date.now()
        };

        try {
            await PCStudiesMaterialDB.add(record);
            await renderAdminSavedMaterials();
            message.textContent =
                "PDF saved! It is now downloadable here and in Study Materials (materials.html). Copy the PDF into materials/pdfs/ for permanent hosting.";
            materialForm.reset();
        } catch (err) {
            message.textContent = "Could not save PDF in browser storage: " + err.message;
        }
    });
}

const articleGeneratorForm = document.getElementById("articleGeneratorForm");
if (articleGeneratorForm) {
    articleGeneratorForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = document.getElementById("artTitle").value.trim();
        const category = document.getElementById("artCategory").value;
        const subject = document.getElementById("artSubject").value.trim();
        const summary = document.getElementById("artSummary").value.trim();
        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        const today = new Date().toISOString().slice(0, 10);

        const entry = {
            id: slug,
            title: title,
            category: category,
            subject: subject,
            date: today,
            readTime: "6 min read",
            summary: summary,
            tags: [subject, category],
            url: "articles/" + slug + ".html"
        };

        const output = document.getElementById("jsonPreviewOutput");
        if (output) {
            output.textContent = JSON.stringify(entry, null, 2);
        }
    });
}
