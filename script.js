/* =========================================================
   NewsSphere — Error-Proof Master JavaScript (Fixed Routing)
   ========================================================= */

const GNEWS_API_KEY = "42a8fda7647467449d2ed6004ced5db0";

// 1. Safe Dark / Light Theme Toggle
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  updateThemeButtonLabel(isDark);
  try {
    localStorage.setItem("newssphere-theme", isDark ? "dark" : "light");
  } catch (e) {}
}

function updateThemeButtonLabel(isDark) {
  const themeButtons = document.querySelectorAll(".theme-btn");
  themeButtons.forEach((btn) => {
    btn.textContent = isDark ? "☀️ Light Mode" : "🌓 Dark Mode";
  });
}

// 2. UTF-8 Safe Base64 Encode & Decode
function encodePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function decodePayload(str) {
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function buildOnSiteArticleUrl(newsItem, categoryLabel) {
  const payload = {
    t: newsItem.title || "",
    d: newsItem.description || "",
    c: (newsItem.content || "").replace(/\[\+\d+\s*chars\]/gi, "").trim(),
    i: newsItem.image || "",
    s: newsItem.source?.name || newsItem.source || "NewsSphere Wire",
    p: newsItem.publishedAt || "",
    cat: categoryLabel || "Top Stories",
  };
  return `article1.html?story=${encodeURIComponent(encodePayload(payload))}`;
}

// 3. Render Exact Clicked Story on article1.html
function renderInSiteLiveArticle() {
  const params = new URLSearchParams(window.location.search);
  const encodedStory = params.get("story");
  if (!encodedStory) return false;

  let news = null;
  try {
    news = decodePayload(encodedStory);
  } catch (e) {
    try {
      news = JSON.parse(decodeURIComponent(atob(encodedStory)));
    } catch (_) {
      return false;
    }
  }
  if (!news || !news.t) return false;

  const wrapper = document.querySelector(".article-wrapper");
  if (!wrapper) return false;

  document.title = `${news.t} — NewsSphere`;

  const breadcrumbSpan = wrapper.querySelector(".breadcrumb span");
  if (breadcrumbSpan) breadcrumbSpan.textContent = news.cat;

  const badge = wrapper.querySelector(".badge");
  if (badge) badge.textContent = `${news.cat} • Live`;

  const h1 = wrapper.querySelector("h1");
  if (h1) h1.textContent = news.t;

  const metaSpans = wrapper.querySelectorAll(".article-meta span");
  let pubDate = "Today";
  if (news.p) {
    const parsed = new Date(news.p);
    pubDate = isNaN(parsed.getTime())
      ? news.p
      : parsed.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  }

  if (metaSpans[0]) metaSpans[0].textContent = `Source: ${news.s}`;
  if (metaSpans[1]) metaSpans[1].textContent = `Published: ${pubDate}`;

  const heroImg = wrapper.querySelector(".article-hero-img");
  if (heroImg) {
    if (news.i) {
      heroImg.src = news.i;
      heroImg.alt = news.t;
      heroImg.style.display = "block";
    } else {
      heroImg.style.display = "none";
    }
  }

  const bodyDiv = wrapper.querySelector(".article-body");
  if (bodyDiv) {
    bodyDiv.innerHTML = `
      <p><strong>NEWSSPHERE DESK:</strong> ${news.d || news.t}</p>
      ${news.c ? `<p>${news.c}</p>` : ""}
      <h3>Report Summary</h3>
      <ul>
        <li><strong>Section:</strong> ${news.cat}</li>
        <li><strong>Reporting Agency:</strong> ${news.s}</li>
        <li><strong>Published:</strong> ${pubDate}</li>
      </ul>
      <p>Continue reading more verified stories across regions and categories on <strong>NewsSphere</strong>.</p>
    `;
  }

  const footerNav = wrapper.querySelector(".article-footer-nav");
  if (footerNav) {
    footerNav.innerHTML = `
      <a href="javascript:history.back()" class="pill-link">&larr; Back to Previous Page</a>
      <a href="index.html" class="pill-link">Home Page &rarr;</a>
    `;
  }

  return true;
}

// 4. Bind Static/Fallback Cards so article2.html - article5.html NEVER open wrong news
function bindStaticCardsToReader(defaultCategory) {
  const cards = document.querySelectorAll(".lead-card, .side-card, .news-item, article, .card");
  cards.forEach((card) => {
    const link = card.querySelector("h1 a, h2 a, h3 a, h4 a, a[href*='article']");
    if (!link) return;

    const href = link.getAttribute("href") || "";
    if (href.startsWith("article1.html?story=")) return; // Already bound to live API item

    const title = link.textContent.trim();
    if (!title) return;

    const descEl = card.querySelector("p");
    const imgEl = card.querySelector("img");
    const badgeEl = card.querySelector(".badge, .category-tag");
    const metaEl = card.querySelector(".meta span:first-child");

    let cat = defaultCategory || "Top Stories";
    if (badgeEl && badgeEl.textContent.trim()) {
      cat = badgeEl.textContent.split("•")[0].trim();
    } else {
      const section = card.closest("section");
      const secHeading = section && section.querySelector("h2");
      if (secHeading) {
        cat = secHeading.textContent.replace(/view all.*/i, "").trim();
      }
    }

    const staticStory = {
      title: title,
      description: descEl ? descEl.textContent.trim() : title,
      content:
        "Detailed coverage from the NewsSphere editorial desk. Officials and domain experts highlighted key updates and regional impact surrounding this development.",
      image: imgEl ? imgEl.src : "",
      source: metaEl ? metaEl.textContent.replace(/^Source:\s*/i, "").trim() : "NewsSphere Bureau",
      publishedAt: "December 13, 2026",
    };

    link.href = buildOnSiteArticleUrl(staticStory, cat);
    link.removeAttribute("target");
  });
}

// 5. Page-to-News Query Mapper
function getPageNewsConfig() {
  const path = window.location.pathname.toLowerCase();
  const fileName = path.substring(path.lastIndexOf("/") + 1) || "index.html";

  const skipPages = [
    "about.html",
    "contact.html",
    "privacy.html",
    "terms.html",
    "article1.html",
    "article2.html",
    "article3.html",
    "article4.html",
    "article5.html",
  ];
  if (skipPages.includes(fileName)) return null;

  const pageConfigs = {
    "pune.html": {
      label: "Pune",
      url: `https://gnews.io/api/v4/search?q=Pune&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "mumbai.html": {
      label: "Mumbai",
      url: `https://gnews.io/api/v4/search?q=Mumbai&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "maharashtra.html": {
      label: "Maharashtra",
      url: `https://gnews.io/api/v4/search?q=Maharashtra&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "world.html": {
      label: "World",
      url: `https://gnews.io/api/v4/top-headlines?category=world&lang=en&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "india.html": {
      label: "India",
      url: `https://gnews.io/api/v4/top-headlines?category=nation&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "politics.html": {
      label: "Politics",
      url: `https://gnews.io/api/v4/top-headlines?category=nation&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "sports.html": {
      label: "Sports",
      url: `https://gnews.io/api/v4/top-headlines?category=sports&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "health.html": {
      label: "Health",
      url: `https://gnews.io/api/v4/top-headlines?category=health&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "technology.html": {
      label: "Technology",
      url: `https://gnews.io/api/v4/top-headlines?category=technology&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "business.html": {
      label: "Business",
      url: `https://gnews.io/api/v4/top-headlines?category=business&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "entertainment.html": {
      label: "Entertainment",
      url: `https://gnews.io/api/v4/top-headlines?category=entertainment&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
    "education.html": {
      label: "Education",
      url: `https://gnews.io/api/v4/search?q=Education+India&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    },
  };

  return (
    pageConfigs[fileName] || {
      label: "Top Stories",
      url: `https://gnews.io/api/v4/top-headlines?category=general&lang=en&country=in&max=10&apikey=${GNEWS_API_KEY}`,
    }
  );
}

// 6. Multi-Fallback Fetcher
async function fetchJsonSafely(targetUrl) {
  try {
    const res = await fetch(targetUrl);
    if (res.ok) return await res.json();
  } catch (_) {}

  try {
    const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(targetUrl)}`);
    if (res.ok) return await res.json();
  } catch (_) {}

  try {
    const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`);
    if (res.ok) return await res.json();
  } catch (_) {}

  return null;
}

