/* ==========================================================================
   Photo Admin — Dr. Akshay & Dr. Prutha
   Uses the File System Access API (Chrome/Edge) to save optimized images
   directly into `assets/img/` and update `assets/js/photos.js` with zero backend.
   ========================================================================== */
(() => {
  'use strict';

  const W = window.WEDDING || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CATEGORIES = [
    { id: 'individual', label: 'Bride & Groom' },
    { id: 'couple', label: 'Couple' },
    { id: 'engagement', label: 'Engagement' },
    { id: 'prewedding', label: 'Pre-Wedding' },
    { id: 'family', label: 'Family' },
  ];

  const FEATURED_SLOTS = [
    { key: 'hero', title: 'Hero Couple Portrait', desc: 'Top pointed-arch hero photo', file: 'hero-couple.jpg', defaultRatio: '3 / 4.15' },
    { key: 'bride', title: 'The Bride Portrait', desc: 'Dr. Prutha flip card', file: 'bride.jpg', defaultRatio: '3 / 4' },
    { key: 'groom', title: 'The Groom Portrait', desc: 'Dr. Akshay flip card', file: 'groom.jpg', defaultRatio: '3 / 4' },
    { key: 'story1', title: 'Story 01 · How We Met', desc: 'Brought Together by Fate', file: 'story-1.jpg', defaultRatio: '3 / 4' },
    { key: 'story2', title: 'Story 02 · Growing Closer', desc: "Each Other's Favourite Person", file: 'story-2.jpg', defaultRatio: '3 / 4' },
    { key: 'story3', title: 'Story 03 · Engagement', desc: '3 November 2026 ceremony', file: 'story-3.jpg', defaultRatio: '3 / 4' },
    { key: 'story4', title: 'Story 04 · Forever Begins', desc: 'A Lifetime of Memories', file: 'story-4.jpg', defaultRatio: '3 / 4' },
    { key: 'together', title: 'Antarpat Reveal Photo', desc: 'Revealed behind the silk curtain', file: 'antarpat.jpg', defaultRatio: '3 / 4.1' },
    { key: 'footer', title: 'Footer Portrait', desc: 'Arch portrait at bottom of page', file: 'footer.jpg', defaultRatio: '3 / 4' },
    { key: 'ganpati', title: 'Lord Ganesha Medallion', desc: 'Top of formal invitation card', file: 'ganpati.jpg', defaultRatio: '1 / 1', directImg: true },
  ];

  // State cloned from photos.js
  const state = {
    photos: JSON.parse(JSON.stringify(window.PHOTOS || {})),
    gallery: [...(window.GALLERY || [])],
    reel: [...(window.REEL || [])],
    ganpatiSrc: 'assets/img/ganpati.jpg',
    previews: {}, // key -> objectURL for immediate preview
    pendingBlobs: new Map(), // filename -> Blob (queued if folder not yet connected)
    dirty: false,
    filter: 'all',
  };

  let dirHandle = null;

  /* ----------------------------------------------------------------- toast */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2800);
  }

  /* -------------------------------------------------------------- PIN gate */
  function initPin() {
    const expected = String(W.adminPin || '2901');
    const unlock = () => {
      $('#pinGate').hidden = true;
      $('#adminApp').hidden = false;
      try { sessionStorage.setItem('ap-admin-ok', '1'); } catch { /* ignore */ }
      renderAll();
    };
    try {
      if (sessionStorage.getItem('ap-admin-ok') === '1') { unlock(); return; }
    } catch { /* ignore */ }

    $('#pinForm').addEventListener('submit', e => {
      e.preventDefault();
      if ($('#pinInput').value.trim() === expected) {
        $('#pinErr').hidden = true;
        unlock();
      } else {
        $('#pinErr').hidden = false;
        $('#pinInput').select();
      }
    });
  }

  /* ------------------------------------------------------ image optimizer */
  function optimizeImage(file, maxDim = 1600, quality = 0.88) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        cv.toBlob(blob => {
          if (!blob) return reject(new Error('Could not encode image'));
          const gcd = (a, b) => (b ? gcd(b, a % b) : a);
          const g = gcd(w, h);
          const rw = Math.round(w / g), rh = Math.round(h / g);
          const ratio = rw > 20 || rh > 20 ? `${(w / h).toFixed(2)} / 1` : `${rw} / ${rh}`;
          resolve({ blob, w, h, ratio, previewUrl: URL.createObjectURL(blob) });
        }, 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Invalid image file')); };
      img.src = url;
    });
  }

  /* ------------------------------------------------ File System Access API */
  async function getSubDir(root, parts) {
    let cur = root;
    for (const part of parts) {
      cur = await cur.getDirectoryHandle(part, { create: true });
    }
    return cur;
  }

  async function writeFileToProject(parts, fileName, content) {
    const dir = await getSubDir(dirHandle, parts);
    const fh = await dir.getFileHandle(fileName, { create: true });
    const writable = await fh.createWritable();
    await writable.write(content);
    await writable.close();
  }

  function generatePhotosJs() {
    const cleanPhotos = {};
    for (const [k, v] of Object.entries(state.photos)) {
      cleanPhotos[k] = {
        src: v.src,
        r: v.r || '3 / 4',
        c: v.c || 'couple',
        alt: v.alt || '',
        ...(v.caption ? { caption: v.caption } : {}),
      };
    }
    return `/* ==========================================================================
   PHOTOS — Dr. Akshay & Dr. Prutha
   Managed via Photo Admin (admin.html). You can also edit this file manually.
   ========================================================================== */
window.PHOTOS = ${JSON.stringify(cleanPhotos, null, 2)};

window.GALLERY = ${JSON.stringify(state.gallery, null, 2)};

window.REEL = ${JSON.stringify(state.reel, null, 2)};
`;
  }

  async function syncToFolder() {
    if (!dirHandle) return;
    try {
      for (const [fileName, blob] of state.pendingBlobs.entries()) {
        await writeFileToProject(['assets', 'img'], fileName, blob);
      }
      state.pendingBlobs.clear();
      await writeFileToProject(['assets', 'js'], 'photos.js', generatePhotosJs());
      state.dirty = false;
      updateButtons();
      toast('Saved directly to assets/img/ and assets/js/photos.js!');
    } catch (err) {
      console.error(err);
      toast('Could not write to folder — please reconnect and try again.');
    }
  }

  async function connectFolder() {
    if (!window.showDirectoryPicker) {
      toast('Direct folder sync requires Chrome or Edge. Use "Download photos.js" instead.');
      return;
    }
    try {
      const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
      // Gentle sanity check: warn if index.html is missing
      let hasIndex = false;
      try { await handle.getFileHandle('index.html'); hasIndex = true; } catch { /* ignore */ }
      if (!hasIndex) {
        toast('Please select the Bride-and-groom-web-page- folder containing index.html.');
        return;
      }
      dirHandle = handle;
      const pill = $('#folderStatus');
      pill.textContent = `Connected: ${handle.name}`;
      pill.classList.add('is-connected');
      $('#folderBanner').hidden = true;
      updateButtons();
      if (state.dirty || state.pendingBlobs.size) {
        await syncToFolder();
      } else {
        toast(`Connected to "${handle.name}" — uploads will auto-save!`);
      }
    } catch (err) {
      if (err.name !== 'AbortError') toast('Folder connection cancelled.');
    }
  }

  function downloadPhotosJs() {
    const blob = new Blob([generatePhotosJs()], { type: 'application/javascript;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'photos.js' });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Downloaded photos.js — place it in assets/js/');
  }

  function updateButtons() {
    $('#saveAllBtn').disabled = !dirHandle || (!state.dirty && state.pendingBlobs.size === 0);
  }

  /* --------------------------------------------------- OG preview builder */
  async function buildOgImage(heroBlob) {
    const url = URL.createObjectURL(heroBlob);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      await (document.fonts?.ready || Promise.resolve());
      const Wc = 1200, Hc = 630;
      const cv = document.createElement('canvas');
      cv.width = Wc; cv.height = Hc;
      const ctx = cv.getContext('2d');

      // Deep Paithani wine radial gradient
      const bg = ctx.createRadialGradient(Wc * 0.62, Hc * 0.45, 40, Wc * 0.62, Hc * 0.45, Wc * 0.78);
      bg.addColorStop(0, '#541122');
      bg.addColorStop(0.55, '#2b0912');
      bg.addColorStop(1, '#140409');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, Wc, Hc);

      // Double gold frame
      ctx.strokeStyle = '#8c6a28';
      ctx.lineWidth = 1;
      ctx.strokeRect(16, 16, Wc - 32, Hc - 32);
      ctx.strokeStyle = '#c9a24d';
      ctx.strokeRect(26, 26, Wc - 52, Hc - 52);

      // Arch couple photo on the left
      const ax = 84, ay = 52, aw = 376, ah = 526, r = aw / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax + r, ay + r, r, Math.PI, 0, false);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.lineTo(ax, ay + ah);
      ctx.closePath();
      ctx.clip();
      const scale = Math.max(aw / img.naturalWidth, ah / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.drawImage(img, ax + (aw - dw) / 2, ay + (ah - dh) * 0.25, dw, dh);
      ctx.restore();

      // Gold arch outline
      ctx.strokeStyle = '#d9b766';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax + r, ay + r, r + 1, Math.PI, 0, false);
      ctx.lineTo(ax + aw + 1, ay + ah + 1);
      ctx.lineTo(ax - 1, ay + ah + 1);
      ctx.closePath();
      ctx.stroke();

      // Right column typography
      const rx = 830;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c9a24d';
      ctx.font = '500 18px "Cinzel", Georgia, serif';
      ctx.fillText('||  SHREE GANESHAYA NAMAH  ||', rx, 146);

      ctx.fillStyle = '#e6c97f';
      ctx.font = '500 17px "Cinzel", Georgia, serif';
      ctx.fillText('THE  WEDDING  OF', rx, 190);

      // Script names
      const grad = ctx.createLinearGradient(rx - 220, 240, rx + 220, 310);
      grad.addColorStop(0, '#c9a24d');
      grad.addColorStop(0.5, '#fff0c4');
      grad.addColorStop(1, '#c9a24d');
      ctx.fillStyle = grad;
      ctx.font = '400 104px "Pinyon Script", Georgia, cursive';
      ctx.fillText('Akshay & Prutha', rx, 304);

      // Divider
      ctx.strokeStyle = '#8c6a28';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx - 150, 344);
      ctx.lineTo(rx + 150, 344);
      ctx.stroke();

      // Date, muhurt & venue
      ctx.fillStyle = '#f8f1e3';
      ctx.font = '500 22px "Cinzel", Georgia, serif';
      ctx.fillText('FRIDAY,  29  JANUARY  2027', rx, 396);

      ctx.fillStyle = '#e6c97f';
      ctx.font = 'italic 27px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Muhurt 12:37 PM  ·  Aamrai Resort, Kondigre', rx, 444);

      ctx.fillStyle = '#c9a24d';
      ctx.font = '500 16px "Cinzel", Georgia, serif';
      ctx.fillText((W.hashtag || '#AKSHAYWEDSPRUTHA').toUpperCase(), rx, 502);

      return await new Promise(resolve => cv.toBlob(resolve, 'image/jpeg', 0.92));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* -------------------------------------------------------- featured slots */
  async function handleFeaturedUpload(slot, file) {
    if (!file || !file.type.startsWith('image/')) {
      toast('Please choose a valid image file.');
      return;
    }
    try {
      const opt = await optimizeImage(file, slot.key === 'ganpati' ? 900 : 1600);
      state.previews[slot.key] = opt.previewUrl;
      state.pendingBlobs.set(slot.file, opt.blob);

      // Also regenerate the WhatsApp / Open Graph preview card (og.jpg) when Hero photo changes
      if (slot.key === 'hero') {
        try {
          const ogBlob = await buildOgImage(opt.blob);
          if (ogBlob) state.pendingBlobs.set('og.jpg', ogBlob);
        } catch { /* non-blocking */ }
      }

      if (slot.directImg) {
        state.ganpatiSrc = `assets/img/${slot.file}`;
      } else {
        const prev = state.photos[slot.key] || {};
        state.photos[slot.key] = {
          ...prev,
          src: `assets/img/${slot.file}`,
          r: slot.defaultRatio,
          c: prev.c || 'couple',
          alt: prev.alt || slot.title,
        };
      }
      state.dirty = true;
      renderFeatured();
      updateButtons();

      if (dirHandle) await syncToFolder();
      else toast(`Updated "${slot.title}" — connect your project folder to save to disk.`);
    } catch {
      toast('Could not process that image.');
    }
  }

  function renderFeatured() {
    const grid = $('#featuredGrid');
    grid.innerHTML = FEATURED_SLOTS.map(slot => {
      const src = state.previews[slot.key]
        || (slot.directImg ? state.ganpatiSrc : state.photos[slot.key]?.src)
        || '';
      const isPending = state.pendingBlobs.has(slot.file);
      return `
        <article class="slot-card" data-slot="${esc(slot.key)}">
          <label class="slot-thumb">
            <img src="${esc(src)}" alt="${esc(slot.title)}">
            <span class="slot-thumb__overlay">Click or drop photo</span>
            <input type="file" accept="image/*" hidden data-slot-input="${esc(slot.key)}">
          </label>
          <div class="slot-body">
            <h3 class="slot-title">${esc(slot.title)}</h3>
            <p class="slot-desc">${esc(slot.desc)}</p>
            <div class="slot-actions">
              <label class="btn btn--xs">
                Replace
                <input type="file" accept="image/*" hidden data-slot-input="${esc(slot.key)}">
              </label>
              ${isPending ? '<span class="slot-badge">Ready to save</span>' : ''}
            </div>
          </div>
        </article>`;
    }).join('');

    // Wire file inputs & drag-and-drop
    FEATURED_SLOTS.forEach(slot => {
      const card = $(`[data-slot="${slot.key}"]`, grid);
      $$(`[data-slot-input="${slot.key}"]`, card).forEach(inp => {
        inp.addEventListener('change', e => {
          if (e.target.files?.[0]) handleFeaturedUpload(slot, e.target.files[0]);
          e.target.value = '';
        });
      });
      card.addEventListener('dragover', e => { e.preventDefault(); card.classList.add('is-dragover'); });
      card.addEventListener('dragleave', () => card.classList.remove('is-dragover'));
      card.addEventListener('drop', e => {
        e.preventDefault();
        card.classList.remove('is-dragover');
        const f = e.dataTransfer?.files?.[0];
        if (f) handleFeaturedUpload(slot, f);
      });
    });
  }

  /* --------------------------------------------------------------- gallery */
  async function addGalleryFiles(files) {
    const list = Array.from(files || []).filter(f => f.type.startsWith('image/'));
    if (!list.length) return;
    const cat = $('#bulkCategory').value;
    let added = 0;

    for (const file of list) {
      try {
        const opt = await optimizeImage(file, 1600);
        const stamp = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const key = `gal_${cat}_${stamp}`;
        const fileName = `${key}.jpg`;
        const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

        state.previews[key] = opt.previewUrl;
        state.pendingBlobs.set(fileName, opt.blob);
        state.photos[key] = {
          src: `assets/img/${fileName}`,
          r: opt.ratio,
          c: cat,
          alt: baseName || 'Dr. Akshay & Dr. Prutha wedding photo',
          caption: baseName.slice(0, 40),
        };
        state.gallery.unshift(key);
        added++;
      } catch { /* skip unreadable */ }
    }

    if (added) {
      state.dirty = true;
      renderGallery();
      updateButtons();
      if (dirHandle) await syncToFolder();
      else toast(`Added ${added} photo${added > 1 ? 's' : ''} — connect your project folder to save.`);
    }
  }

  function updateCounts() {
    const counts = { all: state.gallery.length, individual: 0, couple: 0, engagement: 0, prewedding: 0, family: 0 };
    state.gallery.forEach(k => {
      const c = state.photos[k]?.c;
      if (c && counts[c] !== undefined) counts[c]++;
    });
    Object.entries(counts).forEach(([k, v]) => {
      const el = $(`[data-count="${k}"]`);
      if (el) el.textContent = String(v);
    });
  }

  function renderGallery() {
    updateCounts();
    const grid = $('#galleryGrid');
    grid.innerHTML = state.gallery.map((key, idx) => {
      const p = state.photos[key];
      if (!p) return '';
      const hidden = state.filter !== 'all' && p.c !== state.filter;
      const inReel = state.reel.includes(key);
      const src = state.previews[key] || p.src;
      const catOptions = CATEGORIES.map(c => `<option value="${c.id}" ${p.c === c.id ? 'selected' : ''}>${c.label}</option>`).join('');
      return `
        <article class="gal-card ${hidden ? 'is-hidden' : ''}" data-gkey="${esc(key)}">
          <div class="gal-thumb"><img src="${esc(src)}" alt="${esc(p.alt || '')}"></div>
          <div class="gal-body">
            <input class="input" type="text" data-cap="${esc(key)}" value="${esc(p.caption || '')}" placeholder="Photo caption (optional)">
            <select class="input" data-cat="${esc(key)}" aria-label="Photo category">${catOptions}</select>
            <div class="gal-row">
              <label class="gal-check">
                <input type="checkbox" data-reel="${esc(key)}" ${inReel ? 'checked' : ''}>
                <span>Golden Hour Reel</span>
              </label>
              <div class="gal-move">
                <button type="button" class="btn btn--xs" data-move="-1" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move left">←</button>
                <button type="button" class="btn btn--xs" data-move="1" data-idx="${idx}" ${idx === state.gallery.length - 1 ? 'disabled' : ''} title="Move right">→</button>
                <button type="button" class="btn btn--danger" data-del="${esc(key)}" title="Remove from gallery">✕</button>
              </div>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function bindGalleryEvents() {
    const grid = $('#galleryGrid');
    let capTimer;
    grid.addEventListener('input', e => {
      const inp = e.target.closest('[data-cap]');
      if (!inp) return;
      const k = inp.dataset.cap;
      state.photos[k].caption = inp.value;
      state.photos[k].alt = inp.value || state.photos[k].alt;
      state.dirty = true;
      updateButtons();
      if (dirHandle) {
        clearTimeout(capTimer);
        capTimer = setTimeout(syncToFolder, 700);
      }
    });

    grid.addEventListener('change', e => {
      const catSel = e.target.closest('[data-cat]');
      if (catSel) {
        const k = catSel.dataset.cat;
        state.photos[k].c = catSel.value;
        state.dirty = true;
        renderGallery();
        updateButtons();
        if (dirHandle) syncToFolder();
        return;
      }
      const reelChk = e.target.closest('[data-reel]');
      if (reelChk) {
        const k = reelChk.dataset.reel;
        if (reelChk.checked && !state.reel.includes(k)) state.reel.push(k);
        if (!reelChk.checked) state.reel = state.reel.filter(x => x !== k);
        state.dirty = true;
        updateButtons();
        if (dirHandle) syncToFolder();
      }
    });

    grid.addEventListener('click', e => {
      const moveBtn = e.target.closest('[data-move]');
      if (moveBtn) {
        const i = +moveBtn.dataset.idx, dir = +moveBtn.dataset.move, j = i + dir;
        if (j >= 0 && j < state.gallery.length) {
          [state.gallery[i], state.gallery[j]] = [state.gallery[j], state.gallery[i]];
          state.dirty = true;
          renderGallery();
          updateButtons();
          if (dirHandle) syncToFolder();
        }
        return;
      }
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        const k = delBtn.dataset.del;
        state.gallery = state.gallery.filter(x => x !== k);
        state.reel = state.reel.filter(x => x !== k);
        state.dirty = true;
        renderGallery();
        updateButtons();
        if (dirHandle) syncToFolder();
        else toast('Removed photo from gallery.');
      }
    });

    // Filters
    $('#adminFilters').addEventListener('click', e => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      state.filter = chip.dataset.filter;
      $$('#adminFilters .chip').forEach(c => c.classList.toggle('is-active', c === chip));
      renderGallery();
    });

    // Bulk upload + dropzone
    $('#bulkInput').addEventListener('change', e => {
      addGalleryFiles(e.target.files);
      e.target.value = '';
    });
    const dz = $('#galleryDropzone');
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('is-dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', e => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      addGalleryFiles(e.dataTransfer?.files);
    });
  }

  function renderAll() {
    renderFeatured();
    renderGallery();
  }

  /* ------------------------------------------------------------------ boot */
  $('#connectFolderBtn').addEventListener('click', connectFolder);
  $('#connectBannerBtn').addEventListener('click', connectFolder);
  $('#saveAllBtn').addEventListener('click', syncToFolder);
  $('#downloadPhotosJsBtn').addEventListener('click', downloadPhotosJs);
  bindGalleryEvents();
  initPin();
})();
