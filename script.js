(() => {
  'use strict';

  // 1. Safe Storage (No SecurityError in mobile editors)
  const mem = {};
  const getStore = (k) => {
    try { return window.localStorage.getItem(k); } catch (_) { return mem[k] || null; }
  };
  const setStore = (k, v) => {
    mem[k] = v;
    try { window.localStorage.setItem(k, v); } catch (_) {}
  };

  // 2. Fallback Articles by Category
  const FALLBACK_DB = {
    maharashtra: {
      category: 'Maharashtra',
      title: 'Maharashtra Accelerates Pune-Mumbai Transit Corridor: Trial Runs Set for Next Week',
      image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
      summary: 'State infrastructure authorities confirmed that high-speed commuter rail connectivity between Pune and Mumbai will undergo final safety inspections before public rollout.'
    },
    politics: {
      category: 'Politics',
      title: 'State Assembly Passes Key Urban Development & Smart City Bill',
      image: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
      summary: 'The legislation streamlines municipal project approvals, digital building permits, and dedicated funding for public transit upgrades.'
    },
    health: {
      category: 'Health',
      title: 'National Health Mission Expands Digital Tele-Clinics Across 400 Districts',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
      summary: 'Video consultations and unified digital health records are connecting patients directly with specialist doctors.'
    },
    entertainment: {
      category: 'Entertainment',
      title: 'Pan-India Cinema & Regional Storytelling Dominate Year-End Box Office Charts',
      image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
      summary: 'Content-driven regional releases and multilingual thrillers are drawing packed theater audiences alongside strong streaming viewership.'
    },
    education: {
      category: 'Education',
      title: 'Engineering & IT Curricula Expand Hands-On Labs in Web Development and AI',
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      summary: 'Technical universities are prioritizing live project deployments, GitHub portfolios, and practical lab assessments from the first year.'
    },
    sports: {
      category: 'Sports',
      title: 'India Clinches Thrilling Series Victory at Wankhede Stadium',
      image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
      summary: 'Disciplined death bowling and a composed middle-order partnership sealed a memorable win in front of a packed Mumbai crowd.'
    },
    technology: {
      category: 'Technology',
      title: 'New AI & Semiconductor Park Approved for Hinjawadi Phase 4',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      summary: 'The upcoming technology cluster in Pune aims to attract chip-design startups, AI research labs, and specialized engineering talent.'
    },
    business: {
      category: 'Business',
      title: 'Indian Startups & MSMEs Drive Export Growth in Clean Tech and Digital Services',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      summary: 'Strong domestic enterprise adoption and global SaaS demand have boosted quarterly revenue growth across tech hubs.'
    },
    world: {
      category: 'World',
      title: 'Global Clean Energy Summit Sets New 2030 Solar & Grid Targets',
      image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
      summary: 'Participating nations pledged accelerated investments in utility-scale solar farms, battery storage, and cross-border clean power grids.'
    }
  };

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 3. Dark / Light Theme
  const applyTheme = (mode) => {
    const dark = mode === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (document.body) {
      document.body.classList.toggle('dark-mode', dark);
      document.body.classList.toggle('dark', dark);
    }
  };

  window.toggleTheme = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    setStore('newssphere_theme', next);
    applyTheme(next);
  };

  // 4. Prepare Links Safely (Runs after DOM loads)
  const setupNavigation = () => {
    const pageName = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '').toLowerCase();
    const defaultCat = pageName === 'index' ? 'Top Stories' : pageName.charAt(0).toUpperCase() + pageName.slice(1);

    document.querySelectorAll('a[href]').forEach((a) => {
      const href = (a.getAttribute('href') || '').trim();
      const text = a.textContent.trim();
      const lowerText = text.toLowerCase();

      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      // Fix uppercase .html links for GitHub Pages
      if (/\.html([?#].*)?$/i.test(href)) {
        const [p, q] = href.split(/([?#].*)/);
        a.setAttribute('href', p.toLowerCase() + (q || ''));
      }

      // Fix Footer Privacy / Terms links so they never 404
      if (href.includes('privacy') || lowerText === 'privacy policy') {
        a.setAttribute('href', 'about.html');
        return;
      }
      if (href.includes('terms') || lowerText === 'terms of use') {
        a.setAttribute('href', 'about.html');
        return;
      }

      // Skip navbar, footer, and "View All" links
      if (a.closest('nav, header, footer') || lowerText.startsWith('view all')) return;

      // Attach exact card data to article links
      const card = a.closest('article, .news-card, .article-card, .card, .story-card, .featured-card');
      const isArticleHref = /article\.html/i.test(href);
      if (card || isArticleHref) {
        const h = card ? card.querySelector('h1, h2, h3, h4') : null;
        const img = card ? card.querySelector('img') : null;
        const p = card ? card.querySelector('p') : null;
        const badge = card ? card.querySelector('.badge, .category, .tag') : null;

        const title = (h ? h.textContent : text).trim();
        if (!title || /^(home|politics|sports|health|technology|business|entertainment|education|world|india|maharashtra|pune|mumbai)$/i.test(title)) return;

        let cat = badge ? badge.textContent.split('•')[0].trim() : '';
        if (!cat) {
          const sec = a.closest('section');
          const secH = sec ? sec.querySelector('h2') : null;
          cat = secH ? secH.textContent.replace(/view all.*/i, '').trim() : defaultCat;
        }

        const url = new URL('article.html', window.location.href);
        url.searchParams.set('cat', cat);
        url.searchParams.set('title', title.slice(0, 140));
        if (img && img.src && img.src.startsWith('http')) url.searchParams.set('img', img.src);
        if (p && p.textContent.trim()) url.searchParams.set('sum', p.textContent.trim().slice(0, 220));

        a.setAttribute('href', `article.html${url.search}`);
      }
    });
  };

  // 5. Render Article Page
  const renderArticle = () => {
    const isArticle = window.location.pathname.toLowerCase().endsWith('article.html') ||
      Boolean(document.querySelector('#article-title, #article-content, .article-content'));
    if (!isArticle) return;

    const params = new URLSearchParams(window.location.search);
    const cat = (params.get('cat') || 'Maharashtra').trim();
    const key = cat.toLowerCase().replace(/[^a-z]/g, '');
    const fb = FALLBACK_DB[key] || FALLBACK_DB.maharashtra;

    const title = (params.get('title') || fb.title).trim();
    const img = (params.get('img') || fb.image).trim();
    const sum = (params.get('sum') || fb.summary).trim();

    document.title = `${title} | NewsSphere`;

    const paras = [
      sum,
      `Officials and subject-matter experts tracking ${cat} developments noted that this initiative marks a significant step toward improving public service delivery and regional coordination.`,
      `NewsSphere correspondents will continue monitoring ground updates and share verified follow-ups as further announcements are released.`
    ];

    const titleEl = document.querySelector('#article-title, .article-title, main h1, article h1');
    const contentEl = document.querySelector('#article-content, .article-content, #article-body, .article-body');

    if (titleEl && contentEl) {
      titleEl.textContent = title;
      const catEl = document.querySelector('#article-category, .article-category, .category-badge, .badge');
      if (catEl) catEl.textContent = cat;

      const imgEl = document.querySelector('#article-image, #article-img, .article-image img, article img');
      if (imgEl) {
        imgEl.src = img;
        imgEl.onerror = function () { this.onerror = null; this.src = fb.image; };
      }

      contentEl.innerHTML = paras.map((t) => `<p style="margin-bottom:1rem;line-height:1.75;">${esc(t)}</p>`).join('');
    } else {
      const host = document.querySelector('main, .container') || document.body;
      host.innerHTML = `
        <article style="max-width:800px;margin:2rem auto;padding:1.25rem;">
          <a href="index.html" style="display:inline-block;margin-bottom:1rem;font-weight:600;text-decoration:none;">← Back to Home</a>
          <div style="font-size:0.85rem;font-weight:700;text-transform:uppercase;color:#2563eb;margin-bottom:0.4rem;">${esc(cat)}</div>
          <h1 style="font-size:1.8rem;line-height:1.3;margin:0 0 0.75rem;">${esc(title)}</h1>
          <div style="font-size:0.9rem;opacity:0.75;margin-bottom:1.25rem;">By NewsSphere Bureau • December 13, 2026</div>
          <img src="${esc(img)}" alt="${esc(title)}" style="width:100%;max-height:420px;object-fit:cover;border-radius:10px;margin-bottom:1.5rem;">
          <div>${paras.map((t) => `<p style="margin-bottom:1rem;line-height:1.75;">${esc(t)}</p>`).join('')}</div>
        </article>`;
    }
  };

  // 6. Initialize Everything
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a, span, div');
    if (!btn) return;
    const txt = (btn.textContent || '').trim().toLowerCase();
    const cls = `${btn.id || ''} ${typeof btn.className === 'string' ? btn.className : ''}`.toLowerCase();
    if (cls.includes('theme') || cls.includes('dark') || txt.includes('dark / light') || txt.includes('🌓')) {
      e.preventDefault();
      window.toggleTheme();
    }
  });

  const boot = () => {
    applyTheme(getStore('newssphere_theme') || 'light');
    setupNavigation();
    renderArticle();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
