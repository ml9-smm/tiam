const TIAM_STORY = (() => {
'use strict';

/* ═══════════════════════════════════════════════════════════════════════
   تنظیمات — همه‌چیز از همین‌جا قابل ویرایش است
   ───────────────────────────────────────────────────────────────────────
   1) PHOTO_DIR        : پوشهٔ عکس‌های WebP نسبت به index.html
   2) PHOTOS           : کلید هر عکس، برچسب جایگزین و نسبت تقریبی قاب
                         برای مسیر دلخواه:  key: { label:'...', ratio:.8, src:'photos/name.webp' }
   3) PACE             : ضریب طول کل تجربه (1 ≈ ۳۴ ارتفاع صفحه؛ ۰٫۸ ≈ ۲۷؛ کمتر = کوتاه‌تر)
   4) SCENES           : ترتیب صحنه‌ها، متن‌ها، زیرنویس‌ها، mood (-1 تا +1)
                         و جلوه بصری هر صحنه (art)
                         duration یا durationPerPhoto بر حسب ارتفاع صفحه (قبل از PACE)
   ═══════════════════════════════════════════════════════════════════════ */
const PHOTO_DIR = 'photos/';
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

return { PHOTO_DIR, PACE, PHOTOS, SCENES };
})();
