(() => {
'use strict';

/* ═══════════════════════════════════════════════════════════════════════
   تنظیمات — همه‌چیز از همین‌جا قابل ویرایش است
   ───────────────────────────────────────────────────────────────────────
   1) PHOTO_DIR / EXTS : پوشه و پسوندهای عکس‌ها (کنار همین فایل)
   2) PHOTOS           : کلید هر عکس، برچسب جایگزین و نسبت تقریبی قاب
                         برای مسیر دلخواه:  key: { label:'...', ratio:.8, src:'photos/name.webp' }
   3) PACE             : ضریب طول کل تجربه (1 ≈ ۳۴ ارتفاع صفحه؛ ۰٫۸ ≈ ۲۷؛ کمتر = کوتاه‌تر)
   4) SCENES           : ترتیب صحنه‌ها، متن‌ها، زیرنویس‌ها، mood (-1 تا +1)
                         و جلوه بصری هر صحنه (art)
                         duration یا durationPerPhoto بر حسب ارتفاع صفحه (قبل از PACE)
   ═══════════════════════════════════════════════════════════════════════ */
const PHOTO_DIR = 'photos/';
const EXTS = ['webp','jpg','jpeg','png'];
const PACE = .90;

const PHOTOS = {
  child1:  { label: 'کودکی ۱',   ratio: .80 },
  child2:  { label: 'کودکی ۲',   ratio: .80 },
  child3:  { label: 'کودکی ۳',   ratio: .80 },
  birth1:  { label: 'تولد ۱',    ratio: .80 },
  birth2:  { label: 'تولد ۲',    ratio: .80 },
  birth3:  { label: 'تولد ۳',    ratio: .80 },
  style1:  { label: 'استایل ۱', ratio: .80 },
  style2:  { label: 'استایل ۲', ratio: .80 },
  angel1:  { label: 'فرشته ۱', ratio: .80 },
  angel2:  { label: 'فرشته ۲', ratio: .80 },
  angel3:  { label: 'فرشته ۳', ratio: .80 },
  teen1:   { label: 'نوجوانی ۱', ratio: .80 },
  teen2:   { label: 'نوجوانی ۲', ratio: .80 },
  hair:    { label: 'آغاز تازه', ratio: .80 },
  beauty1: { label: 'زیباتر از دیروز ۱', ratio: .80 },
  beauty2: { label: 'زیباتر از دیروز ۲', ratio: .80 },
  fam1:    { label: 'خانواده ۱', ratio: 1.05 },
  fam2:    { label: 'خانواده ۲', ratio: 1.05 },
  cafe1:   { label: 'کافه ۱',    ratio: .82 },
  cafe2:   { label: 'کافه ۲',    ratio: .82 },
  father:  { label: 'خاطره',       ratio: .78 },
  trip1:   { label: 'سفر ۱',     ratio: .82 },
  trip2:   { label: 'سفر ۲',     ratio: .82 },
  trip3:   { label: 'سفر ۳',     ratio: .82 },
  trip4:   { label: 'سفر ۴',     ratio: .82 },
  eyes:    { label: 'نگاه',      ratio: 3.02 },
  school1: { label: 'مدرسه ۱',   ratio: 1.05 },
  school2: { label: 'مدرسه ۲',   ratio: 1.05 },
  friends1:{ label: 'دوستان ۱',  ratio: 1.00 },
  friends2:{ label: 'دوستان ۲',  ratio: 1.00 },
  friends3:{ label: 'دوستان ۳',  ratio: 1.00 },
  hosp1:   { label: 'روزهای آرام ۱', ratio: .80 },
  hosp2:   { label: 'روزهای آرام ۲', ratio: .80 },
  today1:  { label: 'امروز ۱',   ratio: .80 },
  today2:  { label: 'امروز ۲',   ratio: .80 },
  today3:  { label: 'امروز ۳',   ratio: .80 },
  today4:  { label: 'امروز ۴',   ratio: .78 }
};

/* ترتیب داستان — بدون شماره و عنوان فصل */
const SCENES = [
  {
    type: 'intro',
    art: 'origin',
    duration: 1.15,
    mood: .18,
    lines: ['داستانی زیبا،', 'نه برای اتفاق‌هایش،', 'بلکه برای شخصیت اول داستانش.'],
    button: 'اسکرول کن'
  },

  {
    type: 'text',
    art: 'origin',
    duration: 0.80,
    text: 'همه چی از وقتی شروع شد که دختر کوچوله‌ای چشماشو برای اولین بار باز کرد',
    mood: .14
  },
  {
    type: 'emerge',
    art: 'origin',
    durationPerPhoto: 1.20,
    photos: ['child1'],
    mood: .08,
    size: 'm'
  },
  {
    type: 'text',
    art: 'origin',
    duration: 0.80,
    text: 'روزهایی که دنیا رنگی تر بود',
    mood: .22
  },

  {
    type: 'float',
    art: 'origin',
    durationPerPhoto: 0.90,
    photos: ['child2','child3'],
    captions: ['دنیایی از بازی ها','و روزایی که هیچ وقت تکرار نمیشن...'],
    mood: .29,
    size: 'm'
  },
  {
    type: 'text',
    art: 'birthday',
    duration: 0.80,
    text: 'روزها یکی‌یکی رد شدند...',
    mood: .34
  },
  {
    type: 'stack',
    art: 'birthday',
    durationPerPhoto: 0.95,
    photos: ['birth1','birth2','birth3'],
    caption: 'هر سال، یک قدم جلوتر اومدی',
    mood: .38,
    size: 's'
  },
  {
    type: 'text',
    art: 'time',
    duration: 0.80,
    text: 'و زمان، بی‌صدا می‌گذشت',
    mood: .28,
    variant: 'soft'
  },
  {
    type: 'text',
    art: 'becoming',
    duration: 0.80,
    text: 'و استایل‌های جدیدی رو تست کردی...',
    mood: .32,
    variant: 'soft'
  },
  {
    type: 'rotate',
    art: 'becoming',
    durationPerPhoto: 0.90,
    photos: ['style1','style2'],
    captions: ['هر بار، یه تیام جدید','و هر بار، نزدیکتر به کارکتر اصلیت'],
    mood: .34,
    size: 'm'
  },
  {
    type: 'text',
    art: 'home',
    duration: 0.80,
    text: 'و یه فرشته به زندگیت اضافه شد...',
    mood: .48,
    variant: 'soft'
  },
  {
    type: 'rise',
    art: 'home',
    durationPerPhoto: 0.70,
    photos: ['angel1','angel2','angel3'],
    captions: ['یه خواهر کوچیکتر','لحظه‌هایی پر از عشق','و دنیایی که قشنگ‌تر شد'],
    mood: .52,
    size: 'm'
  },

  {
    type: 'rotate',
    art: 'becoming',
    durationPerPhoto: 0.90,
    photos: ['teen1','teen2'],
    captions: ['کم‌کم نگاهت عمیق‌تر شد','و رویاهایت بزرگ‌تر...'],
    mood: .34,
    size: 'm'
  },
  {
    type: 'snap',
    art: 'becoming',
    durationPerPhoto: 1.25,
    photos: ['hair'],
    caption: 'تیامی جدید متولد شد',
    mood: .47,
    size: 'm',
    overlapIn: .10
  },
  {
    type: 'float',
    art: 'becoming',
    durationPerPhoto: 0.90,
    photos: ['beauty1','beauty2'],
    caption: 'هر روز زیباتر از دیروز...',
    mood: .47,
    size: 'm'
  },
  {
    type: 'text',
    art: 'becoming',
    duration: 0.80,
    text: 'کم‌کم، خودِ خودت شدی',
    mood: .38,
    variant: 'hero'
  },
  {
    type: 'text',
    art: 'home',
    duration: 0.80,
    text: 'لحظه‌هایی ساختی کنار کسایی که دوسشون داشتی...',
    mood: .43
  },

  {
    type: 'sides',
    art: 'home',
    durationPerPhoto: 0.90,
    photos: ['fam1','fam2'],
    captions: ['آدم‌هایی که مثل خانواده ان','لحظه‌هایی که برای همیشه در قلبت میمونن'],
    mood: .50,
    size: 's'
  },
  {
    type: 'grow',
    art: 'cafe',
    durationPerPhoto: 0.85,
    photos: ['cafe1','cafe2'],
    caption: 'به آدمایی که دوسشون داشتی کمک کردی رویاشونو بسازن...',
    mood: .56,
    size: 's'
  },
  {
    type: 'full',
    art: 'home',
    durationPerPhoto: 1.32,
    photos: ['father'],
    caption: '[سازنده: این خیلی باحال بود نتونستم نذارمش]',
    mood: .45,
    size: 'full',
    veil: .42
  },

  {
    type: 'text',
    art: 'journey',
    duration: 0.80,
    text: 'و راه‌هایی که رفتی، تجربه های جدید',
    mood: .37
  },
  {
    type: 'strip',
    art: 'journey',
    durationPerPhoto: 0.64,
    photos: ['trip1','trip2','trip3','trip4'],
    caption: 'هر سری، یک داستان جدید',
    mood: .40,
    size: 's'
  },
  {
    type: 'eyes',
    art: 'eyes',
    duration: 2.20,
    photos: ['eyes'],
    caption: 'چشمانی به زیبایی ماه...',
    mood: -.92,
    overlapIn: .16,
    overlapOut: .16
  },
  {
    type: 'text',
    art: 'friends',
    duration: 0.80,
    text: 'و روزهای جذاب، کنار دوستات',
    mood: .42
  },

  {
    type: 'float',
    art: 'friends',
    durationPerPhoto: 0.90,
    photos: ['school1','school2'],
    captions: ['روزهای مدرسه، زنگ‌ تفریح ها و خنده‌ها','روزایی پر از خاطره'],
    mood: .45,
    size: 'm'
  },
  {
    type: 'sequence',
    art: 'friends',
    durationPerPhoto: 0.70,
    photos: ['friends1','friends2','friends3'],
    caption: 'آدم‌هایی که روزهاتو و روزاشونو قشنگ‌تر کردی.',
    mood: .50,
    size: 'm'
  },

  {
    type: 'text',
    art: 'quiet',
    duration: 0.80,
    text: 'روزهایی که سخت بودن',
    mood: -.74,
    variant: 'quiet'
  },
  {
    type: 'hospital',
    art: 'quiet',
    durationPerPhoto: 0.78,
    photos: ['hosp1','hosp2'],
    captions: ['ولی تو قوی موندی',''],
    mood: -1.0,
    size: 'm'
  },
  {
    type: 'text',
    art: 'quiet',
    duration: 0.80,
    text: 'اما تو بازم صبر کردی',
    mood: -.42,
    variant: 'hero'
  },
  {
    type: 'text',
    art: 'return',
    duration: 0.80,
    text: 'و کم‌کم، نور برگشت',
    mood: .10,
    variant: 'soft'
  },
  {
    type: 'text',
    art: 'return',
    duration: 0.80,
    text: 'و حالا، اینجایی...',
    mood: .42,
    variant: 'hero'
  },

  {
    type: 'rise',
    art: 'return',
    durationPerPhoto: 0.70,
    photos: ['today1','today2','today3'],
    captions: ['حالا، روشن‌تر از همیشه','با لبخندی که روی لب هاته','و راه‌هایی که تازه شروع شده'],
    mood: .67,
    size: 'm'
  },
  {
    type: 'full',
    art: 'return',
    durationPerPhoto: 1.32,
    photos: ['today4'],
    caption: 'زیباتر از همیشه...',
    mood: .86,
    size: 'full',
    veil: .14
  },

  {
    type: 'ending',
    art: 'final',
    duration: 2.12,
    mood: 1.0,
    overlapIn: .30,
    line1: 'از میان تمام اتفاق‌های این دنیا، چه قشنگ که',
    line2: 'زندگی تصمیم گرفت تو رو به این دنیا اضافه کنه،',
    line3: 'و چه قشنگ‌تر که داستانت ادامه داره...'
  }
];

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
const f2 = n => (Math.round(n * 100) / 100).toFixed(2);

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
  if(lbZ > 1.02){
    lbZoom.hidden = false;
    lbZoom.textContent = '×' + (Math.round(lbZ * 10) / 10).toString().replace('.0', '');
  } else {
    lbZoom.hidden = true;
    lbZoom.textContent = '';
  }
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
    const arr = [...lbPts.values()], a = arr[0], b = arr[1];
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
function addGlow(ph, img){
  ph.querySelector('.ph-glow')?.remove();
  const tiny = document.createElement('canvas'); tiny.width = 5; tiny.height = 6;
  const c = el('canvas', 'ph-glow'); c.width = 40; c.height = 48; c.setAttribute('aria-hidden','true');
  const t = tiny.getContext('2d'), g = c.getContext('2d');
  if(!t || !g) return;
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
  const cands = d.src ? [d.src] : EXTS.map(ext => PHOTO_DIR + key + '.' + ext);
  ph._cands = cands; ph._try = 0; ph._img = img;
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
    ph._failed = false; sceneDirty = true;
    ph.removeAttribute('title');
    addGlow(ph, img);
    if(RM) startLoop();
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
    if(ph._try + 1 < ph._cands.length){
      ph._try++;
      img.src = ph._cands[ph._try];
    } else {
      finishRequest();
      ph._failed = true; sceneDirty = true;
      ph.classList.add('missing');
      ph.setAttribute('role','button');
      ph.setAttribute('aria-label','افزودن عکس '+d.label);
      if(RM) startLoop();
      tag.textContent = 'برای افزودن عکس لمس کنید';
      ph.title = 'فایل ' + key + ' (webp، jpg یا png) را در پوشهٔ photos قرار دهید یا روی قاب بزنید و آن را انتخاب کنید.';
    }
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
    img.src = ph._cands[0];
  };
  ph._setLocal = url => {
    ph._cands = [url]; ph._try = 0;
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
    ph._started = false; ph._revealed = false; ph._try = 0;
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

function setPh(ph, s){
  const o = clamp(s.o == null ? 0 : s.o);
  ph._opacity = o;
  ph.tabIndex = (ph._revealed || ph._failed) && o >= .25 ? 0 : -1;
  ph.style.pointerEvents = (ph._revealed || ph._failed) && o >= .25 ? 'auto' : 'none';
  if(o <= .004){
    if(ph._shown !== false){ ph.style.visibility = 'hidden'; ph.style.opacity = '0'; ph._shown = false; }
    return;
  }
  ph._shown = true;
  ph.style.visibility = 'visible';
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
/* نقش ماه با بافت سطح و افق نور؛ ترسیم یک‌باره، بدون بارگیری تصویر خارجی. */
function makeFallbackLunarDisc(full){
  const c=document.createElement('canvas');c.width=c.height=220;c.className='lunar-disc';
  c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d');if(!g)return c;
  const r=101, x=110, y=110, TAU=Math.PI*2;
  const hash=n=>{const z=Math.sin(n*127.1+32.9)*43758.5453;return z-Math.floor(z);};
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
  const face=g.createRadialGradient(x+34,y-39,10,x-14,y+16,146);
  face.addColorStop(0,full?'#e7e7e0':'#e5e9f4');face.addColorStop(.46,'#b3c1d9');face.addColorStop(.80,'#78869f');face.addColorStop(1,'#333e57');
  g.fillStyle=face;g.fillRect(0,0,220,220);
  // Maria, craters, and granular regolith remain visible inside the illuminated limb.
  const maria=[[.32,.37,.19],[.62,.26,.13],[.58,.57,.24],[.24,.66,.15],[.77,.57,.10],[.45,.78,.08]];
  for(let i=0;i<maria.length;i++){
    const [u,v,z]=maria[i],a=u*220,b=v*220,R=z*220;
    const m=g.createRadialGradient(a,b,0,a,b,R);
    m.addColorStop(0,'rgba(39,51,74,.38)');m.addColorStop(.52,'rgba(45,58,81,.24)');m.addColorStop(1,'rgba(70,85,110,0)');
    g.fillStyle=m;g.fillRect(a-R,b-R,R*2,R*2);
  }
  for(let i=0;i<93;i++){
    const a=hash(i+1)*220,b=hash(i+450)*220,R=1.5+Math.pow(hash(i+916),2.8)*13;
    if(Math.hypot(a-x,b-y)>r-R*.3)continue;
    g.globalAlpha=.12+hash(i+720)*.16;
    g.fillStyle='#414e67';g.beginPath();g.ellipse(a,b,R,R*.76,-.35,0,TAU);g.fill();
    g.strokeStyle='#e3e9f1';g.lineWidth=.85;g.beginPath();g.ellipse(a,b,R,R*.76,-.35,Math.PI*.18,Math.PI*1.04);g.stroke();
  }
  for(let i=0;i<2900;i++){
    const a=hash(i+1500)*220,b=hash(i+9500)*220;g.globalAlpha=.025+hash(i+4700)*.10;
    g.fillStyle=i%3?'#e9edf6':'#2c3952';g.fillRect(a,b,.7+hash(i+1)*1.25,1);
  }
  g.globalAlpha=1;
  // Earthshine on the night side, with a bright waxing crescent in the first shot.
  if(!full){
    const sh=g.createRadialGradient(64,109,66,74,108,113);
    sh.addColorStop(0,'rgba(2,5,14,.97)');sh.addColorStop(.82,'rgba(2,5,14,.97)');sh.addColorStop(1,'rgba(2,5,14,0)');
    g.fillStyle=sh;g.fillRect(0,0,220,220);
    g.fillStyle='rgba(2,5,14,.94)';g.beginPath();g.arc(61,107,101,0,TAU);g.fill();
  }
  g.restore();return c;
}
/* The photographic discs are served as local WebP assets.
   Its first-shot crescent uses a spherical terminator and subtle earthshine;
   the final shot reveals the full texture. The handcrafted moon remains a fallback. */
// Pre-rendered lunar phases avoid canvas readback and pixel loops on startup.
const LUNAR_CRESCENT='./assets/moon-crescent.webp';
const LUNAR_FULL='./assets/moon-full.webp';
function makeLunarDisc(full){
 const img=el('img','lunar-disc');img.alt='';img.decoding='async';
 img.width=384;img.height=384;img.src=full?LUNAR_FULL:LUNAR_CRESCENT;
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
  $('.intro-moon',wrap).append(makeLunarDisc(false));
  const linesEl = $('.intro-lines', wrap);
  cfg.lines.forEach(t => { const p = el('p'); p.textContent = t; linesEl.appendChild(p); });
  const btn = $('.btn-scroll', wrap);
  $('.btn-label', btn).textContent = cfg.button || 'اسکرول کن';
  btn.addEventListener('click', goToStory);
  S._btn = btn;
  S.update = p => {
    const o = 1 - easeInOut(seg(p, .16, .96));
    layer.style.opacity = o.toFixed(3);
    wrap.style.transform = `translate3d(0,${mo(-p*VH*.065).toFixed(1)}px,0) scale(${ms(1+p*.045).toFixed(4)})`;
    const moon=$('.intro-moon',wrap);
    moon.style.transform=`translate3d(${mo(-p*VW*.035).toFixed(1)}px,${mo(-p*VH*.06).toFixed(1)}px,0) rotate(${mo(-p*11).toFixed(1)}deg)`;
    const active = o > .34;
    btn.style.pointerEvents = active ? 'auto' : 'none';
    btn.tabIndex = active ? 0 : -1;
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
  const star=el('span','lunar-mark finale-moon');star.setAttribute('aria-hidden','true');star.append(makeLunarDisc(true));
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
      w.style.opacity = e.toFixed(3);
      w.style.transform = `translate3d(0,${mo((1 - e) * 15).toFixed(1)}px,0)`;

    }
  }
  S.update = p => {
    inner.style.transform = `translate3d(0,${mo(lerp(10, -8, p)).toFixed(1)}px,0)`;
    inner.style.setProperty('--ln', (.22 + .78 * easeOut(seg(p, .02, .40))).toFixed(3));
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
const WARM_TYPES = { rise: true };

function buildSeq(S, cfg, type, n){
  const layer = S.layer, keys = cfg.photos;
  const opts = SEQ[type];
  const warm = !!opts.warm || !!WARM_TYPES[type];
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
    ph.tabIndex = (ph._revealed || ph._failed) && ph._opacity >= .4 ? 0 : -1;
    ph.style.pointerEvents = (ph._revealed || ph._failed) && ph._opacity >= .4 ? 'auto' : 'none';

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
  const S = { cfg, type, art, layer, start, end, span: Math.max(.001, dur), photos: [], active: false, update: () => {} };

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
  scenes.push(S);
});

const TOTAL_UNITS = Math.max(1, END_UNITS);
// Photo loads are tied to the story's scroll timeline, not to DOM position.
const LOAD_AHEAD = 1.45, MAX_PHOTO_REQUESTS = 2;
const photoSlots = scenes.flatMap(s => s.photos.map((ph,k) => {
  const n = s.photos.length;
  const persistent = s.type === 'stack' || s.type === 'grow';
  const step = s.span / n;
  let at = s.start + Math.max(0, k - .28) * step;
  let until = Math.min(s.end, s.start + (k + 1.28) * step);
  if(s.type === 'stack'){
    at = s.start + (n > 1 ? .58 * k / (n - 1) : 0) * s.span;
  } else if(s.type === 'grow'){
    at = s.start + (k ? .30 : 0) * s.span;
  } else if(s.type === 'strip'){
    at = s.start + Math.max(0, k - .75) * step;
    until = Math.min(s.end, s.start + (k + 1.75) * step);
  }
  return {ph, at, until: persistent ? s.end : until};
})).sort((a,b) => a.at - b.at);
let lastNearU = 1e9, loadU = 0, pendingLoads = 0;
function pumpPhotoLoads(){
  const nearby = photoSlots.filter((slot,i) => !slot.ph._started &&
    ((slot.at <= loadU + LOAD_AHEAD && slot.until >= loadU - .12) ||
     (i === 0 && loadU < slot.at)));
  // On a scroll jump, favor the photo that is actually coming into view.
  nearby.sort((a,b) => {
    const rank = s => s.at <= loadU && s.until >= loadU ? 0 : s.at > loadU ? 1 : 2;
    return rank(a)-rank(b) || a.at-b.at;
  });
  for(const slot of nearby){
    if(pendingLoads >= MAX_PHOTO_REQUESTS) break;
    if(slot.ph._started) continue;
    pendingLoads++;
    slot.ph._start(slot.at <= loadU + .35 || slot === photoSlots[0] ? 'high' : 'low', () => {
      pendingLoads--;
      pumpPhotoLoads();
    });
  }
}
function requestNear(u, force){
  loadU = u;
  if(!force && Math.abs(u - lastNearU) < .04) return;
  lastNearU = u;
  for(const slot of photoSlots){
    if(slot.at > u + 5 || slot.until < u - 5) slot.ph._evict?.();
  }
  pumpPhotoLoads();
}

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
const makePath = d => typeof Path2D === 'function' ? new Path2D(d) : null;
const P_CROW_BODY = makePath(
  'M -31 2 C -23 -1 -17 -7 -8 -9 C -1 -10 6 -8 12 -5 '+
  'C 15 -7 18 -10 22 -10 C 27 -10 31 -7 32 -3 '+
  'C 35 -3 40 -1 45 2 Q 39 3 31 4 C 28 8 24 11 15 11 '+
  'C 8 13 -4 11 -14 8 L -29 9 L -43 15 Q -47 16 -45 11 L -34 4 Z'
);
const P_CROW_TAIL = makePath('M -14 3 Q -23 2 -32 5 L -48 12 Q -50 13 -47 15 L -40 16 Q -39 15 -37 14 L -32 15 L -26 12 L -19 9 Z');
const P_CROW_WING = makePath(
  'M 7 -1 C 1 -13 -3 -23 -16 -35 C -24 -42 -32 -47 -42 -53 '+
  'Q -45 -54 -43 -50 L -34 -40 Q -43 -43 -49 -47 Q -53 -49 -50 -44 L -39 -33 '+
  'Q -49 -35 -54 -36 Q -57 -36 -54 -31 L -42 -23 Q -51 -24 -54 -23 Q -56 -22 -52 -19 L -40 -15 '+
  'Q -48 -15 -48 -12 Q -47 -10 -40 -8 C -27 -4 -16 3 -6 5 Q 1 5 7 -1 Z'
);
const P_CROW_FEATHER = makePath('M -9 -12 Q -23 -18 -36 -32 M -13 -8 Q -28 -12 -42 -23 M -16 -3 Q -29 -4 -40 -13');
const P_CROW_BACK = makePath('M -27 1 C -11 -8 1 -9 12 -5 Q 19 -11 25 -9 Q 31 -8 32 -3');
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

/* ── نهنگ‌ها ── */
// A white-pencil drawing on black paper — intentionally illustrative, not photorealistic.
// Shape faces right; the raised tail and long flippers make a gently curved, floating pose.
// A single continuous outline includes the flukes, peduncle, torso and both fins.
// No independently attached tail or fin pieces can separate from the body.
const P_WHALE = makePath(
 'M -83 -47 C -77 -29 -69 -16 -53 -6 C -31 8 -14 10 5 7 '+
 'C 24 4 41 -1 55 -5 Q 63 -6 68 -8 Q 75 -12 82 -8 C 92 -10 102 -4 110 0 '+
 'Q 115 4 111 9 C 106 14 99 19 89 26 C 72 39 49 47 30 48 C 5 51 -17 41 -35 29 '+
 'C -60 13 -77 -2 -90 -30 Q -93 -41 -88 -49 '+
 'C -92 -58 -98 -65 -108 -70 Q -116 -77 -120 -82 Q -123 -87 -119 -87 '+
 'C -111 -84 -104 -81 -96 -82 Q -88 -83 -84 -70 '+
 'C -77 -80 -70 -83 -63 -84 Q -56 -86 -52 -90 Q -51 -82 -57 -74 '+
 'C -64 -66 -74 -62 -79 -56 Q -83 -51 -83 -47 Z'
);
const P_FIN_NEAR = makePath(
 'M 31 25 C 39 29 40 36 37 45 C 32 57 29 67 21 78 '+
 'C 12 92 -1 102 -8 104 Q -12 105 -11 99 C -8 85 -7 75 -4 64 '+
 'Q 0 46 12 35 Q 20 25 31 25 Z'
);
const P_FIN_NEAR_EDGE = makePath(
 'M 31 25 C 39 29 40 36 37 45 C 32 57 29 67 21 78 C 12 92 -1 102 -8 104 '+
 'Q -12 105 -11 99 C -8 85 -7 75 -4 64 Q 0 46 12 35 '
);
const P_FIN_FAR = makePath(
 'M 46 30 Q 52 42 49 57 C 46 74 35 91 23 98 Q 17 102 18 95 '+
 'C 20 83 18 72 20 60 Q 24 42 32 33 Z'
);
const P_FIN_FAR_EDGE = makePath(
 'M 46 30 Q 52 42 49 57 C 46 74 35 91 23 98 Q 17 102 18 95 '+
 'C 20 83 18 72 20 60 Q 24 42 32 33'
);
const P_WHALE_MOUTH = makePath(
 'M 111 7 C 95 1 77 9 68 18 Q 63 21 56 22 M 107 11 Q 96 12 85 17'
);
const P_WHALE_GROOVES = makePath(
 'M 108 11 Q 92 25 73 32 Q 53 41 35 41 '+
 'M 104 15 Q 84 34 66 40 Q 49 46 31 46 '+
 'M 97 20 Q 81 37 62 44 M 93 23 Q 76 41 51 46 '+
 'M 99 12 Q 78 21 66 31 Q 53 38 32 38 '+
 'M 86 13 Q 70 20 56 28 Q 47 34 34 34 '+
 'M 78 13 Q 63 19 48 28 Q 40 31 24 32 '+
 'M 67 16 Q 50 21 35 27 Q 26 29 16 28'
);
const P_WHALE_BACK = makePath(
 'M -85 -46 Q -80 -26 -62 -10 Q -30 16 1 10 '+
 'Q 24 7 47 0 Q 60 -2 69 -8 Q 76 -14 85 -7 Q 98 -7 111 3 '+
 'M -86 -37 Q -80 -9 -52 15 Q -33 28 -12 38 '+
 'M -56 -6 Q -35 10 -15 12 Q 7 15 30 8 '+
 'M 70 -5 Q 79 -2 82 1 Q 91 -3 102 2'
);
const P_WHALE_ACCENTS = makePath(
 'M -63 -7 Q -50 4 -41 5 M -58 2 Q -43 13 -31 17 M -45 15 Q -31 23 -22 27 '+
 'M -31 11 Q -19 20 -7 21 M -12 15 Q -2 21 12 19 M 5 12 Q 17 18 33 13 '+
 'M 20 22 Q 35 20 44 14 M 42 6 Q 52 3 62 2 M 39 17 Q 48 15 55 12 '+
 'M 71 1 Q 74 2 76 4 M 83 0 L 91 2 M 95 3 L 100 5'
);
const P_FIN_NEAR_LINES = makePath(
 'M 31 30 Q 39 34 37 45 C 32 57 29 67 21 78 Q 16 86 10 90 M 27 35 Q 19 46 14 63 Q 10 80 -6 99 M 18 35 Q 9 51 5 68 '+
 'M 31 42 Q 25 59 20 68 Q 7 89 -4 97 M 12 47 L 7 60 M 4 75 L -2 87'
);
const P_FIN_FAR_LINES = makePath('M 33 39 Q 34 54 28 69 Q 23 85 15 93 M 25 42 Q 21 59 20 71 M 39 49 Q 39 70 27 84');
const P_TAIL_LINES = makePath('M -84 -69 Q -96 -78 -108 -79 L -117 -84 M -85 -63 Q -101 -70 -111 -78 M -81 -65 Q -72 -77 -61 -82 M -79 -60 Q -66 -65 -57 -77 M -84 -52 Q -87 -60 -87 -66');

// Each hand-drawn layer is rasterized once at 2×, so graphite grain does not flicker or cost animation frames.
const SKETCH_BOX={left:-130,top:-118,width:260,height:232};
const sketchRand=n=>{const q=Math.sin(n*127.1+41.78)*43758.5453;return q-Math.floor(q);};
function graphiteLayer(path,details,kind,outline=path){
 if(!path)return null;
 const c=document.createElement('canvas'),box=SKETCH_BOX;
 c.width=box.width*2;c.height=box.height*2;
 const g=c.getContext('2d');if(!g)return null;
 g.scale(2,2);g.translate(-box.left,-box.top);g.lineCap='round';g.lineJoin='round';
 // Almost-black paper visible inside the drawing, not a solid coloured silhouette.
 g.fillStyle='rgba(6,7,10,.94)';g.fill(path);
 g.save();g.clip(path);
 const ranges=kind==='body'?[-123,-92,238,143]:kind==='tail'?[-37,-45,74,55]:kind==='near'?[-13,25,54,81]:[15,30,39,72];
 const [x0,y0,w,h]=ranges;
 for(let i=0;i<(kind==='body'?900:kind==='tail'?180:220);i++){
   const X=x0+sketchRand(i+100)*w,Y=y0+sketchRand(i+611)*h;
   const rand=sketchRand(i+272),len=.45+Math.pow(rand,2.1)*9;
   // sparse dry-pencil grain, with larger bright fragments around the belly and tail
   const nearEdge=kind==='body'?Math.min(1,Math.abs(Y-6)/36):.9;
   if(sketchRand(i+1201)>.38+nearEdge*.53)continue;
   const theta=(kind==='body'?.22:kind==='tail'?-.61:1.04)+(sketchRand(i+49)-.5)*.8;
   g.globalAlpha=(.07+sketchRand(i+1701)*.38)*(kind==='body'?.64:1);
   g.strokeStyle=i%8===0?'#f4f4f4':'#c3c4c6';g.lineWidth=.25+sketchRand(i+599)*.74;
   g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(theta)*len,Y+Math.sin(theta)*len);g.stroke();
 }
 // clusters of rougher, overlapping pencil shading; the untouched dark areas remain airy.
 const clusters=kind==='body'?[[89,3,13,5],[68,12,16,6],[48,28,18,8],[15,34,18,9],[-21,23,17,7],[-58,3,12,6],[-76,-21,6,10],[11,10,14,4],[-66,-76,8,4],[-102,-76,9,5]]:kind==='tail'?[[-18,-28,13,5],[18,-29,12,4]]:kind==='near'?[[16,44,7,9],[7,72,5,12],[-4,93,4,5]]:[[30,49,6,8],[23,81,5,8]];
 for(let c0=0;c0<clusters.length;c0++){
   const [px,py,rx,ry]=clusters[c0];
   for(let j=0;j<39;j++){
     const seed=4000+c0*83+j,u=sketchRand(seed),v=sketchRand(seed+426);
     const angle=u*Math.PI*2,dist=Math.sqrt(v),xx=px+Math.cos(angle)*rx*dist,yy=py+Math.sin(angle)*ry*dist;
     const len=.65+sketchRand(seed+271)*4.8,slant=kind==='body'?.35:kind==='tail'?-.35:1.04;
     const th=slant+(sketchRand(seed+441)-.5)*1.25;
     g.globalAlpha=.13+sketchRand(seed+631)*.41;g.strokeStyle=j%3===0?'#f0f0ef':'#8e9296';g.lineWidth=.25+sketchRand(seed+204)*.83;
     g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+Math.cos(th)*len,yy+Math.sin(th)*len);g.stroke();
   }
 }
 g.restore();
 // Contours carry the uneven layered white-pencilled edges of the reference.
 g.strokeStyle='#c9cbcf';g.lineWidth=1.16;g.globalAlpha=.76;g.stroke(outline);
 g.save();g.translate(.55,-.4);g.strokeStyle='#f0f0f0';g.globalAlpha=.31;g.lineWidth=.55;g.stroke(outline);g.restore();
 g.save();g.translate(-.65,.53);g.strokeStyle='#9b9da1';g.globalAlpha=.23;g.lineWidth=1.05;g.stroke(outline);g.restore();
 details.forEach((detail,i)=>{
   if(!detail)return;
   g.strokeStyle='#dddee0';g.globalAlpha=kind==='body'?(i===0?.73:.45):.62;g.lineWidth=i===0?1.05:.75;g.stroke(detail);
   g.save();g.translate(.37,.51);g.globalAlpha=.21;g.lineWidth=.48;g.stroke(detail);g.restore();
 });
 if(kind==='body'){
  g.globalAlpha=.88;g.fillStyle='#dedfe2';g.beginPath();g.ellipse(80,4,1.8,1.25,-.2,0,Math.PI*2);g.fill();
  g.globalAlpha=.9;g.fillStyle='#121318';g.beginPath();g.arc(80.7,4,.65,0,Math.PI*2);g.fill();
  [[103,2],[97,-2],[89,-5],[70,-7],[61,-2]].forEach(([x,y],i)=>{g.globalAlpha=.45;g.fillStyle='#dadbdd';g.beginPath();g.arc(x,y,.9+(i%2)*.3,0,Math.PI*2);g.fill();});
 }
 // Dry strokes: tiny random paper flecks break up the continuous ink-like outlines.
 g.globalCompositeOperation='destination-out';g.fillStyle='#000';
 const speckCount=kind==='body'?4800:1800;
 for(let i=0;i<speckCount;i++){
   const n=i+17120,xx=x0+sketchRand(n)*w,yy=y0+sketchRand(n+731)*h;
   g.globalAlpha=.14+sketchRand(n+397)*.42;
   g.fillRect(xx,yy,.18+sketchRand(n+483)*.62,.18+sketchRand(n+881)*.62);
 }
 g.globalCompositeOperation='source-over';g.globalAlpha=1;return c;
}
let whaleSketch=null,whaleWarp=null;
const WARP_PAD=25, WARP_W=SKETCH_BOX.width+WARP_PAD*2, WARP_H=SKETCH_BOX.height+WARP_PAD*2;
function makeArtCanvas(w,h){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;return c;}
function prepareWhaleSketch(){
 if(!whaleSketch){
   const torso=graphiteLayer(P_WHALE,[P_WHALE_MOUTH,P_WHALE_GROOVES,P_WHALE_BACK,P_WHALE_ACCENTS,P_TAIL_LINES],'body');
   const near=graphiteLayer(P_FIN_NEAR,[P_FIN_NEAR_LINES],'near',P_FIN_NEAR_EDGE);
   const far=graphiteLayer(P_FIN_FAR,[P_FIN_FAR_LINES],'far',P_FIN_FAR_EDGE);
   whaleSketch={torso,near,far};whaleWarp=makeArtCanvas(WARP_W,WARP_H);
 }
 return whaleSketch;
}
function whaleWave(x,phase){
 if(RM)return 0;
 const u=clamp((100-x)/221,0,1);
 // The movement starts imperceptibly near the head and grows towards the tail.
 return Math.sin(phase-u*2.7)*(1.2+16.5*Math.pow(u,2.1));
}
function flexWhale(phase){
 const sprite=prepareWhaleSketch().torso,b=SKETCH_BOX;
 if(!sprite||!whaleWarp||RM)return sprite;
 const g=whaleWarp.getContext('2d');if(!g)return sprite;
 const baseX=-b.left+WARP_PAD,baseY=-b.top+WARP_PAD;
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,WARP_W,WARP_H);
 const columns=20,step=b.width/columns;
 for(let i=0;i<columns;i++){
   const x0=b.left+i*step,x1=x0+step,d0=whaleWave(x0,phase),d1=whaleWave(x1,phase),m=(d1-d0)/step;
   const eps=.20,srcL=Math.max(0,i*step-eps),srcR=Math.min(b.width,(i+1)*step+eps);
   g.save();g.translate(baseX,baseY);g.transform(1,m,0,1,0,d0-m*x0);
   const cropTop=-96,cropBottom=54;
   g.drawImage(sprite,srcL*2,(cropTop-b.top)*2,(srcR-srcL)*2,(cropBottom-cropTop)*2,b.left+srcL,cropTop,srcR-srcL,cropBottom-cropTop);g.restore();
 }
 return whaleWarp;
}
// Each fin is painted as a long articulated pectoral with a fixed shoulder.
// Its root follows the exact same torso deformation, the tips lag through a soft S-bend.
function paintWhaleFin(sprite,far,phase,alpha){
 if(!sprite)return;
 const b=SKETCH_BOX,rootX=far?38:23,rootY=far?35:30;
 const lag=phase-(far?1.42:.57),sweep=RM?0:Math.sin(lag);
 // visibly wide, but leisurely strokes; the two flippers are slightly out of phase
 const angle=(far?-.40:.08)+(RM?0:(far?.35:.64)*sweep);
 const length=RM?1:.86+.14*Math.cos(lag-.43);
 const breadth=RM?1:.88+.12*Math.cos(lag+.35);
 const localSlope=(whaleWave(rootX+1,phase)-whaleWave(rootX-1,phase))*.5;
 cx.save();cx.translate(rootX,rootY+whaleWave(rootX,phase));cx.rotate(angle+Math.atan(localSlope));cx.scale(breadth,length);
 // Bend distal tissue instead of moving a stiff fin like a flat hinged plate.
 const rows=8,top=rootY-9,bottom=110,step=(bottom-top)/rows;
 const cropL=far?14:-15,cropR=far?55:44,cropW=cropR-cropL;
 for(let j=0;j<rows;j++){
   const y0=top+j*step,y1=y0+step;
   const off=y=>{
     const v=clamp((y-rootY)/75,0,1);
     return RM?0:Math.sin(lag-v*1.3)*(far?6.0:10.0)*v*v;
   };
   const d0=off(y0),d1=off(y1),m=(d1-d0)/step,srcT=Math.max(b.top,y0-.18),srcB=Math.min(b.top+b.height,y1+.18);
   if(srcB<=srcT)continue;
   cx.save();cx.translate(-rootX,-rootY);cx.transform(1,0,m,1,d0-m*y0,0);
   cx.globalAlpha=alpha;cx.drawImage(sprite,(cropL-b.left)*2,(srcT-b.top)*2,cropW*2,(srcB-srcT)*2,cropL,srcT,cropW,srcB-srcT);cx.restore();
 }
 cx.restore();
}
const WHALES = [
  { f: .20, y0: .62, maxW: 325, sp: .105, ph: .5, a: .039, spd: .105 },
  { f: .50, y0: .44, maxW: 370, sp: .100, ph: 2.3, a: .033, spd: .090 },
  { f: .79, y0: .61, maxW: 335, sp: .108, ph: 4.2, a: .038, spd: .112 }
];

let shoot = null;
// Ink-wash raven: bold silhouette, separated finger-like flight feathers and a tiny glint in the eye.
// The artwork is an original interpretation of the supplied brush-painted reference.
const RAVEN_BODY = makePath(
 'M -76 24 L -58 12 Q -46 7 -36 7 C -25 0 -18 -3 -5 -4 '+
 'C 8 -4 15 -7 22 -13 Q 29 -18 35 -17 Q 44 -16 49 -11 '+
 'Q 57 -13 67 -10 Q 76 -9 81 -6 Q 80 -5 72 -4 '+
 'C 61 -2 55 2 50 5 Q 43 12 35 14 C 24 24 8 24 -4 23 '+
 'Q -14 27 -24 22 L -35 19 L -46 26 L -43 21 L -65 34 L -60 27 L -76 32 L -67 24 Z'
);
// Wing control points are shared by all phases. The long primaries fan apart like a loaded ink brush.
const RAVEN_WING = [
 ['M',10,3],['C',7,-11,0,-24,-14,-35],['C',-26,-40,-33,-48,-38,-66],
 ['L',-43,-88],['Q',-46,-103,-51,-107],['L',-53,-98],['L',-50,-81],
 ['C',-49,-68,-46,-57,-38,-46],['Q',-45,-48,-51,-57],['L',-65,-79],
 ['L',-70,-85],['L',-68,-73],['L',-63,-60],['Q',-54,-44,-43,-39],
 ['Q',-54,-39,-63,-47],['L',-76,-62],['L',-84,-65],['L',-79,-52],
 ['Q',-73,-42,-65,-37],['L',-58,-33],['Q',-53,-30,-44,-28],
 ['Q',-55,-24,-68,-33],['L',-79,-38],['L',-74,-29],['L',-68,-23],
 ['Q',-57,-17,-43,-15],['Q',-49,-9,-60,-9],['L',-56,-4],['L',-49,-6],
 ['L',-53,0],['L',-46,-1],['L',-49,4],['Q',-41,9,-33,9],
 ['C',-24,15,-12,16,-3,11],['Q',6,10,10,3],['Z']
];
const RAVEN_WING_LINES=[
 [[-5,-3],[-17,-19],[-31,-36],[-48,-72]],
 [[-8,0],[-26,-13],[-43,-29],[-63,-46]],
 [[-13,5],[-31,-4],[-49,-17],[-68,-24]],
 [[-11,-9],[-21,-28],[-32,-40],[-39,-54]]
];
function ravenWingPose(phase,far){
 // Project the curved wing from shoulder to wrist. Outermost feathers follow with delayed flex.
 const pos=(x,y)=>{
   const u=clamp((Math.abs(y)+Math.abs(x)*.25)/102,0,1);
   const lift=Math.sin(phase-u*.40);
   const sweep=Math.cos(phase-u*.35);
   const span=.79+.20*Math.abs(Math.sin(phase));
   const px=x*span+u*u*10*sweep;
   const py=y*(.10+.91*lift)+u*u*7*Math.sin(phase-.8);
   return far?[6-px*.72,-4+py*.77]:[px,py];
 };
 const path=new Path2D();
 for(const cmd of RAVEN_WING){
  const [op,...values]=cmd;if(op==='Z'){path.closePath();continue;}
  const points=[];for(let i=0;i<values.length;i+=2)points.push(...pos(values[i],values[i+1]));
  if(op==='M')path.moveTo(...points);else if(op==='L')path.lineTo(...points);else if(op==='Q')path.quadraticCurveTo(...points);else path.bezierCurveTo(...points);
 }
 return {path,pos};
}
let ravenInkGrain=null;
function getRavenInkGrain(){
 if(ravenInkGrain)return ravenInkGrain;
 const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');if(!g)return null;
 const n=160,im=g.createImageData(n,n);
 const grid=(x,y,k)=>sketchRand(x*9271+y*15731+k);
 const noise=(x,y,k)=>{
   const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);
   return lerp(lerp(grid(ix,iy,k),grid(ix+1,iy,k),fx),lerp(grid(ix,iy+1,k),grid(ix+1,iy+1,k),fx),fy);
 };
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const coarse=noise(x/21,y/21,91),fine=noise(x/5,y/5,311),fiber=sketchRand(x+y*n+591);
   const v=clamp(28+coarse*86+fine*54+fiber*27,0,255),i=(y*n+x)*4;
   im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v+2;im.data[i+3]=255;
 }
 g.putImageData(im,0,0);ravenInkGrain=c;return c;
}
function drawCrowArt(c,x,y,scale,ts,alpha){
 if(!RAVEN_BODY)return;
 const cycle=RM?1.45:ts*5.0+c.ph;
 const bank=RM?0:-.075+Math.cos(cycle-.31)*.045+Math.sin(ts*.53+c.ph)*.04;
 cx.save();cx.translate(x,y);cx.rotate(bank*c.dir);cx.scale(c.dir*scale,scale);
 const wing=(far)=>{
   const phase=cycle-(far?.13:0),pose=ravenWingPose(phase,far),p=pose.path;
   cx.globalAlpha=alpha*(far?.83:1);cx.fillStyle=far?'#74777b':'#8c8d90';cx.fill(p);
   // An ink-paper grain overlay is clipped to the wing. No drawn stripes or metallic gradient.
   cx.save();cx.clip(p);
   const texture=getRavenInkGrain();
   if(texture){cx.globalAlpha=alpha*(far?.24:.31);cx.drawImage(texture,-100,-130,200,260);}
   for(const chain of RAVEN_WING_LINES){
    cx.globalAlpha=alpha*(far?.06:.09);cx.lineWidth=.6;cx.strokeStyle='#c9cacc';cx.beginPath();
    chain.forEach(([a,b],i)=>{const [px,py]=pose.pos(a,b);i?cx.lineTo(px,py):cx.moveTo(px,py);});cx.stroke();
   }
   cx.restore();
 };
 // Far wing is behind the torso; the broad near wing overlaps the shoulder like a single ink silhouette.
 wing(true);
 cx.globalAlpha=alpha;cx.fillStyle='#8c8d90';cx.fill(RAVEN_BODY);
 cx.save();cx.clip(RAVEN_BODY);
 const texture=getRavenInkGrain();if(texture){cx.globalAlpha=alpha*.31;cx.drawImage(texture,-80,-55,160,110);}
 cx.restore();
 wing(false);
 // The head is kept legible as a striking, sharply tapered brush silhouette.
 cx.globalAlpha=alpha*.90;cx.fillStyle='#d5d9de';cx.beginPath();cx.arc(37,-11,1.55,0,Math.PI*2);cx.fill();
 cx.restore();
}
function drawWhaleArt(wh,x,y,sc,heading,ts,alpha){
 const phase=RM?0:ts*1.38+wh.ph,parts=prepareWhaleSketch(),art=flexWhale(phase),b=SKETCH_BOX;
 if(!art)return;
 const padded=art===whaleWarp;
 cx.save();cx.translate(x,y);
 cx.rotate((RM?0:Math.sin(phase-.45)*.065)*heading);
 cx.scale(heading*sc,sc);
 paintWhaleFin(parts.far,true,phase,alpha*.67);
 cx.globalAlpha=alpha;
 if(padded)cx.drawImage(art,b.left-WARP_PAD,b.top-WARP_PAD,WARP_W,WARP_H);
 else cx.drawImage(art,b.left,b.top,b.width,b.height);
 paintWhaleFin(parts.near,false,phase,alpha);
 cx.restore();
}
// Pre-rendered motion atlases are embedded lossless WebP, so the complete experience
// remains a single offline HTML. The procedural rig is retained as a fallback.
function creatureAtlas(data,n,cols,w,h,scale){
 const a={n,cols,w,h,scale,image:null,ready:false,failed:false,loading:false};
 a.load=()=>{
   if(a.ready||a.failed||a.loading)return;
   if(typeof Image!=='function'){a.failed=true;return;}
   a.loading=true;
   const img=new Image();a.image=img;img.decoding='async';
   const fail=()=>{a.failed=true;a.loading=false;};
   img.onload=()=>{
     const complete=()=>{
       a.ready=img.naturalWidth===cols*w && img.naturalHeight===Math.ceil(n/cols)*h;
       a.loading=false;a.failed=!a.ready;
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
 if(WHALE_ATLAS.failed)drawWhaleArt(wh,x,y,sc,heading,ts,alpha);
}
function drawCrow(c,x,y,scale,ts,alpha){
 const phase=RM?1.45:ts*5+c.ph;
 if(RAVEN_ATLAS.ready){paintAtlas(RAVEN_ATLAS,phase,x,y,scale,c.dir,alpha,RM?0:Math.sin(ts*.53+c.ph)*.04);return;}
 RAVEN_ATLAS.load();
 if(RAVEN_ATLAS.failed)drawCrowArt(c,x,y,scale,ts,alpha);
}
function drawHidden(ts,sy,totalPx,mood,starScale){
  if(!P_CROW_BODY||!P_WHALE)return;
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
  const tA = RM ? 0 : ts * motion;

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
  for(const s of stars){
    const L = STAR_LAYERS[s.l];
    const y = mod(s.y * spanY - sy * L.py - (RM ? 0 : ts * L.drift * motion) + 80, spanY) - 80;
    const x = mod(s.x * spanX + sy * L.px + tiltX * L.tilt + 60, spanX) - 60;
    if(x < -8 || x > W+8 || y < -8 || y > H+8) continue;
    const twk = RM ? 1 : (1 - s.twA) + s.twA * Math.sin(ts * s.tw * motion + s.ph);
    let a = s.a * twk * mf;
    if(s.warm) a *= .86 + .22 * warm;
    a = clamp(a, 0, 1);
    if(a <= .015) continue;
    cx.globalAlpha = a;
    cx.fillStyle = s.warm ? '#ffe7c8' : '#e8f2ff';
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
function nightArt(u,now){
 if(!cx)return;
 const t=RM?0:now/1000, r=Math.min(W,H), midX=W/2, midY=H/2;
 const dot=(x,y,radius,alpha,color='#c4d6ff')=>{
  if(alpha<.005)return;cx.globalAlpha=clamp(alpha);cx.fillStyle=color;cx.beginPath();cx.arc(x,y,radius,0,Math.PI*2);cx.fill();
 };
 const line=(points,a,color='#a5bde6',width=.7)=>{
  if(points.length<2||a<=0)return;cx.globalAlpha=clamp(a);cx.strokeStyle=color;cx.lineWidth=width;cx.beginPath();
  points.forEach(([x,y],j)=>j?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke();
 };
 for(const s of scenes){
  if(u<s.start||u>s.end)continue;
  const p=clamp((u-s.start)/s.span);
  const a=s.art==='final'?easeOut(seg(p,.08,.8)):s.type==='intro'?1-smooth(seg(p,.25,1)):smooth(seg(p,0,.24))*(1-smooth(seg(p,.78,1)));
  if(a<.01)continue;
  cx.save();cx.globalCompositeOperation='screen';
  if(s.type==='intro'){
   const R=Math.min(r*.48,320),rx=R*1.18,ry=R*.78;
   for(let j=0;j<2;j++){
    const pts=[];for(let i=0;i<=72;i++){const f=i/72,th=(j?Math.PI*.18:Math.PI*1.17)+f*Math.PI*.66;
      pts.push([midX+Math.cos(th)*rx,midY+Math.sin(th)*ry]);
    }
    line(pts,a*.12,'#8eabd9');
    const k=clamp(Math.round((.12+.77*p)*72),0,72),star=pts[k];
    dot(star[0],star[1],1.6,a*.85,'#dbe9ff');
   }
   artSeed.slice(0,28).forEach(d=>{
    const ang=d.x*Math.PI*2,rad=.96+d.y*.24;
    dot(midX+Math.cos(ang)*rx*rad,midY+Math.sin(ang)*ry*rad,.5+d.z*1.35,a*(.18+d.z*.5),'#d0e0fc');
   });
  }else if(s.art==='origin'||s.art==='friends'){
   // childhood / friendship: separate constellations gradually connect
   const anchors=s.art==='friends'?[[.18,.27],[.09,.49],[.19,.74],[.80,.30],[.91,.54],[.78,.76]]:[[.14,.28],[.22,.19],[.31,.27],[.76,.70],[.85,.78],[.91,.63]];
   for(let j=0;j<anchors.length;j+=3){
    const pts=anchors.slice(j,j+3).map(([x,y])=>[x*W,y*H]);
    const q=smooth(seg(p,.14,.7));
    line([pts[0],[lerp(pts[0][0],pts[1][0],q),lerp(pts[0][1],pts[1][1],q)]],a*.25);
    line([pts[1],[lerp(pts[1][0],pts[2][0],q),lerp(pts[1][1],pts[2][1],q)]],a*.18);
    pts.forEach(([x,y],i)=>dot(x,y,1.35+i*.2,a*.8));
   }
  }else if(s.art==='birthday'){
   // tiny gold candle sparks drift upward in gently separated swarms
   artSeed.slice(0,42).forEach((d,i)=>{
    const x=midX+(d.x-.5)*Math.min(W*.94,r*1.3);
    const y=H*(.85-mod(d.y+p*.55+t*.015,1)*.65);
    const pulse=.5+.5*Math.sin(d.z*7+t*.7);
    dot(x,y,.6+d.z*1.2,a*pulse*.60,'#edc486');
   });
  }else if(s.art==='time'||s.art==='becoming'){
   // traces of time orbit backwards as the user scrolls backwards
   for(let j=0;j<3;j++){
    const pts=[];const R=r*(.37+j*.09);
    for(let i=0;i<42;i++){
     const th=p*Math.PI*1.6+j*2.15+i/41*Math.PI*.85;
     pts.push([midX+Math.cos(th)*R,midY+Math.sin(th)*R*.77]);
    }
    line(pts,a*(.13-j*.025),j===1?'#c1a6d9':'#8caced');
    const end=pts.at(-1);dot(end[0],end[1],1.6,a*.8);
   }
  }else if(s.art==='home'||s.art==='cafe'){
   // window-like warm halos at the margins, while the sky remains black
   for(let i=0;i<2;i++){
    const x=W*(i?.84:.16),y=H*(i?.68:.33),radius=r*(s.art==='cafe'?.22:.18);
    cx.globalAlpha=a;cx.drawImage(SPR_HOME,x-radius,y-radius,radius*2,radius*2);
   }
   artSeed.slice(0,16).forEach(d=>dot((d.x<.5?.08+d.x*.35:.65+d.x*.30)*W,d.y*H,1+d.z,a*.30,'#f3d09c'));
  }else if(s.art==='journey'){
   // moving waypoints along two long curved paths across the night
   for(let j=0;j<2;j++){
    const pts=[];for(let i=0;i<=36;i++){
     const v=i/36, x=W*v, y=H*(.85-v*.68+Math.sin(v*Math.PI*2+j)*.10);
     pts.push([x,y]);
    }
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
   const pts=[];for(let i=0;i<=60;i++){const k=i/60,ang=Math.PI*.10+k*Math.PI*.80;pts.push([midX+Math.cos(ang)*W*.57,H*1.24-Math.sin(ang)*H*.38]);}line(pts,a*.25,'#e5c4a0',1);

  }
  cx.restore();
 }
 cx.globalAlpha=1;
}
function sizeSky(){
  W = cv.clientWidth || innerWidth;
  H = cv.clientHeight || innerHeight;
  const budget = 850000;
  DPR = Math.min(IS_TOUCH ? 1 : 1.25, window.devicePixelRatio || 1, Math.sqrt(budget / Math.max(1,W * H)));
  const bw = Math.max(1,Math.round(W * DPR)), bh = Math.max(1,Math.round(H * DPR));
  if(cv.width!==bw || cv.height!==bh){cv.width=bw;cv.height=bh;}
  lastSkyTs = -Infinity; sceneDirty = true;
}

/* ═══════════════════════════════════════════════════════════════════════
   موتور اسکرول: اسکرول نرمِ lerp‌شده (بدون ربایش اسکرول)، رندر و کنترل‌ها
   ═══════════════════════════════════════════════════════════════════════ */
const skyEls = { lift: $('.sky-lift'), dawn: $('.sky-dawn'), dim: $('.sky-dim') };
const raysEl = $('#rays'), barEl = $('#bar'), progressEl = $('#progress');
const fx = { dimBoost: 0, starScale: 1, motion: 1 };
let totalPx = 1, smoothY = 0, lastTs = 0, rafId = 0, running = false, paused = false;
let lastAria = -1, autoRaf = 0, autoCleanup = null;
let sceneDirty = true, lastSceneY = NaN, lastSkyTs = -Infinity, lastBar = '';
let frameCost = 0, slowFrames = 0;

function moodAt(u){
  const n = scenes.length;
  for(let i = 0; i < n; i++){
    const s = scenes[i], c = (s.start + s.end) * .5;
    if(u <= c){
      if(i === 0) return s.cfg.mood || 0;
      const pr = scenes[i - 1], pc = (pr.start + pr.end) * .5;
      return lerp(pr.cfg.mood || 0, s.cfg.mood || 0, smooth(seg(u, pc, c)));
    }
  }
  return scenes[n - 1].cfg.mood || 0;
}

function applySky(mood, prog, now){
  const warm = clamp(mood), dim = clamp(-mood);
  const dusk = clamp(dim * .86 + fx.dimBoost * .98, 0, .98);
  skyEls.dawn.style.opacity = (Math.pow(warm,1.3)*.65).toFixed(3);
  skyEls.lift.style.opacity = clamp(.30 + warm * .40 - dim * .32, 0, 1).toFixed(3);
  skyEls.dim.style.opacity = dusk.toFixed(3);
  const sway = RM ? 0 : Math.sin((now || 0) / 9000) * 2.0;
  const ang = sway + (prog - .5) * 2.6 + tiltX * 2.0;
  raysEl.style.opacity = (clamp(.05 + warm * .11 - dim * .09, 0, .16) * (1 - clamp(fx.dimBoost, 0, 1))).toFixed(3);
  raysEl.style.transform = `translateX(-50%) rotate(${ang.toFixed(2)}deg)`;
}

function render(now){
  const dt = Math.min(.20, Math.max(.001, (now - lastTs) / 1000));
  lastTs = now;
  const target = clamp(window.scrollY || window.pageYOffset || 0, 0, totalPx);

  if(Math.abs(target - smoothY) > VH * 1.8) smoothY = target - Math.sign(target - smoothY) * VH * 1.8;
  smoothY = RM ? target : smoothY + (target - smoothY) * (1 - Math.exp(-dt * 15));
  if(Math.abs(target - smoothY) < .05) smoothY = target;
  const sy = clamp(smoothY, 0, totalPx);
  const prog = totalPx > 1 ? sy / totalPx : 0;
  const u = prog * TOTAL_UNITS;
  const mood = moodAt(u);

  const moved = sceneDirty || sy !== lastSceneY;
  if(moved){
  sceneDirty = false; lastSceneY = sy;
  fx.dimBoost = 0; fx.starScale = 1;
  fx.motion = clamp(1 + Math.min(0, mood) * .46, .50, 1);

  for(let i = 0; i < scenes.length; i++){
    const s = scenes[i];
    const live = u >= s.start - .08 && u <= s.end + .08;
    if(live){
      if(!s.active){ s.layer.classList.add('live'); s.layer.setAttribute('aria-hidden', 'false'); s.active = true; }
      s.update(clamp((u - s.start) / s.span), now);
    } else if(s.active){
      s.layer.classList.remove('live'); s.layer.setAttribute('aria-hidden', 'true'); s.active = false;
    }
  }

  }

  if(!RM){
    tiltX += (tiltTX - tiltX) * (1 - Math.exp(-dt * 3));
    tiltY += (tiltTY - tiltY) * (1 - Math.exp(-dt * 3));
  } else { tiltX = 0; tiltY = 0; }

  // Keep the foreground on every display refresh; only the secondary sky adapts.
  // Time remains absolute, so reducing the sky's redraw frequency never speeds up the story.
  const interval = RM ? 0 : (slowFrames > 8 ? 1000/30 : (moved ? 1000/60 : 1000/40));
  if(RM || now-lastSkyTs >= interval-1.5){
    const skyDt = Number.isFinite(lastSkyTs) ? Math.min(.12,(now-lastSkyTs)/1000) : dt;
    lastSkyTs = now;
    applySky(mood, prog, now);
    drawSky(now, skyDt, sy, totalPx, mood, fx);
    nightArt(u, now);
  }
  if(moved) requestNear(u, false);
  if(u > .015*TOTAL_UNITS && u < .93*TOTAL_UNITS){RAVEN_ATLAS.load();WHALE_ATLAS.load();}

  const tp = totalPx > 1 ? clamp(target / totalPx) : 0;
  const bar = tp.toFixed(4);
  if(bar!==lastBar){lastBar=bar;barEl.style.transform = `scaleX(${bar})`;}
  const pct = Math.round(tp * 100);
  if(pct !== lastAria){ lastAria = pct; progressEl.setAttribute('aria-valuenow', String(pct)); }
  if(pendingU!==null && Math.abs(u-pendingU)<.025) pendingU=null;
}

function frame(now){
  if(!running) return;
  const t0 = performance.now(), gap = now-lastTs;
  render(now);
  frameCost = frameCost*.9 + (performance.now()-t0)*.1;
  slowFrames = frameCost > 9 || gap > 24 ? Math.min(24,slowFrames+2) : Math.max(0,slowFrames-1);
  if(paused){ running = false; return; }
  if(RM && Math.abs(clamp(window.scrollY, 0, totalPx) - smoothY) < .05){
    running = false;
    return;
  }
  rafId = requestAnimationFrame(frame);
}
function startLoop(){
  if(running || paused || document.hidden) return;
  running = true;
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

const unitProbe = el('div');
unitProbe.setAttribute('aria-hidden','true');
unitProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none';
document.body.appendChild(unitProbe);
function measure(initial){
  const oldRatio = totalPx > 1 ? clamp((window.scrollY || 0) / totalPx) : 0;
  VW = innerWidth;
  VH = (stageEl && stageEl.clientHeight) || innerHeight;
  sizeSky();
  /* مقیاس اسکرول به svh گره خورده تا جمع/باز شدن نوار آدرس داستان را جابه‌جا نکند */
  trackEl.style.height = SV === 'svh'
    ? `calc(${(TOTAL_UNITS * 100).toFixed(2)}svh + 100lvh)`
    : ((TOTAL_UNITS + 1) * 100) + 'vh';
  unitProbe.style.height = '100' + SV;
  totalPx = Math.max(1, TOTAL_UNITS * (unitProbe.offsetHeight || innerHeight));
  if(initial){
    window.scrollTo(0, 0);
    smoothY = 0; lastNearU = 1e9; requestNear(0, true);
  } else {
    /* با تغییر عرض (چرخش گوشی) جای کاربر در داستان حفظ می‌شود */
    if(Math.abs(oldRatio * totalPx - (window.scrollY || 0)) > 2) window.scrollTo(0, oldRatio * totalPx);
    smoothY = clamp(window.scrollY || 0, 0, totalPx);
  }
}

/* ── اسکرول خودکار نرم دکمه ورود (با توقف فوری به‌محض لمس/چرخ کاربر) ── */
function cancelAutoScroll(){
  pendingU=null;
  if(autoRaf){ cancelAnimationFrame(autoRaf); autoRaf = 0; }
  if(autoCleanup){ autoCleanup(); autoCleanup = null; }
}
function smoothScrollTo(toY, dur){
  cancelAutoScroll();
  toY = clamp(toY, 0, totalPx);
  const from = clamp(window.scrollY || 0, 0, totalPx), t0 = performance.now();
  const onWheel = () => cancelAutoScroll();
  const onTouch = () => cancelAutoScroll();
  const onKey = e => { if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].indexOf(e.key) !== -1) { pendingU=null;cancelAutoScroll(); } };
  addEventListener('wheel', onWheel, { passive: true });
  addEventListener('touchstart', onTouch, { passive: true });
  addEventListener('keydown', onKey);
  autoCleanup = () => {
    removeEventListener('wheel', onWheel);
    removeEventListener('touchstart', onTouch);
    removeEventListener('keydown', onKey);
  };
  const step = now => {
    const k = clamp((now - t0) / dur);
    window.scrollTo(0, from + (toY - from) * easeInOut(k));
    if(k < 1) autoRaf = requestAnimationFrame(step);
    else { autoRaf = 0; if(autoCleanup){ autoCleanup(); autoCleanup = null; } }
  };
  autoRaf = requestAnimationFrame(step);
}
function goToStory(){
  jumpTo(anchors[1].u);
}

/* ── رویدادها ── */
window.addEventListener('scroll', () => {
  if(autoCleanup && autoRaf === 0) cancelAutoScroll();
  if(RM && !paused) startLoop();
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
    if(e.target instanceof Element && e.target.closest('button,input,textarea,select,a,[role=button]')) return;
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

/* پیمایش مستقیم؛ هر خاطره به موقعیت خوانا و روشن خود می‌رود. */
const anchors = [];
scenes.forEach((s,i)=>{
  const n=s.photos.length; let points=[.55];
  if(s.type==='intro') points=[0];
  else if(s.type==='ending') points=[1];
  else if(s.type==='eyes') points=[.78];
  else if(s.type==='stack') points=Array.from({length:n},(_,k)=>n===1?.5:k*.58/(n-1)+.19);
  else if(s.type==='grow') points=[.29,.70];
  else if(s.type==='strip') points=Array.from({length:n},(_,k)=>(k+.5)/n);
  else if(SEQ[s.type] && n>1) points=Array.from({length:n},(_,k)=>{
    const a=k-(k>0?SEQ_OV:0), b=k+1+(k<n-1?SEQ_OV:0); return (a+(b-a)*.6)/n;
  });
  points.forEach((p,k)=>anchors.push({u:s.start+s.span*p,scene:i,label:s.cfg.photos?.[k]?PHOTOS[s.cfg.photos[k]]?.label:s.cfg.text||s.cfg.line2||'آغاز'}));
});
const faNum=new Intl.NumberFormat('fa-IR');
let pendingU=null;
function jumpTo(u){
  if(RM){cancelAutoScroll();window.scrollTo(0,u/TOTAL_UNITS*totalPx);startLoop();}
  else {smoothScrollTo(u/TOTAL_UNITS*totalPx, 950);pendingU=u;}
}
function navigate(dir){
  const u=pendingU ?? (window.scrollY/totalPx*TOTAL_UNITS), eps=.035;
  const next=dir>0 ? anchors.find(a=>a.u>u+eps)||anchors[anchors.length-1] : [...anchors].reverse().find(a=>a.u<u-eps)||anchors[0];
  jumpTo(next.u);
}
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
  $('#photoStatus').textContent=count?faNum.format(count)+' عکس انتخاب شد و در داستان نمایش داده می‌شود.':'عکسی انتخاب نشد.';
  e.target.value='';photoTarget=null;
});
for(const event of ['wheel','touchstart'])window.addEventListener(event,()=>{pendingU=null;},{passive:true});
/* شروع */
sizeSky();
buildStars();
measure(true);
startLoop();
const warmArt=()=>{RAVEN_ATLAS.load();WHALE_ATLAS.load();};
if(typeof requestIdleCallback==='function')requestIdleCallback(warmArt,{timeout:1500});
else setTimeout(warmArt,500);
window.addEventListener('load', () => setTimeout(() => { if(!lbOpenState){ measure(false); if(RM && !running) startLoop(); } }, 60));
window.addEventListener('pageshow', e => {
  if(e.persisted){
    smoothY = clamp(window.scrollY || 0, 0, totalPx);
    requestNear((smoothY / totalPx) * TOTAL_UNITS, true);
    if(!paused) startLoop();
  }
});

})();
