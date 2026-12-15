/* =========================================================
   NewsSphere — Master JavaScript (Accurate Topic Search + Daily 12 AM Refresh)
   ========================================================= */

// 1. Dark / Light Theme Toggle
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  updateThemeButtonLabel(isDark);
  try {
    localStorage.setItem("newssphere-theme", isDark ? "dark" : "light");
  } catch (e) {}
}

function updateThemeButtonLabel(isDark) {
  document.querySelectorAll(".theme-btn").forEach((btn) => {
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
    s: newsItem.source?.name || newsItem.source || "NewsSphere Daily Desk",
    p: newsItem.publishedAt || "",
    cat: categoryLabel || "Today's Top Stories",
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
  if (badge) badge.textContent = `${news.cat} • Today's Edition`;

  const h1 = wrapper.querySelector("h1");
  if (h1) h1.textContent = news.t;

  const metaSpans = wrapper.querySelectorAll(".article-meta span");
  let pubDate = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
  });
  if (news.p) {
    const parsed = new Date(news.p);
    if (!isNaN(parsed.getTime())) {
      pubDate = parsed.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      });
    }
  }

  if (metaSpans[0]) metaSpans[0].textContent = `Source: ${news.s}`;
  if (metaSpans[1]) metaSpans[1].textContent = `Date: ${pubDate}`;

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
      <p><strong>NEWSSPHERE DAILY EDITION:</strong> ${news.d || news.t}</p>
      ${news.c ? `<p>${news.c}</p>` : ""}
      <h3>Daily Brief Summary</h3>
      <ul>
        <li><strong>Section:</strong> ${news.cat}</li>
        <li><strong>Desk:</strong> ${news.s}</li>
        <li><strong>Edition Date:</strong> ${pubDate}</li>
      </ul>
      <p>Updated automatically every day at 12:00 AM IST on <strong>NewsSphere</strong>.</p>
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

// 4. Bind Static Cards so clicks always open article1.html
function bindStaticCardsToReader(defaultCategory) {
  const cards = document.querySelectorAll(".lead-card, .side-card, .news-item, article, .card");
  cards.forEach((card) => {
    const link = card.querySelector("h1 a, h2 a, h3 a, h4 a, a[href*='article']");
    if (!link) return;

    const href = link.getAttribute("href") || "";
    if (href.startsWith("article1.html?story=")) return;

    const title = link.textContent.trim();
    if (!title) return;

    const descEl = card.querySelector("p");
    const imgEl = card.querySelector("img");
    const badgeEl = card.querySelector(".badge, .category-tag");
    const metaEl = card.querySelector(".meta span:first-child");

    let cat = defaultCategory || "Today's Top Stories";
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
      publishedAt: new Date().toISOString(),
    };

    link.href = buildOnSiteArticleUrl(staticStory, cat);
    link.removeAttribute("target");
  });
}

// 5. Category-Locked Multi-Photo Pools
const IMAGE_POOLS = {
  sports: [
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=80",
  ],
  technology: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80",
  ],
  business: [
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=80",
  ],
  health: [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80",
  ],
  education: [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80",
  ],
  entertainment: [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
  ],
  politics: [
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1000&q=80",
  ],
  city: [
    "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1000&q=80",
  ],
  general: [
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1000&q=80",
  ],
};

const usedFallbackUrls = new Set();

function getSmartTopicImage(text = "", seedIndex = 0, forcedPoolKey = null) {
  let pool = IMAGE_POOLS.general;

  if (forcedPoolKey && IMAGE_POOLS[forcedPoolKey]) {
    pool = IMAGE_POOLS[forcedPoolKey];
  } else {
    const t = text.toLowerCase();
    if (/(education|exam|university|college|sppu|student|school|campus|academic)/.test(t)) {
      pool = IMAGE_POOLS.education;
    } else if (/(cricket|ipl|stadium|football|sport|virat|rohit|olympic|world cup|tennis|badminton|athletic|hockey)/.test(t)) {
      pool = IMAGE_POOLS.sports;
    } else if (/(tech|ai|software|chip|semiconductor|computer|mobile|cyber|isro|space|satellite|robot|digital)/.test(t)) {
      pool = IMAGE_POOLS.technology;
    } else if (/(market|stock|sensex|nifty|bank|rupee|economy|business|startup|finance|trade|gdp|company)/.test(t)) {
      pool = IMAGE_POOLS.business;
    } else if (/(health|hospital|doctor|medical|vaccine|disease|wellness|who|clinic)/.test(t)) {
      pool = IMAGE_POOLS.health;
    } else if (/(film|movie|cinema|actor|music|bollywood|entertainment|album)/.test(t)) {
      pool = IMAGE_POOLS.entertainment;
    } else if (/(election|parliament|minister|government|policy|senate|court|president)/.test(t)) {
      pool = IMAGE_POOLS.politics;
    } else if (/(city|pune|mumbai|maharashtra|akola|nagpur|district|metro|road|railway|india|delhi|state)/.test(t)) {
      pool = IMAGE_POOLS.city;
    }
  }

  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(seedIndex + offset) % pool.length];
    if (!usedFallbackUrls.has(candidate)) {
      usedFallbackUrls.add(candidate);
      return candidate;
    }
  }

  return pool[seedIndex % pool.length];
}