// 7. Fetch & Render Live News
async function fetchAndRenderLiveNews() {
  if (renderInSiteLiveArticle()) return;

  const config = getPageNewsConfig();
  const pageLabel = config ? config.label : "Top Stories";

  // Immediately bind static cards first so clicks ALWAYS work even before/without API
  bindStaticCardsToReader(pageLabel);

  if (!GNEWS_API_KEY || !config) return;

  const data = await fetchJsonSafely(config.url);
  const articles = data?.articles;
  if (!articles || articles.length === 0) return;

  let idx = 0;

  const leadCard = document.querySelector(".lead-card");
  if (leadCard && articles[idx]) {
    const news = articles[idx++];
    const storyUrl = buildOnSiteArticleUrl(news, config.label);
    const titleLink = leadCard.querySelector(".lead-content h1 a");
    const desc = leadCard.querySelector(".lead-content p");
    const img = leadCard.querySelector("img");
    const metaSpan = leadCard.querySelector(".meta span:first-child");

    if (titleLink) {
      titleLink.textContent = news.title;
      titleLink.href = storyUrl;
      titleLink.removeAttribute("target");
    }
    if (desc && news.description) desc.textContent = news.description;
    if (img && news.image) {
      img.src = news.image;
      img.alt = news.title;
    }
    if (metaSpan && news.source?.name) {
      metaSpan.textContent = `Source: ${news.source.name} • Live`;
    }
  }

  const sideCards = document.querySelectorAll(".side-card");
  sideCards.forEach((card) => {
    if (!articles[idx]) return;
    const news = articles[idx++];
    const storyUrl = buildOnSiteArticleUrl(news, config.label);
    const titleLink = card.querySelector("h3 a");
    const img = card.querySelector("img");
    const metaSpan = card.querySelector(".meta span");

    if (titleLink) {
      titleLink.textContent = news.title;
      titleLink.href = storyUrl;
      titleLink.removeAttribute("target");
    }
    if (img && news.image) {
      img.src = news.image;
      img.alt = news.title;
    }
    if (metaSpan && news.source?.name) {
      metaSpan.textContent = `${news.source.name} • Live`;
    }
  });

  const newsItems = document.querySelectorAll(".news-item");
  newsItems.forEach((item) => {
    if (!articles[idx]) return;
    const news = articles[idx++];
    const storyUrl = buildOnSiteArticleUrl(news, config.label);
    const titleLink = item.querySelector("h4 a");
    const sourceSpan = item.querySelector(".meta span:first-child");

    if (titleLink) {
      titleLink.textContent = news.title;
      titleLink.href = storyUrl;
      titleLink.removeAttribute("target");
    }
    if (sourceSpan && news.source?.name) {
      sourceSpan.textContent = news.source.name;
    }
  });

  const tickerMarquee = document.querySelector(".breaking-ticker marquee");
  if (tickerMarquee && articles.length >= 3) {
    tickerMarquee.textContent = `🔴 LIVE: ${articles[0].title}   |   ${articles[1].title}   |   ${articles[2].title}`;
  }
}

