{
  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }

  // Contact form: sends through Web3Forms once data-live="true" (set FORM_LIVE in tools/build.py)
  const form = document.getElementById('contact-form');
  if (form) {
    const msg = form.querySelector('.form-msg');
    const show = (t) => { msg.textContent = t; msg.classList.add('show'); };
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (form.dataset.live !== 'true') {
        show('Preview only: the form will be connected to Jia\'s email at launch.');
        return;
      }
      const btnS = form.querySelector('button[type=submit]');
      btnS.disabled = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form) });
        const data = await res.json();
        if (data.success) { form.reset(); show('Thank you! Your message was sent. Jia will get back to you soon.'); }
        else show('Sorry, something went wrong. Please call us instead.');
      } catch (e) {
        show('Sorry, something went wrong. Please call us instead.');
      }
      btnS.disabled = false;
    });
  }
}

// Products: live prices, "Sold out" and hidden items from Jia's Google Sheet
// ("Jia's Sweets – Products (website)"). Columns: Product, Price, Status,
// Description, Photo link, Page. The built pages stay as they are if the
// sheet can't be reached.
{
  const SHEET = document.body.dataset.sheet;
  const targets = document.querySelectorAll('[data-product]');
  const grid = document.getElementById('shop-grid');
  if (SHEET && (targets.length || grid)) {
    const parseCSV = (text) => {
      const rows = []; let row = [], cell = '', q = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) {
          if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
          else if (c === '"') q = false;
          else cell += c;
        } else if (c === '"') q = true;
        else if (c === ',') { row.push(cell); cell = ''; }
        else if (c === '\n' || c === '\r') {
          if (c === '\r' && text[i + 1] === '\n') i++;
          row.push(cell); rows.push(row); row = []; cell = '';
        } else cell += c;
      }
      if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
      return rows;
    };
    const money = (v) => {
      const n = parseFloat(String(v).replace(/[^0-9.]/g, ''));
      return isNaN(n) ? '' : '$' + n.toFixed(2);
    };
    // Turn a Google Drive share link into an image address
    const photoUrl = (link) => {
      link = (link || '').trim();
      if (!link) return '';
      const m = link.match(/\/d\/([\w-]{20,})/) || link.match(/[?&]id=([\w-]{20,})/);
      if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000';
      return /^https:\/\//.test(link) ? link : '';
    };
    const statusOf = (s) => {
      s = (s || '').trim().toLowerCase();
      return s.startsWith('sold') ? 'sold' : s.startsWith('hid') ? 'hidden' : 'sale';
    };
    const markSold = (card) => {
      card.classList.add('sold-out');
      const pic = card.querySelector('.pic');
      if (pic && !pic.querySelector('.sold-ribbon')) {
        const r = document.createElement('span');
        r.className = 'sold-ribbon'; r.textContent = 'Sold out';
        pic.appendChild(r);
      }
      const b = card.querySelector('.btn');
      if (b) { b.textContent = 'Ask about it'; b.href = 'contact.html'; }
    };
    const updateCard = (card, p) => {
      if (p.status === 'hidden') { card.remove(); return; }
      const t = card.querySelector('h3 a'); if (t && p.name) t.textContent = p.name;
      const pr = card.querySelector('.price'); if (pr && p.price) pr.textContent = p.price;
      const img = card.querySelector('img');
      if (img) { if (p.photo) img.src = p.photo; if (p.name) img.alt = p.name; }
      if (p.status === 'sold') markSold(card);
    };
    const updatePage = (sec, p) => {
      const h = sec.querySelector('h1'); if (h && p.name) h.textContent = p.name;
      const pr = sec.querySelector('.price'); if (pr && p.price) pr.textContent = p.price;
      const img = sec.querySelector('img'); if (img && p.photo) img.src = p.photo;
      const todo = sec.querySelector('.todo');
      if (todo && p.desc) {
        const d = document.createElement('p'); d.className = 'desc'; d.textContent = p.desc;
        todo.replaceWith(d);
      }
      const btn = sec.querySelector('.order-btn');
      if (p.status === 'hidden') {
        if (pr) pr.remove();
        if (btn) { btn.textContent = 'Contact us'; }
        const n = document.createElement('p'); n.className = 'sold-badge';
        n.textContent = "This item isn't available right now.";
        (h || sec).after(n);
      } else if (p.status === 'sold') {
        const n = document.createElement('p'); n.className = 'sold-badge'; n.textContent = 'Sold out';
        (h || sec).after(n);
        if (btn) btn.textContent = "Ask when it's back";
      }
    };
    const newCard = (p) => {
      const a = document.createElement('article'); a.className = 'card';
      a.innerHTML = '<a class="pic" href="contact.html"><img loading="lazy" width="450" height="450" alt=""></a>' +
        '<div class="body"><h3><a href="contact.html"></a></h3><span class="price"></span>' +
        '<a class="btn" href="contact.html">Ask about it</a></div>';
      a.querySelector('img').src = p.photo || 'images/logo.png';
      if (!p.photo) a.querySelector('img').classList.add('no-photo');
      a.querySelector('h3 a').textContent = p.name;
      a.querySelector('img').alt = p.name;
      const pr = a.querySelector('.price'); if (p.price) pr.textContent = p.price; else pr.remove();
      if (p.desc) { const d = document.createElement('p'); d.className = 'card-desc'; d.textContent = p.desc; a.querySelector('.price, h3').after(d); }
      if (p.status === 'sold') markSold(a);
      return a;
    };
    const url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&sheet=Products&headers=1&t=' + Date.now();
    fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((text) => {
      const rows = parseCSV(text);
      if (!rows.length) return;
      // Find columns by their titles, so columns can be added or moved in the sheet
      const head = rows[0].map((h) => (h || '').trim().toLowerCase());
      const col = (word) => head.findIndex((h) => h.startsWith(word));
      const C = { name: col('product'), price: col('price'), status: col('status'),
        desc: col('description'), photo: col('photo'), page: col('page') };
      if (C.name < 0 || C.status < 0) return; // not the product sheet (e.g. not shared yet)
      const get = (c, i) => (i < 0 ? '' : (c[i] || '').trim());
      const items = rows.slice(1).map((c) => ({
        name: get(c, C.name), price: money(get(c, C.price)), status: statusOf(get(c, C.status)),
        desc: get(c, C.desc), photo: photoUrl(get(c, C.photo)), page: get(c, C.page)
      })).filter((p) => p.name);
      const byPage = {};
      items.forEach((p) => { if (p.page) byPage[p.page] = p; });
      document.querySelectorAll('section[data-product]').forEach((sec) => {
        const p = byPage[sec.dataset.product]; if (p) updatePage(sec, p);
      });
      document.querySelectorAll('article.card[data-product]').forEach((card) => {
        const p = byPage[card.dataset.product]; if (p) updateCard(card, p);
      });
      const g = grid && grid.querySelector('.grid');
      if (g) items.filter((p) => !p.page && p.status !== 'hidden').forEach((p) => g.appendChild(newCard(p)));
    }).catch(() => { /* keep the built page as it is */ });
  }
}