// Helper: Reject any old archived news mentioning 1990-2025
function isOldArchivedStory(text = "") {
  return /\b(199\d|200\d|201\d|202[0-5])\b/.test(text);
}

// Helper: Get IST Date Strings for Today, Yesterday & Current Month Portal
function getIstDatePortalTitles() {
  const now = new Date();
  const istNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const istYesterday = new Date(istNow);
  istYesterday.setDate(istNow.getDate() - 1);
  const istTwoDaysAgo = new Date(istNow);
  istTwoDaysAgo.setDate(istNow.getDate() - 2);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const formatDay = (d) =>
    `Portal:Current_events/${d.getFullYear()}_${months[d.getMonth()]}_${d.getDate()}`;
  const formatMonth = (d) =>
    `Portal:Current_events/${d.getFullYear()}_${months[d.getMonth()]}`;

  return [
    formatDay(istNow),
    formatDay(istYesterday),
    formatDay(istTwoDaysAgo),
    formatMonth(istNow),
  ];
}

// 6. DAILY CURRENT EVENTS ENGINE (Strictly Current Year/Month)
let cachedCurrentEvents = null;

async function fetchDailyCurrentEvents(limit = 35) {
  if (cachedCurrentEvents && cachedCurrentEvents.length >= limit) {
    return cachedCurrentEvents.slice(0, limit);
  }

  const results = [];
  const seen = new Set();
  const portalTitles = getIstDatePortalTitles();

  for (const pageTitle of portalTitles) {
    if (results.length >= limit) break;
    try {
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
        pageTitle
      )}&prop=text&format=json&origin=*`;
      const res = await fetch(apiUrl);
      if (!res.ok) continue;
      const data = await res.json();
      const htmlStr = data?.parse?.text?.["*"];
      if (!htmlStr) continue;

      const doc = new DOMParser().parseFromString(htmlStr, "text/html");
      const listItems = Array.from(doc.querySelectorAll(".current-events-content li, ul li"));

      const rawEntries = [];
      listItems.forEach((li) => {
        if (rawEntries.length >= limit) return;
        if (li.querySelector("ul")) return;

        const cleanText = li.textContent.replace(/\[\d+\]/g, "").replace(/\s+/g, " ").trim();
        if (cleanText.length < 35 || cleanText.length > 350) return;
        if (isOldArchivedStory(cleanText)) return;

        const firstSentenceEnd = cleanText.indexOf(". ");
        const headline =
          firstSentenceEnd > 25 && firstSentenceEnd < 130
            ? cleanText.slice(0, firstSentenceEnd + 1)
            : cleanText.slice(0, 110) + (cleanText.length > 110 ? "..." : "");

        if (seen.has(headline.toLowerCase())) return;
        seen.add(headline.toLowerCase());

        const firstWikiLink = li.querySelector("a[href^='/wiki/']:not([href*='Portal:'])");
        const linkedTopic = firstWikiLink ? firstWikiLink.getAttribute("title") || firstWikiLink.textContent : "";

        const parentBlock = li.closest(".current-events-content");
        const headingEl = parentBlock?.querySelector(".current-events-heading, b, strong");
        const topicTag = headingEl ? headingEl.textContent.trim().slice(0, 28) : "Daily World & India Wire";

        rawEntries.push({ headline, cleanText, linkedTopic, topicTag });
      });

      const topicNames = [...new Set(rawEntries.map((e) => e.linkedTopic).filter(Boolean))];
      const photoMap = {};
      if (topicNames.length > 0) {
        try {
          const imgRes = await fetch(
            `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
              topicNames.slice(0, 25).join("|")
            )}&prop=pageimages&piprop=thumbnail|original&pithumbsize=800&format=json&origin=*`
          );
          if (imgRes.ok) {
            const imgData = await imgRes.json();
            Object.values(imgData?.query?.pages || {}).forEach((p) => {
              const src = p.thumbnail?.source || p.original?.source;
              if (src && !/\.svg(\?|$)/i.test(src)) {
                photoMap[p.title.toLowerCase()] = src;
              }
            });
          }
        } catch (_) {}
      }

      rawEntries.forEach((entry, idx) => {
        const matchedRealPhoto = entry.linkedTopic ? photoMap[entry.linkedTopic.toLowerCase()] : null;
        let finalImg = matchedRealPhoto;
        if (finalImg && !usedFallbackUrls.has(finalImg)) {
          usedFallbackUrls.add(finalImg);
        } else {
          finalImg = getSmartTopicImage(`${entry.topicTag} ${entry.cleanText}`, idx);
        }

        results.push({
          title: entry.headline,
          description: entry.cleanText,
          content: `${entry.cleanText} Reported in today's daily news edition on NewsSphere.`,
          image: finalImg,
          source: { name: entry.topicTag || "Daily News Wire" },
          publishedAt: new Date().toISOString(),
        });
      });
    } catch (_) {}
  }

  // Also append newest Wikinews Published wire (strictly current year)
  if (results.length < limit) {
    try {
      const wnUrl = `https://en.wikinews.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Published&cmsort=timestamp&cmdir=desc&cmlimit=15&format=json&origin=*`;
      const wnRes = await fetch(wnUrl);
      if (wnRes.ok) {
        const wnData = await wnRes.json();
        const ids = (wnData?.query?.categorymembers || []).map((m) => m.pageid).join("|");
        if (ids) {
          const dRes = await fetch(
            `https://en.wikinews.org/w/api.php?action=query&pageids=${ids}&prop=pageimages|extracts|info&piprop=thumbnail|original&pithumbsize=800&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`
          );
          if (dRes.ok) {
            const dData = await dRes.json();
            Object.values(dData?.query?.pages || {}).forEach((p, idx) => {
              if (!p.title || p.title.startsWith("Category:") || seen.has(p.title.toLowerCase())) return;
              const snippet = (p.extract || "").trim();
              if (isOldArchivedStory(`${p.title} ${snippet}`)) return;
              seen.add(p.title.toLowerCase());

              let realImg = p.thumbnail?.source || p.original?.source;
              if (realImg && !/\.svg(\?|$)/i.test(realImg) && !usedFallbackUrls.has(realImg)) {
                usedFallbackUrls.add(realImg);
              } else {
                realImg = getSmartTopicImage(`${p.title} ${snippet}`, idx);
              }

              results.push({
                title: p.title,
                description: snippet || `Breaking report: ${p.title}`,
                content: `${snippet} Verified live coverage via NewsSphere Desk.`,
                image: realImg,
                source: { name: "NewsSphere Live Wire" },
                publishedAt: p.touched || new Date().toISOString(),
              });
            });
          }
        }
      }
    } catch (_) {}
  }

  cachedCurrentEvents = results;
  return results.slice(0, limit);
}

