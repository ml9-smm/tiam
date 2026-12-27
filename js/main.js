(() => {
'use strict';

const { PHOTO_DIR, PACE, PHOTOS, SCENES } = TIAM_STORY;

/* ═══════════════════════════════════════════════════════════════════════
   ابزارهای کوچک
   ═══════════════════════════════════════════════════════════════════════ */
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (v, a, b) => clamp((v - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (a, b) => a + Math.random() * (b - a);
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let RM = motionQuery.matches;
document.documentElement.classList.toggle('reduce-motion', RM);
/* در حالت کاهش حرکت، جابه‌جایی/چرخش/بزرگ‌نمایی کم می‌شود ولی محو‌شدن‌ها می‌مانند */
const mo = v => RM ? v * 0.28 : v;
const ms = s => RM ? 1 : s;
const SV = (window.CSS && CSS.supports && CSS.supports('height', '1svh')) ? 'svh' : 'vh';

const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
const sizeCls = cfg => 'ps-' + (cfg.size || 'm');
let VW = innerWidth, VH = innerHeight;
const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;

/* ═══════════════════════════════════════════════════════════════════════
   لایت‌باکس — پینچ، پن، دابل‌تپ و چرخ ماوس
   ═══════════════════════════════════════════════════════════════════════ */
const lbEl = $('#lb'), lbView = $('#lbView'), lbImg = $('#lbImg'), lbClose = $('#lbClose');
const lbHint = $('#lbHint'), lbZoom = $('#lbZoom'), lbHintText = $('#lbHintText');
let lbOpenState = false, lbZ = 1, lbX = 0, lbY = 0, lbBaseW = 0, lbBaseH = 0, lbNw = 0, lbNh = 0;
let lbOpener = null, lbHintTimer = 0, lbPts = new Map(), lbPinch = null, lbMulti = false;
let lbMoved = false, lbDownT = 0, lbDownX = 0, lbDownY = 0, lbPanX = 0, lbPanY = 0, lbPanX0 = 0, lbPanY0 = 0;
let lbLastTapT = 0, lbLastTapX = 0, lbLastTapY = 0;

function lbShowHint(ms = 2400){
  lbHint.style.opacity = '1';
  clearTimeout(lbHintTimer);
  lbHintTimer = setTimeout(() => { lbHint.style.opacity = '0'; }, ms);
}
function lbClamp(){
  const mx = Math.max(0, (lbBaseW * lbZ - innerWidth) / 2);
  const my = Math.max(0, (lbBaseH * lbZ - innerHeight) / 2);
  lbX = clamp(lbX, -mx, mx);
  lbY = clamp(lbY, -my, my);
}
function lbApply(){
  lbClamp();
  lbImg.style.transform = `translate3d(${lbX.toFixed(2)}px,${lbY.toFixed(2)}px,0) scale(${lbZ.toFixed(4)})`;
  const label = lbZ > 1.02 ? '×' + (Math.round(lbZ * 10) / 10) : '';
  if(lbZoom.textContent !== label) lbZoom.textContent = label;
  if(lbZoom.hidden !== !label) lbZoom.hidden = !label;
}
function lbFit(){
  const nw = lbImg.naturalWidth, nh = lbImg.naturalHeight;
  if(!nw || !nh) return;
  if(!lbNw || !lbNh){ lbNw = nw; lbNh = nh; }
  const vw = innerWidth, vh = innerHeight;
  const fit = Math.min(vw / lbNw, vh / lbNh);
  lbBaseW = lbNw * fit;
  lbBaseH = lbNh * fit;
  lbImg.style.width = lbBaseW.toFixed(2) + 'px';
  lbImg.style.height = lbBaseH.toFixed(2) + 'px';
  lbImg.style.left = ((vw - lbBaseW) / 2).toFixed(2) + 'px';
  lbImg.style.top = ((vh - lbBaseH) / 2).toFixed(2) + 'px';
  lbApply();
}
function lbResetView(){
  lbZ = 1; lbX = 0; lbY = 0; lbNw = 0; lbNh = 0; lbBaseW = 0; lbBaseH = 0;
  lbPts.clear(); lbPinch = null; lbMulti = false; lbMoved = false;
  lbLastTapT = 0; lbView.classList.remove('dragging');
  lbImg.style.transform = 'translate3d(0,0,0) scale(1)';
}
function openLB(url, alt, opener){
  if(!url) return;
  lbOpener = opener || document.activeElement;
  lbOpenState = true;
  try { history.pushState({ lb: 1 }, ''); } catch(_) {}
  cancelAutoScroll();
  lbResetView();
  lbImg.alt = alt || '';
  lbImg.src = url;
  lbEl.classList.add('open');
  lbEl.setAttribute('aria-hidden', 'false');
  stageEl.inert = true;
  document.documentElement.classList.add('lb-lock');
  enginePause();
  lbHintText.textContent = IS_TOUCH
    ? 'برای بزرگ‌نمایی با دو انگشت باز کنید یا دو ضربه بزنید'
    : 'برای بزرگ‌نمایی چرخ ماوس را بچرخانید یا دو بار کلیک کنید';
  lbShowHint(3200);
  if(lbImg.complete && lbImg.naturalWidth) lbFit();
  try { lbClose.focus({ preventScroll: true }); } catch(_) { lbClose.focus(); }
}
function closeLB(fromPop){
  if(!lbOpenState) return;
  lbOpenState = false;
  if(fromPop !== true && history.state && history.state.lb) history.back();
  stageEl.inert = false;
  lbClose.blur();
  lbEl.classList.remove('open');
  lbEl.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('lb-lock');
  clearTimeout(lbHintTimer);
  lbResetView();
  /* رهاسازی تصویر برای صرفه‌جویی در حافظه تا بازشدن بعدی */
  lbImg.removeAttribute('src');
  engineResume();
  if(lbOpener && document.contains(lbOpener)){ try { lbOpener.focus({ preventScroll: true }); } catch(_) {} }
}
lbImg.addEventListener('load', () => { if(lbOpenState) lbFit(); });
lbImg.addEventListener('error', () => { if(lbOpenState){ lbHintText.textContent = 'عکس قابل نمایش نیست.'; lbShowHint(6000); } });
$('#zoomIn').addEventListener('click', () => { lbZoomAt(innerWidth/2, innerHeight/2, lbZ*1.35); lbShowHint(); });
$('#zoomOut').addEventListener('click', () => { lbZoomAt(innerWidth/2, innerHeight/2, lbZ/1.35); lbShowHint(); });
$('#zoomReset').addEventListener('click', () => { lbZ=1; lbX=lbY=0; lbApply(); lbShowHint(); });

function lbZoomAt(cx, cy, nz){
  nz = clamp(nz, 1, 6);
  const fx = cx - innerWidth / 2, fy = cy - innerHeight / 2, r = nz / lbZ;
  lbX = fx - (fx - lbX) * r;
  lbY = fy - (fy - lbY) * r;
  lbZ = nz;
  lbApply();
}
function lbTap(x, y, now){
  /* ضربه روی فضای خالی (بیرون از عکس) نمایشگر را می‌بندد */
  const box = lbImg.getBoundingClientRect();
  if(lbZ <= 1.02 && (x < box.left || x > box.right || y < box.top || y > box.bottom)){
    setTimeout(closeLB, 0); return;
  }
  if(now - lbLastTapT < 320 && Math.hypot(x - lbLastTapX, y - lbLastTapY) < 44){
    lbLastTapT = 0;
    if(lbZ > 1.12){ lbZ = 1; lbX = 0; lbY = 0; lbApply(); }
    else lbZoomAt(x, y, lbZ * 2.6);
    lbShowHint(1700);
  } else {
    lbLastTapT = now; lbLastTapX = x; lbLastTapY = y;
  }
}
function lbStartPan(x, y){
  lbPanX = x; lbPanY = y; lbPanX0 = lbX; lbPanY0 = lbY;
}
lbView.addEventListener('pointerdown', e => {
  if(!lbOpenState || lbPts.size >= 2) return;
  if(e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  try { lbView.setPointerCapture(e.pointerId); } catch(_) {}
  lbPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  lbView.classList.add('dragging');
  if(lbPts.size === 1){
    lbMulti = false; lbMoved = false;
    lbDownT = performance.now(); lbDownX = e.clientX; lbDownY = e.clientY;
    lbStartPan(e.clientX, e.clientY);
  } else if(lbPts.size === 2){
    lbMulti = true; lbMoved = true; lbPinch = null;
    const p = [...lbPts.values()], a = p[0], b = p[1];
    lbPinch = {
      a, b,
      d0: Math.max(12, Math.hypot(b.x - a.x, b.y - a.y)),
      z0: lbZ, x0: lbX, y0: lbY,
      fx0: (a.x + b.x) / 2 - innerWidth / 2,
      fy0: (a.y + b.y) / 2 - innerHeight / 2
    };
    lbLastTapT = 0;
    lbShowHint(1800);
  }
});
lbView.addEventListener('pointermove', e => {
  if(!lbOpenState) return;
  const p = lbPts.get(e.pointerId);
  if(!p) return;
  p.x = e.clientX; p.y = e.clientY;
  if(lbPts.size >= 2 && lbPinch){
    const { a, b } = lbPinch;
    const dist = Math.max(12, Math.hypot(b.x - a.x, b.y - a.y));
    const nz = clamp(lbPinch.z0 * dist / lbPinch.d0, 1, 6);
    const r = nz / lbPinch.z0;
    const fx1 = (a.x + b.x) / 2 - innerWidth / 2, fy1 = (a.y + b.y) / 2 - innerHeight / 2;
    lbZ = nz;
    lbX = fx1 - (lbPinch.fx0 - lbPinch.x0) * r;
    lbY = fy1 - (lbPinch.fy0 - lbPinch.y0) * r;
    lbApply();
  } else if(lbPts.size === 1){
    const dx = e.clientX - lbPanX, dy = e.clientY - lbPanY;
    if(Math.abs(e.clientX - lbDownX) + Math.abs(e.clientY - lbDownY) > 7) lbMoved = true;
    if(lbZ > 1.001){
      lbX = lbPanX0 + dx; lbY = lbPanY0 + dy;
      lbApply();
    }
  }
});
function lbEndPointer(e){
  if(!lbOpenState) return;
  const p = lbPts.get(e.pointerId);
  if(!p) return;
  lbPts.delete(e.pointerId);
  if(lbPts.size === 1){
    const q = [...lbPts.values()][0];
    lbPinch = null; lbMoved = true; lbMulti = true;
    lbStartPan(q.x, q.y);
    lbDownX = q.x; lbDownY = q.y;
  } else if(lbPts.size === 0){
    const now = performance.now();
    if(e.type === 'pointerup' && !lbMulti && !lbMoved && now - lbDownT < 340) lbTap(p.x, p.y, now);
    lbPinch = null; lbMulti = false;
    lbView.classList.remove('dragging');
  }
}
lbView.addEventListener('pointerup', lbEndPointer);
lbView.addEventListener('pointercancel', lbEndPointer);
lbView.addEventListener('lostpointercapture', lbEndPointer);
lbView.addEventListener('contextmenu', e => e.preventDefault());
lbView.addEventListener('wheel', e => {
  if(!lbOpenState) return;
  e.preventDefault();
  const nz = clamp(lbZ * Math.exp(-e.deltaY * 0.0016), 1, 6);
  lbZoomAt(e.clientX, e.clientY, nz);
  lbShowHint(1600);
}, { passive: false });
lbClose.addEventListener('click', () => closeLB());
window.addEventListener('popstate', () => closeLB(true));

/* ═══════════════════════════════════════════════════════════════════════
   ساخت قاب عکس، بارگذاری تنبل و امن، و به‌روزرسانی ترنسفورم‌ها
   ═══════════════════════════════════════════════════════════════════════ */
/* هالهٔ رنگیِ هر عکس: نسخهٔ بسیار کوچک و محوِ خود تصویر پشت قاب */
const tiny = document.createElement('canvas');
tiny.width = 5;
tiny.height = 6;
function addGlow(ph, img){
  if(ph.classList.contains('static-ph')) return;
  ph.querySelector('.ph-glow')?.remove();
  const c = el('canvas', 'ph-glow'); c.width = 40; c.height = 48; c.setAttribute('aria-hidden','true');
  const t = tiny.getContext('2d'), g = c.getContext('2d');
  if(!t || !g) return;
  t.clearRect(0, 0, 5, 6);
  t.drawImage(img, 0, 0, 5, 6);
  g.imageSmoothingQuality = 'high';
  g.drawImage(tiny, 2, 2, 36, 44);
  /* عکس‌های خیلی روشن نباید دور قاب مه سفید بسازند */
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(3,7,18,.38)'; g.fillRect(0, 0, 40, 48);
  ph.prepend(c);
}
function makePh(key){
  const d = PHOTOS[key] || { label: key, ratio: .8 };
  const ph = el('div', 'ph empty');
  ph.style.setProperty('--ratio', d.ratio || .8);
  ph.dataset.key = key;

  const img = el('img', 'ph-img');
  img.alt = ''; img.decoding = 'async'; img.draggable = false;
  const path = d.src || PHOTO_DIR + key + '.webp';
  let source = localUrls.get(key) || path;
  let requestDone = null, generation = 0;
  const finishRequest = () => {
    const done = requestDone; requestDone = null;
    if(done) done();
  };

  const reveal = () => {
    if(!ph._started || ph._revealed || !img.naturalWidth) return;
    ph._revealed = true;
    ph.classList.remove('empty');
    ph.classList.add('real');
    ph.tabIndex = (ph._shown === false || (ph._opacity || 0) < .25) ? -1 : 0;
    ph.setAttribute('role', 'button');
    ph.setAttribute('aria-label', 'بزرگ‌نمایی عکس: ' + (d.label || key));
    ph.dataset.url = img.currentSrc || img.src;
    ph._failed = false;
    ph.removeAttribute('title');
    addGlow(ph, img);
    if(ph._shown || ph.classList.contains('static-ph')){
      sceneDirty = true;
      if(RM) startLoop();
    }
  };
  img.addEventListener('load', () => {
    if(!ph._started || !img.naturalWidth){ finishRequest(); return; }
    const token = generation;
    const complete = () => {
      if(token !== generation) return;
      reveal(); finishRequest();
    };
    // Hold the concurrency slot through decoding as well as network transfer.
    if(typeof img.decode === 'function'){
      img.decode().then(complete, complete);
    } else complete();
  });
  img.addEventListener('error', () => {
    if(!ph._started) return;
    ph._failed = true;
    ph.classList.add('missing');
    ph.setAttribute('role','button');
    ph.setAttribute('aria-label','افزودن عکس '+d.label);
    tag.textContent = 'برای افزودن عکس لمس کنید';
    ph.title = 'فایل ' + path + ' را بررسی کنید یا برای انتخاب عکس روی قاب بزنید.';
    sceneDirty = true;
    if(RM) startLoop();
    finishRequest();
  });

  const glyph = el('span', 'ph-glyph');
  const label = el('span', 'ph-label'); label.textContent = d.label || key;
  const tag = el('span', 'ph-tag'); tag.textContent = 'در انتظار عکس';
  const shade = el('i', 'ph-shade');
  ph._shade = shade;
  ph.append(img, glyph, label, tag, shade);

  ph._start = (priority, done) => {
    if(ph._started) return;
    ph._started = true; generation++; requestDone = done;
    // The timeline gates src. Native viewport lazy loading is unreliable for hidden, fixed scenes.
    img.loading = 'eager'; img.fetchPriority = priority;
    tag.textContent = 'در حال بارگذاری';
    img.src = source;
  };
  ph._setLocal = url => {
    source = url;
    // Selecting a folder of photos should not decode all future images at once.
    if(!ph._started) return;
    ph._revealed = false; ph._failed = false; ph.querySelector('.ph-glow')?.remove();
    delete ph.dataset.url; ph.tabIndex = -1; ph.removeAttribute('role'); ph.removeAttribute('aria-label');
    ph.classList.remove('real','missing'); ph.classList.add('empty');
    generation++; sceneDirty = true;
    tag.textContent = 'در حال بارگذاری'; img.src = url;
  };
  ph._evict = () => {
    if(!ph._started || !ph._revealed || requestDone || ph._failed) return;
    generation++;
    ph._started = false; ph._revealed = false;
    delete ph.dataset.url; ph.tabIndex = -1;
    ph.removeAttribute('role'); ph.removeAttribute('aria-label');
    ph.classList.remove('real','missing'); ph.classList.add('empty');
    ph.querySelector('.ph-glow')?.remove();
    img.removeAttribute('src'); tag.textContent = 'در انتظار عکس';
  };
  ph.addEventListener('click', e => {
    if(!ph.dataset.url){ if(ph._failed){e.stopPropagation();pickPhoto(key);} return; }
    e.stopPropagation();
    openLB(ph.dataset.url, d.label || '', ph);
  });
  ph.addEventListener('keydown', e => {
    if(e.key === 'Enter' || e.key === ' '){
      if(ph.dataset.url){e.preventDefault();openLB(ph.dataset.url,d.label||'',ph);}
      else if(ph._failed){e.preventDefault();pickPhoto(key);}
    }
  });
  return ph;
}

function setInteractive(node, enabled){
  const index = enabled ? 0 : -1;
  if(node.tabIndex !== index) node.tabIndex = index;
  const pointer = enabled ? 'auto' : 'none';
  if(node.style.pointerEvents !== pointer) node.style.pointerEvents = pointer;
}

function setPh(ph, s){
  const o = clamp(s.o == null ? 0 : s.o);
  ph._opacity = o;
  setInteractive(ph, (ph._revealed || ph._failed) && o >= .25);
  if(o <= .004){
    if(ph._shown !== false){ ph.style.visibility = 'hidden'; ph.style.opacity = '0'; ph._shown = false; }
    return;
  }
  if(!ph._shown){ ph.style.visibility = 'visible'; ph._shown = true; }
  ph.style.opacity = o.toFixed(3);
  const x = mo(s.x || 0), y = mo(s.y || 0), z = mo(s.z || 0);
  const ry = mo(s.ry || 0), rz = mo(s.rz || 0), sc = ms(s.s == null ? 1 : s.s);
  ph.style.transform =
    `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(1)}px) ` +
    `rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
  if(ph._shade) ph._shade.style.opacity = clamp(s.dim || 0).toFixed(3);
}
function setCap(c, o){
  if(!c) return;
  o = clamp(o);
  if(c._opacity === o) return;
  c._opacity = o;
  c.style.opacity = o.toFixed(3);
  c.style.transform = `translate3d(0,${((1 - o) * 9).toFixed(1)}px,0)`;
}
function makeCap(band, text){
  if(!text) return null;
  const c = el('div', 'cap'); c.textContent = text; band.appendChild(c); return c;
}
function capBand(layer){
  const band = el('div', 'cap-band'); layer.appendChild(band); return band;
}
function buildWords(host, text){
  const arr = String(text || '').split(' ');
  const spans = [];
  arr.forEach((w, i) => {
    const s = el('span', 'w'); s.textContent = w; host.appendChild(s); spans.push(s);
    if(i < arr.length - 1) host.appendChild(document.createTextNode(' '));
  });
  return spans;
}
function auraSet(aura, op, scale){
  if(!aura) return;
  aura.style.opacity = clamp(op).toFixed(3);
  aura.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)})`;
}

/* ═══════════════════════════════════════════════════════════════════════
   صحنه‌ها: ورود، متن‌ها و پایان
   ═══════════════════════════════════════════════════════════════════════ */
const LUNAR_CRESCENT='./assets/moon-crescent.webp';
const LUNAR_FULL='./assets/moon-full.webp';
function makeLunarDisc(full){
 const img=el('img','lunar-disc');img.alt='';img.decoding='async';
 img.width=384;img.height=384;
 img.src=full ? LUNAR_FULL : LUNAR_CRESCENT;
 return img;
}
function buildIntro(S, cfg){
  const layer = S.layer;
  const wrap = el('div', 'intro');
  wrap.innerHTML =
    '<div class="intro-inner">' +
      '<div class="lunar-mark intro-moon" aria-hidden="true"></div>' +
      '<div class="intro-lines"></div>' +
      '<span class="intro-rule" aria-hidden="true"></span>' +
      '<button class="btn-scroll" type="button">' +
        '<span class="btn-label"></span>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
      '</button>' +
    '</div>';
  layer.appendChild(wrap);
  const moon = $('.intro-moon',wrap);
  moon.append(makeLunarDisc(false));
  const linesEl = $('.intro-lines', wrap);
  cfg.lines.forEach(t => { const p = el('p'); p.textContent = t; linesEl.appendChild(p); });
  const btn = $('.btn-scroll', wrap);
  $('.btn-label', btn).textContent = cfg.button || 'اسکرول کن';
  btn.addEventListener('click', goToStory);
  S.update = p => {
    const o = 1 - easeInOut(seg(p, .16, .96));
    layer.style.opacity = o.toFixed(3);
    wrap.style.transform = `translate3d(0,${mo(-p*VH*.065).toFixed(1)}px,0) scale(${ms(1+p*.045).toFixed(4)})`;
    moon.style.transform=`translate3d(${mo(-p*VW*.035).toFixed(1)}px,${mo(-p*VH*.06).toFixed(1)}px,0) rotate(${mo(-p*11).toFixed(1)}deg)`;
    setInteractive(btn, o > .34);
  };
}

function buildText(S, cfg){
  const layer = S.layer;
  const variant = cfg.variant || 'normal';
  const box = el('div', 'text-stage txt-' + variant);
  const aura = el('div', 'text-aura');
  const wrap = el('div', 'txt-wrap');
  const pEl = el('p', 'txt');
  wrap.appendChild(pEl); box.append(aura, wrap); layer.appendChild(box);
  const ws = buildWords(pEl, cfg.text);
  const step = Math.min(.035, .20 / Math.max(1, ws.length));
  const act = S.art;
  S.update = p => {
    const ex = easeInOut(seg(p, .83, 1));
    wrap.style.transform =
      `translate3d(0,${mo(lerp(16, -16, p)).toFixed(1)}px,0) scale(${ms(1 + .028 * Math.sin(Math.PI * p)).toFixed(4)})`;
    wrap.style.setProperty('--ln', (easeInOut(seg(p, .18, .55)) * (1 - ex)).toFixed(3));
    auraSet(aura, easeInOut(seg(p, .06, .44)) * (1 - ex) * .92, .9 + .12 * easeOut(seg(p, .05, .6)));
    for(let k = 0; k < ws.length; k++){
      const w = ws[k], st = .025 + k * step;
      const e = easeOut(seg(p, st, st + .22));
      if(w._enter === e && w._exit === ex && w._reduced === RM) continue;
      w._enter = e;
      w._exit = ex;
      w._reduced = RM;
      const o = e * (1 - ex);
      w.style.opacity = o.toFixed(3);
      const dir=k%2===0?1:-1;
      const spread=act==='friends'?dir*20:act==='journey'?28:0;
      const ascent=act==='return'?-31:act==='quiet'?5:18;
      w.style.transform = `translate3d(${mo(spread*(1-e)).toFixed(1)}px,${mo((1-e)*ascent-ex*9).toFixed(1)}px,0) scale(${ms(act==='becoming'?.92+.08*e:1).toFixed(3)})`;

    }
  };
}

function buildEnding(S, cfg){
  const layer = S.layer;
  const box = el('div', 'end-stage');
  const inner = el('div', 'end-inner');
  const l1 = el('p', 'end-l1'), l2 = el('p', 'end-l2'), l3 = el('p', 'end-l3');
  const orn=el('span','end-orn');orn.setAttribute('aria-hidden','true');orn.textContent='✦';
  const star = el('span','lunar-mark finale-moon');
  star.setAttribute('aria-hidden','true');
  star.append(makeLunarDisc(true));
  star.append(el('i','moon-cloud'),el('i','moon-cloud far'));
  const lastLight=el('span','final-light');lastLight.setAttribute('aria-hidden','true');
  inner.append(star,l1,l2,orn,l3,lastLight); box.appendChild(inner); layer.appendChild(box);
  const w1 = buildWords(l1, cfg.line1), w2 = buildWords(l2, cfg.line2), w3 = buildWords(l3, cfg.line3 || '');
  const st1 = Math.min(.02, .22 / Math.max(1, w1.length));
  const st2 = Math.min(.02, .16 / Math.max(1, w2.length));
  const st3 = Math.min(.028, .16 / Math.max(1, w3.length));
  function reveal(ws, p, base, step, dur){
    for(let k = 0; k < ws.length; k++){
      const w = ws[k], e = easeOut(seg(p, base + k * step, base + k * step + dur));
      if(w._enter === e && w._reduced === RM) continue;
      w._enter = e;
      w._reduced = RM;
      w.style.opacity = e.toFixed(3);
      w.style.transform = `translate3d(0,${mo((1 - e) * 15).toFixed(1)}px,0)`;

    }
  }
  S.update = p => {
    inner.style.transform = `translate3d(0,${mo(lerp(10, -8, p)).toFixed(1)}px,0)`;
    box.style.setProperty('--glow', easeInOut(seg(p, .04, .55)).toFixed(3));
    reveal(w1, p, .08, st1, .18);
    reveal(w2, p, .32, st2, .20);
    orn.style.opacity=easeOut(seg(p,.54,.68)).toFixed(3);
    reveal(w3, p, .62, st3, .20);
    const moon=easeInOut(seg(p,.02,.57));
    star.style.opacity=moon.toFixed(3);
    star.style.transform=`translate3d(0,${mo((1-moon)*28).toFixed(1)}px,0) scale(${ms(.84+.16*moon).toFixed(3)})`;
    lastLight.style.opacity=easeOut(seg(p,.80,.98)).toFixed(3);
    lastLight.style.transform=`scaleX(${(.1+.9*easeInOut(seg(p,.78,.98))).toFixed(3)})`;
  };
}

/* ═══════════════════════════════════════════════════════════════════════
   صحنه‌های عکسی چندقابی: شناور، کنار هم، چرخش سه‌بعدی، بیمارستان، امروز
   ═══════════════════════════════════════════════════════════════════════ */
function seqU(q, i, n, ov){
  const a = i - (i > 0 ? ov : 0);
  const b = i + 1 + (i < n - 1 ? ov : 0);
  return (q - a) / (b - a);
}
const SEQ_OV = .18;
const _sinU = u => Math.sin(Math.PI * clamp(u));

const SEQ = {
  float: {
    en: .25, ex: .25, eIn: easeInOut,
    fn: (e, x, u, i) => {
      const d = i % 2 ? -1 : 1;
      return {
        x: d * VW * .032 * (1 - e),
        y: (1 - e) * VH * .20 - x * VH * .15 - (i % 2) * VH * .016,
        rz: d * ((1 - e) * 3.1 - x * 2.2),
        s: .93 + .07 * e + .022 * _sinU(u)
      };
    },
    aura: o => o * .55
  },
  sides: {
    en: .25, ex: .25, eIn: easeInOut,
    fn: (e, x, u, i) => {
      const d = i % 2 ? -1 : 1;
      return {
        x: d * ((1 - e) * VW * .48 - x * VW * .40),
        y: (i % 2 ? -1 : 1) * VH * .022 * (1 - e),
        rz: d * ((1 - e) * 5.2 - x * 4.0),
        s: .94 + .06 * e + .015 * _sinU(u)
      };
    },
    aura: o => o * .38
  },
  rotate: {
    en: .28, ex: .26, eIn: easeInOut,
    fn: (e, x, u, i) => {
      const d = i % 2 ? -1 : 1;
      return {
        x: d * ((1 - e) * VW * .12 - x * VW * .05),
        y: (1 - e) * VH * .025,
        z: -((1 - e) * 230 + x * 150),
        ry: d * ((1 - e) * 60 - x * 50),
        s: .95 + .05 * e + .018 * _sinU(u)
      };
    },
    aura: o => o * .5
  },
  sequence: {
    en: .25, ex: .25, eIn: easeInOut,
    fn: (e, x, u, i) => {
      const d = i % 2 ? 1 : -1;
      return {
        x: d * VW * .045 * (1 - e) + d * VW * .018 * x,
        y: (1 - e) * VH * .15 - x * VH * .13,
        rz: d * ((1 - e) * 3.0 - x * 2.2),
        s: .92 + .08 * e + .020 * _sinU(u)
      };
    },
    aura: o => o * .46
  },
  hospital: {
    en: .29, ex: .29, eIn: easeInOut,
    fn: (e, x, u) => ({
      y: (1 - e) * VH * .03 - x * VH * .03,
      s: .955 + .045 * e + .012 * _sinU(u),
      dim: .18 + (1 - e) * .30 + x * .18,
      oMul: .97
    }),
    aura: o => o * .32
  },
  rise: {
    en: .26, ex: .26, eIn: easeInOut, warm: true,
    fn: (e, x, u, i) => {
      const d = i % 2 ? -1 : 1;
      return {
        x: d * VW * .03 * (1 - e),
        y: (1 - e) * VH * .22 - x * VH * .14,
        rz: d * ((1 - e) * 2.6 - x * 1.8),
        s: .93 + .07 * e + .024 * _sinU(u)
      };
    },
    aura: o => o * .80
  }
};

function buildSeq(S, cfg, type, n){
  const layer = S.layer, keys = cfg.photos;
  const opts = SEQ[type];
  const warm = opts.warm;
  const caps = cfg.captions || (cfg.caption ? [cfg.caption] : []);
  const ps = el('div', 'photo-stage ' + sizeCls(cfg) + (caps.some(Boolean) ? '' : ' no-cap'));
  const aura = el('div', 'photo-aura' + (warm ? ' aura-warm' : ''));
  ps.appendChild(aura); layer.appendChild(ps);
  const phs = keys.map((k, i) => { const ph = makePh(k); ph.style.zIndex = i + 1; ps.appendChild(ph); return ph; });
  S.photos = phs;
  let capEls = [];
  if(caps.some(Boolean)){
    const band = capBand(layer);
    capEls = caps.map(t => makeCap(band, t || ''));
  }
  /* اگر صحنه‌ای چند عکس دارد ولی فقط یک زیرنویس، آن زیرنویس در کل صحنه می‌ماند */
  const singleCap = n > 1 && capEls.length === 1;
  S.update = p => {
    const q = p * n;
    let aop = 0;
    for(let i = 0; i < n; i++){
      const u = seqU(q, i, n, SEQ_OV);
      const e = opts.eIn(seg(u, 0, opts.en));
      const x = easeInOut(seg(u, 1 - opts.ex, 1));
      const r = opts.fn(e, x, u, i, n);
      const o = e * (1 - x) * (r.oMul == null ? 1 : r.oMul);
      r.o = o;
      setPh(phs[i], r);
      if(!singleCap && capEls[i]){
        const co = easeInOut(seg(u, .30, .46)) * (1 - easeInOut(seg(u, .88, .99)));
        setCap(capEls[i], co);
      }
      /* اصلاح: هاله باید با شفافیت خود قاب هم‌گام باشد، نه با پیشرفت صحنه */
      const ao = opts.aura(o, e, x, u);
      if(ao > aop) aop = ao;
    }
    if(singleCap) setCap(capEls[0], easeInOut(seg(p, .10, .24)) * (1 - easeInOut(seg(p, .86, .98))));
    auraSet(aura, aop, .88 + .14 * easeInOut(seg(p, .05, .82)));
  };
}

/* ═══════════════════════════════════════════════════════════════════════
   تک‌عکس‌های ویژه: ظهور از تاریکی، تولدِ دوباره (hair)، قاب کامل
   ═══════════════════════════════════════════════════════════════════════ */
const SINGLE = {
  emerge: {
    en: .34, ex: .25, eIn: easeOut, cap: null, warm: false,
    fn: (e, x, u) => ({
      y: (1 - e) * VH * .032 - x * VH * .035,
      s: .91 + .09 * e + .04 * easeInOut(seg(u, .12, .92)),
      dim: (1 - e) * .76 + x * .2
    }),
    aura: o => o * .74
  },
  snap: {
    en: .11, ex: .25, eIn: easeOut, cap: [.20, .36, .86, .98], warm: true,
    fn: (e, x, u) => ({
      y: -x * VH * .035,
      s: 1.115 - .115 * e + .034 * _sinU(seg(u, .08, .82)) - .02 * x,
      rz: -2.0 * (1 - e) + .5 * _sinU(seg(u, .1, .8)) + x * 1.0
    }),
    aura: (o, e) => o * (.58 + .36 * (1 - e))
  },
  full: {
    en: .26, ex: .25, eIn: easeInOut, cap: [.24, .40, .86, .98], warm: false,
    fn: (e, x, u) => ({
      y: (1 - e) * VH * .028 - x * VH * .03,
      s: .955 + .045 * e + .03 * easeInOut(seg(u, .14, .92))
    }),
    aura: o => o * .52
  }
};

function buildSingle(S, cfg, type){
  const layer = S.layer, opts = SINGLE[type];
  const warm = type === 'snap' || (type === 'full' && cfg.mood > .6);
  const hasCap = !!cfg.caption;
  const ps = el('div', 'photo-stage ' + sizeCls(cfg) + (hasCap ? '' : ' no-cap'));
  const aura = el('div', 'photo-aura' + (warm ? ' aura-warm' : ''));
  ps.appendChild(aura); layer.appendChild(ps);
  const ph = makePh(cfg.photos[0]); ps.appendChild(ph); S.photos = [ph];

  let veil = null;
  if(type === 'full'){
    veil = el('div', 'scene-veil'); layer.insertBefore(veil, ps);
  }
  let flash = null;
  if(type === 'snap'){
    flash = el('div', 'scene-flash'); layer.appendChild(flash);
  }
  let cap = null;
  if(hasCap){
    const band = capBand(layer); cap = makeCap(band, cfg.caption);
  }
  S.update = p => {
    const e = opts.eIn(seg(p, 0, opts.en));
    const x = easeInOut(seg(p, 1 - opts.ex, 1));
    const r = opts.fn(e, x, p);
    const o = e * (1 - x);
    r.o = o;
    setPh(ph, r);
    auraSet(aura, opts.aura(o, e, x, p), .86 + .16 * easeInOut(seg(p, .05, .82)));
    if(veil) veil.style.opacity = (o * (cfg.veil == null ? .36 : cfg.veil)).toFixed(3);
    if(flash){
      const k = seg(p, .025, .27);
      flash.style.opacity = (RM ? 0 : Math.sin(Math.PI * k) * .16).toFixed(3);
    }
    if(cap){
      const c = opts.cap || [.24,.40,.86,.98];
      setCap(cap, easeInOut(seg(p, c[0], c[1])) * (1 - easeInOut(seg(p, c[2], c[3]))));
    }
  };
}

/* ═══════════════════════════════════════════════════════════════════════
   کارت‌های انباشته تولد، رشد آرام کافه، و نوار مورب سفرها
   ═══════════════════════════════════════════════════════════════════════ */
function buildStack(S, cfg){
  const layer = S.layer, keys = cfg.photos, n = keys.length;
  const ps = el('div', 'photo-stage ' + sizeCls(cfg));
  const aura = el('div', 'photo-aura');
  ps.appendChild(aura); layer.appendChild(ps);
  const phs = keys.map((k, i) => { const ph = makePh(k); ph.style.zIndex = i + 1; ps.appendChild(ph); return ph; });
  S.photos = phs;
  const band = capBand(layer); const cap = makeCap(band, cfg.caption);
  const angles = [-2.7, 2.1, -1.15, 1.6];
  const lastStart = .58, inDur = .16, hold = n > 1 ? lastStart / (n - 1) : 0;
  const fadeStart = .89;
  S.update = p => {
    const fade = 1 - easeInOut(seg(p, fadeStart, .995));
    for(let i = 0; i < n; i++){
      const si = i * hold;
      const e = easeOut(seg(p, si, si + inDur));
      const ns = (i < n - 1) ? (i + 1) * hold : null;
      const nx = ns == null ? 0 : easeInOut(seg(p, ns, ns + inDur + .03));
      const d = i % 2 ? -1 : 1;
      const o = e * fade;
      setPh(phs[i], {
        o: o,
        x: (1 - e) * d * VW * .055 - nx * d * VW * .028,
        y: (1 - e) * VH * .20 - nx * VH * .016,
        rz: angles[i % angles.length] * (.25 + .75 * e) + nx * (i % 2 ? 2.0 : -2.0),
        s: (.90 + .10 * e) * (1 - .085 * nx),
        dim: nx * .52
      });
    }
    auraSet(aura, easeInOut(seg(p, .05, .34)) * (1 - easeInOut(seg(p, .9, .995))) * .56, .88 + .14 * easeInOut(seg(p, .05, .85)));
    setCap(cap, easeInOut(seg(p, .10, .22)) * (1 - easeInOut(seg(p, .87, .985))));
  };
}

function buildGrow(S, cfg){
  const layer = S.layer, keys = cfg.photos.slice(0, 2);
  const ps = el('div', 'photo-stage ' + sizeCls(cfg));
  const aura = el('div', 'photo-aura aura-warm');
  ps.appendChild(aura); layer.appendChild(ps);
  const phs = keys.map((k, i) => { const ph = makePh(k); ph.style.zIndex = i + 1; ps.appendChild(ph); return ph; });
  S.photos = phs;
  const band = capBand(layer); const cap = makeCap(band, cfg.caption);
  S.update = p => {
    const fade = 1 - easeInOut(seg(p, .90, .995));
    const e1 = easeOut(seg(p, 0, .27));
    const e2 = easeInOut(seg(p, .30, .60));
    const grow = easeInOut(seg(p, .28, .88));
    const ox = Math.min(VW * .06, 72), oy = Math.min(VH * .048, 42);
    if(phs[0]) setPh(phs[0], {
      o: e1 * fade,
      x: ox, y: -oy,
      rz: -2.8 + .9 * grow,
      s: .82 + .18 * e1 + .035 * grow,
      dim: e2 * .38
    });
    if(phs[1]) setPh(phs[1], {
      o: e2 * fade,
      x: -ox, y: oy,
      rz: 3.2 - .8 * grow,
      s: .78 + .22 * e2 + .035 * grow
    });
    auraSet(aura, (e1 * .34 + e2 * .46) * fade, .84 + .26 * easeInOut(seg(p, .1, .86)));
    setCap(cap, easeInOut(seg(p, .41, .58)) * (1 - easeInOut(seg(p, .88, .985))));
  };
}

function buildStrip(S, cfg){
  const layer = S.layer, keys = cfg.photos, n = keys.length;
  const holder = el('div');
  holder.innerHTML =
    '<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="routeGrad" x1="0" y1="1" x2="1" y2="0">' +
        '<stop offset="0" stop-color="rgba(160,205,245,0)"/>' +
        '<stop offset=".32" stop-color="rgba(190,224,252,.58)"/>' +
        '<stop offset=".68" stop-color="rgba(255,210,162,.58)"/>' +
        '<stop offset="1" stop-color="rgba(255,210,162,0)"/>' +
      '</linearGradient></defs>' +
      '<path d="M -3 88 C 22 77 33 58 51 55 C 69 52 78 35 103 12"/>' +
      '<circle cx="25" cy="70" r=".24"/><circle cx="51" cy="55" r=".28"/><circle cx="78" cy="34" r=".24"/>' +
    '</svg>';
  const route = holder.firstChild;
  layer.appendChild(route);
  const ps = el('div', 'photo-stage ' + sizeCls(cfg));
  layer.appendChild(ps);
  const phs = keys.map((k, i) => { const ph = makePh(k); ps.appendChild(ph); return ph; });
  S.photos = phs;
  const band = capBand(layer); const cap = makeCap(band, cfg.caption);
  S.update = p => {
    const env = easeInOut(seg(p, .02, .085)) * (1 - easeInOut(seg(p, .915, .992)));
    const qRaw = p * n - .5;
    const fl = Math.floor(qRaw), fr = qRaw - fl;
    const q = fl + easeInOut(seg(fr, .34, .66));
    const dx = Math.min(VW * .60, 470), dy = Math.min(VH * .19, 160);
    for(let i = 0; i < n; i++){
      const d = i - q, a = Math.abs(d);
      const f = easeInOut(clamp(1 - a));
      const o = Math.pow(Math.max(0, 1.10 - a * .90), 1.3) * env;
      const ph = phs[i];
      ph.style.zIndex = Math.round(30 - a * 10);
      setPh(ph, {
        o: o,
        x: -d * dx,
        y: d * dy,
        rz: -d * 4.5,
        s: .68 + .32 * f,
        dim: .42 * (1 - f)
      });
    }
    route.style.opacity = (env * .62).toFixed(3);
    route.style.transform = `translate3d(0,${mo((.5 - p) * VH * .06).toFixed(1)}px,0)`;
    setCap(cap, easeInOut(seg(p, .05, .12)) * (1 - easeInOut(seg(p, .90, .988))));
  };
}

/* ═══════════════════════════════════════════════════════════════════════
   لحظه ویژه «چشم‌ها»: پرده تاریک، بازشدن آرام پلک‌ها و تصویر بدون فیلتر
   ═══════════════════════════════════════════════════════════════════════ */
function buildEyes(S, cfg){
  const layer = S.layer;
  const dark = el('div', 'eyes-dark');
  const stage = el('div', 'eyes-stage');
  const frame = el('div', 'eyes-frame');
  const ph = makePh(cfg.photos[0]);
  ph.classList.add('static-ph');
  S.photos = [ph];
  frame.appendChild(ph);

  const lidT = el('div', 'eyes-lid top'), lidB = el('div', 'eyes-lid bot');
  frame.append(lidT, lidB);
  stage.append(frame);

  const band = el('div', 'cap-band eyes-cap');
  const cap = makeCap(band, cfg.caption);
  layer.append(dark, stage, band);

  S.update = p => {
    const openIn = easeInOut(seg(p, .10, .38));
    const closeOut = easeInOut(seg(p, .855, .965));
    const open = openIn * (1 - closeOut);
    const env = easeInOut(seg(p, 0, .11)) * (1 - easeInOut(seg(p, .90, .995)));

    dark.style.opacity = (env * .965).toFixed(3);
    const fop = clamp(seg(p, .045, .15)) * (1 - easeInOut(seg(p, .90, .99)));
    frame.style.opacity = fop.toFixed(3);
    ph._opacity = fop * open;
    setInteractive(ph, (ph._revealed || ph._failed) && ph._opacity >= .4);

    /* دالبی‌این بسیار آرام: از ۰٫۸۹ تا ۱٫۰۴۵ برابر — همیشه کامل داخل کادر */
    const dolly = lerp(.89, 1.045, easeInOut(seg(p, .10, .90)));
    frame.style.transform = `translate3d(0,${mo(lerp(8, -3, p)).toFixed(1)}px,0) scale(${ms(dolly).toFixed(4)})`;

    /* پلک‌ها: بسته → باز → بسته */
    const lift = (RM ? 1 : open) * 104;
    lidT.style.transform = `translate3d(0,${(-lift).toFixed(2)}%,0)`;
    lidB.style.transform = `translate3d(0,${lift.toFixed(2)}%,0)`;

    setCap(cap, easeInOut(seg(p, .60, .72)) * (1 - easeInOut(seg(p, .83, .92))));

    /* آسمان پشت صحنه تقریباً کامل سیاه می‌شود تا توجه روی خود عکس بماند */
    fx.dimBoost = Math.max(fx.dimBoost, env * .97);
    fx.starScale = Math.min(fx.starScale, 1 - .76 * env);
    fx.motion = Math.min(fx.motion, 1 - .50 * env);
  };
}

/* ═══════════════════════════════════════════════════════════════════════
   ساخت تایم‌لاین پیوسته از روی SCENES
   ═══════════════════════════════════════════════════════════════════════ */
const stageEl = $('#stage'), trackEl = $('#track');
const scenes = [];
let END_UNITS = 0;

function durationOf(cfg){
  const photoCount = Math.max(1, (cfg.photos || []).length);
  return (cfg.duration ?? (cfg.durationPerPhoto ?? .9) * photoCount) * PACE;
}
function defaultOverlap(cfg, prev){
  if(cfg.type === 'ending') return .30;
  if(cfg.type === 'eyes') return .16;
  /* دو متن هرگز هم‌زمان روی هم دیده نشوند */
  if(cfg.type === 'text' && prev && (prev.type === 'text' || prev.type === 'intro')) return .02;
  if(cfg.type === 'text' && (!prev || prev.type !== 'eyes')) return .12;
  if(cfg.type === 'snap') return .10;
  if(prev && prev.type === 'eyes') return .16;
  return .22;
}

SCENES.forEach((cfg, idx) => {
  const { type, art = 'origin' } = cfg;
  const dur = durationOf(cfg);
  let ov = 0;
  if(idx > 0){
    const prev = SCENES[idx - 1];
    ov = (cfg.overlapIn !== undefined ? cfg.overlapIn
        : prev.overlapOut !== undefined ? prev.overlapOut
        : defaultOverlap(cfg, prev)) * PACE;
  }
  const start = idx === 0 ? 0 : END_UNITS - ov;
  const end = start + dur;
  END_UNITS = end;

  const layer = el('section', 'scene act-' + art);
  layer.setAttribute('aria-hidden', 'true');
  stageEl.appendChild(layer);
  scenes.push({ cfg, type, art, layer, start, end, span: Math.max(.001, dur), photos: [], update: null });
});

// Build each scene once, when it enters the preload window or is reached by a jump.
function prepareScene(S){
  if(S.update) return;
  const { cfg, type } = S;
  if(type === 'intro') buildIntro(S, cfg);
  else if(type === 'text') buildText(S, cfg);
  else if(type === 'ending') buildEnding(S, cfg);
  else if(type === 'eyes') buildEyes(S, cfg);
  else if(type === 'emerge' || type === 'snap' || type === 'full') buildSingle(S, cfg, type);
  else if(type === 'stack') buildStack(S, cfg);
  else if(type === 'grow') buildGrow(S, cfg);
  else if(type === 'strip') buildStrip(S, cfg);
  else if(SEQ[type]) buildSeq(S, cfg, type, Math.max(1, (cfg.photos || []).length));
  else {
    /* نوع ناشناخته: یک صحنه متنی امن تا داستان هرگز خالی نماند */
    S.cfg = Object.assign({}, cfg, { type: 'text', text: cfg.text || '' });
    buildText(S, S.cfg);
  }
}

const TOTAL_UNITS = Math.max(1, END_UNITS);
const timeline = createStoryTimeline(scenes, SEQ, SEQ_OV, prepareScene);
const ending = scenes[scenes.length - 1];

/* ═══════════════════════════════════════════════════════════════════════
   پس‌زمینه زنده: ستاره‌ها، هاله‌های نرم، کلاغ‌ها و نهنگ‌های پنهان
   ═══════════════════════════════════════════════════════════════════════ */
const cv = $('#skyCanvas'), cx = cv.getContext('2d');
let W = 1, H = 1, DPR = 1, tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;

function makeSprite(stops){
  const s = document.createElement('canvas'); s.width = s.height = 128;
  const g = s.getContext('2d');
  if(!g) return s;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(p => gr.addColorStop(p[0], p[1]));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return s;
}
const SPR_BLUE = makeSprite([[0,'rgba(126,180,244,.38)'],[.36,'rgba(92,148,218,.13)'],[1,'rgba(92,148,218,0)']]);
const SPR_WARM = makeSprite([[0,'rgba(255,196,138,.36)'],[.38,'rgba(244,164,108,.12)'],[1,'rgba(244,164,108,0)']]);
const SPR_HOME = makeSprite([[0,'rgba(169,111,59,.15)'],[1,'rgba(169,111,59,0)']]);
const SPR_QUIET = makeSprite([[0,'rgba(151,176,229,.13)'],[1,'rgba(151,176,229,0)']]);
const SPR_STAR = makeSprite([[0,'rgba(220,238,255,.62)'],[.28,'rgba(170,208,250,.18)'],[1,'rgba(170,208,250,0)']]);

const STAR_LAYERS = [
  { n: 74, py: .022, px: .0035, drift: 1.2, r: [.32, .78], a: [.24, .52], tw: [.35, .9],  g: 0,   tilt: 8  },
  { n: 46, py: .058, px: -.007, drift: 2.0, r: [.55, 1.10], a: [.38, .74], tw: [.5, 1.25], g: .12, tilt: 16 },
  { n: 20, py: .112, px: .015,  drift: 3.0, r: [.90, 1.65], a: [.55, .95], tw: [.6, 1.5],  g: .44, tilt: 26 }
];
let stars = [];
function buildStars(){
  stars = [];
  const k = clamp(W * H / 380000, .60, 1.5);
  STAR_LAYERS.forEach((L, li) => {
    const n = Math.max(6, Math.round(L.n * k));
    for(let i = 0; i < n; i++){
      const rr = rnd(L.r[0], L.r[1]);
      stars.push({
        l: li, x: Math.random(), y: Math.random(), r: rr,
        a: rnd(L.a[0], L.a[1]), ph: rnd(0, 6.283), tw: rnd(L.tw[0], L.tw[1]),
        twA: rnd(.22, .40), warm: Math.random() < .2,
        gl: Math.random() < L.g || rr > 1.45
      });
    }
  });
}
const ORBS = Array.from({ length: 7 }, (_, i) => ({
  x: Math.random(), y: Math.random(), base: rnd(52, 104),
  sp: rnd(.035, .075), ph: rnd(0, 6.283), warm: i % 3 === 0, a: rnd(.05, .095)
}));

/* ── کلاغ‌ها ── */
const CROW_FLOCKS = [
  { f: .11, y: .20, dir: 1,  x0: .08, n: 1, sp: .15, size: [.50, .57], ph: .4 },
  { f: .34, y: .29, dir: -1, x0: .86, n: 2, sp: .15, size: [.47, .55], ph: 1.8 },
  { f: .59, y: .18, dir: 1,  x0: .18, n: 1, sp: .14, size: [.52, .59], ph: 3.1 },
  { f: .82, y: .30, dir: -1, x0: .84, n: 1, sp: .15, size: [.48, .56], ph: 4.4 }
];
const CROWS = [];
CROW_FLOCKS.forEach((g, gi) => {
  for(let i = 0; i < g.n; i++){
    CROWS.push({
      f: g.f + (gi === 4 ? .01 : 0), y: g.y, dir: g.dir, sp: g.sp,
      x0: g.x0 + g.dir * (i * .06 + gi * .035),
      size: g.size[i % 2], dy: i * .052 + (i ? .015 : 0), ph: g.ph + i * 1.15,
      fl: .52 + (i ? .05 : 0)
    });
  }
});

const WHALES = [
  { f: .20, y0: .62, maxW: 325, sp: .105, ph: .5, a: .039, spd: .105 },
  { f: .50, y0: .44, maxW: 370, sp: .100, ph: 2.3, a: .033, spd: .090 },
  { f: .79, y0: .61, maxW: 335, sp: .108, ph: 4.2, a: .038, spd: .112 }
];

let shoot = null;
let fallbackArt = null, fallbackRequested = false;
function loadFallback(){
  if(fallbackRequested || typeof Path2D !== 'function') return;
  fallbackRequested = true;
  const script = document.createElement('script');
  script.src = './js/creature-fallback.js';
  script.onload = () => {
    fallbackArt = createCreatureFallback(cx, motionQuery, clamp, smooth, lerp);
    if(RM) startLoop();
  };
  document.head.appendChild(script);
}

function creatureAtlas(data,n,cols,w,h,scale){
 const a={n,cols,w,h,scale,image:null,ready:false,failed:false,loading:false};
 a.load=()=>{
   if(a.ready||a.failed||a.loading)return;
   if(typeof Image!=='function'){a.failed=true;return;}
   a.loading=true;
   const img=new Image();a.image=img;img.decoding='async';
   const fail=()=>{a.failed=true;a.loading=false;loadFallback();};
   img.onload=()=>{
     const complete=()=>{
       a.ready=img.naturalWidth===cols*w && img.naturalHeight===Math.ceil(n/cols)*h;
       if(!a.ready){fail();return;}
       a.loading=false;
       if(RM)startLoop();
     };
     if(typeof img.decode==='function')img.decode().then(complete,complete);else complete();
   };
   img.onerror=fail;img.src=data;
 };
 return a;
}
const WHALE_ATLAS=creatureAtlas("./assets/whale-atlas.webp",120,10,220,192,220/300);
const RAVEN_ATLAS=creatureAtlas("./assets/raven-atlas.webp",48,8,88,100,.44);
function paintAtlas(a,phase,x,y,scale,heading,alpha,bank=0){
 const idx=Math.round(mod(phase,Math.PI*2)/(Math.PI*2)*a.n)%a.n;
 const sx=(idx%a.cols)*a.w,sy=Math.floor(idx/a.cols)*a.h;
 const w=a.w/a.scale,h=a.h/a.scale;
 cx.save();cx.translate(x,y);cx.rotate(bank*heading);cx.scale(heading*scale,scale);cx.globalAlpha=alpha;
 cx.drawImage(a.image,sx,sy,a.w,a.h,-w/2,-h/2,w,h);cx.restore();
}
function drawWhale(wh,x,y,sc,heading,ts,alpha){
 const phase=RM?0:ts*1.38+wh.ph;
 if(WHALE_ATLAS.ready){paintAtlas(WHALE_ATLAS,phase,x,y,sc,heading,alpha);return;}
 WHALE_ATLAS.load();
 if(WHALE_ATLAS.failed)fallbackArt?.drawWhaleArt(wh,x,y,sc,heading,ts,alpha);
}
function drawCrow(c,x,y,scale,ts,alpha){
 const phase=RM?1.45:ts*5+c.ph;
 if(RAVEN_ATLAS.ready){paintAtlas(RAVEN_ATLAS,phase,x,y,scale,c.dir,alpha,RM?0:Math.sin(ts*.53+c.ph)*.04);return;}
 RAVEN_ATLAS.load();
 if(RAVEN_ATLAS.failed)fallbackArt?.drawCrowArt(c,x,y,scale,ts,alpha);
}
function drawHidden(ts,sy,totalPx,mood,starScale){
  if(typeof Path2D !== 'function')return;
  const k=clamp(Math.min(W,H)/390,.60,1.22);
  const storyProgress=clamp(sy/Math.max(1,totalPx));
  // Leave the opening and closing moon shots undisturbed; dissolve nearby wildlife gently.
  const bookend=smooth(seg(storyProgress,.035,.075))*(1-smooth(seg(storyProgress,.88,.95)));
  const visibility=clamp(starScale,.16,1)*bookend;
  if(visibility<.004)return;
  for(const c of CROWS){
    const rel=(sy-c.f*totalPx)/Math.max(H,1),y=H*(c.y+c.dy)-rel*H*.15+(RM?0:Math.cos(ts*5.0+c.ph-.35)*1.4);
    if(y<-85||y>H+85)continue;
    const edge=smooth(seg(y,-70,38))*(1-smooth(seg(y,H-42,H+70)));
    const span=W+200,base=c.x0*W+c.dir*(rel*H*.072+(RM?0:ts*14));
    const x=mod(base+100,span)-100;
    const side=smooth(seg(x,-80,24))*(1-smooth(seg(x,W-24,W+80)));
    const a=.43*edge*side*visibility*(mood<-.45?.66:1);
    if(a>.005)drawCrow(c,x,y,c.size*k*.30,ts,a*1.45);
  }
  for(let i=0;i<WHALES.length;i++){
    const wh=WHALES[i],heading=i%2===0?1:-1;
    const sc=Math.min(W*.40,wh.maxW*.92)/230,hw=145*sc,hh=126*sc;
    const rel=(sy-wh.f*totalPx)/Math.max(H,1);
    const y=H*wh.y0-rel*H*.115+(RM?0:Math.sin(ts*1.38+wh.ph-.65)*H*.010);
    const margin=hh+12;
    if(y<margin||y>H-margin)continue;
    const a=smooth(seg(y,margin,margin+H*.11))*(1-smooth(seg(y,H-margin-H*.11,H-margin)));
    const spread=Math.max(0,W-2*(hw+10));
    const drift=RM?wh.ph:ts*.028+wh.ph, propulsion=RM?0:Math.sin(ts*1.38+wh.ph-.85)*sc*3.4, x=W/2+heading*((mod(drift+rel*.075,1)-.5)*spread+propulsion);
    const fade=smooth(seg(x,hw,hw+W*.08))*(1-smooth(seg(x,W-hw-W*.08,W-hw)));
    const alpha=a*fade*(.72+(i%2)*.045)*visibility*(mood<-.45?.65:1);
    if(alpha>.005)drawWhale(wh,x,y,sc,heading,ts,alpha);
  }
  cx.globalAlpha=1;
}

function drawSky(now, dt, sy, totalPx, mood, fx){
  if(!cx) return;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cx.clearRect(0, 0, W, H);
  const ts = now / 1000;
  const warm = clamp(mood, 0, 1);
  const dimK = clamp(.78 + mood * .38, .32, 1.1);
  const mf = dimK * fx.starScale;
  const motion = fx.motion;

  cx.globalCompositeOperation = 'lighter';
  const orbScale = clamp(Math.min(W, H) / 420, .82, 1.65);
  const spanO = H + 280;
  for(const o of ORBS){
    const r = o.base * orbScale;
    const yy = mod(o.y * spanO - sy * o.sp - (RM ? 0 : ts * 2.2 * motion), spanO) - 140;
    const xx = o.x * W + (RM ? 0 : Math.sin(ts * .07 * motion + o.ph) * W * .028) + tiltX * 22;
    let a = o.a * (.74 + .26 * Math.sin(ts * .22 * motion + o.ph));
    if(o.warm) a *= .28 + clamp(.5 + mood * .8, 0, 1.25);
    else a *= clamp(1 - Math.max(0, mood) * .35, .5, 1) * (mood < -.4 ? .68 : 1);
    a *= (0.85 + 0.15 * motion);
    cx.globalAlpha = clamp(a, 0, 1);
    cx.drawImage(o.warm ? SPR_WARM : SPR_BLUE, xx - r, yy - r, r * 2, r * 2);
  }
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;

  drawHidden(ts, sy, totalPx, mood, fx.starScale);

  const spanY = H + 160, spanX = W + 120;
  for(const layer of STAR_LAYERS){
    layer.scrollX = sy * layer.px;
    layer.tiltX = tiltX * layer.tilt;
    layer.scrollY = sy * layer.py;
    layer.driftY = RM ? 0 : ts * layer.drift * motion;
  }
  let previousWarm;
  for(const s of stars){
    const L = STAR_LAYERS[s.l];
    const y = mod(s.y * spanY - L.scrollY - L.driftY + 80, spanY) - 80;
    const x = mod(s.x * spanX + L.scrollX + L.tiltX + 60, spanX) - 60;
    if(x < -8 || x > W+8 || y < -8 || y > H+8) continue;
    const twk = RM ? 1 : (1 - s.twA) + s.twA * Math.sin(ts * s.tw * motion + s.ph);
    let a = s.a * twk * mf;
    if(s.warm) a *= .86 + .22 * warm;
    a = clamp(a, 0, 1);
    if(a <= .015) continue;
    cx.globalAlpha = a;
    if(previousWarm !== s.warm){
      cx.fillStyle = s.warm ? '#ffe7c8' : '#e8f2ff';
      previousWarm = s.warm;
    }
    cx.beginPath();
    cx.arc(x, y, s.r, 0, 6.2831853);
    cx.fill();
    if(s.gl){
      const R = s.r * 5.4;
      cx.globalAlpha = a * .30;
      cx.drawImage(SPR_STAR, x - R, y - R, R * 2, R * 2);
    }
  }
  cx.globalAlpha = 1;

  if(!RM && mood > .56 && !shoot && Math.random() < dt * (.06 + .08 * clamp(mood))){
    shoot = { x: rnd(.42, .92) * W, y: rnd(.05, .30) * H, vx: -rnd(330, 450), vy: rnd(130, 195), t: 0, m: rnd(.72, 1.04) };
  }
  if(shoot){
    shoot.t += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
    const kk = shoot.t / shoot.m;
    if(kk >= 1) shoot = null;
    else {
      const a = Math.sin(Math.PI * kk);
      const len = Math.hypot(shoot.vx, shoot.vy), ux = shoot.vx / len, uy = shoot.vy / len;
      const tail = 132;
      const g = cx.createLinearGradient(shoot.x, shoot.y, shoot.x - ux * tail, shoot.y - uy * tail);
      g.addColorStop(0, `rgba(255,247,234,${(.8 * a).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,247,234,0)');
      cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 1.5; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(shoot.x, shoot.y); cx.lineTo(shoot.x - ux * tail, shoot.y - uy * tail); cx.stroke();
    }
  }
  cx.globalAlpha = 1;
}

/* نقش‌های مستقل برای حس هر بخش، بدون تصاویر عمومی یا جعل عکس شخصی.
   حرکت تابع جایگاه داستان است؛ وقتی به عقب برمی‌گردیم، جلوه هم معکوس می‌شود. */
const artSeed = Array.from({length:64},(_,i)=>{
 const frac=n=>n-Math.floor(n);
 return {x:frac(Math.sin((i+1)*71.37)*43758.5453),y:frac(Math.sin((i+1)*27.19)*17283.713),z:frac(Math.sin((i+1)*13.17)*9173.331)};
});
// These paths are fixed to the viewport. Only the marker positions move during scroll.
function makeSkyGeometry(){
  const midX = W / 2, midY = H / 2;
  const radius = Math.min(Math.min(W,H) * .48, 320);
  const rx = radius * 1.18, ry = radius * .78;
  const arcs = [Math.PI * 1.17, Math.PI * .18].map(start =>
    Array.from({length:73}, (_,i) => {
      const th = start + i / 72 * Math.PI * .66;
      return [midX + Math.cos(th) * rx, midY + Math.sin(th) * ry];
    }));
  const ring = artSeed.slice(0,28).map(d => {
    const ang = d.x * Math.PI * 2, rad = .96 + d.y * .24;
    return [midX + Math.cos(ang) * rx * rad, midY + Math.sin(ang) * ry * rad, .5+d.z*1.35, .18+d.z*.5];
  });
  const journey = [0,1].map(j => Array.from({length:37}, (_,i) => {
    const v = i / 36;
    return [W*v, H*(.85-v*.68+Math.sin(v*Math.PI*2+j)*.10)];
  }));
  const horizon = Array.from({length:61}, (_,i) => {
    const ang = Math.PI*.10 + i/60*Math.PI*.80;
    return [midX+Math.cos(ang)*W*.57,H*1.24-Math.sin(ang)*H*.38];
  });
  const points = coords => coords.map(([x,y]) => [x*W,y*H]);
  return {
    arcs, ring, journey, horizon,
    origin: points([[.14,.28],[.22,.19],[.31,.27],[.76,.70],[.85,.78],[.91,.63]]),
    friends: points([[.18,.27],[.09,.49],[.19,.74],[.80,.30],[.91,.54],[.78,.76]])
  };
}
let geometry;
const sparks = artSeed.slice(0,42), homeDots = artSeed.slice(0,16);
function dot(x,y,radius,alpha,color='#c4d6ff'){
  if(alpha<.005) return;
  cx.globalAlpha=clamp(alpha); cx.fillStyle=color;
  cx.beginPath(); cx.arc(x,y,radius,0,Math.PI*2); cx.fill();
}
function line(points,a,color='#a5bde6',width=.7){
  if(points.length<2 || a<=0) return;
  cx.globalAlpha=clamp(a); cx.strokeStyle=color; cx.lineWidth=width;
  cx.beginPath();
  cx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) cx.lineTo(points[i][0],points[i][1]);
  cx.stroke();
}
function connection(from,to,q,alpha){
  cx.globalAlpha=alpha; cx.strokeStyle='#a5bde6'; cx.lineWidth=.7;
  cx.beginPath(); cx.moveTo(from[0],from[1]);
  cx.lineTo(lerp(from[0],to[0],q),lerp(from[1],to[1],q));
  cx.stroke();
}
function nightArt(u,now){
 if(!cx)return;
 const t=RM?0:now/1000, r=Math.min(W,H), midX=W/2, midY=H/2;
 for(const s of timeline.live){
  if(u<s.start||u>s.end)continue;
  const p=clamp((u-s.start)/s.span);
  const a=s.art==='final'?easeOut(seg(p,.08,.8)):s.type==='intro'?1-smooth(seg(p,.25,1)):smooth(seg(p,0,.24))*(1-smooth(seg(p,.78,1)));
  if(a<.01)continue;
  cx.save();cx.globalCompositeOperation='screen';
  if(s.type==='intro'){
   const k = clamp(Math.round((.12+.77*p)*72),0,72);
   for(const pts of geometry.arcs){
    line(pts,a*.12,'#8eabd9');
    dot(pts[k][0],pts[k][1],1.6,a*.85,'#dbe9ff');
   }
   for(const pt of geometry.ring) dot(pt[0],pt[1],pt[2],a*pt[3],'#d0e0fc');
  }else if(s.art==='origin'||s.art==='friends'){
   const pts=geometry[s.art], q=smooth(seg(p,.14,.7));
   for(let j=0;j<pts.length;j+=3){
    connection(pts[j],pts[j+1],q,a*.25);
    connection(pts[j+1],pts[j+2],q,a*.18);
    for(let i=0;i<3;i++) dot(pts[j+i][0],pts[j+i][1],1.35+i*.2,a*.8);
   }
  }else if(s.art==='birthday'){
   // tiny gold candle sparks drift upward in gently separated swarms
   sparks.forEach(d=>{
    const x=midX+(d.x-.5)*Math.min(W*.94,r*1.3);
    const y=H*(.85-mod(d.y+p*.55+t*.015,1)*.65);
    const pulse=.5+.5*Math.sin(d.z*7+t*.7);
    dot(x,y,.6+d.z*1.2,a*pulse*.60,'#edc486');
   });
  }else if(s.art==='time'||s.art==='becoming'){
   // traces of time orbit backwards as the user scrolls backwards
   for(let j=0;j<3;j++){
    const R=r*(.37+j*.09);
    let x,y;
    cx.beginPath();
    for(let i=0;i<42;i++){
     const th=p*Math.PI*1.6+j*2.15+i/41*Math.PI*.85;
     x=midX+Math.cos(th)*R;
     y=midY+Math.sin(th)*R*.77;
     if(i===0) cx.moveTo(x,y);
     else cx.lineTo(x,y);
    }
    cx.globalAlpha=a*(.13-j*.025);
    cx.strokeStyle=j===1?'#c1a6d9':'#8caced';
    cx.lineWidth=.7;
    cx.stroke();
    dot(x,y,1.6,a*.8);
   }
  }else if(s.art==='home'||s.art==='cafe'){
   // window-like warm halos at the margins, while the sky remains black
   for(let i=0;i<2;i++){
    const x=W*(i?.84:.16),y=H*(i?.68:.33),radius=r*(s.art==='cafe'?.22:.18);
    cx.globalAlpha=a;cx.drawImage(SPR_HOME,x-radius,y-radius,radius*2,radius*2);
   }
   homeDots.forEach(d=>dot((d.x<.5?.08+d.x*.35:.65+d.x*.30)*W,d.y*H,1+d.z,a*.30,'#f3d09c'));
  }else if(s.art==='journey'){
   // moving waypoints along two long curved paths across the night
   for(let j=0;j<2;j++){
    const pts=geometry.journey[j];
    line(pts,a*.16,'#a8c1f4');
    const k=clamp(Math.round((p*.8+j*.15)*36),0,36);dot(pts[k][0],pts[k][1],2,a*.9,'#e1e9ff');
   }
  }else if(s.art==='quiet'){
   // one steady light through the difficult chapters; no busy movement.
   const x=W*.17,y=H*.25;
   cx.globalAlpha=a;cx.drawImage(SPR_QUIET,x-r*.16,y-r*.16,r*.32,r*.32);dot(x,y,1.8,a*.8);
  }else if(s.art==='return'||s.art==='final'){
   // horizon of rising stardust, with softly emerging gold and ice lights
   artSeed.forEach((d,i)=>{
    const q=mod(d.y-p*.45,1),x=midX+(d.x-.5)*W*.97,y=H*(.97-q*.89);
    dot(x,y,.5+d.z*1.4,a*(.25+.5*d.z),i%3===0?'#f8cea4':'#c3d6fd');
   });
   line(geometry.horizon,a*.25,'#e5c4a0',1);
  }
  cx.restore();
 }
 cx.globalAlpha=1;
}
function sizeSky(){
  W = cv.clientWidth || innerWidth;
  H = cv.clientHeight || innerHeight;
  geometry = makeSkyGeometry();
  const budget = 850000;
  DPR = Math.min(IS_TOUCH ? 1 : 1.25, window.devicePixelRatio || 1, Math.sqrt(budget / Math.max(1,W * H)));
  const bw = Math.max(1,Math.round(W * DPR)), bh = Math.max(1,Math.round(H * DPR));
  if(cv.width!==bw || cv.height!==bh){cv.width=bw;cv.height=bh;}
  lastSkyTs = -Infinity; sceneDirty = true;
}

/* ═══════════════════════════════════════════════════════════════════════
   پیمایش داستان، رندر و کنترل‌ها
   ═══════════════════════════════════════════════════════════════════════ */
const skyEls = { lift: $('.sky-lift'), dawn: $('.sky-dawn'), dim: $('.sky-dim') };
const raysEl = $('#rays'), progressEl = $('#progress');
const fx = { dimBoost: 0, starScale: 1, motion: 1 };
let totalPx = 1, smoothY = 0, lastTs = 0, rafId = 0, running = false, paused = false;
let lastAria = -1, autoScroll = null, mood = 0;
let sceneDirty = true, lastSceneY = NaN, lastSkyTs = -Infinity;
// Back off the decorative canvas on missed refreshes, recover after a steady run.
let slowFrames = 0;
let scrollChanged = true, targetY = 0;

const midpoints = scenes.map(s => (s.start + s.end) * .5);
let moodIndex = 0;
function moodAt(u){
  while(moodIndex > 0 && u <= midpoints[moodIndex - 1]) moodIndex--;
  while(moodIndex < scenes.length - 1 && u > midpoints[moodIndex]) moodIndex++;
  const current = scenes[moodIndex].cfg.mood || 0;
  if(moodIndex === 0) return current;
  const previous = scenes[moodIndex - 1].cfg.mood || 0;
  return lerp(previous, current, smooth(seg(u, midpoints[moodIndex - 1], midpoints[moodIndex])));
}

let skyMood, skyDim, rayAngle;
function applySky(mood, prog, now){
  if(skyMood !== mood || skyDim !== fx.dimBoost){
    skyMood = mood;
    skyDim = fx.dimBoost;
    const warm = clamp(mood), dim = clamp(-mood);
    skyEls.dawn.style.opacity = (Math.pow(warm,1.3)*.65).toFixed(3);
    skyEls.lift.style.opacity = clamp(.30 + warm * .40 - dim * .32).toFixed(3);
    skyEls.dim.style.opacity = clamp(dim * .86 + skyDim * .98, 0, .98).toFixed(3);
    raysEl.style.opacity = (clamp(.05 + warm * .11 - dim * .09, 0, .16) * (1 - clamp(skyDim))).toFixed(3);
  }
  const sway = RM ? 0 : Math.sin(now / 9000) * 2;
  const angle = (sway + (prog - .5) * 2.6 + tiltX * 2).toFixed(2);
  if(angle !== rayAngle){
    rayAngle = angle;
    raysEl.style.transform = `translateX(-50%) rotate(${angle}deg)`;
  }
}

function render(now){
  const dt = Math.min(.20, Math.max(.001, (now - lastTs) / 1000));
  lastTs = now;
  const direct = RM || IS_TOUCH || autoScroll !== null;
  if(autoScroll){ advanceScroll(now); scrollChanged = true; }
  if(scrollChanged || sceneDirty){
    targetY = clamp(window.scrollY, 0, totalPx);
    scrollChanged = false;
  }
  const target = targetY;
  const delta = target - smoothY;
  // Touch and scripted movement already have their own easing. Skip distant scenes on jumps.
  if(direct || Math.abs(delta) < .4 || Math.abs(delta) > VH * .6){
    smoothY = target;
  } else {
    smoothY += delta * -Math.expm1(-dt * 26);
  }
  const prog = smoothY / totalPx;
  const u = prog * TOTAL_UNITS;
  const moved = sceneDirty || smoothY !== lastSceneY;
  if(moved){
    sceneDirty = false;
    lastSceneY = smoothY;
    mood = moodAt(u);
    fx.dimBoost = 0;
    fx.starScale = 1;
    fx.motion = clamp(1 + Math.min(0, mood) * .46, .50, 1);
    timeline.update(u, now);
    timeline.requestNear(u);
    if(prog > 0 && prog < .95) warmArt();
    if(u >= ending.start - 2) prepareScene(ending);
    updateProgress(target / totalPx);
  }

  if(!RM){
    const follow = 1 - Math.exp(-dt * 3);
    tiltX += (tiltTX - tiltX) * follow;
    tiltY += (tiltTY - tiltY) * follow;
  } else { tiltX = 0; tiltY = 0; }

  // Keep the foreground on every display refresh; only the secondary sky adapts.
  // Time remains absolute, so reducing the sky's redraw frequency never speeds up the story.
  const interval = RM ? 0 : (slowFrames > 8 ? 1000/30 : (moved ? 1000/60 : 1000/40));
  if(RM || now-lastSkyTs >= interval-1.5){
    const skyDt = Number.isFinite(lastSkyTs) ? Math.min(.12,(now-lastSkyTs)/1000) : dt;
    lastSkyTs = now;
    applySky(mood, prog, now);
    drawSky(now, skyDt, smoothY, totalPx, mood, fx);
    nightArt(u, now);
  }
}

function updateProgress(progress){
  const pct = Math.round(progress * 100);
  if(pct !== lastAria){
    lastAria = pct;
    progressEl.setAttribute('aria-valuenow', String(pct));
  }
}

function frame(now){
  if(!running) return;
  const gap = now - lastTs;
  slowFrames = gap > 24 ? Math.min(30, slowFrames + 6) : Math.max(0, slowFrames - 1);
  render(now);
  if(paused || RM){
    running = false;
    return;
  }
  rafId = requestAnimationFrame(frame);
}
function startLoop(){
  if(running || paused || document.hidden) return;
  running = true;
  scrollChanged = true;
  lastTs = performance.now();
  rafId = requestAnimationFrame(frame);
}
function stopLoop(){
  running = false;
  if(rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}
function enginePause(){
  paused = true; stopLoop();
}
function engineResume(){
  paused = false;
  smoothY = clamp(window.scrollY || 0, 0, totalPx);
  startLoop();
}

function measure(initial){
  const ratio = initial ? 0 : clamp(window.scrollY / totalPx);
  VW = innerWidth;
  // Keep the story length stable as mobile browser controls appear and disappear.
  trackEl.style.height = `calc(${TOTAL_UNITS * 100}${SV} + ${innerHeight}px)`;
  const height = trackEl.offsetHeight;
  VH = stageEl.clientHeight || innerHeight;
  sizeSky();
  // Freeze the measured height until the next resize so rotation can't clamp scrollY early.
  trackEl.style.height = height + 'px';
  totalPx = Math.max(1, height - innerHeight);
  if(initial || Math.abs(ratio * totalPx - window.scrollY) > 1){
    window.scrollTo(0, ratio * totalPx);
  }
  smoothY = clamp(window.scrollY, 0, totalPx);
  if(autoScroll) autoScroll.lastY = window.scrollY;
}

// Keyboard and intro navigation share the render loop and use story units across resizes.
function cancelAutoScroll(){
  autoScroll = null;
}
function advanceScroll(now){
  const { from, to, start, lastY } = autoScroll;
  if(Math.abs(window.scrollY - lastY) > 1) return cancelAutoScroll();
  const t = RM ? 1 : clamp((now - start) / 760);
  window.scrollTo(0, lerp(from, to, easeInOut(t)) / TOTAL_UNITS * totalPx);
  autoScroll.lastY = window.scrollY;
  if(t === 1) cancelAutoScroll();
}
function jumpTo(to){
  if(to > 0 && to < TOTAL_UNITS * .95) warmArt();
  const lastY = window.scrollY;
  autoScroll = { from: clamp(lastY / totalPx) * TOTAL_UNITS, to, start: performance.now(), lastY };
  if(RM) advanceScroll(autoScroll.start);
  startLoop();
}
function goToStory(){
  jumpTo(timeline.anchors[1]);
}
function navigate(dir){
  const u = autoScroll?.to ?? clamp(window.scrollY / totalPx) * TOTAL_UNITS;
  const stops = timeline.anchors;
  if(dir > 0) jumpTo(stops.find(point => point > u + .035) ?? TOTAL_UNITS);
  else {
    let i = stops.length - 1;
    while(i > 0 && stops[i] >= u - .035) i--;
    jumpTo(stops[i]);
  }
}

/* ── رویدادها ── */
for(const event of ['wheel','touchstart','pointerdown']){
  window.addEventListener(event, cancelAutoScroll, { passive: true });
}
window.addEventListener('scroll', () => {
  scrollChanged = true;
  if(!running) startLoop();
}, { passive: true });

let resizeTimer = 0, lastRW = innerWidth, lastRH = innerHeight;
function onResizeSoon(){
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    /* تغییر ارتفاعِ کوچک (جمع/باز شدن نوار آدرس موبایل) نادیده گرفته می‌شود */
    if(Math.abs(innerWidth - lastRW) < 2 && Math.abs(innerHeight - lastRH) < 2){
      if(lbOpenState) lbFit();
      return;
    }
    lastRW = innerWidth; lastRH = innerHeight;
    measure(false);
    if(lbOpenState) lbFit();
    if(RM && !running && !paused) startLoop();
  }, 110);
}
window.addEventListener('resize', onResizeSoon);
window.addEventListener('orientationchange', () => setTimeout(onResizeSoon, 220));

document.addEventListener('visibilitychange', () => {
  if(document.hidden){ cancelAutoScroll(); stopLoop(); }
  else if(!paused){
    lastTs = performance.now();
    startLoop();
  }
});

window.addEventListener('keydown', e => {
  if(!lbOpenState) {
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) cancelAutoScroll();
    if(e.target instanceof Element && e.target.closest('input,textarea,select,a,[contenteditable]')) return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ e.preventDefault(); navigate(e.key==='ArrowLeft'?1:-1); }
    return;
  }
  if(e.key === 'Escape'){ e.preventDefault(); closeLB(); }
  else if(e.key === '+' || e.key === '='){
    e.preventDefault(); lbZoomAt(innerWidth / 2, innerHeight / 2, lbZ * 1.3); lbShowHint(1500);
  } else if(e.key === '-' || e.key === '_'){
    e.preventDefault(); lbZoomAt(innerWidth / 2, innerHeight / 2, lbZ / 1.3); lbShowHint(1500);
  } else if(e.key === '0'){
    e.preventDefault(); lbZ = 1; lbX = 0; lbY = 0; lbApply(); lbShowHint(1500);
  } else if(e.key === 'Tab'){
    e.preventDefault(); const controls=[lbClose,$('#zoomOut'),$('#zoomReset'),$('#zoomIn')];
    const i=controls.indexOf(document.activeElement);
    controls[mod(i+(e.shiftKey?-1:1),controls.length)].focus({preventScroll:true});
  } else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].indexOf(e.key) !== -1){
    e.preventDefault(); const dx=e.key==='ArrowLeft'?50:e.key==='ArrowRight'?-50:0, dy=e.key==='ArrowUp'?50:e.key==='ArrowDown'?-50:0;
    lbX+=dx; lbY+=dy; lbApply();
  }
});

window.addEventListener('pointermove', e => {
  if(RM || e.pointerType !== 'mouse') return;
  tiltTX = clamp(e.clientX / innerWidth - .5, -.5, .5);
  tiltTY = clamp(e.clientY / innerHeight - .5, -.5, .5);
}, { passive: true });
document.addEventListener('mouseleave', () => { tiltTX = 0; tiltTY = 0; });

if('scrollRestoration' in history){ try { history.scrollRestoration = 'manual'; } catch(_) {} }

function syncMotion(){
  sceneDirty = true; lastSkyTs=-Infinity;
  document.documentElement.classList.toggle('reduce-motion',RM);
  if(!paused) startLoop();
}
motionQuery.addEventListener?.('change',e=>{RM=e.matches;syncMotion();});
const localUrls=new Map();
let photoTarget=null;
function pickPhoto(key){photoTarget=key;$('#photoPicker').click();}
$('#photoPicker').addEventListener('change',e=>{
  let count=0;const keys=new Set();
  /* فایل‌هایی که نامشان با داستان یکی نیست، به ترتیب از قابِ لمس‌شده به بعد چیده می‌شوند */
  const order=Object.keys(PHOTOS), files=[...e.target.files];
  const named=f=>{const k=f.name.replace(/\.[^.]+$/,'').toLowerCase();return Object.hasOwn(PHOTOS,k)?k:null;};
  let next=Math.max(0,order.indexOf(photoTarget));
  for(const file of files){
    if(file.type && !file.type.startsWith('image/'))continue;
    let key=files.length===1 && photoTarget ? photoTarget : named(file);
    if(!key && photoTarget){
      while(next<order.length && (localUrls.has(order[next])||keys.has(order[next])))next++;
      key=order[next];
    }
    if(!key)continue;
    const url=URL.createObjectURL(file), old=localUrls.get(key);
    for(const s of scenes)for(const ph of s.photos)if(ph.dataset.key===key)ph._setLocal(url);
    if(old)URL.revokeObjectURL(old);localUrls.set(key,url);keys.add(key);
  }
  count=keys.size;
  $('#photoStatus').textContent=count?count.toLocaleString('fa-IR')+' عکس انتخاب شد و در داستان نمایش داده می‌شود.':'عکسی انتخاب نشد.';
  e.target.value='';photoTarget=null;
});
/* شروع */
let artRequested = false;
function warmArt(){
  if(artRequested) return;
  artRequested = true;
  RAVEN_ATLAS.load();
  WHALE_ATLAS.load();
}
timeline.update(0, 0);
measure(true);
buildStars();
startLoop();
window.addEventListener('pageshow', e => {
  if(e.persisted){
    smoothY = clamp(window.scrollY || 0, 0, totalPx);
    timeline.requestNear((smoothY / totalPx) * TOTAL_UNITS, true);
    if(!paused) startLoop();
  }
});

})();