// 8. Safe Initialization on Page Load
document.addEventListener("DOMContentLoaded", () => {
  try {
    const savedTheme = localStorage.getItem("newssphere-theme");
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      document.body.classList.add("dark-mode");
      updateThemeButtonLabel(true);
    } else {
      updateThemeButtonLabel(false);
    }
  } catch (e) {
    updateThemeButtonLabel(false);
  }

  const topBarDate = document.querySelector(".top-bar > div:first-child");
  if (topBarDate) {
    const today = new Date();
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    topBarDate.textContent = today.toLocaleDateString("en-IN", options);
  }

  const contactForm = document.querySelector("form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = contactForm.querySelector('input[type="text"]');
      const userName =
        nameInput && nameInput.value.trim() !== "" ? nameInput.value.trim() : "Reader";

      let statusBox = document.getElementById("form-status-msg");
      if (!statusBox) {
        statusBox = document.createElement("div");
        statusBox.id = "form-status-msg";
        statusBox.style.marginTop = "1rem";
        statusBox.style.padding = "0.85rem 1rem";
        statusBox.style.borderRadius = "6px";
        statusBox.style.backgroundColor = "#16a34a";
        statusBox.style.color = "#ffffff";
        statusBox.style.fontWeight = "600";
        contactForm.appendChild(statusBox);
      }

      statusBox.textContent = `Thank you, ${userName}! Your message has been received by the NewsSphere Editorial Desk.`;
      contactForm.reset();
    });
  }

  const articleWrapper = document.querySelector(".article-wrapper");
  if (articleWrapper) {
    const progressBar = document.createElement("div");
    progressBar.style.position = "fixed";
    progressBar.style.top = "0";
    progressBar.style.left = "0";
    progressBar.style.height = "4px";
    progressBar.style.width = "0%";
    progressBar.style.backgroundColor = "#dc2626";
    progressBar.style.zIndex = "9999";
    progressBar.style.transition = "width 0.1s ease-out";
    document.body.appendChild(progressBar);

    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;
    });
  }

  fetchAndRenderLiveNews();
});
  // 9. Auto-Fix Broken Images Across All Pages
  const CATEGORY_IMAGES = {
    education: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    health: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    politics: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80",
    entertainment: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    sports: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80",
    technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    business: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    world: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    default: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80"
  };

  const pageKey = (window.location.pathname.split("/").pop() || "")
    .replace(".html", "")
    .toLowerCase();
  const fallbackImg = CATEGORY_IMAGES[pageKey] || CATEGORY_IMAGES.default;

  document.querySelectorAll("img").forEach((img) => {
    const applyFallback = () => {
      if (img.dataset.fixed) return;
      img.dataset.fixed = "true";
      img.src = fallbackImg;
    };

    img.addEventListener("error", applyFallback);
    if (!img.getAttribute("src") || (img.complete && img.naturalWidth === 0)) {
      applyFallback();
    }
  });
// Sabhi pages se 'min read' hatane ke liye
function removeMinRead() {
  document.querySelectorAll(".meta span, span").forEach(el => {
    if (el.children.length === 0 && el.textContent.toLowerCase().includes("min read")) {
      el.remove();
    }
  });
}

document.addEventListener("DOMContentLoaded", removeMinRead);
// Agar API se news baad mein load hoti hai toh uske liye bhi observer
new MutationObserver(removeMinRead).observe(document.body, { childList: true, subtree: true });