// 7. STRICT TOPIC SEARCH (Returns ONLY related stories — NEVER unrelated news!)
async function searchStrictTopicNews(query, limit = 10) {
  const results = [];
  const seen = new Set();
  const qClean = query.trim();
  const qLower = qClean.toLowerCase();
  if (!qClean) return [];

  // Step 1: Check today's Current Events for exact keyword match
  const freshPool = await fetchDailyCurrentEvents(45);
  freshPool.forEach((item, idx) => {
    const hay = `${item.title} ${item.description}`.toLowerCase();
    if (hay.includes(qLower) && !seen.has(item.title.toLowerCase())) {
      seen.add(item.title.toLowerCase());
      results.push({
        ...item,
        image: item.image || getSmartTopicImage(`${qClean} ${item.title}`, idx),
      });
    }
  });

  // Step 2: Search Wikinews specifically for the searched place/topic (newest first)
  if (results.length < limit) {
    try {
      const wnUrl = `https://en.wikinews.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        qClean
      )}&gsrsort=create_timestamp_desc&gsrlimit=12&prop=pageimages|extracts|info&piprop=thumbnail|original&pithumbsize=800&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`;
      const wnRes = await fetch(wnUrl);
      if (wnRes.ok) {
        const wnData = await wnRes.json();
        const pages = Object.values(wnData?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

        pages.forEach((p, idx) => {
          if (!p.title || p.title.startsWith("Category:") || seen.has(p.title.toLowerCase())) return;
          const snippet = (p.extract || "").trim();
          const combined = `${p.title} ${snippet}`.toLowerCase();
          // Ensure the result actually mentions the searched city/topic
          if (!combined.includes(qLower)) return;

          seen.add(p.title.toLowerCase());
          let realImg = p.thumbnail?.source || p.original?.source;
          if (realImg && !/\.svg(\?|$)/i.test(realImg) && !usedFallbackUrls.has(realImg)) {
            usedFallbackUrls.add(realImg);
          } else {
            realImg = getSmartTopicImage(`${qClean} ${p.title}`, idx + results.length);
          }

          results.push({
            title: p.title,
            description: snippet || `Coverage related to ${qClean}.`,
            content: `${snippet} Verified report related to ${qClean} on NewsSphere.`,
            image: realImg,
            source: { name: "NewsSphere Regional Wire" },
            publishedAt: p.touched || new Date().toISOString(),
          });
        });
      }
    } catch (_) {}
  }

  // Step 3: If searching a specific city/entity (like Akola, Pune, ISRO), fetch its verified overview & regional profile
  if (results.length < 4) {
    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        qClean
      )}&gsrlimit=6&prop=pageimages|extracts&piprop=thumbnail|original&pithumbsize=800&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`;
      const wikiRes = await fetch(wikiUrl);
      if (wikiRes.ok) {
        const wData = await wikiRes.json();
        const pages = Object.values(wData?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

        pages.forEach((p, idx) => {
          if (!p.title) return;
          const snippet = (p.extract || "").trim();
          const combined = `${p.title} ${snippet}`.toLowerCase();
          if (!combined.includes(qLower)) return;

          const cardTitle = `${p.title} — Regional & Topic Brief`;
          if (seen.has(cardTitle.toLowerCase())) return;
          seen.add(cardTitle.toLowerCase());

          let realImg = p.thumbnail?.source || p.original?.source;
          if (realImg && !/\.svg(\?|$)/i.test(realImg) && !usedFallbackUrls.has(realImg)) {
            usedFallbackUrls.add(realImg);
          } else {
            realImg = getSmartTopicImage(`${qClean} ${p.title}`, idx + results.length);
          }

          results.push({
            title: cardTitle,
            description: snippet || `Verified regional profile and information for ${p.title}.`,
            content: `${snippet} Compiled by the NewsSphere Regional Desk.`,
            image: realImg,
            source: { name: `${qClean} Desk` },
            publishedAt: new Date().toISOString(),
          });
        });
      }
    } catch (_) {}
  }

  return results.slice(0, limit);
}

// Category / Region Page Feed (Uses current-month stories matching category keywords)
async function fetchCategoryPageNews(query, limit = 10, poolKey = null) {
  const results = [];
  const seen = new Set();
  const qWords = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const freshPool = await fetchDailyCurrentEvents(45);

  freshPool.forEach((item, idx) => {
    const hay = `${item.title} ${item.description} ${item.source?.name || ""}`.toLowerCase();
    const matches = qWords.some((w) => hay.includes(w));
    if (matches && !seen.has(item.title.toLowerCase())) {
      seen.add(item.title.toLowerCase());
      results.push({
        ...item,
        image: getSmartTopicImage(`${query} ${item.title}`, idx, poolKey),
      });
    }
  });

  if (results.length < Math.min(limit, 8)) {
    freshPool.forEach((item, idx) => {
      if (results.length >= Math.min(limit, 8)) return;
      if (seen.has(item.title.toLowerCase())) return;
      seen.add(item.title.toLowerCase());
      results.push({
        ...item,
        image: getSmartTopicImage(`${query} ${item.title}`, idx + results.length, poolKey),
      });
    });
  }

  return results.slice(0, limit);
}

// 8. Page-to-Feed Mapper (With Locked Category Image Pools)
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
    "pune.html": { label: "Pune", searchQuery: "Pune Maharashtra India", poolKey: "city" },
    "mumbai.html": { label: "Mumbai", searchQuery: "Mumbai Maharashtra India", poolKey: "city" },
    "maharashtra.html": { label: "Maharashtra", searchQuery: "Maharashtra Mumbai Pune India", poolKey: "city" },
    "world.html": { label: "World", isDailyAll: true, poolKey: "general" },
    "india.html": { label: "India", searchQuery: "India Delhi Mumbai", poolKey: "city" },
    "politics.html": { label: "Politics", searchQuery: "government election parliament minister president", poolKey: "politics" },
    "sports.html": { label: "Sports", searchQuery: "cricket football sports tournament championship", poolKey: "sports" },
    "health.html": { label: "Health", searchQuery: "health hospital medical disease vaccine", poolKey: "health" },
    "technology.html": { label: "Technology", searchQuery: "technology AI space satellite cyber software", poolKey: "technology" },
    "business.html": { label: "Business", searchQuery: "economy business market bank trade", poolKey: "business" },
    "entertainment.html": { label: "Entertainment", searchQuery: "film cinema music actor festival", poolKey: "entertainment" },
    "education.html": { label: "Education", searchQuery: "education university school students research", poolKey: "education" },
  };

  return (
    pageConfigs[fileName] || {
      isHome: true,
      label: "Today's Top Stories",
      poolKey: "general",
    }
  );
}

// 9. HOME-PAGE ONLY LIVE SEARCH BAR + "UPDATED DAILY AT 12 AM" STATUS BAR
function setupLiveGlobalSearch() {
  const fileName = window.location.pathname.split("/").pop().toLowerCase();
  if (fileName && fileName !== "index.html") return;

  const mainContainer = document.querySelector("main.container");
  if (!mainContainer || document.getElementById("ns-live-search-bar")) return;

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const searchWrapper = document.createElement("div");
  searchWrapper.id = "ns-live-search-bar";
  searchWrapper.style.cssText =
    "margin-bottom:1.25rem; padding:0.85rem; border-radius:8px; background:rgba(128,128,128,0.08); border:1px solid rgba(128,128,128,0.2);";

  searchWrapper.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.6rem; font-size:0.8rem;">
      <span id="ns-sync-status" style="color:#16a34a; font-weight:700;">● Today's Edition (${todayLabel})</span>
      <span style="opacity:0.8; font-weight:600; font-size:0.78rem;">Updated daily at 12:00 AM IST</span>
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
      <input
        type="text"
        id="ns-search-input"
        placeholder="Search city (e.g., Akola, Pune) or any topic..."
        style="flex:1; min-width:200px; padding:0.6rem 0.9rem; border:1px solid rgba(128,128,128,0.35); border-radius:6px; font-size:0.95rem; outline:none;"
      />
      <button
        id="ns-search-btn"
        type="button"
        style="padding:0.6rem 1.2rem; background:#dc2626; color:#fff; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.95rem;"
      >
        🔍 Live Search
      </button>
      <button
        id="ns-clear-btn"
        type="button"
        style="display:none; padding:0.6rem 0.9rem; background:#4b5563; color:#fff; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.9rem;"
      >
        ✕ Clear
      </button>
    </div>

    <div id="ns-trending-chips" style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-top:0.65rem; align-items:center; font-size:0.82rem;">
      <span style="font-weight:700; color:#dc2626;">🔥 Trending:</span>
      ${["Akola", "Pune", "Mumbai", "Maharashtra", "India", "Cricket"]
        .map(
          (tag) =>
            `<button type="button" class="ns-chip" data-q="${tag}" style="padding:0.25rem 0.6rem; border-radius:999px; border:1px solid rgba(128,128,128,0.3); background:transparent; color:inherit; cursor:pointer; font-size:0.8rem;">${tag}</button>`
        )
        .join("")}
    </div>

    <div id="ns-recent-bar" style="display:none; flex-wrap:wrap; gap:0.4rem; margin-top:0.45rem; align-items:center; font-size:0.8rem;"></div>
  `;

  mainContainer.insertBefore(searchWrapper, mainContainer.firstChild);

  const input = document.getElementById("ns-search-input");
  const searchBtn = document.getElementById("ns-search-btn");
  const clearBtn = document.getElementById("ns-clear-btn");
  const recentBar = document.getElementById("ns-recent-bar");

  function renderRecentSearches() {
    try {
      const history = JSON.parse(localStorage.getItem("ns-search-history") || "[]");
      if (history.length === 0) {
        recentBar.style.display = "none";
        return;
      }
      recentBar.style.display = "flex";
      recentBar.innerHTML =
        `<span style="opacity:0.75; font-weight:600;">🕒 Recent:</span>` +
        history
          .map(
            (term) =>
              `<button type="button" class="ns-chip" data-q="${term}" style="padding:0.2rem 0.55rem; border-radius:999px; border:1px dashed rgba(128,128,128,0.4); background:transparent; color:inherit; cursor:pointer; font-size:0.78rem;">${term}</button>`
          )
          .join("");
    } catch (_) {}
  }

  function saveSearchHistory(term) {
    try {
      let history = JSON.parse(localStorage.getItem("ns-search-history") || "[]");
      history = [term, ...history.filter((h) => h.toLowerCase() !== term.toLowerCase())].slice(0, 5);
      localStorage.setItem("ns-search-history", JSON.stringify(history));
      renderRecentSearches();
    } catch (_) {}
  }

  renderRecentSearches();

  searchWrapper.addEventListener("click", (e) => {
    const chip = e.target.closest(".ns-chip");
    if (chip) {
      input.value = chip.dataset.q;
      runInstantSearch();
    }
  });

  input.addEventListener("input", () => {
    const val = input.value.trim().toLowerCase();
    clearBtn.style.display = val ? "inline-block" : "none";
    document.querySelectorAll(".news-item, .side-card").forEach((el) => {
      el.style.display = !val || el.textContent.toLowerCase().includes(val) ? "" : "none";
    });
  });

  async function runInstantSearch() {
    const query = input.value.trim();
    if (!query) return;

    saveSearchHistory(query);
    clearBtn.style.display = "inline-block";
    document.querySelectorAll(".news-item, .side-card").forEach((el) => (el.style.display = ""));

    let resultsBox = document.getElementById("ns-live-search-results");
    if (!resultsBox) {
      resultsBox = document.createElement("section");
      resultsBox.id = "ns-live-search-results";
      resultsBox.style.cssText =
        "margin-bottom:2rem; padding:1rem; border-radius:10px; border:2px solid #dc2626; background:rgba(220,38,38,0.03);";
      searchWrapper.insertAdjacentElement("afterend", resultsBox);
    }

    resultsBox.style.display = "block";
    resultsBox.innerHTML = `<p style="font-weight:600; margin:0;">⏳ Searching specific stories for "<strong>${query}</strong>"...</p>`;

    const articles = await searchStrictTopicNews(query, 10);

    if (articles.length === 0) {
      resultsBox.innerHTML = `<p style="margin:0; color:#dc2626; font-weight:600;">No specific stories found matching "${query}". Check spelling or try a broader keyword.</p>`;
      return;
    }

    resultsBox.innerHTML = `
      <div class="section-header" style="margin-bottom:1rem;">
        <h2>🔴 Results for "${query}" (${articles.length} Stories)</h2>
        <span style="font-size:0.85rem; opacity:0.8;">Topic Matched</span>
      </div>
      <div id="ns-search-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(270px, 1fr)); gap:1rem;"></div>
    `;

    const grid = document.getElementById("ns-search-grid");
    articles.forEach((news) => {
      const storyUrl = buildOnSiteArticleUrl(news, `Search: ${query}`);
      const card = document.createElement("article");
      card.className = "cat-box";
      card.style.cssText =
        "display:flex; flex-direction:column; justify-content:space-between; margin-bottom:0;";

      card.innerHTML = `
        <div>
          <img src="${news.image}" alt="${news.title.replace(/"/g, "&quot;")}" style="width:100%; height:155px; object-fit:cover; border-radius:6px; margin-bottom:0.6rem;" />
          <span class="badge" style="margin-bottom:0.4rem; display:inline-block;">${query}</span>
          <h4 style="margin:0.3rem 0 0.5rem; font-size:1rem; line-height:1.35;">
            <a href="${storyUrl}">${news.title}</a>
          </h4>
          <p style="font-size:0.85rem; opacity:0.85; line-height:1.4; margin-bottom:0.6rem;">
            ${(news.description || "").slice(0, 115)}${(news.description || "").length > 115 ? "..." : ""}
          </p>
        </div>
        <div class="meta">
          <span>${news.source?.name || "NewsSphere Daily"}</span>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  searchBtn.addEventListener("click", runInstantSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runInstantSearch();
    }
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.style.display = "none";
    document.querySelectorAll(".news-item, .side-card").forEach((el) => (el.style.display = ""));
    const resultsBox = document.getElementById("ns-live-search-results");
    if (resultsBox) resultsBox.style.display = "none";
  });
}

// Helper: Fill a specific category box with live articles
function fillCategoryBox(boxId, articles, label) {
  const box = document.getElementById(boxId);
  if (!box || !articles || articles.length === 0) return;

  const items = box.querySelectorAll(".news-item");
  items.forEach((item, i) => {
    if (!articles[i]) return;
    const news = articles[i];
    const storyUrl = buildOnSiteArticleUrl(news, label);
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
}

// Helper: Render extra articles into a full-width "All Today's Headlines" grid
function renderExtendedNewsFeed(articles, defaultLabel) {
  if (!articles || articles.length === 0) return;
  const mainContainer = document.querySelector("main.container");
  if (!mainContainer) return;

  let feedSection = document.getElementById("extended-live-feed");
  if (!feedSection) {
    feedSection = document.createElement("section");
    feedSection.id = "extended-live-feed";
    feedSection.style.marginTop = "2rem";
    feedSection.innerHTML = `
      <div class="section-header" style="margin-bottom: 1rem;">
        <h2>Today's More Headlines</h2>
        <span style="font-size: 0.85rem; opacity: 0.8;">Updated Daily at 12:00 AM</span>
      </div>
      <div id="extended-news-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;"></div>
    `;
    mainContainer.appendChild(feedSection);
  }

  const grid = document.getElementById("extended-news-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const seenTitles = new Set(
    Array.from(document.querySelectorAll("h1 a, h3 a, h4 a")).map((a) => a.textContent.trim())
  );

  articles.forEach((news) => {
    if (!news.title || seenTitles.has(news.title.trim())) return;
    seenTitles.add(news.title.trim());

    const label = news._catLabel || defaultLabel;
    const storyUrl = buildOnSiteArticleUrl(news, label);
    const card = document.createElement("article");
    card.className = "cat-box";
    card.style.display = "flex";
    card.style.flexDirection = "column";
    card.style.justifyContent = "space-between";
    card.style.marginBottom = "0";

    card.innerHTML = `
      <div>
        <img src="${news.image}" alt="${news.title.replace(/"/g, "&quot;")}" style="width:100%; height:150px; object-fit:cover; border-radius:6px; margin-bottom:0.65rem;" />
        <span class="badge" style="margin-bottom:0.4rem; display:inline-block;">${label}</span>
        <h4 style="margin:0.3rem 0 0.5rem; font-size:1rem; line-height:1.35;">
          <a href="${storyUrl}">${news.title}</a>
        </h4>
        <p style="font-size:0.85rem; opacity:0.85; line-height:1.4; margin-bottom:0.6rem;">
          ${(news.description || "").slice(0, 110)}${(news.description || "").length > 110 ? "..." : ""}
        </p>
      </div>
      <div class="meta">
        <span>${news.source?.name || "NewsSphere Daily"}</span>
      </div>
    `;
    grid.appendChild(card);
  });
}

// 10. Fetch & Render Today's Daily News + Automatic 12:00 AM IST Refresh
async function fetchAndRenderLiveNews() {
  if (renderInSiteLiveArticle()) return;

  const config = getPageNewsConfig();
  const pageLabel = config ? config.label : "Today's Top Stories";

  bindStaticCardsToReader(pageLabel);
  if (!config) return;

  const statusEl = document.getElementById("ns-sync-status");

  if (config.isHome) {
    const dailyStories = await fetchDailyCurrentEvents(24);

    if (dailyStories.length > 0) {
      let idx = 0;
      const leadCard = document.querySelector(".lead-card");
      if (leadCard && dailyStories[idx]) {
        const news = dailyStories[idx++];
        const storyUrl = buildOnSiteArticleUrl(news, "Today's Lead");
        const titleLink = leadCard.querySelector(".lead-content h1 a");
        const desc = leadCard.querySelector(".lead-content p");
        const img = leadCard.querySelector("img");
        const badge = leadCard.querySelector(".badge");
        const metaSpan = leadCard.querySelector(".meta span:first-child");

        if (badge) badge.textContent = "Today's Edition • Breaking";
        if (titleLink) {
          titleLink.textContent = news.title;
          titleLink.href = storyUrl;
        }
        if (desc && news.description) desc.textContent = news.description;
        if (img && news.image) img.src = news.image;
        if (metaSpan && news.source?.name) metaSpan.textContent = `${news.source.name} • Today`;
      }

      const sideCards = document.querySelectorAll(".side-card");
      sideCards.forEach((card) => {
        if (!dailyStories[idx]) return;
        const news = dailyStories[idx++];
        const storyUrl = buildOnSiteArticleUrl(news, "Today's Wire");
        const titleLink = card.querySelector("h3 a");
        const img = card.querySelector("img");
        if (titleLink) {
          titleLink.textContent = news.title;
          titleLink.href = storyUrl;
        }
        if (img && news.image) img.src = news.image;
      });

      const remaining = dailyStories.slice(idx);
      fillCategoryBox("col-maharashtra", remaining.slice(0, 3), "National & Regional");
      fillCategoryBox("col-sports", remaining.slice(3, 6), "Sports & Events");
      fillCategoryBox("col-tech", remaining.slice(6, 9), "Science & Tech");
      fillCategoryBox("col-business", remaining.slice(9, 12), "Economy & World");

      const tickerMarquee = document.querySelector(".breaking-ticker marquee");
      if (tickerMarquee && dailyStories.length >= 3) {
        tickerMarquee.textContent = `🔴 TODAY'S NEWS: ${dailyStories[0].title}   |   ${dailyStories[1].title}   |   ${dailyStories[2].title}`;
      }

      renderExtendedNewsFeed(remaining.slice(12), "Today's Wire");
    }

    if (statusEl) {
      const todayDate = new Date().toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      statusEl.textContent = `● Today's Edition (${todayDate})`;
    }
    return;
  }

  // Category & Region pages
  const articles = config.isDailyAll
    ? await fetchDailyCurrentEvents(15)
    : await fetchCategoryPageNews(config.searchQuery, 10, config.poolKey);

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
    }
    if (desc && news.description) desc.textContent = news.description;
    if (img && news.image) img.src = news.image;
    if (metaSpan && news.source?.name) metaSpan.textContent = `${news.source.name} • Today`;
  }

  const sideCards = document.querySelectorAll(".side-card");
  sideCards.forEach((card) => {
    if (!articles[idx]) return;
    const news = articles[idx++];
    const storyUrl = buildOnSiteArticleUrl(news, config.label);
    const titleLink = card.querySelector("h3 a");
    const img = card.querySelector("img");
    if (titleLink) {
      titleLink.textContent = news.title;
      titleLink.href = storyUrl;
    }
    if (img && news.image) img.src = news.image;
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
    }
    if (sourceSpan && news.source?.name) sourceSpan.textContent = news.source.name;
  });

  if (idx < articles.length) {
    renderExtendedNewsFeed(articles.slice(idx), config.label);
  }
}

