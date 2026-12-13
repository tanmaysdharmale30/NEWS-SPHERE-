/* =========================================================
   NewsSphere — Error-Proof Master JavaScript
   Fixes: Safe Dark/Light Toggle (No Storage Crash),
          Exact On-Site Article Reader, Multi-Fallback API
   ========================================================= */

const GNEWS_API_KEY = "42a8fda7647467449d2ed6004ced5db0";

// 1. Safe Dark / Light Theme Toggle (Works even if localStorage is blocked)
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  updateThemeButtonLabel(isDark);
  try {
    localStorage.setItem("newssphere-theme", isDark ? "dark" : "light");
  } catch (e) {
    // Ignore storage block in restricted WebViews
  }
}

function updateThemeButtonLabel(isDark) {
  const themeButtons = document.querySelectorAll(".theme-btn");
  themeButtons.forEach((btn) => {
    btn.textContent = isDark ? "☀️ Light Mode" : "🌓 Dark Mode";
  });
}

// 2. Encode & Decode Article Directly in URL (Guarantees Exact Match)
function buildOnSiteArticleUrl(newsItem, categoryLabel) {
  const payload = {
    t: newsItem.title || "",
    d: newsItem.description || "",
    c: (newsItem.content || "").replace(/\[\+\d+\s*chars\]/gi, "").trim(),
    i: newsItem.image || "",
    s: newsItem.source?.name || "NewsSphere Wire",
    p: newsItem.publishedAt || "",
    cat: categoryLabel || "Top Stories",
  };
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
  return `article1.html?story=${encoded}`;
}

function renderInSiteLiveArticle() {
  const params = new URLSearchParams(window.location.search);
  const encodedStory = params.get("story");
  if (!encodedStory) return false;

  let news = null;
  try {
    news = JSON.parse(decodeURIComponent(atob(encodedStory)));
  } catch (e) {
    return false;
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
  const pubDate = news.p
    ? new Date(news.p).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Today";

  if (metaSpans[0]) metaSpans[0].textContent = `Source: ${news.s}`;
  if (metaSpans[1]) metaSpans[1].textContent = `Published: ${pubDate}`;

  const heroImg = wrapper.querySelector(".article-hero-img");
  if (heroImg) {
    if (news.i) {
      heroImg.src = news.i;
      heroImg.alt = news.t;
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

// 3. Page-to-News Query Mapper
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

// 4. Multi-Fallback Fetcher
async function fetchJsonSafely(targetUrl) {
  try {
    const res = await fetch(targetUrl);
    if (res.ok) return await res.json();
  } catch (_) {}

  try {
    const res = await fetch(
      `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`
    );
    if (res.ok) return await res.json();
  } catch (_) {}

  try {
    const res = await fetch(
      `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`
    );
    if (res.ok) return await res.json();
  } catch (_) {}

  return null;
}

// 5. Fetch & Render Live News
async function fetchAndRenderLiveNews() {
  if (renderInSiteLiveArticle()) return;
  if (!GNEWS_API_KEY) return;

  const config = getPageNewsConfig();
  if (!config) return;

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

// 6. Safe Initialization on Page Load
document.addEventListener("DOMContentLoaded", () => {
  try {
    const savedTheme = localStorage.getItem("newssphere-theme");
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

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
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    topBarDate.textContent = today.toLocaleDateString("en-IN", options);
  }

  const contactForm = document.querySelector("form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = contactForm.querySelector('input[type="text"]');
      const userName =
        nameInput && nameInput.value.trim() !== ""
          ? nameInput.value.trim()
          : "Reader";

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
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;
    });
  }

  fetchAndRenderLiveNews();
});
