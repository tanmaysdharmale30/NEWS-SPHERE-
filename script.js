(() => {
  'use strict';

  const mem = {};
  const getStore = (k) => {
    try { return window.localStorage.getItem(k); } catch (_) { return mem[k] || null; }
  };
  const setStore = (k, v) => {
    mem[k] = v;
    try { window.localStorage.setItem(k, v); } catch (_) {}
  };

  const DB = {
    maharashtra: {
      cat: 'Maharashtra',
      title: 'Maharashtra Accelerates Pune-Mumbai Transit Corridor: Trial Runs Set for Next Week',
      img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
      sum: 'State infrastructure authorities confirmed that high-speed commuter rail connectivity between Pune and Mumbai will undergo final safety inspections before public rollout.'
    },
    politics: {
      cat: 'Politics',
      title: 'State Assembly Passes Key Urban Development & Smart City Bill',
      img: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
      sum: 'The legislation streamlines municipal project approvals, digital building permits, and dedicated funding for public transit upgrades.'
    },
    health: {
      cat: 'Health',
      title: 'National Health Mission Expands Digital Tele-Clinics Across 400 Districts',
      img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
      sum: 'Video consultations and unified digital health records are connecting patients directly with specialist doctors.'
    },
    entertainment: {
      cat: 'Entertainment',
      title: 'Pan-India Cinema & Regional Storytelling Dominate Year-End Box Office Charts',
      img: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
      sum: 'Content-driven regional releases and multilingual thrillers are drawing packed theater audiences alongside strong streaming viewership.'
    },
    education: {
      cat: 'Education',
      title: 'Engineering & IT Curricula Expand Hands-On Labs in Web Development and AI',
      img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      sum: 'Technical universities are prioritizing live project deployments, GitHub portfolios, and practical lab assessments from the first year.'
    },
    sports: {
      cat: 'Sports',
      title: 'India Clinches Thrilling Series Victory at Wankhede Stadium',
      img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
      sum: 'Disciplined death bowling and a composed middle-order partnership sealed a memorable win in front of a packed Mumbai crowd.'
    },
    technology: {
      cat: 'Technology',
      title: 'New AI & Semiconductor Park Approved for Hinjawadi Phase 4',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      sum: 'The upcoming technology cluster in Pune aims to attract chip-design startups, AI research labs, and specialized engineering talent.'
    },
    business: {
      cat: 'Business',
      title: 'Indian Startups & MSMEs Drive Export Growth in Clean Tech and Digital Services',
      img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      sum: 'Strong domestic enterprise adoption and global SaaS demand have boosted quarterly revenue growth across tech hubs.'
    },
    world: {
      cat: 'World',
      title: 'Global Clean Energy Summit Sets New 2030 Solar & Grid Targets',
      img: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
      sum: 'Participating nations pledged accelerated investments in utility-scale solar farms, battery storage, and cross-border clean power grids.'
    }
  };

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const applyTheme = (mode) => {
    const dark = mode === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (document.body) {
      document.body.classList.toggle('dark-mode', dark);
      document.body.classList.toggle('dark', dark);
    }
  };

  window.toggleTheme = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setStore('newssphere_theme', next);
    applyTheme(next);
  };

  const fixAllLinks = () => {
    const page = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '').toLowerCase();
    const fallbackCat = page === 'index' ? 'Top Stories' : page.charAt(0).toUpperCase() + page.slice(1);

    document.querySelectorAll('a[href]').forEach((a) => {
      const raw = (a.getAttribute('href') || '').trim();
      const label = a.textContent.trim().toLowerCase();

      if (!raw || raw.startsWith('http') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;

      if (raw.includes('privacy') || raw.includes('terms') || label === 'privacy policy' || label === 'terms of use') {
        a.setAttribute('href', 'about.html');
        return;
      }

      if (/\.html([?#].*)?$/i.test(raw)) {
        const [p, q] = raw.split(/([?#].*)/);
        a.setAttribute('href', p.toLowerCase() + (q || ''));
      }

      const isBrokenDetail = /(article-detail|news-detail|post-detail|detail|article)\.html/i.test(raw);
      const card = a.closest('article, .news-card, .article-card, .card, .story-card, .featured-card');

      if (!a.closest('nav, header, footer') && !label.startsWith('view all') && (isBrokenDetail || card)) {
        const h = card ? card.querySelector('h1, h2, h3, h4') : null;
        const img = card ? card.querySelector('img') : null;
        const p = card ? card.querySelector('p') : null;
        const badge = card ? card.querySelector('.badge, .category, .tag') : null;

        const title = (h ? h.textContent : a.textContent).trim();
        if (!title || /^(home|politics|sports|health|technology|business|entertainment|education|world|india|maharashtra|pune|mumbai)$/i.test(title)) return;

        let cat = badge ? badge.textContent.split('•')[0].trim() : '';
        if (!cat) {
          const sec = a.closest('section');
          const secH = sec ? sec.querySelector('h2') : null;
          cat = secH ? secH.textContent.replace(/view all.*/i, '').trim() : fallbackCat;
        }

        const q = new URLSearchParams();
        q.set('cat', cat);
        q.set('title', title.slice(0, 140));
        if (img && img.src && img.src.startsWith('http')) q.set('img', img.src);
        if (p && p.textContent.trim()) q.set('sum', p.textContent.trim().slice(0, 220));

        a.setAttribute('href', `article.html?${q.toString()}`);
      }
    });
  };

  const renderArticle = () => {
    const isArticle = window.location.pathname.toLowerCase().endsWith('article.html') ||
      Boolean(document.querySelector('#article-title, #article-content, .article-content'));
    if (!isArticle) return;

    const params = new URLSearchParams(window.location.search);
    const cat = (params.get('cat') || 'Maharashtra').trim();
    const fb = DB[cat.toLowerCase().replace(/[^a-z]/g, '')] || DB.maharashtra;

    const title = (params.get('title') || fb.title).trim();
    const img = (params.get('img') || fb.img).trim();
    const sum = (params.get('sum') || fb.sum).trim();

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
        imgEl.onerror = function () { this.onerror = null; this.src = fb.img; };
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

  const start = () => {
    applyTheme(getStore('newssphere_theme') || 'light');
    fixAllLinks();
    renderArticle();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