// 11. Exact 12:00 AM IST Midnight Auto-Refresh Scheduler
function scheduleMidnightRefresh() {
  let lastIstDate = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  setInterval(() => {
    const currentIstDate = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    if (currentIstDate !== lastIstDate) {
      lastIstDate = currentIstDate;
      cachedCurrentEvents = null;
      usedFallbackUrls.clear();
      fetchAndRenderLiveNews();
    }
  }, 15000);
}

// 12. Initialization on Page Load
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
    const updateAllClocks = () => {
      const now = new Date();
      topBarDate.textContent =
        now.toLocaleDateString("en-US", {
          timeZone: "Asia/Kolkata",
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }) +
        " | " +
        now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }) +
        " IST";
    };
    updateAllClocks();
    setInterval(updateAllClocks, 1000);
  }

  setupLiveGlobalSearch();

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
  scheduleMidnightRefresh();
});

// 13. Auto-Fix Broken Images Across All Pages (Locked to Current Page Category)
const pageKey = (window.location.pathname.split("/").pop() || "")
  .replace(".html", "")
  .toLowerCase();

function applyImageFallbacks() {
  const lockedPool = IMAGE_POOLS[pageKey] ? pageKey : null;
  document.querySelectorAll("img").forEach((img, idx) => {
    const applyFallback = () => {
      if (img.dataset.fixed) return;
      img.dataset.fixed = "true";
      img.src = getSmartTopicImage(`${pageKey} ${img.alt || ""}`, idx, lockedPool);
    };
    img.addEventListener("error", applyFallback);
    if (!img.getAttribute("src") || (img.complete && img.naturalWidth === 0)) {
      applyFallback();
    }
  });
}
applyImageFallbacks();

// 14. Remove 'min read' from ALL pages automatically
function removeMinRead() {
  document.querySelectorAll(".meta span, span").forEach((el) => {
    if (el.children.length === 0 && el.textContent.toLowerCase().includes("min read")) {
      el.remove();
    }
  });
}

document.addEventListener("DOMContentLoaded", removeMinRead);
new MutationObserver(() => {
  removeMinRead();
  applyImageFallbacks();
}).observe(document.body, { childList: true, subtree: true });
