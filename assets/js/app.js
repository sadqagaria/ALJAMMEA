(() => {
'use strict';

const APP_VERSION = '1.9.9';
const Q = window.ALJAME_QURAN;
const MP = window.ALJAME_MUSHAF_PAGES;
const LOGO_SRC = window.ALJAME_LOGO || 'assets/images/logo.png';
if (!Q || !Array.isArray(Q.ayahs) || Q.ayahs.length !== 6236 || !MP || !Array.isArray(MP.ranges) || MP.ranges.length !== 604) {
  document.body.innerHTML = '<div class="fatal">تعذر تحميل قاعدة القرآن أو خريطة صفحات المصحف.</div>';
  return;
}

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const view = $('#view');
const sheet = $('#sheet');
const sheetBody = $('#sheetBody');
const toastEl = $('#toast');
const audio = $('#audioElement');
const myAudio = $('#myAudioElement');

const NAV = [
  ['home','⌂','الرئيسية'],['surahs','☷','القرآن'],['audio','◉','تعلّم القرآن'],
  ['audio_hub','♫','تفسير الشعراوي المرئي والمكتوب'],['yassin','▶','تفسير الدكتور ياسين رشدي وأحاديثه'],['my_recitations','▣','تلاواتي'],
  ['search','⌕','البحث'],['bookmarks','♡','المحفوظات'],['settings','⚙','الإعدادات'],['about','ⓘ','حول التطبيق']
];

const SECTION_DEFS = [
  ['tafsir_mokhtasar','المختصر في تفسير القرآن'],['tafsir_muyassar','التفسير الميسر'],
  ['tafsir_saadi','تفسير السعدي'],['word_meanings','معاني الكلمات'],
  ['asbab','أسباب النزول'],['irab','إعراب القرآن']
];

const FONT_PRESETS = [
  ['system','النظام العربي','Tahoma,"Segoe UI",Arial,sans-serif'],
  ['traditional','العربي التقليدي','"Traditional Arabic","Arabic Typesetting",serif'],
  ['naskh','النسخ','"Noto Naskh Arabic","Traditional Arabic",serif'],
  ['amiri','الأميري','Amiri,"Traditional Arabic",serif'],
  ['uthmani','العثماني','"KFGQPC Uthmanic Script HAFS","UthmanicHafs","Traditional Arabic",serif'],
  ['madina','مصحف المدينة','"KFGQPC Hafs Uthmanic Script","Traditional Arabic",serif'],
  ['scheherazade','شهرزاد','"Scheherazade New","Traditional Arabic",serif'],
  ['lateef','لطيف','Lateef,"Traditional Arabic",serif'],
  ['reem','ريم كوفي','"Reem Kufi",Tahoma,sans-serif'],
  ['kufi','الكوفي','"Noto Kufi Arabic",Tahoma,sans-serif'],
  ['cairo','القاهرة','Cairo,Tahoma,sans-serif'],
  ['tajawal','تجوال','Tajawal,Tahoma,sans-serif'],
  ['changa','شانجا','Changa,Tahoma,sans-serif'],
  ['markazi','مركزي','"Markazi Text","Traditional Arabic",serif'],
  ['aref','عارف الرقعة','"Aref Ruqaa","Traditional Arabic",serif'],
  ['ruqaa','الرقعة','"Ruqaa","Aref Ruqaa","Traditional Arabic",serif'],
  ['diwani','الديواني','"Diwani Letter","Arabic Typesetting",serif'],
  ['thuluth','الثلث','"Thuluth","Arabic Typesetting",serif'],
  ['andalus','الأندلسي','"Andalus","Traditional Arabic",serif'],
  ['maghribi','المغربي','"Maghribi","Traditional Arabic",serif']
];

const THEME_GROUPS = [
  ['navy','المجموعة 1: درجات الكحلي والأزرق'],
  ['luxury','المجموعة 2: الألوان الداكنة الفخمة'],
  ['reading','المجموعة 3: ألوان هادئة للقراءة الطويلة'],
  ['vivid','المجموعة 4: ألوان حيوية وعصرية'],
  ['notes','المجموعة 5: الجداول والملاحظات']
];
function mixHex(a,b,ratio=.1){
  const pa=a.replace('#',''),pb=b.replace('#','');
  const n=x=>parseInt(x,16),ch=(x,y)=>Math.round(n(x)+(n(y)-n(x))*ratio).toString(16).padStart(2,'0');
  return '#'+ch(pa.slice(0,2),pb.slice(0,2))+ch(pa.slice(2,4),pb.slice(2,4))+ch(pa.slice(4,6),pb.slice(4,6));
}
function pairTheme(id,name,bg,text,group,mode){return {id,name,bg,text,group,mode,surface:mixHex(bg,text,.06),surface2:mixHex(bg,text,.12),border:mixHex(bg,text,.22),primary:text,accent:text,muted:mixHex(text,bg,.34),onAccent:bg};}
const THEMES = [
  pairTheme('navy-deep','كحلي داكن + أبيض','#0F2043','#FFFFFF','navy','night'),
  pairTheme('navy-royal','كحلي ملكي + سماوي','#1A365D','#BEE3F8','navy','night'),
  pairTheme('petrol-blue','أزرق بترولي غامق + عاجي','#0B3C49','#F7F7F9','navy','night'),
  pairTheme('marine-blue','أزرق بحري + أصفر هادئ','#146EB4','#FEFCBF','navy','night'),
  pairTheme('jet-black','أسود فاحم + بلاتيني','#0A0A0A','#E2E8F0','luxury','night'),
  pairTheme('deep-olive','زيتي غامق + بيج دافئ','#222E1E','#F5EDDC','luxury','night'),
  pairTheme('aubergine','باذنجاني داكن + وردي خافت','#2D142C','#FEE7ED','luxury','night'),
  pairTheme('metal-charcoal','رمادي فحم ميتاليك + فضي','#2D3748','#F1F5F9','luxury','night'),
  pairTheme('classic-beige','بيج كلاسيكي + بني محروق','#F4F1EA','#3E2723','reading','day'),
  pairTheme('ice-grey','رمادي ثلجي + أزرق ليلي','#F0F4F8','#102A43','reading','day'),
  pairTheme('sage','أخضر مريمي + زيتي داكن','#DCE7D7','#2C3928','reading','day'),
  pairTheme('ivory-navy','أوف وايت + كحلي غامق','#FAF9F6','#141E37','reading','day'),
  pairTheme('terracotta','تيراكوتا + أبيض','#C25439','#FFFFFF','vivid','night'),
  pairTheme('dark-neon','رمادي داكن + أخضر هادئ','#333333','#C8F0B4','vivid','night'),
  pairTheme('deep-turquoise','فيروزي غامق + ذهبي مطفي','#004A6F','#E6BE78','vivid','night'),
  pairTheme('deep-purple','بنفسجي عميق + خوخي','#4A148C','#FFDAB9','vivid','night'),
  pairTheme('light-grey-carbon','رمادي فاتح + أسود كربوني','#F5F5F5','#212121','notes','day'),
  pairTheme('mustard-navy','خردلي دافئ + كحلي','#D9A11F','#0A192F','notes','day'),
  pairTheme('blush','وردي لحمي + رمادي بني','#F9D7D4','#4A4241','notes','day'),
  pairTheme('powder-blue','سماوي بودرة + نيلي','#E0F2FE','#1E293B','notes','day')
];

const RECITERS = [
  // نسخ إذاعة القرآن الكريم: نعتمد ملف السورة الحقيقي إن وُجد، ثم نبحث تلقائيًا
  // في Internet Archive عن نسخة إذاعية بديلة بدل ترك المشغل على رابط ميت.
  {id:'husary_radio',name:'محمود خليل الحصري — المصحف المرتل — نسخة إذاعة القرآن الكريم',source:'archive_segment',archiveIdentifier:'quran---recited--by-alhosari-morattal-radio-recording-qsr-almonfasel-128kb',archivePad:3,archivePrefix:'',archiveDirect:true,archiveSearchName:'محمود خليل الحصري',matchName:'محمود خليل الحصري',matchRewaya:'حفص عن عاصم',timingAlignFirstAyahToZero:false,available:true,verifiedLabel:'إذاعة القرآن الكريم المصرية — بدون صدى'},
  {id:'minshawi_radio',name:'محمد صديق المنشاوي — المصحف المرتل — نسخة إذاعة القرآن الكريم',source:'archive_segment',archiveIdentifier:'002_202205cccc',archivePad:3,archivePrefix:'م',archiveDirect:false,archiveSearchName:'محمد صديق المنشاوي',matchName:'محمد صديق المنشاوي',matchRewaya:'حفص عن عاصم',available:true,verifiedLabel:'إذاعة القرآن الكريم المصرية — 114 سورة'},
  {id:'banna_radio',name:'محمود علي البنا — المصحف المرتل — نسخة إذاعة القرآن الكريم',source:'archive_segment',archiveIdentifier:'Mahmoud_Ali_Albanna_Radio-Masr_up-by-muslem',archivePad:3,archivePrefix:'',archiveDirect:true,archiveSearchName:'محمود علي البنا',matchName:'محمود علي البنا',matchRewaya:'حفص عن عاصم',available:true,verifiedLabel:'إذاعة القرآن الكريم المصرية — 114 مقطع MP3'},
  {id:'abdulbasit_radio',name:'عبد الباسط عبد الصمد — المصحف المرتل — نسخة إذاعة القرآن الكريم',source:'archive_segment',archiveIdentifier:'vvvvv20512_202205v',archivePad:3,archivePrefix:'ع',archiveDirect:false,archiveSearchName:'عبد الباسط عبد الصمد',matchName:'عبدالباسط عبدالصمد',matchRewaya:'حفص عن عاصم',available:true,verifiedLabel:'إذاعة القرآن الكريم المصرية — 114 سورة'},
  {id:'mustafa_radio',name:'مصطفى إسماعيل — مصحف مرتل',source:'mp3quran_segment',baseUrl:'https://server8.mp3quran.net/mustafa/',matchName:'مصطفى إسماعيل',matchRewaya:'حفص عن عاصم',available:true,verifiedLabel:'مصحف مرتل ثابت يعمل مباشرة'},
  {id:'ahmad_amer_radio',name:'أحمد محمد عامر — المصحف المرتل',source:'mp3quran_dynamic',matchName:'أحمد عامر',moshafHint:'مرتل',matchRewaya:'حفص عن عاصم',available:true},

  {id:'husary_muallim',name:'محمود خليل الحصري — المصحف المعلّم',source:'everyayah',folder:'Husary_Muallim_128kbps',available:true},
  {id:'minshawi_mujawwad',name:'محمد صديق المنشاوي — مجوّد',source:'everyayah',folder:'Minshawy_Mujawwad_64kbps',available:true},
  {id:'abdulbasit_mujawwad',name:'عبد الباسط عبد الصمد — مجوّد',source:'everyayah',folder:'Abdul_Basit_Mujawwad_128kbps',available:true},
  {id:'maher',name:'ماهر المعيقلي — مرتل',source:'everyayah',folder:'MaherAlMuaiqly128kbps',available:true},
  {id:'qatami',name:'ناصر القطامي — مرتل',source:'everyayah',folder:'Nasser_Alqatami_128kbps',available:true},
  {id:'alafasy',name:'مشاري راشد العفاسي — مرتل',source:'everyayah',folder:'Alafasy_128kbps',available:true},
  {id:'sudais',name:'عبد الرحمن السديس — مرتل',source:'everyayah',folder:'Abdurrahmaan_As-Sudais_192kbps',available:true},
  {id:'ajmi',name:'أحمد بن علي العجمي — مرتل',source:'everyayah',folder:'ahmed_ibn_ali_al_ajamy_128kbps',available:true},
  {id:'hudhaify',name:'علي الحذيفي — مرتل',source:'everyayah',folder:'Hudhaify_128kbps',available:true},
  {id:'yasser_dosari',name:'ياسر الدوسري — مرتل',source:'everyayah',folder:'Yasser_Ad-Dussary_128kbps',available:true},
  {id:'khaled_jalil',name:'خالد الجليل — مرتل',source:'mp3quran_timed',matchName:'خالد الجليل',available:true},
  {id:'husary_warsh',name:'محمود خليل الحصري — المصحف المرتل — ورش عن نافع',source:'mp3quran_segment',baseUrl:'https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/',matchName:'محمود خليل الحصري',matchRewaya:'ورش عن نافع',available:true},
  {id:'husary_douri',name:'محمود خليل الحصري — المصحف المرتل — الدوري عن أبي عمرو',source:'mp3quran_segment',baseUrl:'https://server13.mp3quran.net/husr/Rewayat-Aldori-A-n-Abi-Amr/',matchName:'محمود خليل الحصري',matchRewaya:'الدوري عن أبي عمرو',available:true},
  {id:'husary_qalun',name:'محمود خليل الحصري — المصحف المرتل — قالون عن نافع',source:'mp3quran_segment',baseUrl:'https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/',matchName:'محمود خليل الحصري',matchRewaya:'قالون عن نافع',available:true},
  {id:'deban_bazzi',name:'د. أحمد ديبان — المصحف المرتل — البزي عن ابن كثير',source:'mp3quran_segment',baseUrl:'https://server16.mp3quran.net/deban/Rewayat-Albizi-A-n-Ibn-Katheer/',matchName:'أحمد ديبان',matchRewaya:'البزي عن ابن كثير',timingRequiresFolderMatch:true,available:true},
];

const CATALOG = [
  ['tafsir_mokhtasar','المختصر في تفسير القرآن الكريم','tafsir','مركز تفسير للدراسات القرآنية','QuranEnc.com','arabic_mokhtasar','1.0.0'],
  ['tafsir_muyassar','التفسير الميسر','tafsir','مجمع الملك فهد لطباعة المصحف الشريف','QuranEnc.com','arabic_moyassar','1.0.0'],
  ['word_meanings','معاني الكلمات','language','السراج في بيان غريب القرآن','QuranEnc.com','arabic_seraj','1.0.0'],
  ['tafsir_saadi','تفسير السعدي','tafsir','عبد الرحمن بن ناصر السعدي','QuranEnc.com','arabic_saadi','API']
].map(x=>({id:x[0],title:x[1],type:x[2],author:x[3],source:x[4],quranEncKey:x[5],version:x[6]}));
const VERIFIED_QURANENC = CATALOG.filter(x=>x.quranEncKey);

// تفاسير عربية متاحة فعليًا عبر مستودع Tafsir API المفتوح.
// تُحمّل عند فتح التفسير فقط حتى لا تتضخم الحزمة ولا تظهر تبويبات بلا محتوى.
const ONLINE_TAFSIRS = [
  {id:'tabari',title:'تفسير الطبري',author:'محمد بن جرير الطبري',slug:'ar-tafsir-al-tabari'},
  {id:'baghawi',title:'تفسير البغوي',author:'الحسين بن مسعود البغوي',slug:'ar-tafsir-al-baghawi'},
  {id:'ibn_kathir',title:'تفسير ابن كثير',author:'إسماعيل بن كثير',slug:'ar-tafsir-ibn-kathir'},
  {id:'qurtubi',title:'تفسير القرطبي',author:'محمد بن أحمد القرطبي',slug:'ar-tafseer-al-qurtubi'},
  {id:'saadi',title:'تفسير السعدي',author:'عبد الرحمن بن ناصر السعدي',slug:'ar-tafsir-as-saadi'},
  {id:'tahrir',title:'التحرير والتنوير',author:'محمد الطاهر بن عاشور',slug:'ar-tafseer-tahrir-al-tanwir'},
  {id:'adwa',title:'أضواء البيان',author:'محمد الأمين الشنقيطي',slug:'adwa-al-bayan'},
  {id:'aysar',title:'أيسر التفاسير',author:'أبو بكر جابر الجزائري',slug:'abu-bakr-jabir-al-jazairi'},
  {id:'mokhtasar_online',title:'المختصر في تفسير القرآن الكريم',author:'مركز تفسير للدراسات القرآنية',slug:'ar-tafsir-al-mukhtasar'},
  {id:'jalalayn',title:'تفسير الجلالين',author:'جلال الدين المحلي وجلال الدين السيوطي',slug:'ar-tafsir-al-jalalayn'},
  {id:'nasafi',title:'تفسير النسفي',author:'عبد الله النسفي',slug:'tafsir-al-nasafi'},
  {id:'ibn_abi_hatim',title:'تفسير ابن أبي حاتم',author:'عبد الرحمن بن أبي حاتم',slug:'tafsir-ibn-abi-hatim'}
];
const ONLINE_IRAB = [
  {id:'irab_muyassar',title:'الإعراب الميسر',slug:'al-i-rab-al-muyassar'},
  {id:'irab_darwish',title:'إعراب القرآن وبيانه — الدرويش',slug:'i-rab-al-quran-li-al-darwish'}
];
const QURANENC_WORD_MEANINGS_KEY = 'arabic_seraj';
const QURANENC_MUYASSAR_KEY = 'arabic_moyassar';
const TAFSIR_CDN = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1/tafsir';
const onlineTextCache = new Map();
const quranEncAyahCache = new Map();
const tajweedCache = new Map();
const tajweedPageCache = new Map();
const mp3QuranTimingReadsCache = {loaded:false,rows:[]};
const mp3QuranTimingCache = new Map();
const mp3QuranSegmentCache = new Map();
const archiveAudioMapCache = new Map();
const archiveAyahMapCache = new Map();
const archiveRadioSearchCache = new Map();
const radioFailedSources = new Set();
let mp3QuranRecitersPromise = null;
const SHARAWY_ARCHIVE_IDENTIFIER = 'ta7milat.com_tafssir-cha3rawi';
let sharawyTracksCache = null;
const onlinePendingCache = new Map();
const quranEncPendingCache = new Map();
const recitationMemory = new Map();
let localAudioObjectUrl = null;
let localGainContext = null, localGainNode = null, localMediaSource = null;
let myAudioContext = {playing:false,id:null,surah:null,manualAyah:null,timings:[],gain:1};
const MY_PLAYER_BACKGROUNDS = [
  ['teal','تدرج فيروزي','radial-gradient(circle at 50% 35%,#174553 0,#0d252d 35%,#071014 72%,#030506 100%)'],
  ['white','أبيض','linear-gradient(135deg,#ffffff,#f4f4f4,#e9e9e9)'],
  ['emerald','زمردي','linear-gradient(135deg,#0c3b2e,#12624d,#091814)'],
  ['navy','كحلي','linear-gradient(135deg,#0b2542,#103b5e,#06121f)'],
  ['purple','بنفسجي','linear-gradient(135deg,#2e145b,#54258a,#12051e)'],
  ['ruby','ياقوتي','linear-gradient(135deg,#4c0f1a,#7b1f34,#18050a)'],
  ['amber','عنبر','linear-gradient(135deg,#6a3d08,#b56a13,#261404)'],
  ['forest','غابة','linear-gradient(135deg,#1d3b1c,#2f6f2d,#0a1409)'],
  ['sea','بحري','linear-gradient(180deg,#2da5d7 0 42%,#1ba8b3 43%,#0f5568 64%,#082535 100%)'],
  ['sky','سماوي','linear-gradient(180deg,#9bd9ff 0%,#72b7ef 40%,#2d5879 100%)'],
  ['gold','ذهبي داكن','linear-gradient(135deg,#5f430d,#9a7422,#1d1404)'],
  ['rose','وردي','linear-gradient(135deg,#62223b,#a54570,#1b0b11)'],
  ['grey','رمادي','linear-gradient(135deg,#2a2f36,#505862,#101214)'],
  ['coffee','قهوة','linear-gradient(135deg,#453126,#74513d,#18100c)'],
  ['olive','زيتوني','linear-gradient(135deg,#3d4b22,#6f8640,#121808)'],
  ['mint','نعناعي','linear-gradient(135deg,#1f5f56,#50a39a,#0e1f1d)'],
  ['indigo','نيلي','linear-gradient(135deg,#242c69,#4b5eb5,#10142d)'],
  ['sunset','غروب','linear-gradient(135deg,#7c2b13,#d46b1e,#311107)'],
  ['steel','فولاذي','linear-gradient(135deg,#173241,#2e596e,#091318)'],
  ['pearl','لؤلؤي','linear-gradient(135deg,#49535f,#838c95,#1c2025)'],
  ['black','أسود','linear-gradient(135deg,#111,#222,#000)'],
  ['mosque','مساجد','linear-gradient(180deg,#294a7a 0%,#1e3352 45%,#0c1325 46%,#0c1325 100%)'],
  ['plants','زرع','linear-gradient(180deg,#b8e2ff 0%,#74b47d 42%,#37653b 70%,#17331d 100%)'],
  ['clouds','سحاب','linear-gradient(180deg,#4da4ff 0%,#d8efff 76%,#eef8ff 100%)'],
  ['sun','شمس','radial-gradient(circle at 50% 28%,#ffe082 0 13%,rgba(255,224,130,0.45) 14%,transparent 26%),linear-gradient(180deg,#7cc8ff 0 45%,#f2b65d 68%,#503019 100%)'],
  ['mountains','جبال','linear-gradient(180deg,#9ed0ff 0%,#70889b 45%,#425362 67%,#192129 100%)'],
  ['creatures','مخلوقات','linear-gradient(180deg,#9fdfff 0%,#65a87a 50%,#2f5132 74%,#18261a 100%)']
];
let audioPlayToken = 0;
let audioBoundaryTimer = null;

const cloneValue = value => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

const DEFAULT_STATE = {
  settings:{theme:'ivory-navy',colorMode:'day',uiFont:'system',quranFont:'uthmani',tafsirFont:'naskh',quranSize:30,tafsirSize:18,lineHeight:2.15,wordClick:true,readerTajweed:true,pageWordsOpen:false,sectionThemes:{},alignmentEndpoint:'',showSection:Object.fromEntries(SECTION_DEFS.map(x=>[x[0],true])),myPlayerBg:'teal',myPlayerBgImage:'',myPlayerBgType:'preset',tafsirSheetMode:'night'},
  lastRead:{surah:1,ayah:1}, bookmarks:[], history:[], selectedReciter:'husary_radio', remoteCatalog:[]
};

let state = loadState();
// الإصدار 1.2 ألغى الملاحظات الشخصية نهائيًا، بما فيها البيانات القديمة المحفوظة محليًا.
if (Object.prototype.hasOwnProperty.call(state,'notes')) { delete state.notes; try{localStorage.setItem('aljame_state',JSON.stringify(state));}catch{} }
let currentView = 'home';
let currentParams = {};
let installedModules = [];
let currentReader = {page:1,targetRef:null};
let audioContext = {surah:1,ayah:1,playing:false};
let toastTimer;
let wordCache = new Map();

const ayahsBySurah = new Map();
const ayahByRef = new Map();
for (const a of Q.ayahs) {
  if (!ayahsBySurah.has(a[1])) ayahsBySurah.set(a[1], []);
  ayahsBySurah.get(a[1]).push(a);
  ayahByRef.set(`${a[1]}:${a[2]}`, a);
}
const surahMap = new Map(Q.surahs.map(s=>[s.id,s]));
const pageRanges = MP.ranges;
function pageForGlobal(globalId){
  let lo=0,hi=pageRanges.length-1;
  while(lo<=hi){const mid=(lo+hi)>>1,[start,end]=pageRanges[mid];if(globalId<start)hi=mid-1;else if(globalId>end)lo=mid+1;else return mid+1;}
  return 1;
}
function pageForRef(s,a){const ay=ayahByRef.get(refKey(s,a));return ay?pageForGlobal(ay[0]):1;}
function ayahsForPage(page){const range=pageRanges[Math.max(1,Math.min(604,page))-1];return range?Q.ayahs.slice(range[0]-1,range[1]):[];}
function pageStep(){return matchMedia('(max-width:780px)').matches?1:2;}
const BASMALA_UTHMANI='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ';
function displayAyahText(s,a,text=''){
  text=String(text||'').trim();
  if(a===1&&s!==1&&s!==9){
    const endToken='ٱلرَّحِیمِ',end=text.indexOf(endToken);
    if(end>=0&&end<72){
      const cut=end+endToken.length,lead=text.slice(0,cut);
      if(normalizeArabic(lead).replace(/\s+/g,'')===normalizeArabic(BASMALA_UTHMANI).replace(/\s+/g,'')) return text.slice(cut).trim();
    }
  }
  return text;
}
function currentTheme(){let t=THEMES.find(x=>x.id===state.settings.theme);if(!t){t=THEMES.find(x=>x.id===(state.settings.colorMode==='night'?'navy-deep':'ivory-navy'))||THEMES[0];state.settings.theme=t.id;}return t;}
function applyThemeVars(target,t){
  const st=target.style;st.setProperty('--bg',t.bg);st.setProperty('--surface',t.surface);st.setProperty('--text',t.text);st.setProperty('--muted',t.muted);st.setProperty('--primary',t.primary);st.setProperty('--primary-2',t.primary);st.setProperty('--accent',t.accent);st.setProperty('--on-accent',t.onAccent);st.setProperty('--surface-2',t.surface2);st.setProperty('--border',t.border);
}
const THEME_VARS=['--bg','--surface','--text','--muted','--primary','--primary-2','--accent','--on-accent','--surface-2','--border'];
function applySectionTheme(){
  THEME_VARS.forEach(v=>view.style.removeProperty(v));view.classList.remove('section-themed');
  const id=state.settings.sectionThemes?.[currentView];const t=THEMES.find(x=>x.id===id);if(t){applyThemeVars(view,t);view.classList.add('section-themed');}
}


function loadState(){
  try {
    const raw=JSON.parse(localStorage.getItem('aljame_state')||'null');
    return deepMerge(cloneValue(DEFAULT_STATE),raw||{});
  } catch { return cloneValue(DEFAULT_STATE); }
}
function deepMerge(base, extra){
  if (!extra || typeof extra!=='object') return base;
  for(const [k,v] of Object.entries(extra)){
    if(v && typeof v==='object' && !Array.isArray(v) && base[k] && typeof base[k]==='object' && !Array.isArray(base[k])) deepMerge(base[k],v);
    else base[k]=v;
  }
  return base;
}
function saveState(){try{localStorage.setItem('aljame_state',JSON.stringify(state));}catch{}}
function esc(s=''){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
const SEARCH_CANON_RULES = [
  [/صلو(?:ا)?ه/g,'صلاه'],
  [/زكو(?:ا)?ه/g,'زكاه'],
  [/حيو(?:ا)?ه/g,'حياه'],
  [/سم(?:ا)?و(?:ا)?ت/g,'سماوات'],
  [/ربوا(?=\s|$)/g,'ربا'],
  [/مشك(?:و(?:ا)?|ا)ه/g,'مشكاه'],
  [/غدو(?:ا)?ه/g,'غداه']
];
function applySearchCanonRules(text=''){
  let out=String(text);
  for(const [pattern,replacement] of SEARCH_CANON_RULES){pattern.lastIndex=0;out=out.replace(pattern,replacement);}
  return out;
}
function normalizeArabic(input=''){
  let out=String(input)
    .replace(/[\u2000-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'')
    .normalize('NFKD')
    .replace(/\u0670/g,'ا')
    .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g,'')
    .replace(/[\u2000-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'')
    .replace(/[ٱأإآٲٳٵ]/g,'ا')
    .replace(/[ىيیۍېے]/g,'ي')
    .replace(/[ؤ]/g,'و').replace(/[ئ]/g,'ي').replace(/[ةۀە]/g,'ه').replace(/[كک]/g,'ك')
    .replace(/ء/g,'')
    .replace(/[ـ۞۩ࣰࣱࣲۖۗۘۙۚۛۜ۟۠ۡۢۤۥۦ]/g,'')
    .replace(/[^\u0622-\u063A\u0641-\u064A0-9\s:]/g,' ')
    .replace(/\s+/g,' ').trim().toLowerCase();
  return applySearchCanonRules(out);
}
function refKey(s,a){return `${s}:${a}`;}
function isBookmarked(s,a){return state.bookmarks.includes(refKey(s,a));}
function showToast(msg){clearTimeout(toastTimer);toastEl.textContent=msg;toastEl.classList.add('show');toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600);}
function setTitles(title,subtitle='الجامع لكلام الجامع'){$('#pageTitle').textContent=title;$('#pageSubtitle').textContent=subtitle;document.title=`${title} — الجامع`}
function iconFor(type){return ({tafsir:'▤',science:'✦',language:'أ',hadith:'▣',qiraat:'◈',translation:'文'}[type]||'▦');}
function formatBytes(n){if(!n)return'0 B';const u=['B','KB','MB','GB'];let i=0;while(n>=1024&&i<u.length-1){n/=1024;i++}return `${n.toFixed(i?1:0)} ${u[i]}`;}
function uiIcon(name,cls=''){
  const paths={
    quran:'<path d="M5 4.5h5.2c1 0 1.8.8 1.8 1.8V20c0-1.2-1-2.2-2.2-2.2H5z"/><path d="M19 4.5h-5.2c-1 0-1.8.8-1.8 1.8V20c0-1.2 1-2.2 2.2-2.2H19z"/><path d="M8 8h1.5M15 8h1.5"/>',
    learn:'<path d="M4.5 14.5v-5a7.5 7.5 0 0 1 15 0v5"/><path d="M4.5 13H3.8A1.8 1.8 0 0 0 2 14.8v2.4A1.8 1.8 0 0 0 3.8 19H6v-6zM19.5 13h.7a1.8 1.8 0 0 1 1.8 1.8v2.4a1.8 1.8 0 0 1-1.8 1.8H18v-6z"/><path d="M9 16h6"/>',
    science:'<path d="M6 4h10.5A1.5 1.5 0 0 1 18 5.5V20H7.5A2.5 2.5 0 0 1 5 17.5V5a1 1 0 0 1 1-1z"/><path d="M8 8h7M8 11h7M8 14h5"/><path d="M18 7h1.2A1.8 1.8 0 0 1 21 8.8V20h-3"/>',
    tajweed:'<path d="M6 17c2-5 3.5-8 6-11 1.5 2 2.7 4.3 3.5 6.5"/><path d="M5 19h14M17 6v8M20 8v4"/><circle cx="12" cy="12" r="2.5"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    bookmark:'<path d="M6 3.5h12v17L12 17l-6 3.5z"/>',
    copy:'<rect x="8" y="7" width="11" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.2v.2"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.1h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14h-.1v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3v-.1h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.1v4H21a1.7 1.7 0 0 0-1.6 1z"/>',
    arrow:'<path d="m9 18 6-6-6-6"/>',
    eye:'<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>',
    library:'<path d="M5 4h4v16H5zM10 4h4v16h-4zM16 5l3-.8 3.6 14.6-3 .8z"/>',
    database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'
  };
  return `<svg class="ui-icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.info}</svg>`;
}

function applySettings(){
  const t=currentTheme();state.settings.colorMode=t.mode||state.settings.colorMode||'day';
  applyThemeVars(document.documentElement,t);
  const font=id=>(FONT_PRESETS.find(x=>x[0]===id)||FONT_PRESETS[0])[2];
  const root=document.documentElement.style;
  root.setProperty('--ui-font',font(state.settings.uiFont));root.setProperty('--quran-font',font(state.settings.quranFont));root.setProperty('--tafsir-font',font(state.settings.tafsirFont));
  root.setProperty('--quran-size',`${state.settings.quranSize}px`);root.setProperty('--tafsir-size',`${state.settings.tafsirSize}px`);root.setProperty('--line-height',state.settings.lineHeight);
  document.body.dataset.mode=state.settings.colorMode;
  const meta=$('meta[name="theme-color"]');if(meta)meta.content=t.bg;
  applySectionTheme();
}

function initNav(){
  $('#sideNav').innerHTML=NAV.map(n=>`<button data-nav="${n[0]}"><span>${n[1]}</span><b>${n[2]}</b></button>`).join('');
  $('#appVersion').textContent=APP_VERSION;
  document.addEventListener('click',e=>{
    const nav=e.target.closest('[data-nav]');if(nav){
      if(nav.dataset.nav==='yassin'){
        window.open('https://yassinroushdy.com/quran','_blank','noopener');
        closeDrawer();
        return;
      }
      navigate(nav.dataset.nav);closeDrawer();
    }
  });
  $('#menuBtn').onclick=openDrawer;$('#closeDrawer').onclick=closeDrawer;$('#scrim').onclick=closeDrawer;
  $('#closeSheet').onclick=closeSheet;$('#sheetScrim').onclick=closeSheet;
  $('#audioToggle').onclick=()=>toggleAudio();$('#audioStop').onclick=stopAudio;setupMediaSession();
  $('#moduleFile').addEventListener('change',handleModuleFile);
  $('#backupFile').addEventListener('change',handleBackupFile);
  $('#myRecitationsFile')?.addEventListener('change',handleMyRecitationFiles);
  myAudio?.addEventListener('timeupdate',updateMyRecitationProgress);
  myAudio?.addEventListener('loadedmetadata',updateMyRecitationProgress);
  myAudio?.addEventListener('durationchange',updateMyRecitationProgress);
  myAudio?.addEventListener('ended',()=>{myAudioContext.playing=false;updateMyRecitationLiveState(false);updateMyRecitationProgress();});
  window.addEventListener('hashchange',routeFromHash);
}
function openDrawer(){$('#drawer').classList.add('open');$('#drawer').setAttribute('aria-hidden','false');$('#scrim').hidden=false;}
function closeDrawer(){$('#drawer').classList.remove('open');$('#drawer').setAttribute('aria-hidden','true');$('#scrim').hidden=true;}
function openSheet(title,subtitle,html){$('#sheetTitle').textContent=title;$('#sheetSubtitle').textContent=subtitle||'';sheetBody.innerHTML=html;sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');$('#sheetScrim').hidden=false;}
function closeSheet(){sheet.classList.remove('open','ayah-reference-style','tafsir-sheet-dark','tafsir-sheet-light');sheet.setAttribute('aria-hidden','true');$('#sheetScrim').hidden=true;}
function applyTafsirSheetMode(){const mode=state.settings.tafsirSheetMode==='day'?'day':'night';sheet.classList.toggle('tafsir-sheet-light',mode==='day');sheet.classList.toggle('tafsir-sheet-dark',mode!=='day');$$('[data-tafsir-mode]',sheetBody).forEach(b=>b.classList.toggle('active',b.dataset.tafsirMode===mode));}
function tafsirModeToolbar(){const mode=state.settings.tafsirSheetMode==='day'?'day':'night';return `<div class="tafsir-mode-toolbar"><span>عرض التفسير</span><div class="tafsir-mode-actions"><button class="btn btn-surface ${mode==='day'?'active':''}" data-tafsir-mode="day">نهاري</button><button class="btn btn-surface ${mode!=='day'?'active':''}" data-tafsir-mode="night">ليلي</button></div></div>`;}
function bindTafsirSheetControls(){$$('[data-tafsir-mode]',sheetBody).forEach(b=>b.onclick=()=>{state.settings.tafsirSheetMode=b.dataset.tafsirMode;saveState();applyTafsirSheetMode();});}
function navigate(name,params={}){
  currentView=name;currentParams=params;
  const hash=buildHash(name,params);if(location.hash!==hash) history.pushState(null,'',hash);
  renderCurrent();
}
function buildHash(name,params){const q=new URLSearchParams(params);return `#/${name}${q.toString()?`?${q}`:''}`;}
function routeFromHash(){
  const raw=location.hash.replace(/^#\/?/,'')||'home';const [name,qs]=raw.split('?');currentView=name||'home';currentParams=Object.fromEntries(new URLSearchParams(qs||''));renderCurrent();
}
function updateActiveNav(){
  $$('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===currentView));
}
function shouldShowAudioDock(){return !['surahs','reader','audio','audio_hub','my_recitations','yassin'].includes(currentView);}
function refreshAudioDockVisibility(){const dock=$('#audioDock');if(!dock)return;const hide=(audioContext.playing||myAudioContext.playing) && !shouldShowAudioDock();dock.hidden=hide?true:dock.hidden;}
async function renderCurrent(){
  updateActiveNav();view.innerHTML='<div class="empty"><span class="big">◌</span>جارٍ التحميل…</div>';
  document.body.dataset.view=currentView;
  const routes={home:renderHome,surahs:renderSurahs,reader:renderReader,search:renderSearch,bookmarks:renderBookmarks,library:renderLibrary,compare:renderCompare,audio:renderAudio,audio_hub:renderAudioHub,my_recitations:renderMyRecitations,qa:renderQA,admin:renderAdmin,settings:renderSettings,about:renderAbout};
  const fn=routes[currentView]||renderHome;await fn(currentParams);applySectionTheme();injectSectionThemeControl();injectIconSectionNavigation();refreshAudioDockVisibility();view.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}

const ICON_SECTION_ORDER = [
  ['surahs','القرآن'],['audio','تعلّم القرآن'],['audio_hub','تفسير الشعراوي المرئي والمكتوب'],['yassin','تفسير الدكتور ياسين رشدي'],['my_recitations','تلاواتي']
];
function injectIconSectionNavigation(){
  const idx=ICON_SECTION_ORDER.findIndex(x=>x[0]===currentView);if(idx<0||!view.firstElementChild)return;
  const prev=ICON_SECTION_ORDER[(idx-1+ICON_SECTION_ORDER.length)%ICON_SECTION_ORDER.length];
  const next=ICON_SECTION_ORDER[(idx+1)%ICON_SECTION_ORDER.length];
  const bar=document.createElement('nav');bar.className='icon-section-nav';bar.setAttribute('aria-label','التنقل بين الأقسام');
  bar.innerHTML=`<button type="button" data-section-jump="${prev[0]}" title="${esc(prev[1])}">‹ <span>السابق</span><small>${esc(prev[1])}</small></button><button type="button" class="section-home" data-section-jump="home">⌂ <span>الرئيسية</span></button><button type="button" data-section-jump="${next[0]}" title="${esc(next[1])}"><span>التالي</span> ›<small>${esc(next[1])}</small></button>`;
  bar.querySelectorAll('[data-section-jump]').forEach(b=>b.onclick=()=>{const v=b.dataset.sectionJump;if(v==='yassin'){window.open('https://yassinroushdy.com/quran','_blank','noopener');return;}navigate(v);});
  view.prepend(bar);
}

function injectSectionThemeControl(){
  if(!view.firstElementChild)return;
  const btn=document.createElement('button');btn.className='section-theme-btn';btn.type='button';btn.innerHTML='🎨 <span>ألوان القسم</span>';btn.onclick=openSectionThemePicker;view.prepend(btn);
}
function openSectionThemePicker(){
  const active=state.settings.sectionThemes?.[currentView]||'';
  const buttons=THEMES.map(t=>`<button class="theme-swatch ${t.id===active?'active':''}" data-section-theme="${t.id}"><span class="theme-colors"><i style="background:${t.bg}"></i><i style="background:${t.text}"></i></span><small>${esc(t.name)}</small></button>`).join('');
  openSheet('ألوان هذا القسم','يمكن تخصيص هذا القسم وحده أو الرجوع لمظهر التطبيق',`<div class="theme-grid compact-themes">${buttons}</div><button id="resetSectionTheme" class="btn btn-surface full-btn">استخدام مظهر التطبيق العام</button>`);
  $$('[data-section-theme]',sheetBody).forEach(b=>b.onclick=()=>{state.settings.sectionThemes=state.settings.sectionThemes||{};state.settings.sectionThemes[currentView]=b.dataset.sectionTheme;saveState();applySectionTheme();closeSheet();showToast('تم تغيير ألوان القسم');});
  $('#resetSectionTheme').onclick=()=>{if(state.settings.sectionThemes)delete state.settings.sectionThemes[currentView];saveState();applySectionTheme();closeSheet();};
}

async function renderHome(){
  setTitles('الجامع','لكلام الجامع');
  installedModules=await idbGetModules().catch(()=>installedModules);
  const lr=state.lastRead||{surah:1,ayah:1}, s=surahMap.get(+lr.surah)||surahMap.get(1);
  const availableForAyah=installedModules.filter(m=>m.records?.[refKey(s.id,lr.ayah)]).slice(0,3);
  view.innerHTML=`
    <div class="home-dashboard">
      <section class="home-hero">
        <div class="home-hero-copy">
          <span class="home-eyebrow">قراءةٌ وتعلّمٌ في واجهة واحدة</span>
          <h1>الجامع لكلام الجامع</h1>
          <p>اقرأ المصحف صفحةً صفحة، وانسخ الآيات، وافتح التفاسير والمواد المثبّتة، أو انتقل إلى التعلّم بالصوت آيةً بآية.</p>
          <div class="home-hero-actions"><button class="btn home-primary" data-open-reader="${s.id}" data-ayah="${lr.ayah}">${uiIcon('quran')} اقرأ الآن</button><button class="btn home-secondary" data-nav="search">${uiIcon('search')} ابحث في القرآن</button></div>
        </div>
        <div class="home-logo-stage"><div class="home-logo-arch"><img src="${LOGO_SRC}" alt="شعار الجامع"></div></div>
      </section>

      <section class="home-main-grid home-audio-widgets" aria-label="أقسام التطبيق">
        <article class="home-feature-card quran-widget" data-nav="surahs">
          <span class="home-card-arrow">${uiIcon('arrow')}</span><div class="home-feature-icon">${uiIcon('quran')}</div>
          <div class="home-feature-copy"><h2>القرآن</h2><p>مصحف من 604 صفحات بتنسيق مصحفي واضح وألوان أحكام التجويد، مع تفسير منظم عند الضغط على رقم الآية.</p><div class="home-feature-tags"><span>${uiIcon('eye')} قراءة صفحية</span><span>${uiIcon('copy')} نسخ</span>${availableForAyah.map(m=>`<span>${esc(m.title)}</span>`).join('')}</div></div>
        </article>
        <article class="home-feature-card learn-widget" data-nav="audio">
          <span class="home-card-arrow">${uiIcon('arrow')}</span><div class="home-feature-icon">${uiIcon('learn')}</div>
          <div class="home-feature-copy"><h2>تعلّم القرآن</h2><p>نسخ إذاعة القرآن الكريم للقراء: الحصري والمنشاوي والبنا وعبد الباسط ومصطفى إسماعيل، مع أحمد محمد عامر ضمن التلاوات المرتلة.</p></div>
        </article>
        <article class="home-feature-card audio-widget" data-nav="audio_hub"><span class="home-card-arrow">${uiIcon('arrow')}</span><div class="home-feature-icon">♫</div><div class="home-feature-copy"><h2>تفسير الشعراوي المرئي والمكتوب</h2><p>اختر السورة، ثم افتح صفحة الشعراوي الخاصة بها مباشرة بدون صفحة وسيطة.</p></div></article>
        <article class="home-feature-card video-widget" data-nav="yassin"><span class="home-card-arrow">${uiIcon('arrow')}</span><div class="home-feature-icon">▶</div><div class="home-feature-copy"><h2>تفسير الدكتور ياسين رشدي وأحاديثه</h2><p>يفتح مباشرة قسم القرآن في الموقع الرسمي للدكتور ياسين رشدي.</p></div></article>
        <article class="home-feature-card myrec-widget" data-nav="my_recitations"><span class="home-card-arrow">${uiIcon('arrow')}</span><div class="home-feature-icon">▣</div><div class="home-feature-copy"><h2>تلاواتي</h2><p>أضف تسجيلاتك بلا حد عملي، شغّلها في الخلفية، واختر السورة والآية يدويًا لتظهر على شاشة التشغيل.</p></div></article>
      </section>

      <section class="home-utility-grid">
        <article class="home-utility-card last-read-card" data-open-reader="${s.id}" data-ayah="${lr.ayah}"><span class="utility-icon">${uiIcon('quran')}</span><div><small>آخر ما قرأت</small><h3>سورة ${esc(s.name)}</h3><p>الآية ${lr.ayah} — الصفحة ${pageForRef(s.id,lr.ayah)}</p></div><span class="utility-arrow">${uiIcon('arrow')}</span></article>
        <article class="home-utility-card quick-card"><div class="quick-title"><small>الوصول السريع</small><h3>أدواتك اليومية</h3></div><button data-nav="search"><span>${uiIcon('search')}</span><b>البحث</b><small>ابحث في جميع السور</small></button><button data-nav="bookmarks"><span>${uiIcon('bookmark')}</span><b>المحفوظات</b><small>آياتك المحفوظة</small></button></article>
      </section>
    </div>`;
  $$('[data-open-reader]',view).forEach(b=>b.onclick=()=>openReader(+b.dataset.openReader,+b.dataset.ayah));
}

function renderSurahs(){
  setTitles('القرآن الكريم','قائمة السور');
  view.innerHTML=`<div class="section-title"><div><h2>سور القرآن الكريم</h2><p>اختر سورة للقراءة أو ابحث بالاسم أو الرقم.</p></div><span class="chip ok">114 سورة</span></div>
  <div class="searchbar"><input id="surahFilter" class="input" placeholder="ابحث: البقرة أو 2" autocomplete="off"><button class="btn btn-surface" id="lastReadBtn">آخر قراءة</button></div><div id="surahGrid" class="surah-grid"></div>`;
  const draw=()=>{
    const q=normalizeArabic($('#surahFilter').value);const rows=Q.surahs.filter(s=>!q||normalizeArabic(s.name).includes(q)||String(s.id)===q);
    $('#surahGrid').innerHTML=rows.map(s=>`<article class="surah-card" data-surah="${s.id}"><span class="surah-number">${s.id}</span><div><div class="surah-name">${esc(s.name)}</div><div class="surah-meta">${s.ayahCount} آية</div></div><span class="chev">‹</span></article>`).join('')||'<div class="empty">لا توجد سورة مطابقة.</div>';
    $$('[data-surah]',view).forEach(c=>c.onclick=()=>openReader(+c.dataset.surah,1));
  };
  $('#surahFilter').oninput=draw;$('#lastReadBtn').onclick=()=>openReader(state.lastRead.surah,state.lastRead.ayah);draw();
}
function openReader(surah,ayah=1){navigate('reader',{surah,ayah,page:pageForRef(surah,ayah)});}
function openMushafPage(page,targetRef=''){navigate('reader',{page:Math.max(1,Math.min(604,+page||1)),target:targetRef});}
function renderReader(params={}){
  const targetSurah=+params.surah||state.lastRead.surah||1;
  const targetAyah=+params.ayah||state.lastRead.ayah||1;
  const requestedPage=+params.page||pageForRef(targetSurah,targetAyah);
  const page=Math.max(1,Math.min(604,requestedPage));
  currentReader={page,targetRef:params.target||refKey(targetSurah,targetAyah)};
  setTitles('المصحف الشريف',`الصفحة ${page} من 604`);
  const second=page<604?page+1:null;const visiblePages=second?[page,second]:[page];
  const ribbon=state.readingRibbon||state.lastRead||{surah:targetSurah,ayah:targetAyah};const ribbonPage=pageForRef(ribbon.surah||1,ribbon.ayah||1);
  view.innerHTML=`<div class="reader-ribbon"><div><b>شريطة القراءة</b><small>متوقّف عند سورة ${esc(surahMap.get(ribbon.surah||1)?.name||'')} — الآية ${ribbon.ayah||1} — الصفحة ${ribbonPage}</small></div><div class="reader-ribbon-actions"><button class="btn btn-surface" id="saveRibbonHere">ضع الشريطة هنا</button><button class="btn btn-primary" id="goRibbon">الرجوع إلى العلامة</button></div></div><div class="mushaf-toolbar"><button class="btn btn-surface" id="prevMushaf" ${page<=1?'disabled':''}>الصفحة السابقة</button><div class="mushaf-page-jump"><label for="mushafPageInput">الصفحة</label><input id="mushafPageInput" class="input" type="number" min="1" max="604" value="${page}"><button id="goMushafPage" class="btn btn-primary">انتقال</button></div><button class="btn btn-surface" id="nextMushaf" ${page>=604?'disabled':''}>الصفحة التالية</button></div>
  <div class="mushaf-reading-layout">
    <div class="mushaf-swipe-shell"><div class="swipe-hint">مرّر الصفحة بيدك للتقليب</div><div class="mushaf-spread" id="mushafSpread">${renderMushafPage(page,currentReader.targetRef,'primary')}${second?renderMushafPage(second,currentReader.targetRef,'secondary'):''}</div></div>
    <div class="page-tajweed-grid" aria-label="أحكام التجويد في الصفحات الظاهرة">
      ${renderPageTajweedPanel(page,'primary')}${second?renderPageTajweedPanel(second,'secondary'):''}
    </div>
    <details class="page-words-panel" id="pageWordsPanel" ${state.settings.pageWordsOpen?'open':''} aria-label="معاني كلمات الصفحة">
      <summary class="page-words-head"><div><span>شرح الكلمات الصعبة فقط</span><h3>معاني كلمات الصفحة</h3></div><span class="page-words-head-actions"><b>${page}${second?`–${second}`:''}</b><i aria-hidden="true">⌄</i></span></summary>
      <div id="pageWordMeanings" class="page-word-meanings"><div class="panel-loading">جارٍ تحميل المعاني المتاحة…</div></div>
    </details>
  </div>
  <div class="mushaf-toolbar bottom"><button class="btn btn-surface" id="prevMushafBottom" ${page<=1?'disabled':''}>السابق</button><span class="chip ok">${page}${second?`–${second}`:''} / 604</span><button class="btn btn-surface" id="nextMushafBottom" ${page>=604?'disabled':''}>التالي</button></div>`;
  const go=p=>openMushafPage(p,currentReader.targetRef);
  $('#prevMushaf').onclick=$('#prevMushafBottom').onclick=()=>go(page-pageStep());$('#nextMushaf').onclick=$('#nextMushafBottom').onclick=()=>go(page+pageStep());
  $('#goMushafPage').onclick=()=>go(+$('#mushafPageInput').value);$('#mushafPageInput').onkeydown=e=>{if(e.key==='Enter')go(+e.target.value)};
  $('#saveRibbonHere').onclick=()=>{const first=ayahsForPage(page)[0];state.readingRibbon={surah:first?.[1]||targetSurah,ayah:first?.[2]||targetAyah,page};saveState();showToast('تم وضع شريطة القراءة هنا');renderCurrent();};
  $('#goRibbon').onclick=()=>openReader((state.readingRibbon||state.lastRead).surah||1,(state.readingRibbon||state.lastRead).ayah||1);
  let pageWordsLoaded=false;const ensurePageWords=()=>{if(pageWordsLoaded)return;pageWordsLoaded=true;loadPageWordMeanings(visiblePages)};
  $('#pageWordsPanel').ontoggle=e=>{state.settings.pageWordsOpen=e.currentTarget.open;saveState();if(e.currentTarget.open)ensurePageWords();};
  if(state.settings.pageWordsOpen)ensurePageWords();else $('#pageWordMeanings').innerHTML='<div class="panel-loading">افتح القسم لعرض الكلمات الصعبة ومعانيها.</div>';
  $$('[data-ayah-marker]',view).forEach(btn=>btn.onclick=e=>{e.stopPropagation();const [s,a]=btn.dataset.ayahMarker.split(':').map(Number);saveLastRead(s,a);openAyahInfo(s,a)});
  const target=$(`[data-ayah-marker="${currentReader.targetRef}"]`,view);if(target){target.classList.add('target');setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'center'}),80);}
  bindMushafSwipe(page,go);bindPageTajweedPanels();if(state.settings.readerTajweed)applyReaderTajweed(visiblePages);
}
function renderPageTajweedPanel(page,role='primary'){
  return `<details class="page-tajweed-panel ${role}" data-page-tajweed="${page}"><summary><div><small>الحكم + الموضع + سبب الحكم</small><h3>أحكام التجويد — الصفحة ${page}</h3></div><span>⌄</span></summary><div class="page-tajweed-content"><div class="panel-loading">افتح القسم لعرض الأحكام المعلّمة في الصفحة.</div></div></details>`;
}

const JUZ_START_PAGES=[1,22,42,62,82,102,121,142,162,182,202,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
function juzForPage(page){let n=1;for(let i=0;i<JUZ_START_PAGES.length;i++){if(page>=JUZ_START_PAGES[i])n=i+1;else break;}return n;}
function arabicDigits(n){return String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);}
function renderMushafPage(page,targetRef='',role='primary'){
  const rows=ayahsForPage(page);let html='',lastSurah=0;
  for(const x of rows){const [,s,a,text]=x;if(s!==lastSurah){if(a===1){const surah=surahMap.get(s);html+=`<div class="mushaf-surah-head"><span>سورة ${esc(surah.name)}</span></div>${s!==1&&s!==9?`<div class="mushaf-basmala">${BASMALA_UTHMANI}</div>`:''}`;}lastSurah=s;}const key=refKey(s,a);html+=`<span class="mushaf-ayah${key===targetRef?' selected':''}" data-ayah-wrap="${key}"><span class="mushaf-ayah-text" data-tajweed-ref="${key}" translate="no">${esc(displayAyahText(s,a,text))}</span> <button class="mushaf-marker" data-ayah-marker="${key}" title="معلومات الآية ${a}">${arabicDigits(a)}</button></span> `;}
  const first=rows[0],last=rows[rows.length-1];const firstName=first?surahMap.get(first[1]).name:'';const lastName=last?surahMap.get(last[1]).name:'';
  return `<article class="mushaf-page ${role}" data-page="${page}"><header class="reference-mushaf-head"><span>سورة ${esc(firstName)}</span><b></b><span>الجزء ${arabicDigits(juzForPage(page))}</span></header><div class="mushaf-frame"><div class="mushaf-text" translate="no">${html}</div></div><footer><span></span><b>${arabicDigits(page)}</b><span></span></footer></article>`;
}
function bindMushafSwipe(page,go){
  const el=$('#mushafSpread');if(!el)return;let startX=0,startY=0,dx=0,dragging=false,pid=null;
  const reset=()=>{el.classList.remove('dragging');el.style.transform='';el.style.opacity='';el.style.transition='';dragging=false;pid=null;};
  el.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.target.closest('button,input,select,a'))return;startX=e.clientX;startY=e.clientY;dx=0;dragging=true;pid=e.pointerId;el.setPointerCapture?.(pid);el.classList.add('dragging');el.style.transition='none';};
  el.onpointermove=e=>{if(!dragging||e.pointerId!==pid)return;const dy=e.clientY-startY;dx=e.clientX-startX;if(Math.abs(dy)>Math.abs(dx)*1.25&&Math.abs(dy)>18){reset();return;}const limited=Math.max(-160,Math.min(160,dx));el.style.transform=`translateX(${limited}px) rotateY(${limited/-45}deg)`;el.style.opacity=String(Math.max(.72,1-Math.abs(limited)/500));};
  const finish=e=>{if(!dragging||e.pointerId!==pid)return;const width=el.getBoundingClientRect().width;const threshold=Math.min(110,Math.max(55,width*.13));el.style.transition='transform .18s ease,opacity .18s ease';if(Math.abs(dx)>=threshold){const next=dx<0?page+pageStep():page-pageStep();if(next>=1&&next<=604){el.style.transform=`translateX(${dx<0?-width:width}px)`;el.style.opacity='.25';setTimeout(()=>go(next),145);return;}}setTimeout(reset,180);el.style.transform='';el.style.opacity='1';};
  el.onpointerup=finish;el.onpointercancel=reset;
}


function renderWords(text,sid,num){
  if(!state.settings.wordClick)return esc(text);
  return text.split(/(\s+)/).map(part=>/^\s+$/.test(part)?part:`<button class="word" data-word="${esc(part)}" data-ref="${sid}:${num}">${esc(part)}</button>`).join('');
}
function scrollToAyah(num){openReader(currentReader.surah||state.lastRead.surah,num);}
function saveLastRead(s,a){state.lastRead={surah:s,ayah:a};state.history=[refKey(s,a),...state.history.filter(x=>x!==refKey(s,a))].slice(0,100);saveState();}
function toggleBookmark(s,a,card){const k=refKey(s,a),i=state.bookmarks.indexOf(k);if(i>=0){state.bookmarks.splice(i,1);showToast('أزيلت الآية من المفضلة');}else{state.bookmarks.unshift(k);showToast('حُفظت الآية في المفضلة');}saveState();if(card){card.classList.toggle('bookmarked',i<0);$('.action-bookmark',card).textContent=i<0?'♥':'♡';}}
async function copyAyah(s,a){const x=ayahByRef.get(refKey(s,a));if(!x)return;const text=`${displayAyahText(s,a,x[3])} ﴿${a}﴾ — سورة ${surahMap.get(s).name}`;try{await navigator.clipboard.writeText(text);showToast('تم نسخ الآية');}catch{prompt('انسخ النص:',text);}}

async function openAyahInfo(s,a){
  const ayah=ayahByRef.get(refKey(s,a));const surah=surahMap.get(s);const modules=await idbGetModules();const key=refKey(s,a);const sections=[];
  sections.push(`<details class="accordion" open><summary>نص الآية</summary><div class="accordion-content"><p class="result-text" translate="no">${esc(displayAyahText(s,a,ayah[3]))}</p><div class="module-actions ayah-main-actions"><button class="btn btn-surface" id="copyAyahFromSheet">${uiIcon('copy')} نسخ الآية</button><button class="btn btn-surface" id="bookmarkAyahFromSheet">${uiIcon('bookmark')} ${isBookmarked(s,a)?'إزالة من المحفوظات':'حفظ في المحفوظات'}</button><button class="btn btn-surface asbab-action-btn" id="asbabAyahFromSheet" hidden>${uiIcon('science')} أسباب النزول</button></div><div id="asbabQuickPanel" class="asbab-quick-panel" hidden></div></div></details>`);
  const wordModules=modules.filter(m=>m.id==='word_meanings'||(/معاني الكلمات/.test(m.title||'')&&m.type==='language'));
  const asbabModules=modules.filter(m=>m.id==='asbab'||/أسباب النزول/.test(m.title||''));
  const tajweedModules=modules.filter(m=>m.type==='tajweed'||/تجويد/.test(m.title||''));
  const localMuyassar=modules.find(m=>m.id==='tafsir_muyassar'&&m.records?.[key]);
  if(localMuyassar){sections.push(`<details class="accordion primary-tafsir" open><summary>التفسير الميسر — التفسير الافتراضي</summary><div class="accordion-content">${richRecord(localMuyassar.records[key],s,a)}</div></details>`);}
  else{sections.push(`<details class="accordion quranenc-live primary-tafsir" open data-quranenc-live="${QURANENC_MUYASSAR_KEY}" data-quranenc-title="التفسير الميسر" data-s="${s}" data-a="${a}"><summary>التفسير الميسر — التفسير الافتراضي</summary><div class="accordion-content"><div class="panel-loading">جارٍ تحميل التفسير الميسر من المصدر…</div></div></details>`);}

  const specialIds=new Set([...wordModules,...asbabModules,...tajweedModules].map(m=>m.id));specialIds.add('tafsir_muyassar');
  const currentModules=modules.filter(m=>!specialIds.has(m.id)&&m.records?.[key]).sort((a,b)=>modulePriority(a)-modulePriority(b));
  if(currentModules.length||ONLINE_TAFSIRS.length)sections.push(`<div class="tafsir-group-title"><h3>تفاسير أخرى</h3><p>كل تفسير مستقل ويُعرض نصه للآية كما ورد من مصدره دون دمج.</p></div>`);
  for(const mod of currentModules){const rec=mod.records[key];sections.push(`<details class="accordion"><summary>${esc(mod.title)}</summary><div class="accordion-content">${richRecord(rec,s,a)}</div></details>`);}
  const installedTitles=new Set(currentModules.map(m=>normalizeArabic(m.title||'')));
  for(const mod of ONLINE_TAFSIRS){if(installedTitles.has(normalizeArabic(mod.title)))continue;sections.push(`<details class="accordion online-tafsir" data-online-tafsir="${esc(mod.slug)}" data-online-title="${esc(mod.title)}" data-s="${s}" data-a="${a}"><summary>${esc(mod.title)}</summary><div class="accordion-content"><div class="online-tafsir-placeholder">اضغط لعرض التفسير</div></div></details>`);}
  sections.push(`<div class="tafsir-group-title compact"><h3>الإعراب</h3></div>`);
  for(const mod of ONLINE_IRAB){sections.push(`<details class="accordion online-tafsir" data-online-tafsir="${esc(mod.slug)}" data-online-title="${esc(mod.title)}" data-s="${s}" data-a="${a}"><summary>${esc(mod.title)}</summary><div class="accordion-content"><div class="online-tafsir-placeholder">اضغط لعرض الإعراب</div></div></details>`);}

  const wordRecords=wordModules.map(mod=>mod.records?.[key]).filter(Boolean),localWordPairs=wordRecords.flatMap(rec=>extractWordMeaningPairs(rec.content||rec.translation||''));
  if(localWordPairs.length){sections.push(`<details class="accordion"><summary>معاني الكلمات الصعبة — الآية ${a}</summary><div class="accordion-content ayah-word-meanings">${renderWordPairs(localWordPairs)}</div></details>`);}
  else{sections.push(`<details class="accordion quranenc-word-live" data-quranenc-word="${QURANENC_WORD_MEANINGS_KEY}" data-s="${s}" data-a="${a}"><summary>معاني الكلمات الصعبة — الآية ${a}</summary><div class="accordion-content"><div class="online-tafsir-placeholder">اضغط لعرض الكلمات الغريبة الموثقة لهذه الآية</div></div></details>`);}
  let hasLocalTajweed=false;
  for(const mod of tajweedModules){const rec=mod.records?.[key];if(rec){hasLocalTajweed=true;sections.push(`<details class="accordion"><summary>تعلّم تجويد هذه الآية</summary><div class="accordion-content tajweed-learning">${richRecord(rec)}${rec.audioUrl?`<audio controls preload="none" src="${esc(rec.audioUrl)}"></audio>`:''}</div></details>`);}}
  if(!hasLocalTajweed)sections.push(`<details class="accordion tajweed-online" data-tajweed-s="${s}" data-tajweed-a="${a}"><summary>تعلّم تجويد هذه الآية</summary><div class="accordion-content"><div class="online-tafsir-placeholder">اضغط لإظهار مواضع أحكام التجويد بالألوان وشرحها.</div></div></details>`);

  openSheet(`سورة ${surah.name} — الآية ${a}`,'التفسير والإعراب واللغة والتجويد',tafsirModeToolbar()+sections.join(''));
  sheet.classList.add('ayah-reference-style');
  applyTafsirSheetMode();
  $('#copyAyahFromSheet').onclick=()=>copyAyah(s,a);
  $('#bookmarkAyahFromSheet').onclick=()=>{toggleBookmark(s,a);closeSheet();};
  const asbabBtn=$('#asbabAyahFromSheet');if(asbabBtn)asbabBtn.onclick=()=>toggleAsbabQuickPanel(s,a,asbabModules);
  prepareAsbabAction(s,a,asbabModules).catch(()=>{});
  bindTafsirSheetControls();
  bindQuranEncLiveDetails();bindQuranEncWordDetails();bindOnlineTafsirDetails();bindTajweedDetails();
  setTimeout(()=>prefetchAyahReferences(s,a),0);
}

const QURANPEDIA_ASBAB_BASE='https://api.quranpedia.net';
const quranpediaAsbabOptionCache=new Map();
function localAsbabRows(asbabModules=[],s,a){
  const key=refKey(s,a),rows=[];
  for(const mod of asbabModules){const rec=mod.records?.[key],body=cleanDisplayText(rec?.content||rec?.translation||'');if(body)rows.push({source:mod.title||'أسباب النزول',text:body});}
  return rows;
}
async function quranpediaAyahHasAsbab(s,a){
  const key=refKey(s,a);if(quranpediaAsbabOptionCache.has(key))return quranpediaAsbabOptionCache.get(key);
  const cacheKey=`quranpedia-asbab-option:${key}`;
  try{const cached=await idbTextCacheGet(cacheKey);if(cached&&typeof cached.has==='boolean'){quranpediaAsbabOptionCache.set(key,cached.has);return cached.has;}}catch(_){ }
  const res=await fetchWithTimeout(`${QURANPEDIA_ASBAB_BASE}/v1/ayah/${s}/${a}/options`,{cache:'force-cache'},12000);if(!res.ok)throw new Error(`Quranpedia HTTP ${res.status}`);
  const row=await res.json(),options=Array.isArray(row?.options)?row.options:[],has=options.includes('asbab');quranpediaAsbabOptionCache.set(key,has);
  try{await idbTextCachePut(cacheKey,{has,checkedAt:Date.now()});}catch(_){ }
  return has;
}
function quranpediaAsbabEmbedUrl(s,a){
  const theme=state.settings.tafsirSheetMode==='day'?'light':'dark';
  return `${QURANPEDIA_ASBAB_BASE}/embed?surah=${s}&ayah=${a}&type=asbab&lock=1&ayah_text=0&fonts=0&theme=${theme}`;
}
async function prepareAsbabAction(s,a,asbabModules=[]){
  const btn=$('#asbabAyahFromSheet',sheetBody);if(!btn)return;
  btn.hidden=true;btn.disabled=true;
  const localRows=localAsbabRows(asbabModules,s,a);if(localRows.length){btn.hidden=false;btn.disabled=false;btn.dataset.asbabSource='local';return;}
  try{const has=await quranpediaAyahHasAsbab(s,a);if(!btn.isConnected)return;if(has){btn.hidden=false;btn.disabled=false;btn.dataset.asbabSource='quranpedia';}else{btn.remove();}}
  catch(_){if(btn.isConnected)btn.remove();}
}
function renderAsbabRows(rows=[]){
  const grouped=new Map();for(const r of rows){if(!r?.text)continue;const key=r.source||'أسباب النزول';if(!grouped.has(key))grouped.set(key,[]);const arr=grouped.get(key);if(!arr.some(x=>normalizeArabic(x.text).slice(0,800)===normalizeArabic(r.text).slice(0,800)))arr.push(r);}
  return [...grouped].map(([source,items])=>`<article class="asbab-source-card"><h4>${esc(source)}</h4>${items.map(r=>`<div class="asbab-source-text"><p>${esc(r.text).replace(/\n/g,'<br>')}</p></div>`).join('')}</article>`).join('');
}
async function toggleAsbabQuickPanel(s,a,asbabModules=[]){
  const panel=$('#asbabQuickPanel',sheetBody),btn=$('#asbabAyahFromSheet',sheetBody);if(!panel||!btn)return;
  if(!panel.hidden){panel.hidden=true;btn.classList.remove('active');return;}
  const rows=localAsbabRows(asbabModules,s,a);panel.hidden=false;btn.classList.add('active');
  if(rows.length){panel.innerHTML=renderAsbabRows(rows);return;}
  panel.innerHTML='<div class="panel-loading">جارٍ تحميل أسباب النزول الموثقة…</div>';btn.disabled=true;
  try{
    const has=await quranpediaAyahHasAsbab(s,a);if(!panel.isConnected)return;
    if(!has){panel.hidden=true;btn.remove();return;}
    const src=quranpediaAsbabEmbedUrl(s,a);
    panel.innerHTML=`<iframe class="asbab-quranpedia-frame" src="${esc(src)}" title="أسباب النزول — سورة ${s} الآية ${a}" loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="asbab-source-note">المصدر: الموسوعة القرآنية (Quranpedia) — يظهر القسم فقط عندما تكون للآية مادة أسباب نزول متاحة.</div>`;
    btn.disabled=false;
  }catch(_){if(panel.isConnected){panel.hidden=true;btn.remove();}}
}

function modulePriority(m){const t=m.type||'';if(t==='tafsir')return 1;if(t==='translation')return 2;if(t==='language')return 3;return 4;}
function recordsForSurah(mod,s){const out=[];for(const [key,rec] of Object.entries(mod.records||{})){const [ss,a]=key.split(':').map(Number);if(ss===s)out.push({a,rec});}return out.sort((x,y)=>x.a-y.a);}
function cleanDisplayText(text=''){
  const blocked=/^\s*(?:المرجع|المصدر|الإصدار|الترخيص|التوصية|الكتاب\s*\/\s*الوحدة|المؤلف\s*\/\s*الجهة)\s*[:：]/;
  return String(text||'').split(/\r?\n/).filter(line=>!blocked.test(line)).join('\n').trim();
}
function richRecord(rec={},s=null,a=null){const main=rec.content||rec.translation||'';return (s&&a)?renderReferenceTafsir(main,s,a):safeRichText(main);}
function safeRichText(text){const clean=cleanDisplayText(text);return clean?`<p>${esc(clean).replace(/\n/g,'<br>')}</p>`:'';}
function highlightQuotedTafsir(html=''){
  return String(html).replace(/﴿([^﴾]{1,180})﴾/g,'<span class="tafsir-quran-phrase tafsir-highlight">﴿$1﴾</span>').replace(/\{([^{}]{2,180})\}/g,'<span class="tafsir-quran-phrase tafsir-highlight">{$1}</span>');
}
function renderReferenceTafsir(text,s,a){
  const clean=cleanDisplayText(text),ay=ayahByRef.get(refKey(s,a));if(!clean)return'';
  const ayText=ay?displayAyahText(s,a,ay[3]):'';
  const body=highlightQuotedTafsir(esc(clean).replace(/\n/g,'<br>'));
  return `<div class="reference-tafsir"><div class="reference-tafsir-ayah tafsir-highlight" translate="no">${esc(ayText)}</div><p>${body}</p></div>`;
}
// لا تُعرض صناديق بيانات المصدر أو الإصدار أو الترخيص داخل المحتوى.
function citationHtml(){return '';}

async function fetchWithTimeout(url,options={},timeoutMs=15000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{return await fetch(url,{...options,signal:options.signal||controller.signal});}
  finally{clearTimeout(timer);}
}

function extractOnlineText(data){
  if(!data)return'';
  if(typeof data==='string')return data.trim();
  if(Array.isArray(data)){for(const item of data){const t=extractOnlineText(item);if(t)return t;}return'';}
  for(const key of ['text','content','tafsir','translation','answer']){if(typeof data[key]==='string'&&data[key].trim())return data[key].trim();}
  if(data.data)return extractOnlineText(data.data);
  if(data.result)return extractOnlineText(data.result);
  if(data.ayah)return extractOnlineText(data.ayah);
  return'';
}
async function fetchOnlineTafsir(slug,s,a){
  const cacheKey=`tafsir:${slug}:${s}:${a}`;
  if(onlineTextCache.has(cacheKey))return onlineTextCache.get(cacheKey);
  if(onlinePendingCache.has(cacheKey))return onlinePendingCache.get(cacheKey);
  const pending=(async()=>{
    const saved=await idbTextCacheGet(cacheKey).catch(()=>null);
    if(saved){onlineTextCache.set(cacheKey,saved);return saved;}
    const url=`${TAFSIR_CDN}/${encodeURIComponent(slug)}/${s}/${a}.json`;
    const res=await fetchWithTimeout(url,{cache:'force-cache'},12000);if(!res.ok)throw new Error(`HTTP ${res.status}`);
    const value=extractOnlineText(await res.json());if(!value)throw new Error('لا يوجد نص لهذه الآية');
    onlineTextCache.set(cacheKey,value);idbTextCachePut(cacheKey,value).catch(()=>{});return value;
  })();
  onlinePendingCache.set(cacheKey,pending);
  try{return await pending;}finally{onlinePendingCache.delete(cacheKey);}
}
async function fetchQuranEncAyah(sourceKey,s,a){
  const cacheKey=`quranenc:${sourceKey}:${s}:${a}`;
  if(quranEncAyahCache.has(cacheKey))return quranEncAyahCache.get(cacheKey);
  if(quranEncPendingCache.has(cacheKey))return quranEncPendingCache.get(cacheKey);
  const pending=(async()=>{
    const saved=await idbTextCacheGet(cacheKey).catch(()=>null);
    if(saved&&saved.text){quranEncAyahCache.set(cacheKey,saved);return saved;}
    const url=`https://quranenc.com/api/v1/translation/aya/${encodeURIComponent(sourceKey)}/${s}/${a}`;
    const res=await fetchWithTimeout(url,{cache:'force-cache'},12000);if(!res.ok)throw new Error(`HTTP ${res.status}`);
    const data=await res.json();
    const row=(data&&typeof data==='object')?(data.result||data.data||data):data;
    const first=Array.isArray(row)?row[0]:row;
    const value=extractOnlineText(first);if(!value)throw new Error('لا يوجد نص لهذه الآية في المصدر');
    const result={text:value,footnotes:first?.footnotes||''};quranEncAyahCache.set(cacheKey,result);idbTextCachePut(cacheKey,result).catch(()=>{});return result;
  })();
  quranEncPendingCache.set(cacheKey,pending);
  try{return await pending;}finally{quranEncPendingCache.delete(cacheKey);}
}
function prefetchAyahReferences(s,a){
  // أعطِ أولوية للميسر ومعاني الكلمات، ثم حمّل باقي المصادر بعد لحظة قصيرة حتى لا تزاحم المصدر الظاهر.
  Promise.allSettled([fetchQuranEncAyah(QURANENC_MUYASSAR_KEY,s,a),fetchQuranEncAyah(QURANENC_WORD_MEANINGS_KEY,s,a)]).catch(()=>{});
  setTimeout(()=>Promise.allSettled([...ONLINE_TAFSIRS.map(x=>fetchOnlineTafsir(x.slug,s,a)),...ONLINE_IRAB.map(x=>fetchOnlineTafsir(x.slug,s,a))]).catch(()=>{}),300);
}
function bindQuranEncLiveDetails(){
  $$('[data-quranenc-live]',sheetBody).forEach(d=>{
    const load=async()=>{if(d.dataset.loaded==='1')return;const box=$('.accordion-content',d);box.innerHTML='<div class="panel-loading">جارٍ تحميل النص من QuranEnc…</div>';try{const rec=await fetchQuranEncAyah(d.dataset.quranencLive,+d.dataset.s,+d.dataset.a);box.innerHTML=renderReferenceTafsir(rec.text,+d.dataset.s,+d.dataset.a);d.dataset.loaded='1';}catch{box.innerHTML='<div class="empty compact">تعذر تحميل هذا المصدر الآن.</div>';}};
    d.addEventListener('toggle',()=>{if(d.open)load()});if(d.open)load();
  });
}
function renderWordPairs(pairs=[]){return `<div class="verified-word-list">${pairs.map(p=>`<div class="word-pair"><b>${esc(p.word)}</b><span>${esc(p.meaning)}</span></div>`).join('')}</div>`;}
function bindQuranEncWordDetails(){
  $$('[data-quranenc-word]',sheetBody).forEach(d=>d.addEventListener('toggle',async()=>{
    if(!d.open||d.dataset.loaded==='1')return;const box=$('.accordion-content',d);box.innerHTML='<div class="panel-loading">جارٍ تحميل معاني الكلمات الصعبة…</div>';
    try{const rec=await fetchQuranEncAyah(d.dataset.quranencWord,+d.dataset.s,+d.dataset.a);const pairs=extractWordMeaningPairs(rec.text);box.innerHTML=pairs.length?renderWordPairs(pairs):'<div class="empty compact">لا توجد كلمة غريبة مسجلة لهذه الآية في المصدر.</div>';d.dataset.loaded='1';}
    catch{box.innerHTML='<div class="empty compact">تعذر تحميل معاني الكلمات من المصدر الآن.</div>';}
  }));
}
function bindOnlineTafsirDetails(){
  $$('[data-online-tafsir]',sheetBody).forEach(d=>d.addEventListener('toggle',async()=>{
    if(!d.open||d.dataset.loaded==='1')return;const box=$('.accordion-content',d);box.innerHTML='<div class="panel-loading">جارٍ تحميل التفسير…</div>';
    try{const text=await fetchOnlineTafsir(d.dataset.onlineTafsir,+d.dataset.s,+d.dataset.a);box.innerHTML=renderReferenceTafsir(text,+d.dataset.s,+d.dataset.a);d.dataset.loaded='1';}
    catch{d.remove();}
  }));
}

const TAJWEED_RULES={
  h:{name:'همزة الوصل',reason:'تُثبت عند الابتداء وتسقط عند وصلها بما قبلها.'},
  s:{name:'حرف غير منطوق',reason:'علامة على حرف لا يُنطق في هذا الموضع بحسب الرسم والأداء.'},
  l:{name:'لام شمسية',reason:'لام (الـ) جاء بعدها حرف شمسي؛ فتُدغم اللام في الحرف التالي.'},
  n:{name:'مد طبيعي',reason:'حرف مد لم يتبعه همز أو سكون لازم؛ يُمد حركتين.'},
  p:{name:'مد جائز منفصل',reason:'حرف المد في آخر كلمة والهمز في أول الكلمة التالية؛ يجوز مده بالمقدار المعتمد في القراءة.'},
  m:{name:'مد لازم',reason:'جاء بعد حرف المد سكون لازم؛ يُمد ست حركات.'},
  q:{name:'قلقلة',reason:'حرف من حروف «قطب جد» ساكن؛ يُسمع له ارتداد صوت خفيف من غير حركة.'},
  o:{name:'مد واجب متصل',reason:'جاء الهمز بعد حرف المد في الكلمة نفسها؛ يُمد بالمقدار المعتمد في رواية حفص.'},
  c:{name:'إخفاء شفوي',reason:'ميم ساكنة جاء بعدها باء؛ تُخفى الميم مع الغنة.'},
  f:{name:'إخفاء حقيقي',reason:'نون ساكنة أو تنوين جاء بعده حرف من حروف الإخفاء؛ يُخفى الصوت مع الغنة.'},
  w:{name:'إدغام شفوي',reason:'ميم ساكنة جاء بعدها ميم؛ تُدغم الأولى في الثانية مع الغنة.'},
  i:{name:'إقلاب',reason:'نون ساكنة أو تنوين جاء بعده باء؛ تُقلب ميمًا مخفاة مع الغنة.'},
  a:{name:'إدغام بغنة',reason:'نون ساكنة أو تنوين جاء بعده أحد حروف «ينمو»؛ يُدغم مع الغنة.'},
  u:{name:'إدغام بغير غنة',reason:'نون ساكنة أو تنوين جاء بعده لام أو راء؛ يُدغم من غير غنة.'},
  d:{name:'إدغام متجانسين',reason:'التقى حرفان متحدا المخرج مختلفا الصفة على وجه الإدغام في هذا الموضع.'},
  b:{name:'إدغام متقاربين',reason:'التقى حرفان متقاربا المخرج أو الصفة على وجه الإدغام في هذا الموضع.'},
  g:{name:'غنة',reason:'نون أو ميم مشددة؛ تُقرأ بغنة مقدارها حركتان.'}
};
function tajweedMarkup(raw=''){
  const used=new Set();
  const html=esc(raw).replace(/\[([a-z])(?::\d+)?\[([^\]]+)\]/gi,(m,code,chars)=>{code=code.toLowerCase();used.add(code);return `<mark class="tajweed-code tajweed-${code}" title="${esc(TAJWEED_RULES[code]?.name||'حكم تجويد')}">${chars}</mark>`;});
  const legend=[...used].filter(c=>TAJWEED_RULES[c]).map(c=>`<li><i class="tajweed-dot tajweed-${c}"></i><span><b>${TAJWEED_RULES[c].name}</b><small>${TAJWEED_RULES[c].reason}</small></span></li>`).join('');
  return `<div class="tajweed-ayah-text" translate="no">${html}</div>${legend?`<ul class="tajweed-legend">${legend}</ul>`:''}`;
}
async function fetchTajweed(s,a){const key=refKey(s,a);if(tajweedCache.has(key))return tajweedCache.get(key);const res=await fetchWithTimeout(`https://api.alquran.cloud/v1/ayah/${s}:${a}/quran-tajweed`,{cache:'force-cache'});if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();const text=data?.data?.text||data?.data?.ayahs?.[0]?.text||'';if(!text)throw new Error('لا توجد بيانات تجويد');tajweedCache.set(key,text);return text;}
async function fetchTajweedPage(page){if(tajweedPageCache.has(page))return tajweedPageCache.get(page);const res=await fetchWithTimeout(`https://api.alquran.cloud/v1/page/${page}/quran-tajweed`,{cache:'force-cache'},18000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();const rows=data?.data?.ayahs||[];const map=new Map(rows.map(x=>[refKey(x.surah?.number,x.numberInSurah),x.text]));tajweedPageCache.set(page,map);return map;}
function tajweedInline(raw=''){return esc(raw).replace(/\[([a-z])(?::\d+)?\[([^\]]+)\]/gi,(m,code,chars)=>`<mark class="tajweed-code tajweed-${code.toLowerCase()}">${chars}</mark>`);}
async function applyReaderTajweed(pages){
  try{for(const page of pages){const map=await fetchTajweedPage(page);if(currentView!=='reader')return;for(const [key,raw] of map){const node=$(`[data-tajweed-ref="${key}"]`,view);if(!node||!raw)continue;const [s,a]=key.split(':').map(Number);if(a===1&&s!==1&&s!==9){const probe=document.createElement('span');probe.innerHTML=tajweedInline(raw);const plain=probe.textContent||'';if(normalizeArabic(plain).startsWith(normalizeArabic('بسم الله الرحمن الرحيم')))continue;}node.innerHTML=tajweedInline(raw);}}}
  catch{showToast('تعذر تحميل ألوان التجويد؛ سيبقى النص العثماني ظاهرًا.');}
}
function stripTajweedMarkup(raw=''){return String(raw||'').replace(/\[([a-z])(?::\d+)?\[([^\]]+)\]/gi,'$2');}
function tajweedOccurrences(raw='',s,a){
  const out=[],seen=new Set(),re=/\[([a-z])(?::\d+)?\[([^\]]+)\]/gi;let m;
  while((m=re.exec(String(raw||'')))){const code=m[1].toLowerCase(),rule=TAJWEED_RULES[code];if(!rule)continue;const prefix=stripTajweedMarkup(String(raw).slice(0,m.index)),plain=stripTajweedMarkup(raw),pos=prefix.length;let ws=plain.lastIndexOf(' ',Math.max(0,pos-1))+1,we=plain.indexOf(' ',pos+m[2].length);if(we<0)we=plain.length;let spot=plain.slice(ws,we).trim()||m[2].trim();if(spot.length>42)spot=m[2].trim();const key=`${a}|${code}|${spot}`;if(seen.has(key))continue;seen.add(key);out.push({s,a,code,spot,name:rule.name,reason:rule.reason});}
  return out;
}
function bindPageTajweedPanels(){
  $$('[data-page-tajweed]',view).forEach(d=>d.addEventListener('toggle',async()=>{
    if(!d.open||d.dataset.loaded==='1')return;const page=+d.dataset.pageTajweed,box=$('.page-tajweed-content',d);box.innerHTML='<div class="panel-loading">جارٍ تحليل أحكام الصفحة من بيانات التجويد المعلّمة…</div>';
    try{const map=await fetchTajweedPage(page),items=[];for(const x of ayahsForPage(page)){const raw=map.get(refKey(x[1],x[2]));if(raw)items.push(...tajweedOccurrences(raw,x[1],x[2]));}box.innerHTML=items.length?`<div class="page-tajweed-note">يعرض هذا القسم الأحكام التي يعلّمها مصدر التجويد بالألوان، دون استنتاج أحكام غير معلّمة آليًا.</div><div class="page-tajweed-list">${items.map(it=>`<div class="page-tajweed-entry"><span class="tajweed-rule-name tajweed-${it.code}">${esc(it.name)}</span><button data-tajweed-ayah="${it.s}:${it.a}">الآية ${it.a}</button><b translate="no">${esc(it.spot)}</b><p>${esc(it.reason)}</p></div>`).join('')}</div>`:'<div class="empty compact">لا توجد أحكام ملوّنة مسجلة لهذه الصفحة من المصدر الحالي.</div>';d.dataset.loaded='1';$$('[data-tajweed-ayah]',box).forEach(b=>b.onclick=()=>{const [ss,aa]=b.dataset.tajweedAyah.split(':').map(Number);openAyahInfo(ss,aa)});}
    catch{box.innerHTML='<div class="empty compact">تعذر تحميل بيانات أحكام التجويد الآن.</div>';}
  }));
}
function bindTajweedDetails(){$$('[data-tajweed-s]',sheetBody).forEach(d=>d.addEventListener('toggle',async()=>{if(!d.open||d.dataset.loaded==='1')return;const box=$('.accordion-content',d);box.innerHTML='<div class="panel-loading">جارٍ تحميل أحكام التجويد…</div>';try{box.innerHTML=tajweedMarkup(await fetchTajweed(+d.dataset.tajweedS,+d.dataset.tajweedA));d.dataset.loaded='1';}catch{d.remove();}}));}

function extractWordMeaningPairs(text=''){
  const clean=cleanDisplayText(String(text||'').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/p\s*>/gi,'\n').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ')).replace(/\u00a0/g,' ').trim();if(!clean)return[];
  const rejected=/^(?:كما\s+قال|قال\s+تعالى|قال|في\s+قوله|في\s+قول|كان\s+النبي|ذكر\s+النبي|فوصمهم|المراد|التفسير|المصدر|المرجع|الآية)(?:\s|$)/;
  const lines=clean.split(/\r?\n+/).map(x=>x.replace(/^[-•*–—\s]+/,'').trim()).filter(Boolean),pairs=[],seen=new Set();
  for(const line of lines){const m=line.match(/^([\u0621-\u064A\u0670\u0671\u064B-\u065F۞۩ـ ]{2,55})\s*[:：]\s*(.{1,260})$/);if(!m)continue;const word=m[1].trim(),meaning=m[2].trim();const tokens=word.split(/\s+/).filter(Boolean);if(!word||!meaning||tokens.length>5||rejected.test(normalizeArabic(word))||/[.!؟؛{}]/.test(word))continue;const k=normalizeArabic(word)+'|'+normalizeArabic(meaning);if(seen.has(k))continue;seen.add(k);pairs.push({word,meaning});}
  return pairs.slice(0,10);
}
async function loadPageWordMeanings(pages){
  const box=$('#pageWordMeanings',view);if(!box)return;
  const rows=pages.flatMap(p=>ayahsForPage(p).map(x=>({page:p,s:x[1],a:x[2]})));const wordModules=(await idbGetModules()).filter(m=>m.id==='word_meanings'||(/معاني الكلمات/.test(m.title||'')&&m.type==='language'));
  const entries=(await Promise.all(rows.map(async row=>{let text='';for(const mod of wordModules){const rec=mod.records?.[refKey(row.s,row.a)];text=rec&&(rec.content||rec.translation||'');if(text)break;}if(!text){try{text=(await fetchQuranEncAyah(QURANENC_WORD_MEANINGS_KEY,row.s,row.a)).text;}catch{}}const pairs=extractWordMeaningPairs(text);return pairs.length?{...row,pairs}:null;}))).filter(Boolean);
  if(!box.isConnected)return;if(!entries.length){box.innerHTML='<div class="empty compact">لا توجد كلمات غريبة مسجلة لهذه الصفحة في مصدر «السراج في بيان غريب القرآن».</div>';return;}
  let currentPage=0;box.innerHTML=entries.map(e=>`${e.page!==currentPage?(currentPage=e.page,`<h4 class="page-words-page">الصفحة ${e.page}</h4>`):''}<section class="page-word-entry"><button data-word-ayah="${e.s}:${e.a}">الآية ${e.a}</button><div class="word-pair-list">${e.pairs.map(p=>`<div class="word-pair"><b>${esc(p.word)}</b><span>${esc(p.meaning)}</span></div>`).join('')}</div></section>`).join('');
  $$('[data-word-ayah]',box).forEach(b=>b.onclick=()=>{const [ss,aa]=b.dataset.wordAyah.split(':').map(Number);openAyahInfo(ss,aa)});
}


function openWordInfo(word,s,a){
  const n=normalizeArabic(word);if(!n)return;let occurrences=wordCache.get(n);
  if(!occurrences){occurrences=[];for(const x of Q.ayahs){const tokens=normalizeArabic(x[3]).split(' ');if(tokens.includes(n))occurrences.push(x);}wordCache.set(n,occurrences);}
  const examples=occurrences.slice(0,25).map(x=>`<article class="result-card" data-word-ref="${x[1]}:${x[2]}"><div class="result-head"><span>سورة ${esc(surahMap.get(x[1]).name)}</span><span>${x[1]}:${x[2]}</span></div><div class="result-text">${esc(x[3])}</div></article>`).join('');
  openSheet(word,`وردت بصورتها المعيارية في ${occurrences.length} آية`,`<div class="word-title">${esc(word)}</div><div class="stat-grid"><div class="stat"><b>${occurrences.length}</b><span>آية</span></div><div class="stat"><b>${esc(n)}</b><span>الصيغة البحثية</span></div><div class="stat"><b>—</b><span>الجذر يحتاج وحدة صرف</span></div></div><div class="notice">المعنى والجذر والإعراب والصرف لا تُستنتج تلقائيًا؛ تظهر فقط بعد تثبيت وحدة لغوية موثقة.</div><h3>مواضع الكلمة</h3><div class="result-list">${examples||'<p class="muted">لا توجد نتائج.</p>'}</div>`);
  $$('[data-word-ref]',sheetBody).forEach(c=>c.onclick=()=>{const [ss,aa]=c.dataset.wordRef.split(':').map(Number);closeSheet();openReader(ss,aa)});
}

function renderSearch(){
  setTitles('البحث الشامل','البحث في جميع سور القرآن');
  view.innerHTML=`<div class="section-title"><div><h2>البحث في القرآن</h2><p>اكتب كلمة أو جملة، وستظهر جميع الآيات المطابقة مع اسم السورة ورقمها وتظليل العبارة.</p></div></div><div class="searchbar"><input id="globalSearch" class="input" placeholder="مثال: الرحمن أو إن الله" value="${esc(currentParams.q||'')}" autocomplete="off"><button id="searchBtn" class="btn btn-primary">بحث</button></div><div id="searchStats"></div><div id="searchResults" class="result-list"><div class="empty"><span class="big">⌕</span>اكتب كلمة أو جملة للبحث في جميع السور.</div></div>`;
  $('#searchBtn').onclick=doSearch;$('#globalSearch').onkeydown=e=>{if(e.key==='Enter')doSearch()};if(currentParams.q)setTimeout(doSearch,0);
}
let searchIndexCache=null;
function getSearchIndex(){
  if(!searchIndexCache)searchIndexCache=Q.ayahs.map(x=>({x,n:normalizeArabic(displayAyahText(x[1],x[2],x[3]))}));
  return searchIndexCache;
}
async function doSearch(){
  const input=$('#globalSearch').value.trim();
  if(!input){showToast('اكتب كلمة أو جملة');return;}
  const n=normalizeArabic(input),results=[];
  if(!n){showToast('اكتب كلمة عربية أو مرجع آية');return;}
  const refMatch=input.match(/^\s*(\d{1,3})\s*[:/\-]\s*(\d{1,3})\s*$/);
  if(refMatch){
    const x=ayahByRef.get(`${+refMatch[1]}:${+refMatch[2]}`);
    if(x)results.push({s:x[1],a:x[2],text:displayAyahText(x[1],x[2],x[3])});
  }else{
    for(const row of getSearchIndex())if(row.n.includes(n)){const x=row.x;results.push({s:x[1],a:x[2],text:displayAyahText(x[1],x[2],x[3])});}
  }
  $('#searchStats').innerHTML=`<p class="muted">${results.length} نتيجة في ${new Set(results.map(r=>r.s)).size} سورة</p>`;
  $('#searchResults').innerHTML=results.length?results.map((r,i)=>`<article class="result-card" data-result-index="${i}"><div class="result-head"><span>سورة ${esc(surahMap.get(r.s).name)} (${r.s})</span><span>الآية ${r.a} — الصفحة ${pageForRef(r.s,r.a)}</span></div><div class="result-text">${highlightNormalized(r.text,input)}</div></article>`).join(''):'<div class="empty"><span class="big">∅</span>لا توجد آية مطابقة.</div>';
  $$('[data-result-index]',view).forEach(c=>c.onclick=()=>{const r=results[+c.dataset.resultIndex];openReader(r.s,r.a)});
}
function applyMappedSearchRule(data,pattern,replacement){
  const {normalized,map}=data;let out='',outMap=[],last=0,match;pattern.lastIndex=0;
  while((match=pattern.exec(normalized))){
    const start=match.index,end=start+match[0].length;
    out+=normalized.slice(last,start);outMap.push(...map.slice(last,start));
    const sourceMap=map.slice(start,end);const sourceLen=Math.max(1,sourceMap.length);const rep=String(replacement);
    out+=rep;
    for(let i=0;i<rep.length;i++){const sourcePos=rep.length<=1?0:Math.round(i*(sourceLen-1)/(rep.length-1));outMap.push(sourceMap[Math.min(sourceLen-1,sourcePos)]??map[start]??0);}
    last=end;if(match[0].length===0)pattern.lastIndex++;
  }
  out+=normalized.slice(last);outMap.push(...map.slice(last));return {normalized:out,map:outMap};
}
function normalizeWithMap(text=''){
  let normalized='',map=[];
  for(let i=0;i<text.length;i++){
    if(/[\u2000-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/.test(text[i]))continue;
    let piece=text[i].normalize('NFKD')
      .replace(/\u0670/g,'ا')
      .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g,'')
      .replace(/[\u2000-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'')
      .replace(/[ٱأإآٲٳٵ]/g,'ا').replace(/[ىيیۍېے]/g,'ي')
      .replace(/[ؤ]/g,'و').replace(/[ئ]/g,'ي').replace(/[ةۀە]/g,'ه').replace(/[كک]/g,'ك')
      .replace(/ء/g,'').replace(/[ـ۞۩ࣰࣱࣲۖۗۘۙۚۛۜ۟۠ۡۢۤۥۦ]/g,'')
      .replace(/[^\u0622-\u063A\u0641-\u064A0-9\s:]/g,' ');
    if(/\s/.test(piece))piece=' ';
    for(const ch of piece){if(ch===' '&&normalized.endsWith(' '))continue;normalized+=ch;map.push(i);}
  }
  if(normalized.startsWith(' ')){normalized=normalized.slice(1);map=map.slice(1);}
  if(normalized.endsWith(' ')){normalized=normalized.slice(0,-1);map=map.slice(0,-1);}
  let data={normalized:normalized.toLowerCase(),map};
  for(const [pattern,replacement] of SEARCH_CANON_RULES)data=applyMappedSearchRule(data,pattern,replacement);
  return data;
}
function highlightNormalized(text,q){
  const query=normalizeArabic(q);if(!query)return esc(text);const {normalized,map}=normalizeWithMap(text);const ranges=[];let pos=0;
  while((pos=normalized.indexOf(query,pos))!==-1){const start=map[pos];let end=(map[pos+query.length-1]??start)+1;while(end<text.length&&/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/.test(text[end]))end++;ranges.push([start,end]);pos+=Math.max(1,query.length);}
  if(!ranges.length)return esc(text);let out='',cursor=0;for(const [start,end] of ranges){out+=esc(text.slice(cursor,start))+`<span class="mark">${esc(text.slice(start,end))}</span>`;cursor=end;}return out+esc(text.slice(cursor));
}

function renderBookmarks(){
  setTitles('المحفوظات','الآيات المحفوظة على هذا الجهاز');
  const refs=[...new Set(state.bookmarks)];
  view.innerHTML=`<div class="section-title"><div><h2>المحفوظات</h2><p>آياتك المحفوظة محليًا على هذا الجهاز.</p></div><button class="btn btn-surface" id="exportUserData">تصدير</button></div><div id="bmList" class="result-list"></div>`;
  $('#bmList').innerHTML=refs.length?refs.map(k=>{const x=ayahByRef.get(k);if(!x)return'';return `<article class="result-card" data-bm-ref="${k}"><div class="result-head"><span>سورة ${esc(surahMap.get(x[1]).name)} (${x[1]})</span><span>الآية ${x[2]} — الصفحة ${pageForRef(x[1],x[2])}</span></div><div class="result-text">${esc(x[3])}</div></article>`}).join(''):'<div class="empty"><span class="big">♡</span>لا توجد آيات محفوظة.</div>';
  $$('[data-bm-ref]',view).forEach(c=>c.onclick=()=>{const [s,a]=c.dataset.bmRef.split(':').map(Number);openReader(s,a)});
  $('#exportUserData').onclick=()=>downloadJson('aljame-bookmarks.json',{bookmarks:state.bookmarks,lastRead:state.lastRead,history:state.history});
}

async function renderLibrary(){
  setTitles('المكتبة وإدارة المصادر','داخل الإعدادات');installedModules=await idbGetModules();const installedMap=new Map(installedModules.map(m=>[m.id,m]));
  view.innerHTML=`<div class="section-title"><div><h2>المكتبة</h2><p>النص القرآني أساسي؛ باقي المحتوى يُثبت كوحدات موثقة مستقلة.</p></div><div class="module-actions"><button class="btn btn-primary" id="installVerifiedBtn">تثبيت المصادر المتاحة</button><button class="btn btn-surface" id="importModuleBtn">استيراد JSON</button></div></div><div class="notice">لن يُستورد أي ملف بلا معرف ومصدر وإصدار وترخيص. يمكن تنزيل محتوى QuranEnc وإعادة نشره بشروطه، ومنها عدم تعديل المحتوى وذكر المصدر والإصدار.</div><div class="library-grid">${CATALOG.filter(m=>m.quranEncKey||installedMap.has(m.id)).map(m=>moduleCard(m,installedMap.get(m.id))).join('')}</div><div class="section-title"><div><h2>وحدات أخرى مثبتة</h2><p>ملفات استوردها المستخدم وليست ضمن الفهرس الأساسي.</p></div></div><div class="library-grid">${installedModules.filter(m=>!CATALOG.some(c=>c.id===m.id)).map(m=>moduleCard(m,m)).join('')||'<div class="empty">لا توجد وحدات إضافية.</div>'}</div>`;
  $('#importModuleBtn').onclick=()=>$('#moduleFile').click();
  $('#installVerifiedBtn').onclick=syncAllVerified;
  $$('[data-sync-module]',view).forEach(b=>b.onclick=()=>syncQuranEncPreset(b.dataset.syncModule));
  $$('[data-delete-module]',view).forEach(b=>b.onclick=()=>deleteModule(b.dataset.deleteModule));
  $$('[data-module-info]',view).forEach(b=>b.onclick=()=>showModuleInfo(b.dataset.moduleInfo));
}
function moduleCard(cat,installed){const status=installed?'<span class="chip ok">مثبت</span>':cat.quranEncKey?'<span class="chip warn">متاح للجلب</span>':'<span class="chip bad">مراجعة مصدر/ترخيص</span>';return `<article class="card module-card"><div class="module-head"><span class="module-icon">${iconFor(cat.type)}</span><div><h3>${esc(cat.title)}</h3><p>${esc(cat.author||'')}</p></div></div><div class="module-meta">${status}<span class="chip">${esc(cat.type)}</span>${installed?`<span class="chip">${Object.keys(installed.records||{}).length} سجل</span>`:''}</div><p>${esc(installed?.source||cat.source||'')}</p><div class="module-actions">${!installed&&cat.quranEncKey?`<button class="btn btn-primary" data-sync-module="${cat.id}">جلب وتثبيت</button>`:''}${installed?`<button class="btn btn-surface" data-module-info="${cat.id}">المعلومات</button><button class="btn btn-danger" data-delete-module="${cat.id}">حذف</button>`:'<button class="btn btn-surface" data-module-info="'+cat.id+'">التفاصيل</button>'}</div></article>`}
async function showModuleInfo(id){const mod=(await idbGetModule(id))||CATALOG.find(x=>x.id===id);if(!mod)return;openSheet(mod.title,'بيانات الوحدة',`<div class="table-wrap"><table class="table"><tr><th>المعرف</th><td>${esc(mod.id)}</td></tr><tr><th>النوع</th><td>${esc(mod.type)}</td></tr><tr><th>المؤلف/الجهة</th><td>${esc(mod.author||'غير مذكور')}</td></tr><tr><th>المصدر</th><td>${esc(mod.source||'غير مذكور')}</td></tr><tr><th>الإصدار</th><td>${esc(mod.version||'غير مذكور')}</td></tr><tr><th>الترخيص</th><td>${esc(mod.license||'غير مذكور')}</td></tr><tr><th>السجلات</th><td>${Object.keys(mod.records||{}).length}</td></tr></table></div>`);}
async function deleteModule(id){if(!confirm('حذف الوحدة من هذا الجهاز؟'))return;await idbDeleteModule(id);installedModules=await idbGetModules();showToast('تم حذف الوحدة');renderCurrent();}

async function syncQuranEncPreset(id){const cat=CATALOG.find(x=>x.id===id);if(!cat?.quranEncKey)return;await syncQuranEnc({id:cat.id,key:cat.quranEncKey,title:cat.title,type:cat.type,author:cat.author,version:cat.version});}
async function fetchQuranEncRecords(item,onProgress=()=>{},signal){
  const records={};let done=0;
  for(let start=1;start<=114;start+=4){
    if(signal?.aborted)throw new Error('تم الإلغاء');
    const nums=[start,start+1,start+2,start+3].filter(x=>x<=114);
    const batches=await Promise.all(nums.map(async s=>{const url=`https://quranenc.com/api/v1/translation/sura/${encodeURIComponent(item.key)}/${s}`;const res=await fetch(url,{signal});if(!res.ok)throw new Error(`HTTP ${res.status} — سورة ${s}`);const data=await res.json();return {s,data:Array.isArray(data)?data:(data.result||data.data||[])};}));
    for(const batch of batches){
      for(const r of batch.data){
        const s=+(r.sura||r.surah||batch.s),a=+(r.aya||r.ayah);
        if(s&&a)records[refKey(s,a)]={content:r.translation||r.text||'',footnotes:r.footnotes||'',sourceRecordId:`${s}:${a}`};
      }
      done++;onProgress(done,114,batch.s);
    }
  }
  if(Object.keys(records).length<100)throw new Error('عدد السجلات المستلمة غير كافٍ؛ لم تُثبت الوحدة.');
  return records;
}
function quranEncModule(item,records){return {id:item.id,title:item.title,type:item.type||'tafsir',author:item.author||'',source:'QuranEnc.com',sourceUrl:`https://quranenc.com/ar/browse/${item.key}`,version:item.version||'API',license:'إعادة النشر مسموحة بشرط عدم التعديل، وذكر QuranEnc.com والناشر ورقم الإصدار، والإبقاء على معلومات النسخة وتحديثها.',records,installedAt:new Date().toISOString(),formatVersion:1};}
async function syncQuranEnc(item){
  openSheet('جلب الوحدة',item.title,`<p>يتم تنزيل السور من QuranEnc ثم حفظها في IndexedDB للعمل دون اتصال.</p><div class="progress"><span id="syncBar"></span></div><p id="syncText">بدء الاتصال…</p><div id="syncLog" class="log"></div><button class="btn btn-danger" id="cancelSync">إلغاء</button>`);
  const controller=new AbortController();$('#cancelSync').onclick=()=>controller.abort();const log=m=>{const el=$('#syncLog');if(el){el.textContent+=m+'\n';el.scrollTop=el.scrollHeight;}};
  try{
    const records=await fetchQuranEncRecords(item,(done,total,s)=>{log(`OK surah ${s}`);const pct=Math.round(done/total*100);if($('#syncBar'))$('#syncBar').style.width=pct+'%';if($('#syncText'))$('#syncText').textContent=`${done}/${total} سورة — ${pct}%`;},controller.signal);
    await idbPutModule(quranEncModule(item,records));installedModules=await idbGetModules();log(`Installed ${Object.keys(records).length} records`);if($('#syncText'))$('#syncText').textContent=`اكتمل التثبيت: ${Object.keys(records).length} سجل`;showToast('تم تثبيت الوحدة');setTimeout(()=>{closeSheet();renderCurrent();},1000);
  }catch(err){log('ERROR: '+err.message);if($('#syncText'))$('#syncText').innerHTML=`<span class="danger">تعذر الجلب: ${esc(err.message)}</span>`;}
}
async function syncAllVerified(){
  const pending=VERIFIED_QURANENC.filter(x=>!installedModules.some(m=>m.id===x.id));
  if(!pending.length)return showToast('جميع المصادر المتاحة مثبتة بالفعل');
  if(!confirm(`سيتم تنزيل ${pending.length} مصادر وحفظها للعمل دون إنترنت. يلزم اتصال مستقر وقد تستغرق العملية عدة دقائق. متابعة؟`))return;
  openSheet('تثبيت المصادر الموثقة',`${pending.length} وحدات من QuranEnc`,`<div class="progress"><span id="syncBar"></span></div><p id="syncText">الاستعداد…</p><div id="syncLog" class="log"></div><button class="btn btn-danger" id="cancelSync">إلغاء</button>`);
  const controller=new AbortController();$('#cancelSync').onclick=()=>controller.abort();const totalSteps=pending.length*114;let completed=0;const log=m=>{const el=$('#syncLog');if(el){el.textContent+=m+'\n';el.scrollTop=el.scrollHeight;}};
  try{
    for(let i=0;i<pending.length;i++){
      const item=pending[i];if(controller.signal.aborted)throw new Error('تم الإلغاء');
      if($('#syncText'))$('#syncText').textContent=`${i+1}/${pending.length}: ${item.title}`;log(`START ${item.title}`);
      const records=await fetchQuranEncRecords({id:item.id,key:item.quranEncKey,title:item.title,type:item.type,author:item.author,version:item.version},(done,total,s)=>{const pct=Math.round((completed+done)/totalSteps*100);if($('#syncBar'))$('#syncBar').style.width=pct+'%';if(done%10===0||done===114)log(`${item.title}: ${done}/114`);},controller.signal);
      await idbPutModule(quranEncModule({id:item.id,key:item.quranEncKey,title:item.title,type:item.type,author:item.author,version:item.version},records));completed+=114;log(`DONE ${item.title}: ${Object.keys(records).length} سجل`);
    }
    installedModules=await idbGetModules();if($('#syncText'))$('#syncText').textContent=`اكتمل تثبيت ${pending.length} وحدات`;if($('#syncBar'))$('#syncBar').style.width='100%';showToast('اكتمل تثبيت المصادر الموثقة');setTimeout(()=>{closeSheet();renderCurrent();},1200);
  }catch(err){log('ERROR: '+err.message);if($('#syncText'))$('#syncText').innerHTML=`<span class="danger">توقفت العملية: ${esc(err.message)}</span>`;}
}

async function renderCompare(){
  setTitles('مقارنة التفاسير','عرض متزامن للمصادر المثبتة');const mods=(await idbGetModules()).filter(m=>m.type==='tafsir'||m.type==='translation');
  if(mods.length<2){view.innerHTML=`<div class="empty"><span class="big">⇄</span><h2>تحتاج إلى وحدتين على الأقل</h2><p>ثبّت تفسيرين أو ترجمتين من المكتبة ثم ارجع للمقارنة.</p><button class="btn btn-primary" data-nav="settings">فتح الإعدادات</button></div>`;return;}
  view.innerHTML=`<div class="card"><div class="settings-grid"><div class="form-row"><label>السورة</label><select id="cmpSurah" class="select">${Q.surahs.map(s=>`<option value="${s.id}">${s.id}. ${esc(s.name)}</option>`).join('')}</select></div><div class="form-row"><label>الآية</label><input id="cmpAyah" class="input" type="number" min="1" value="1"></div><div class="form-row"><label>المصدر الأول</label><select id="cmpOne" class="select">${mods.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></div><div class="form-row"><label>المصدر الثاني</label><select id="cmpTwo" class="select">${mods.map((m,i)=>`<option value="${m.id}" ${i===1?'selected':''}>${esc(m.title)}</option>`).join('')}</select></div></div><button id="runCompare" class="btn btn-primary">عرض المقارنة</button></div><div id="compareOut" class="settings-grid" style="margin-top:14px"></div>`;
  $('#runCompare').onclick=()=>{const s=+$('#cmpSurah').value,a=+$('#cmpAyah').value,k=refKey(s,a),m1=mods.find(m=>m.id===$('#cmpOne').value),m2=mods.find(m=>m.id===$('#cmpTwo').value);const ay=ayahByRef.get(k);$('#compareOut').innerHTML=`<article class="card" style="grid-column:1/-1"><div class="result-text">${ay?esc(ay[3]):'مرجع غير صحيح'}</div></article>${[m1,m2].map(m=>`<article class="card"><h3>${esc(m.title)}</h3><div class="accordion-content">${safeRichText(m.records?.[k]?.content||'لا يوجد سجل موثق لهذه الآية.')}${citationHtml(m,m.records?.[k]||{})}</div></article>`).join('')}`;};
}

function renderAudio(){
  setTitles('تعلّم القرآن','تشغيل متصل للسورة وتكرار الآية عند الحاجة');
  const activeReciters=RECITERS.filter(r=>r.available);let selected=activeReciters.find(r=>r.id===state.selectedReciter)||activeReciters[0];if(state.selectedReciter!==selected.id){state.selectedReciter=selected.id;saveState();}
  const sid=state.lastRead.surah||1,ayahs=ayahsBySurah.get(sid)||[],selectedAyah=Math.max(1,Math.min(ayahs.length,state.lastRead.ayah||1));
  const reciterOptions=activeReciters.map(r=>`<option value="${r.id}" ${r.id===selected.id?'selected':''}>${esc(r.name)}</option>`).join('');
  view.innerHTML=`<section class="learn-hero"><div><span class="home-eyebrow">استماع وتعلّم مع دعم التشغيل في الخلفية</span><h1>تعلّم القرآن</h1><p>اختر القارئ والرواية والسورة والآية، ثم شغّل الآية المحددة وكررها حسب حاجتك. يستمر الصوت أثناء التنقل داخل التطبيق وفي الخلفية حيث يسمح النظام.</p></div><div class="learn-hero-icon">${uiIcon('learn')}</div></section>
  <section class="learn-layout"><article class="card learning-player"><div class="learning-now"><span class="learning-icon">${uiIcon('quran')}</span><div><small>القارئ المختار</small><h3 id="selectedReciterName">${esc(selected.name)}</h3></div></div><div class="learning-controls four-controls"><div class="form-row"><label>القارئ / الرواية</label><select id="audioReciter" class="select">${reciterOptions}</select></div><div class="form-row"><label>السورة</label><select id="audioSurah" class="select">${Q.surahs.map(s=>`<option value="${s.id}" ${s.id===sid?'selected':''} ${reciterHasSurah(selected,s.id)?'':'disabled'}>${s.id}. ${esc(s.name)}${reciterHasSurah(selected,s.id)?'':' — غير متاحة'}</option>`).join('')}</select></div><div class="form-row"><label>الآية</label><div class="ayah-select-group"><select id="audioAyah" class="select">${renderAudioAyahOptions(ayahs,selectedAyah)}</select><button type="button" id="playFullSurah" class="btn btn-surface full-surah-btn">${uiIcon('quran')} سماع السورة كاملة</button></div></div><div class="form-row"><label>عدد التكرار</label><select id="audioRepeat" class="select"><option value="1">مرة واحدة</option><option value="3">3 مرات</option><option value="5">5 مرات</option><option value="10">10 مرات</option></select></div></div><div class="learning-actions"><button id="prevAudioAyah" class="btn btn-surface">الآية السابقة</button><button id="playCurrentAudio" class="btn btn-primary">${uiIcon('learn')} تشغيل من الآية المحددة</button><button id="nextAudioAyah" class="btn btn-surface">الآية التالية</button></div><div class="learning-ayahs" id="learningAyahs">${renderLearningAyahs(sid,ayahs)}</div></article>
  </section>`;
  $('#audioReciter').onchange=e=>{const r=activeReciters.find(x=>x.id===e.target.value);if(!r)return;state.selectedReciter=r.id;if(!reciterHasSurah(r,state.lastRead.surah))state.lastRead={surah:r.availableSurahs?.[0]||1,ayah:1};saveState();renderCurrent();};
  $('#audioSurah').onchange=e=>{state.lastRead={surah:+e.target.value,ayah:1};saveState();renderCurrent();};$('#audioAyah').onchange=e=>{const aa=+e.target.value||1;state.lastRead={surah:sid,ayah:aa};saveState();updateLearningHighlight(sid,aa);};
  $$('[data-learn-ayah]',view).forEach(row=>row.onclick=()=>{const [ss,aa]=row.dataset.learnAyah.split(':').map(Number);state.lastRead={surah:ss,ayah:aa};saveState();const picker=$('#audioAyah');if(picker)picker.value=String(aa);playAyah(ss,aa,{repeat:+$('#audioRepeat').value||1});});
  const current=()=>{const ss=+$('#audioSurah').value,aa=+$('#audioAyah').value||1;return {s:ss,a:Math.max(1,Math.min(surahMap.get(ss).ayahCount,aa))};};$('#playCurrentAudio').onclick=()=>{const x=current();playAyah(x.s,x.a,{repeat:+$('#audioRepeat').value||1})};$('#playFullSurah').onclick=()=>{const x=current();const repeat=$('#audioRepeat');if(repeat)repeat.value='1';const picker=$('#audioAyah');if(picker)picker.value='1';state.lastRead={surah:x.s,ayah:1};saveState();playAyah(x.s,1,{repeat:1,fullSurah:true});};$('#prevAudioAyah').onclick=()=>{const x=current(),aa=Math.max(1,x.a-1);$('#audioAyah').value=String(aa);playAyah(x.s,aa,{repeat:+$('#audioRepeat').value||1})};$('#nextAudioAyah').onclick=()=>{const x=current(),aa=Math.min(surahMap.get(x.s).ayahCount,x.a+1);$('#audioAyah').value=String(aa);playAyah(x.s,aa,{repeat:+$('#audioRepeat').value||1})};updateLearningHighlight(sid,selectedAyah,false);if(selected.source==='mp3quran_timed')prepareTimedReciter(selected,sid).catch(()=>{});if(['mp3quran_segment','mp3quran_dynamic','archive_segment'].includes(selected.source))warmSegmentReciter(selected,sid).catch(()=>{});
}

function renderAudioAyahOptions(rows,selected){return rows.map(x=>{const full=displayAyahText(x[1],x[2],x[3]);const preview=String(full||'').replace(/\s+/g,' ').slice(0,46);return `<option value="${x[2]}" ${x[2]===selected?'selected':''}>الآية ${x[2]} — ${esc(preview)}${String(full||'').length>46?'…':''}</option>`;}).join('');}
function renderLearningAyahs(sid,rows){return rows.map(x=>`<button class="learning-ayah" data-learn-ayah="${sid}:${x[2]}"><span class="learning-ayah-number">الآية ${x[2]}</span><span class="learning-ayah-text" translate="no">${esc(displayAyahText(sid,x[2],x[3]))}</span><span class="learning-play">▶</span></button>`).join('');}
function updateLearningHighlight(s,a,scroll=true){if(currentView!=='audio')return;const picker=$('#audioAyah');if(picker&&+($('#audioSurah')?.value||0)===s)picker.value=String(a);$$('.learning-ayah',view).forEach(x=>x.classList.toggle('active',x.dataset.learnAyah===refKey(s,a)));const el=$(`[data-learn-ayah="${refKey(s,a)}"]`,view);if(el&&scroll)el.scrollIntoView({behavior:'smooth',block:'center'});}

async function loadMp3QuranReciters(){
  if(!mp3QuranRecitersPromise)mp3QuranRecitersPromise=fetchWithTimeout('https://www.mp3quran.net/api/v3/reciters?language=ar',{cache:'force-cache'},20000).then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json();}).then(d=>Array.isArray(d)?d:(d.reciters||d.data||[])).catch(e=>{mp3QuranRecitersPromise=null;throw e;});
  return mp3QuranRecitersPromise;
}
function arabicNameScore(a='',b=''){
  const na=normalizeArabic(a),nb=normalizeArabic(b);if(!na||!nb)return 0;
  const ca=na.replace(/\s+/g,''),cb=nb.replace(/\s+/g,'');if(ca===cb)return 1000;if(ca.includes(cb)||cb.includes(ca))return 820;
  const stop=new Set(['الشيخ','القارئ','محمد','بن','ابن']);
  const ta=na.split(' ').filter(x=>x&&!stop.has(x)),tb=nb.split(' ').filter(x=>x&&!stop.has(x));
  const A=new Set(ta),B=new Set(tb),hits=[...A].filter(x=>B.has(x)).length,den=Math.max(1,Math.max(A.size,B.size));
  let score=Math.round(700*hits/den);if(na.split(' ')[0]===nb.split(' ')[0])score+=35;if(hits>=2)score+=80;return score;
}
async function resolveDynamicReciter(r){
  if(r.source!=='mp3quran_dynamic'||r.baseUrl)return r;
  const rows=await loadMp3QuranReciters(),target=r.matchName||r.name;
  const ranked=rows.map(x=>({x,score:arabicNameScore(target,x.name||'')})).sort((a,b)=>b.score-a.score),rec=ranked[0]?.score>=300?ranked[0].x:null;
  if(!rec)throw new Error('تعذر العثور على القارئ في مصدر MP3Quran');
  const list=Array.isArray(rec.moshaf)?rec.moshaf:[],hint=normalizeArabic(r.moshafHint||'مرتل'),rw=normalizeArabic(r.matchRewaya||'');
  let choices=list.map(m=>({m,n:normalizeArabic(m.name||''),score:0}));
  for(const c of choices){if(hint&&c.n.includes(hint))c.score+=50;if(rw&&c.n.includes(rw))c.score+=30;if(c.n.includes('حفص'))c.score+=10;if(+c.m.surah_total===114)c.score+=10;}
  choices.sort((a,b)=>b.score-a.score);const chosen=choices[0]?.m;if(!chosen?.server)throw new Error('لا يوجد مصحف مرتل متاح لهذا القارئ');
  r.baseUrl=String(chosen.server).replace(/\/?$/,'/');r.availableSurahs=String(chosen.surah_list||'').split(',').map(Number).filter(n=>n>=1&&n<=114);r.moshafId=chosen.id;r.resolvedSourceName=chosen.name||'';
  return r;
}
function currentReciter(){return RECITERS.find(x=>x.id===state.selectedReciter&&x.available)||RECITERS.find(x=>x.available);}
function everyAyahUrl(r,s,a){return `https://www.everyayah.com/data/${r.folder}/${String(s).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`;}
function mp3QuranSurahUrl(r,s){return `${String(r.baseUrl||'').replace(/\/?$/,'/')}${String(s).padStart(3,'0')}.mp3`;}
function archiveDownloadUrl(identifier,name){const safe=String(name||'').split('/').map(encodeURIComponent).join('/');return `https://archive.org/download/${encodeURIComponent(identifier)}/${safe}`;}
function archiveFileSurahNumber(name=''){
  const base=String(name||'').split('/').pop();const m=base.match(/^\s*0*(\d{1,3})(?:\D|$)/);if(m&&+m[1]>=1&&+m[1]<=114)return +m[1];
  const n=normalizeArabic(base);const found=Q.surahs.slice().sort((a,b)=>normalizeArabic(b.name).length-normalizeArabic(a.name).length).find(x=>n.includes(normalizeArabic(x.name)));return found?.id||null;
}
async function loadArchiveAudioMap(r){
  const id=String(r.archiveIdentifier||'').trim();if(!id)return new Map();if(archiveAudioMapCache.has(id))return archiveAudioMapCache.get(id);
  const map=new Map();
  try{
    const res=await fetchWithTimeout(`https://archive.org/metadata/${encodeURIComponent(id)}`,{cache:'force-cache'},18000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json(),files=Array.isArray(data.files)?data.files:[];
    const candidates=files.filter(f=>/\.mp3(?:$|\?)/i.test(String(f.name||''))).map(f=>{const name=String(f.name||''),n=archiveFileSurahNumber(name);return n?{f,name,n,original:String(f.source||'').toLowerCase()==='original',size:+f.size||0}:null;}).filter(Boolean);
    candidates.sort((a,b)=>(b.original-a.original)||(b.size-a.size)||(a.name.length-b.name.length));for(const x of candidates)if(!map.has(x.n))map.set(x.n,archiveDownloadUrl(id,x.name));
  }catch(_){ }
  archiveAudioMapCache.set(id,map);return map;
}
async function loadArchiveAyahMap(r){
  const id=String(r.archiveIdentifier||'').trim();if(!id)throw new Error('مصدر التسجيل الآية بآية غير مضبوط');if(archiveAyahMapCache.has(id))return archiveAyahMapCache.get(id);
  const map=new Map();
  try{
    const res=await fetchWithTimeout(`https://archive.org/metadata/${encodeURIComponent(id)}`,{cache:'force-cache'},20000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json(),files=Array.isArray(data.files)?data.files:[];
    for(const f of files){const name=String(f.name||'');if(!/\.mp3$/i.test(name))continue;const base=name.split('/').pop();let m=base.match(/(?:^|\D)(\d{3})(\d{3})(?:\D|$)/);if(!m)m=base.match(/(?:^|\D)(\d{1,3})[-_ ](\d{1,3})(?:\D|$)/);if(!m)continue;const ss=+m[1],aa=+m[2];if(ss>=1&&ss<=114&&aa>=1&&(surahMap.get(ss)?.ayahCount||0)>=aa){const k=refKey(ss,aa);if(!map.has(k))map.set(k,archiveDownloadUrl(id,name));}}
  }catch(_){ }
  archiveAyahMapCache.set(id,map);return map;
}
async function archiveAyahUrl(r,s,a){const map=await loadArchiveAyahMap(r),k=refKey(s,a);return map.get(k)||archiveDownloadUrl(r.archiveIdentifier,`${String(s).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`);}
function archiveSurahNameVariants(s){
  const name=String(surahMap.get(+s)?.name||'').trim();const simple=name.replace(/[إأآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي');return [...new Set([name,simple].filter(Boolean))];
}
function archiveDirectCandidatesForId(r,s,identifier=r.archiveIdentifier){
  if(!identifier)return[];const n=String(+s).padStart(r.archivePad||3,'0'),prefix=String(r.archivePrefix??''),out=[];
  // الرقم وحده هو الأكثر ثباتًا في مجموعات Archive، ونجرّب أسماء السورة كبديل.
  out.push(archiveDownloadUrl(identifier,`${n}.mp3`));
  for(const name of archiveSurahNameVariants(s)){
    if(prefix){out.push(archiveDownloadUrl(identifier,`${n}${prefix} ${name}.mp3`));out.push(archiveDownloadUrl(identifier,`${n}${prefix}${name}.mp3`));}
    out.push(archiveDownloadUrl(identifier,`${n} ${name}.mp3`));out.push(archiveDownloadUrl(identifier,`${n}-${name}.mp3`));
  }
  return [...new Set(out)];
}
function archiveSearchScore(r,row){
  const title=normalizeArabic(row?.title||''),name=normalizeArabic(r.archiveSearchName||r.matchName||r.name||'');let score=0;
  const terms=name.split(' ').filter(x=>x.length>2);for(const t of terms)if(title.includes(t))score+=35;
  if(title.includes('الاذاع'))score+=90;if(title.includes('مرتل'))score+=50;if(title.includes('114'))score+=30;if(title.includes('سور'))score+=20;if(title.includes('مقسم'))score+=10;if(title.includes('مجود'))score-=45;return score;
}
async function discoverArchiveRadioIdentifiers(r){
  const key=r.id;if(archiveRadioSearchCache.has(key))return archiveRadioSearchCache.get(key);const name=String(r.archiveSearchName||r.matchName||'').trim();if(!name){archiveRadioSearchCache.set(key,[]);return[];}
  const queries=[`title:(\"${name}\") AND title:(الاذاعة) AND mediatype:(audio)`,`title:(\"${name}\") AND title:(مرتل) AND mediatype:(audio)`,`title:(\"${name}\") AND mediatype:(audio)`],rows=[];
  for(const q of queries){try{const url=`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl%5B%5D=identifier&fl%5B%5D=title&rows=30&page=1&output=json`;const res=await fetchWithTimeout(url,{cache:'force-cache'},18000);if(!res.ok)continue;const data=await res.json();rows.push(...(data?.response?.docs||[]));if(rows.length>=8)break;}catch(_){}}
  const seen=new Set(),ranked=rows.filter(x=>x?.identifier&&!seen.has(x.identifier)&&(seen.add(x.identifier),true)).map(x=>({...x,_score:archiveSearchScore(r,x)})).filter(x=>x._score>=70).sort((a,b)=>b._score-a._score).slice(0,8).map(x=>x.identifier);
  archiveRadioSearchCache.set(key,ranked);return ranked;
}
async function archiveSegmentCandidates(r,s){
  const urls=[];
  // المصدر الأساسي أولًا: إذا عثرت Metadata على ملف السورة الحقيقي لا ننتظر البحث العام.
  if(r.archiveIdentifier){
    if(r.archiveDirect){const direct=archiveDirectCandidatesForId(r,s,r.archiveIdentifier).filter(u=>!radioFailedSources.has(u));if(direct.length)return direct;}
    try{const map=await loadArchiveAudioMap(r),exact=map.get(+s);if(exact&&!radioFailedSources.has(exact))return [exact,...archiveDirectCandidatesForId(r,s,r.archiveIdentifier).filter(u=>u!==exact&&!radioFailedSources.has(u))];}catch(_){ }
    urls.push(...archiveDirectCandidatesForId(r,s,r.archiveIdentifier));
  }
  // إذا لم تنجح المجموعة الأساسية، ابحث تلقائيًا عن أرشيفات إذاعية أخرى لنفس القارئ.
  let discovered=[];try{discovered=await discoverArchiveRadioIdentifiers(r);}catch(_){ }
  for(const id of discovered){if(!id||id===r.archiveIdentifier)continue;try{const map=await loadArchiveAudioMap({...r,archiveIdentifier:id}),exact=map.get(+s);if(exact)urls.unshift(exact);}catch(_){ }urls.push(...archiveDirectCandidatesForId(r,s,id));}
  return [...new Set(urls)].filter(u=>u&&!radioFailedSources.has(u));
}
async function loadFirstPlayableAudio(el,candidates,timeoutMs=11000){
  let lastErr=null;for(const src of candidates){if(!src||radioFailedSources.has(src))continue;try{if(el.src!==src){el.src=src;el.load();}if(el.readyState<1)await waitForAudioMetadata(el,timeoutMs);if(Number.isFinite(el.duration)&&el.duration>0)return src;}catch(e){lastErr=e;radioFailedSources.add(src);}}
  throw lastErr||new Error('تعذر العثور على ملف MP3 صالح لهذه السورة من مصادر الإذاعة');
}
async function segmentAudioUrl(r,s){if(r.source==='archive_segment'){const list=await archiveSegmentCandidates(r,s);return list[0]||null;}if(r.source==='mp3quran_dynamic')await resolveDynamicReciter(r);return mp3QuranSurahUrl(r,s);}
function reciterHasSurah(r,s){return !Array.isArray(r?.availableSurahs)||r.availableSurahs.includes(+s);}
function mediaSessionUpdate(r,s,a=null){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:a?`سورة ${surahMap.get(s)?.name||s} — الآية ${a}`:`سورة ${surahMap.get(s)?.name||s}`,artist:r?.name||'الجامع لكلام الجامع',album:'القرآن الكريم',artwork:[{src:'assets/icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'assets/icons/icon-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState='playing';}catch(_){}}
function localAudioActive(){return !!(myAudioContext.id&&myAudio?.getAttribute('src'));}
function setupMediaSession(){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.setActionHandler('play',()=>localAudioActive()?toggleMyAudio(true):toggleAudio(true));navigator.mediaSession.setActionHandler('pause',()=>localAudioActive()?toggleMyAudio(false):toggleAudio(false));navigator.mediaSession.setActionHandler('stop',()=>localAudioActive()?stopMyAudio():stopAudio());navigator.mediaSession.setActionHandler('previoustrack',()=>{if(localAudioActive()||audioContext.generic)return;const s=audioContext.surah||1,a=Math.max(1,(audioContext.ayah||1)-1);playAyah(s,a,{repeat:1});});navigator.mediaSession.setActionHandler('nexttrack',()=>{if(localAudioActive()||audioContext.generic)return;const s=audioContext.surah||1,max=surahMap.get(s)?.ayahCount||1,a=Math.min(max,(audioContext.ayah||1)+1);playAyah(s,a,{repeat:1});});}catch(_){}}
async function loadMp3QuranTimingReads(){
  if(!mp3QuranTimingReadsCache.loaded){const res=await fetchWithTimeout('https://mp3quran.net/api/v3/ayat_timing/reads',{cache:'force-cache'},16000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();mp3QuranTimingReadsCache.rows=Array.isArray(data)?data:(data.reads||data.data||[]);mp3QuranTimingReadsCache.loaded=true;}
  return mp3QuranTimingReadsCache.rows;
}
function sameAudioFolder(a,b){try{const ua=new URL(a),ub=new URL(b),pa=ua.pathname.replace(/\/+$/,'/'),pb=ub.pathname.replace(/\/+$/,'/');return ua.host===ub.host&&(pa===pb||pa.startsWith(pb)||pb.startsWith(pa));}catch(_){return false;}}
function timingReadScore(reciter,row){
  const targetName=reciter.matchName||reciter.name,rowName=row.name||'',targetRewaya=normalizeArabic(reciter.matchRewaya||''),rowRewaya=normalizeArabic(row.rewaya||row.riwaya||'');
  const nameScore=arabicNameScore(targetName,rowName);if(nameScore<300)return -1;
  const sameRewaya=targetRewaya&&rowRewaya&&(rowRewaya.includes(targetRewaya)||targetRewaya.includes(rowRewaya));let score=(sameRewaya?100:60)+Math.min(40,Math.round(nameScore/25));
  if(reciter.baseUrl&&row.folder_url&&sameAudioFolder(reciter.baseUrl,row.folder_url))score+=50;return score;
}
async function getMp3QuranTimingRead(reciter,{allowSameReciterFallback=true}={}){
  const rows=await loadMp3QuranTimingReads();const ranked=rows.map(x=>({x,score:timingReadScore(reciter,x)})).filter(z=>z.score>=0).sort((a,b)=>b.score-a.score);if(!ranked.length)throw new Error('لا تتوفر توقيتات آية بآية لهذا القارئ من المصدر الحالي');const exactThreshold=reciter.timingRequiresFolderMatch?150:100;if(!allowSameReciterFallback&&ranked[0].score<exactThreshold)throw new Error('لا يتوفر Timing رسمي مطابق لنفس ملف هذه الرواية');return {...ranked[0].x,_timingScore:ranked[0].score};
}
async function prepareTimedReciter(reciter,s){
  const read=await getMp3QuranTimingRead(reciter),key=`${read.id}:${s}`;if(mp3QuranTimingCache.has(key))return {read,timings:mp3QuranTimingCache.get(key)};const res=await fetchWithTimeout(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${read.id}`,{cache:'force-cache'},16000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json(),rows=Array.isArray(data)?data:(data.data||data.timings||[]);if(!rows.length)throw new Error('لا توجد توقيتات لهذه السورة');mp3QuranTimingCache.set(key,rows);return {read,timings:rows};
}

async function fetchTimingRows(read,s){
  const key=`${read.id}:${s}`;if(mp3QuranTimingCache.has(key))return mp3QuranTimingCache.get(key);const res=await fetchWithTimeout(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${read.id}`,{cache:'force-cache'},16000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json(),rows=Array.isArray(data)?data:(data.data||data.timings||[]);if(!rows.length)throw new Error('لا توجد توقيتات لهذه السورة');mp3QuranTimingCache.set(key,rows);return rows;
}
function positiveTimingRows(rows){return (rows||[]).filter(x=>+x.ayah>0).sort((a,b)=>+a.ayah-+b.ayah);}
function timingRowsEndSeconds(rows){return Math.max(0,...positiveTimingRows(rows).map(x=>(+x.end_time||0)/1000));}
function scaleTimingRows(rows,scale,duration){return positiveTimingRows(rows).map(x=>({...x,start_time:Math.max(0,(+x.start_time||0)*scale),end_time:Math.min(duration*1000,(+x.end_time||0)*scale)}));}
function calibrateTimingRows(rows,duration,{alignFirstAyahToZero=false}={}){
  const clean=positiveTimingRows(rows);if(!clean.length||!Number.isFinite(duration)||duration<=0)return[];
  const firstStart=Math.max(0,(+clean[0].start_time||0)/1000),refEnd=Math.max(firstStart,...clean.map(x=>(+x.end_time||0)/1000));
  if(!alignFirstAyahToZero){const scale=refEnd>0?duration/refEnd:1;return scaleTimingRows(clean,scale,duration);}
  // بعض تسجيلات الإذاعة المصرية تبدأ مباشرة بأول الآية، بينما مرجع Timing قد يتضمن
  // مقدمة/بسملة كـ ayah=0. طرح زمن بداية الآية الأولى يمنع تخطي أول كلمات الآية
  // ويزيل التأخر الثابت في ظهور الآيات التالية (مثل سورة الصف).
  const refSpan=Math.max(.001,refEnd-firstStart),scale=duration/refSpan;
  return clean.map(x=>{
    const start=Math.max(0,(((+x.start_time||0)/1000)-firstStart)*scale);
    const end=Math.min(duration,Math.max(start,(((+x.end_time||0)/1000)-firstStart)*scale));
    return {...x,start_time:start*1000,end_time:end*1000,_introAligned:true};
  });
}
function textWeightedTimingRows(s,duration,{startAtZero=false}={}){
  const rows=ayahsBySurah.get(s)||[];if(!rows.length||!Number.isFinite(duration)||duration<=0)return[];const pause=Math.min(1.05,Math.max(.32,duration/(rows.length*18)));const weights=rows.map(x=>Math.max(5,normalizeArabic(x[3]||'').replace(/\s+/g,'').length));const totalWeight=weights.reduce((a,b)=>a+b,0),usable=Math.max(duration-rows.length*pause,duration*.78);let t=startAtZero?0:Math.min(.35,duration*.01);return rows.map((x,i)=>{const start=t,end=Math.min(duration,t+usable*(weights[i]/totalWeight)+pause);t=end;return {ayah:x[2],start_time:start*1000,end_time:end*1000,_estimated:true};});
}
async function prepareSegmentReciter(reciter,s,el=audio){
  if(reciter.source==='mp3quran_dynamic')await resolveDynamicReciter(reciter);
  const key=`${reciter.id}:${s}`;if(mp3QuranSegmentCache.has(key)){const cached=mp3QuranSegmentCache.get(key);if(Number.isFinite(el.duration)&&el.duration>0&&Math.abs((cached.duration||0)-el.duration)<1)return cached;}
  let src;if(reciter.source==='archive_segment'){const candidates=await archiveSegmentCandidates(reciter,s);if(!candidates.length)throw new Error('ملف السورة غير متاح من المصدر الحالي');src=await loadFirstPlayableAudio(el,candidates,18000);}else{src=await segmentAudioUrl(reciter,s);if(!src)throw new Error('ملف السورة غير متاح من المصدر الحالي');if(el.src!==src){el.src=src;el.load();}if(el.readyState<1)await waitForAudioMetadata(el,18000);}const duration=el.duration;if(!Number.isFinite(duration)||duration<=0)throw new Error('تعذر تحديد مدة تسجيل السورة');
  let timings=[],mode='estimated',read=null;
  try{read=await getMp3QuranTimingRead(reciter,{allowSameReciterFallback:false});timings=await fetchTimingRows(read,s);mode='official';}
  catch(_){
    try{read=await getMp3QuranTimingRead(reciter,{allowSameReciterFallback:true});const ref=await fetchTimingRows(read,s),refEnd=timingRowsEndSeconds(ref);if(refEnd>0){timings=calibrateTimingRows(ref,duration,{alignFirstAyahToZero:!!reciter.timingAlignFirstAyahToZero});mode=reciter.timingAlignFirstAyahToZero?'calibrated-same-reciter-intro-aligned':'calibrated-same-reciter';}}
    catch(__){}
  }
  if(!timings.length){timings=textWeightedTimingRows(s,duration,{startAtZero:!!reciter.timingAlignFirstAyahToZero});mode=reciter.timingAlignFirstAyahToZero?'calibrated-text-intro-aligned':'calibrated-text';}
  const out={src,duration,timings,mode,read};mp3QuranSegmentCache.set(key,out);return out;
}
async function warmSegmentReciter(reciter,s){const probe=document.createElement('audio');probe.preload='metadata';try{return await prepareSegmentReciter(reciter,s,probe);}finally{probe.removeAttribute('src');probe.load();}}
function clearAudioBoundaryTimer(){if(audioBoundaryTimer){clearInterval(audioBoundaryTimer);audioBoundaryTimer=null;}}
function segmentBounds(timings,a,duration){const rows=positiveTimingRows(timings),i=rows.findIndex(x=>+x.ayah===+a);if(i<0)return null;const seg=rows[i],next=rows[i+1],start=Math.max(0,(+seg.start_time||0)/1000);let end=next&&+next.start_time>+seg.start_time?(+next.start_time/1000):(+seg.end_time||0)/1000;if(!Number.isFinite(end)||end<=start)end=Math.max(start,(+seg.end_time||0)/1000);return {start,end:Math.min(duration,Math.max(start,end))};}
function ayahAtPlaybackTime(timings,currentTime){
  const rows=positiveTimingRows(timings);if(!rows.length)return null;let active=rows[0];
  // هامش صغير لتعويض دقة timeupdate في بعض متصفحات الهاتف دون تقديم الآية بشكل ملحوظ.
  const t=Math.max(0,+currentTime||0)+.06;for(let i=1;i<rows.length;i++){if((+rows[i].start_time||0)/1000<=t)active=rows[i];else break;}return +active.ayah||1;
}
function syncContinuousAyah(s,r,timings,token){
  if(token!==audioPlayToken||!audioContext.playing)return;const a=ayahAtPlaybackTime(timings,audio.currentTime);if(!a||a===audioContext.ayah)return;
  audioContext.ayah=a;state.lastRead={surah:s,ayah:a};saveState();updateLearningHighlight(s,a);$('#audioTitle').textContent=`سورة ${surahMap.get(s).name} — الآية ${a}`;mediaSessionUpdate(r,s,a);
}
function armContinuousAyahSync(s,r,timings,token){
  clearAudioBoundaryTimer();const sync=()=>syncContinuousAyah(s,r,timings,token);audio.ontimeupdate=sync;audioBoundaryTimer=setInterval(sync,90);
}
function armAudioBoundary(s,a,token){clearAudioBoundaryTimer();audioContext.boundaryBusy=false;audioBoundaryTimer=setInterval(()=>{if(token!==audioPlayToken||!audioContext.playing||audioContext.segmentEnd==null||audioContext.boundaryBusy)return;if(audio.currentTime>=audioContext.segmentEnd-.015){audioContext.boundaryBusy=true;audio.pause();handleAudioSequenceEnd(s,a);}},70);}
function handleAudioSequenceEnd(s,a){
  if(audioContext.repeatRemaining>1){audioContext.repeatRemaining--;audioContext.boundaryBusy=false;if(audioContext.segmentStart!=null){audio.currentTime=audioContext.segmentStart;audio.play().catch(()=>{});}else{audio.currentTime=0;audio.play().catch(()=>{});}return;}
  const r=currentReciter();const list=ayahsBySurah.get(s);if(a<list.length){playAyah(s,a+1,{repeat:audioContext.repeatTotal});}else stopAudio();
}
function waitForAudioMetadata(el,timeoutMs=12000){if(el.readyState>=1)return Promise.resolve();return new Promise((resolve,reject)=>{const done=()=>{cleanup();resolve();},fail=()=>{cleanup();reject(new Error('تعذر تحميل بيانات ملف الصوت'));},timer=setTimeout(()=>{cleanup();reject(new Error('تأخر تحميل ملف الصوت'));},timeoutMs),cleanup=()=>{clearTimeout(timer);el.removeEventListener('loadedmetadata',done);el.removeEventListener('error',fail)};el.addEventListener('loadedmetadata',done,{once:true});el.addEventListener('error',fail,{once:true});});}
async function playAyah(s,a,options={}){
  if(localAudioActive())stopMyAudio();
  const token=++audioPlayToken,ay=ayahByRef.get(refKey(s,a));clearAudioBoundaryTimer();if(!ay){showToast('مرجع الآية غير صحيح');return;}const r=currentReciter(),repeat=Math.max(1,+options.repeat||1),fullSurah=!!options.fullSurah,isFullSurahSource=['mp3quran_timed','mp3quran_segment','mp3quran_dynamic','archive_segment'].includes(r.source),continuous=isFullSurahSource&&repeat===1;state.lastRead={surah:s,ayah:a};saveState();audioContext={surah:s,ayah:a,playing:true,repeatRemaining:repeat,repeatTotal:repeat,segmentStart:null,segmentEnd:null,boundaryBusy:false,continuous,fullSurah,lastOptions:{repeat,fullSurah}};updateLearningHighlight(s,a);$('#audioTitle').textContent=fullSurah?`سورة ${surahMap.get(s).name} — السورة كاملة`:`سورة ${surahMap.get(s).name} — الآية ${a}`;$('#audioMeta').textContent=`${r.name}${fullSurah?' — سماع السورة كاملة':repeat>1?` — تكرار ${repeat} مرات`:continuous?' — تشغيل متصل بلا فواصل':''}`;$('#audioDock').hidden=!shouldShowAudioDock();audio.pause();audio.onended=null;audio.ontimeupdate=null;audio.onerror=null;
  try{
    if(r.source==='mp3quran_timed'){
      const {read,timings}=await prepareTimedReciter(r,s);if(token!==audioPlayToken)return;const seg=timings.find(x=>+x.ayah===a);if(!seg)throw new Error('لا يوجد توقيت لهذه الآية');const src=`${String(read.folder_url||'').replace(/\/?$/,'/')}${String(s).padStart(3,'0')}.mp3`;if(audio.src!==src){audio.src=src;audio.load();await waitForAudioMetadata(audio);}else if(audio.readyState<1){await waitForAudioMetadata(audio);}if(token!==audioPlayToken)return;const bounds=segmentBounds(timings,a,audio.duration||Infinity);if(!bounds)throw new Error('لا يوجد توقيت لهذه الآية');audioContext.segmentStart=bounds.start;
      if(continuous){audioContext.segmentEnd=null;audio.currentTime=fullSurah?0:bounds.start;armContinuousAyahSync(s,r,timings,token);audio.onended=()=>{if(token===audioPlayToken)stopAudio();};$('#audioMeta').textContent=`${r.name}${fullSurah?' — سماع السورة كاملة':' — تشغيل متصل بلا فواصل'}`;mediaSessionUpdate(r,s,fullSurah?null:a);}
      else{audioContext.segmentEnd=bounds.end;audio.currentTime=bounds.start;audio.ontimeupdate=()=>{if(audioContext.playing&&audioContext.segmentEnd!=null&&audio.currentTime>=audioContext.segmentEnd-.04){audio.pause();handleAudioSequenceEnd(s,a);}};mediaSessionUpdate(r,s,a);}
    }else if(r.source==='mp3quran_segment'||r.source==='mp3quran_dynamic'||r.source==='archive_segment'){
      if(!reciterHasSurah(r,s))throw new Error('هذه السورة غير متاحة في تسجيل هذا القارئ/الرواية من المصدر الحالي.');const prepared=await prepareSegmentReciter(r,s,audio);if(token!==audioPlayToken)return;const bounds=segmentBounds(prepared.timings,a,prepared.duration);if(!bounds)throw new Error('لا يوجد Timing لهذه الآية');audioContext.segmentStart=bounds.start;
      if(continuous){
        audioContext.segmentEnd=null;audio.currentTime=fullSurah?0:bounds.start;armContinuousAyahSync(s,r,prepared.timings,token);audio.onended=()=>{if(token===audioPlayToken)stopAudio();};const timingLabel=prepared.mode==='official'?'Timing مطابق للمصدر':prepared.mode.includes('intro-aligned')?'Timing مُعاير مع بداية الآية الأولى':'Timing آية بآية مُعاير';$('#audioMeta').textContent=`${r.name}${fullSurah?' — سماع السورة كاملة':' — تشغيل متصل بلا فواصل'} — ${timingLabel}`;mediaSessionUpdate(r,s,fullSurah?null:a);
      }else{
        audioContext.segmentEnd=bounds.end;audio.currentTime=bounds.start;audio.ontimeupdate=()=>{if(audioContext.playing&&!audioContext.boundaryBusy&&audioContext.segmentEnd!=null&&audio.currentTime>=audioContext.segmentEnd-.02){audioContext.boundaryBusy=true;audio.pause();handleAudioSequenceEnd(s,a);}};audio.onended=()=>{if(!audioContext.boundaryBusy){audioContext.boundaryBusy=true;handleAudioSequenceEnd(s,a);}};armAudioBoundary(s,a,token);const timingLabel=prepared.mode==='official'?'Timing مطابق للمصدر':prepared.mode.includes('intro-aligned')?'Timing مُعاير مع بداية الآية الأولى':'Timing آية بآية مُعاير';$('#audioMeta').textContent=`${r.name}${repeat>1?` — تكرار ${repeat} مرات`:''} — ${timingLabel}`;mediaSessionUpdate(r,s,a);
      }
    }else if(r.source==='archive_ayah'){audio.src=await archiveAyahUrl(r,s,a);audio.onended=()=>handleAudioSequenceEnd(s,a);mediaSessionUpdate(r,s,a);}
    else{audio.src=everyAyahUrl(r,s,a);audio.onended=()=>handleAudioSequenceEnd(s,a);mediaSessionUpdate(r,s,a);}
    audio.onerror=()=>{if(token!==audioPlayToken)return;audioContext.playing=false;$('#audioToggle').textContent='▶';showToast(navigator.onLine===false?'لا يوجد اتصال بالإنترنت.':'تعذر الوصول إلى ملف التلاوة من المصدر الإذاعي الآن. أعد المحاولة.');};
    await audio.play();if(token!==audioPlayToken)return;$('#audioToggle').textContent='❚❚';if(continuous)syncContinuousAyah(s,r,r.source==='mp3quran_timed'?(await prepareTimedReciter(r,s)).timings:(await prepareSegmentReciter(r,s,audio)).timings,token);if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='playing';}catch(_){}
  }catch(err){if(token!==audioPlayToken)return;const retry=+options._radioTry||0;if(r.source==='archive_segment'&&retry<2&&navigator.onLine!==false){const bad=audio.currentSrc||audio.src;if(bad)radioFailedSources.add(bad);mp3QuranSegmentCache.delete(`${r.id}:${s}`);audio.pause();audio.removeAttribute('src');audio.load();showToast(retry===0?'المصدر الأول لم يعمل؛ جارٍ تجربة نسخة إذاعية بديلة…':'جارٍ تجربة ملف إذاعي آخر…');return playAyah(s,a,{...options,_radioTry:retry+1});}audioContext.playing=false;$('#audioToggle').textContent='▶';const msg=navigator.onLine===false?'لا يوجد اتصال بالإنترنت.':(err?.message||'تعذر تشغيل ملف السورة من مصادر الإذاعة المتاحة الآن.');showToast(msg);}
}
async function toggleAudio(forcePlay=null){
  const shouldPlay=forcePlay===null?audio.paused:!!forcePlay;
  if(shouldPlay){
    // إذا كان المصدر السابق مات/اختفى، لا نحاول استئناف URL تالف؛ نعيد حل ملف السورة تلقائيًا.
    if((!audio.getAttribute('src')||audio.error)&&!audioContext.generic&&audioContext.surah){const o=audioContext.lastOptions||{repeat:audioContext.repeatTotal||1,fullSurah:!!audioContext.fullSurah};return playAyah(audioContext.surah,audioContext.ayah||1,o);}
    try{await audio.play();$('#audioToggle').textContent='❚❚';audioContext.playing=true;if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='playing';}catch(_){} }
    catch(_){if(!audioContext.generic&&audioContext.surah){const r=currentReciter();const bad=audio.currentSrc||audio.src;if(r?.source==='archive_segment'&&bad)radioFailedSources.add(bad);if(r)mp3QuranSegmentCache.delete(`${r.id}:${audioContext.surah}`);const o=audioContext.lastOptions||{repeat:audioContext.repeatTotal||1,fullSurah:!!audioContext.fullSurah};showToast('تعذر استئناف الملف الحالي؛ جارٍ جلب نسخة إذاعية بديلة…');return playAyah(audioContext.surah,audioContext.ayah||1,{...o,_radioTry:0});}showToast('تعذر استئناف الصوت.');}
  }else{audio.pause();$('#audioToggle').textContent='▶';audioContext.playing=false;if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='paused';}catch(_){}}
}
function stopAudio(){audioPlayToken++;clearAudioBoundaryTimer();audio.pause();audio.onended=null;audio.ontimeupdate=null;audio.onerror=null;audio.removeAttribute('src');audio.load();$('#audioDock').hidden=true;audioContext.playing=false;refreshAudioDockVisibility();if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='none';}catch(_){}}


function playGenericAudio(src,title,meta=''){
  stopMyAudio();audioPlayToken++;clearAudioBoundaryTimer();audio.pause();audio.onended=null;audio.ontimeupdate=null;audio.onerror=null;audio.src=src;audioContext={surah:0,ayah:0,playing:true,generic:true};$('#audioTitle').textContent=title;$('#audioMeta').textContent=meta;$('#audioDock').hidden=!shouldShowAudioDock();
  if('mediaSession' in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:meta||'الجامع لكلام الجامع',album:'صوتيات',artwork:[{src:'assets/icons/icon-192.png',sizes:'192x192',type:'image/png'}]});navigator.mediaSession.playbackState='playing';}catch(_){}
  audio.onerror=()=>showToast('تعذر تشغيل هذا الملف من المصدر الآن.');audio.onended=()=>{audioContext.playing=false;$('#audioToggle').textContent='▶';if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='none';}catch(_){}};audio.play().then(()=>{$('#audioToggle').textContent='❚❚';}).catch(()=>{audioContext.playing=false;$('#audioToggle').textContent='▶';showToast('تعذر بدء التشغيل.');});
}
async function loadSharawyTracks(){
  if(sharawyTracksCache)return sharawyTracksCache;
  const res=await fetchWithTimeout(`https://archive.org/metadata/${encodeURIComponent(SHARAWY_ARCHIVE_IDENTIFIER)}`,{cache:'force-cache'},22000);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json(),files=Array.isArray(data.files)?data.files:[];
  const tracks=files.filter(f=>/\.mp3$/i.test(String(f.name||''))).filter(f=>String(f.source||'').toLowerCase()!=='derivative'||!f.original).map(f=>({name:String(f.title||f.name||'حلقة تفسير'),file:String(f.name||''),size:+f.size||0}));
  const seen=new Set();sharawyTracksCache=tracks.filter(t=>{const k=t.file.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;}).sort((a,b)=>a.file.localeCompare(b.file,'ar',{numeric:true}));return sharawyTracksCache;
}
function sharawyTracksForSurah(tracks,sid){
  const s=surahMap.get(+sid);if(!s)return[];const n=normalizeArabic(s.name),num=String(+sid),p2=String(+sid).padStart(2,'0'),re=new RegExp(`(?:^|\D)0?${+sid}(?:\D|$)`);
  const scored=[];
  for(const t of tracks){const hay=normalizeArabic(`${t.name} ${t.file}`);let score=0;if(hay.includes(n))score+=100;if(re.test(hay)||hay.includes(` ${num} `)||hay.includes(` ${p2} `))score+=35;if(hay.includes('سورة')&&hay.includes(n))score+=30;if(score>0)scored.push({...t,score});}
  return scored.sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file,'ar',{numeric:true}));
}
function myPlayerScreenStyle(){
  const type=state.settings.myPlayerBgType||'preset',id=state.settings.myPlayerBg||'teal',preset=(MY_PLAYER_BACKGROUNDS.find(x=>x[0]===id)||MY_PLAYER_BACKGROUNDS[0])[2],img=state.settings.myPlayerBgImage||'';
  if(type==='image'&&img)return `background-image:linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.38)),url(${img});background-size:cover;background-position:center;`;
  return `background:${preset};`;
}
function setMyPlayerBackgroundPreset(id){state.settings.myPlayerBg=id;state.settings.myPlayerBgType='preset';saveState();if(currentView==='my_recitations')renderCurrent();}
function clearMyPlayerBackgroundImage(){state.settings.myPlayerBgImage='';state.settings.myPlayerBgType='preset';saveState();if(currentView==='my_recitations')renderCurrent();}
async function setMyPlayerBackgroundImage(file){if(!file)return;const data=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result||''));fr.onerror=()=>rej(new Error('تعذر قراءة الصورة'));fr.readAsDataURL(file);});state.settings.myPlayerBgImage=data;state.settings.myPlayerBgType='image';saveState();if(currentView==='my_recitations')renderCurrent();}
async function renderAudioHub(params={}){
  const requested=+(params.surah||currentParams.surah||0);
  setTitles('تفسير الشعراوي المرئي والمكتوب',requested?`سورة ${surahMap.get(requested)?.name||requested}`:'اختر السورة');
  if(requested>=1&&requested<=114){
    const page=`https://mohdy.com/Elsharawy_Kwater_Sora_${String(requested).padStart(2,'0')}.html`;
    // لا توجد صفحة وسيطة: أعد رابط التطبيق إلى شاشة السور ثم افتح صفحة الشعراوي مباشرة.
    try{history.replaceState(null,'',buildHash('audio_hub',{}));currentParams={};}catch(_){}
    window.location.assign(page);
    return;
  }
  view.innerHTML=`<section class="sharawy-legacy"><div class="sharawy-free">Free</div><div class="sharawy-green-head">خواطر الشيخ محمد متولي الشعراوي</div><div class="sharawy-subhead">التفسير المرئي والمكتوب — اختر السورة</div><div class="sharawy-surah-buttons">${Q.surahs.map(s=>`<button type="button" data-sharawy-surah="${s.id}">${esc(s.name)}</button>`).join('')}</div><div class="sharawy-footer-note">اضغط على السورة لفتح صفحة الشعراوي الخاصة بها مباشرة.</div></section>`;
  $$('[data-sharawy-surah]',view).forEach(b=>b.onclick=()=>navigate('audio_hub',{surah:b.dataset.sharawySurah}));
}

function renderYassinTafsir(){
  window.open('https://yassinroushdy.com/quran','_blank','noopener');navigate('home');
}

function detectSurahFromFilename(name=''){
  const n=normalizeArabic(name);const matches=Q.surahs.slice().sort((a,b)=>normalizeArabic(b.name).length-normalizeArabic(a.name).length).find(s=>n.includes(normalizeArabic(s.name)));if(matches)return matches.id;
  const m=String(name).match(/(?:^|\D)(\d{1,3})(?:\D|$)/);if(m&&+m[1]>=1&&+m[1]<=114)return +m[1];return null;
}
async function handleMyRecitationFiles(e){
  const input=e?.target;const files=[...(input?.files||[])];if(input)input.value='';if(!files.length)return;
  try{if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});}catch(_){}
  const added=[];let failed=0;
  for(const file of files){
    try{
      if(!file||!file.size)throw new Error('ملف فارغ');
      const blob=file instanceof Blob?new Blob([file],{type:file.type||'audio/mpeg'}):file;
      const rec={id:`rec_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,name:file.name||`تسجيل-${Date.now()}.mp3`,blob,type:file.type||'audio/mpeg',size:file.size||blob.size,addedAt:new Date().toISOString(),surah:null,manualAyah:null,detectedSurah:detectSurahFromFilename(file.name||''),timings:[],alignmentMode:''};
      try{await idbPutRecitation(rec);}catch(err){recitationMemory.set(rec.id,rec);}
      added.push(rec.id);
    }catch(_){failed++;}
  }
  if(!added.length){showToast('تعذر إضافة التسجيل. جرّب ملف MP3 أو M4A آخر وتأكد من وجود مساحة تخزين.');return;}
  showToast(`تمت إضافة ${added.length} تسجيل${failed?` — تعذر ${failed}`:''}`);
  if(currentView==='my_recitations'){
    const first=await idbGetRecitation(added[0]);
    if(first){myAudioContext.id=first.id;myAudioContext.surah=+first.surah||null;myAudioContext.manualAyah=(+first.manualAyah>0?+first.manualAyah:null);myAudioContext.playing=false;}
    await renderCurrent();
    // جهّز أول ملف داخل المشغل فورًا؛ إذا منع المتصفح التشغيل التلقائي يكفي الضغط على زر ▶ داخل الشاشة.
    setTimeout(()=>playMyRecitation(added[0]).catch(()=>showToast('تمت الإضافة — اضغط ▶ داخل المشغل لبدء الصوت.')),80);
  }
}
function ensureLocalGain(){
  if(!myAudio)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){myAudio.volume=Math.min(1,Math.max(0,myAudioContext.gain??1));return;}
  try{if(!localGainContext){localGainContext=new AC();localMediaSource=localGainContext.createMediaElementSource(myAudio);localGainNode=localGainContext.createGain();localMediaSource.connect(localGainNode).connect(localGainContext.destination);}if(localGainContext.state==='suspended')localGainContext.resume().catch(()=>{});myAudio.volume=1;localGainNode.gain.value=Math.max(0,Math.min(4,myAudioContext.gain??1));}catch(_){localGainNode=null;myAudio.volume=Math.min(1,Math.max(0,myAudioContext.gain??1));}
}
function updateMyRecitationLiveState(on){const dot=$('#myLiveDot');if(dot)dot.classList.toggle('on',!!on);const label=$('#myLiveLabel');if(label)label.textContent=on?'البث يعمل':'جاهز للبث';const screen=$('.tv-screen');if(screen)screen.classList.toggle('is-playing',!!on);const cassette=$('#myCassette');if(cassette)cassette.classList.toggle('playing',!!on);}
function updateMyTrackNow(rec){const box=$('#myTrackNow');if(!box)return;box.innerHTML=rec?`<b>${esc(rec.name)}</b><small>${esc((rec.name.split('.').pop()||'audio').toUpperCase())} · ${formatBytes(rec.size||0)}</small>`:'<b>لا يوجد تسجيل قيد التشغيل</b><small>اختر ملفًا من القائمة</small>'; }
async function playMyRecitation(id){
  const rec=await idbGetRecitation(id);if(!rec?.blob)return showToast('التسجيل غير موجود');const savedGain=Math.max(0,Math.min(4,myAudioContext.gain??1));stopAudio();stopMyAudio();if(localAudioObjectUrl)URL.revokeObjectURL(localAudioObjectUrl);localAudioObjectUrl=URL.createObjectURL(rec.blob);myAudio.src=localAudioObjectUrl;myAudio.load();myAudioContext={playing:true,id:rec.id,surah:+rec.surah||null,manualAyah:(+rec.manualAyah>0?+rec.manualAyah:null),timings:Array.isArray(rec.timings)?rec.timings:[],gain:savedGain};ensureLocalGain();updateMyTrackNow(rec);
  myAudio.onplay=()=>{myAudioContext.playing=true;updateMyRecitationLiveState(true);updateMyRecitationProgress();};myAudio.onpause=()=>{if(!myAudio.ended)updateMyRecitationLiveState(false);updateMyRecitationProgress();};myAudio.onerror=()=>showToast('تعذر تشغيل الملف المحلي.');
  if('mediaSession' in navigator)try{const s=surahMap.get(myAudioContext.surah);const artist=(s&&myAudioContext.manualAyah)?`سورة ${s.name} — الآية ${myAudioContext.manualAyah}`:'تلاواتي';navigator.mediaSession.metadata=new MediaMetadata({title:rec.name,artist,album:'تلاواتي',artwork:[{src:'assets/icons/icon-192.png',sizes:'192x192',type:'image/png'}]});}catch(_){}
  updateMyTrackNow(rec);await myAudio.play();updateMyRecitationLiveState(true);updateManualAyahDisplay();updateMyRecitationProgress();refreshAudioDockVisibility();
}
function toggleMyAudio(forcePlay=null){if(!myAudio?.src)return;const play=forcePlay===null?myAudio.paused:!!forcePlay;if(play){ensureLocalGain();myAudio.play().then(()=>{myAudioContext.playing=true;updateMyRecitationLiveState(true);updateMyRecitationProgress();}).catch(()=>{});}else{myAudio.pause();myAudioContext.playing=false;updateMyRecitationLiveState(false);updateMyRecitationProgress();}}
function stopMyAudio(){if(!myAudio)return;myAudio.pause();try{myAudio.currentTime=0;}catch(_){}myAudio.removeAttribute('src');myAudio.load();myAudioContext.playing=false;myAudioContext.id=null;myAudioContext.surah=null;myAudioContext.manualAyah=null;myAudioContext.timings=[];updateMyRecitationLiveState(false);updateMyRecitationProgress();updateMyTrackNow(null);if(localAudioObjectUrl){URL.revokeObjectURL(localAudioObjectUrl);localAudioObjectUrl=null;}refreshAudioDockVisibility();if('mediaSession' in navigator)try{navigator.mediaSession.playbackState='none';}catch(_){} }
function formatAudioTime(sec){sec=Number.isFinite(+sec)?Math.max(0,+sec):0;const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=Math.floor(sec%60);return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;}
function updateMyRecitationProgress(){
  const duration=Number.isFinite(myAudio?.duration)?myAudio.duration:0,current=Number.isFinite(myAudio?.currentTime)?myAudio.currentTime:0,seek=$('#mySeek');if(seek&&!seek.matches(':active')){seek.max=duration||1;seek.value=Math.min(current,duration||1);}const c=$('#myTimeCurrent'),t=$('#myTimeTotal');if(c)c.textContent=formatAudioTime(current);if(t)t.textContent=formatAudioTime(duration);const pp=$('#screenPlayBtn');if(pp)pp.textContent=myAudio?.src&&!myAudio.paused?'❚❚':'▶';
}
function updateManualAyahDisplay(){
  const surahSelect=$('#myManualSurah'),ayahSelect=$('#myManualAyah'),box=$('#mySyncAyah');
  const sid=+myAudioContext.surah||+(surahSelect?.value||0)||null;
  const ayahRaw=+myAudioContext.manualAyah||+(ayahSelect?.value||0)||null;
  if(!sid||!ayahRaw){
    myAudioContext.surah=sid||null;myAudioContext.manualAyah=null;
    if(box)box.innerHTML=`<div class="default-basmala" translate="no">${BASMALA_UTHMANI}</div>`;
    if(surahSelect)surahSelect.value=sid?String(sid):'';
    if(ayahSelect){
      if(sid){const max=surahMap.get(sid)?.ayahCount||1;ayahSelect.disabled=false;ayahSelect.innerHTML=`<option value="" selected>اختر الآية</option>${Array.from({length:max},(_,i)=>`<option value="${i+1}">الآية ${i+1}</option>`).join('')}`;}
      else{ayahSelect.disabled=true;ayahSelect.innerHTML='<option value="" selected>اختر السورة أولًا</option>';}
    }
    const prev=$('#myPrevAyah'),next=$('#myNextAyah');if(prev)prev.disabled=true;if(next)next.disabled=true;
    if('mediaSession' in navigator&&myAudioContext.id)try{const old=navigator.mediaSession.metadata;navigator.mediaSession.metadata=new MediaMetadata({title:old?.title||'تلاواتي',artist:'تلاواتي',album:'تلاواتي',artwork:[{src:'assets/icons/icon-192.png',sizes:'192x192',type:'image/png'}]});}catch(_){}
    return;
  }
  const max=surahMap.get(sid)?.ayahCount||1,ayah=Math.max(1,Math.min(max,ayahRaw));myAudioContext.surah=sid;myAudioContext.manualAyah=ayah;
  const s=surahMap.get(sid),row=ayahByRef.get(refKey(sid,ayah));if(box)box.innerHTML=`<small>سورة ${esc(s?.name||'')} — الآية ${ayah}</small><div translate="no">${esc(displayAyahText(sid,ayah,row?.[3]||''))}</div>`;
  if(surahSelect)surahSelect.value=String(sid);
  if(ayahSelect){ayahSelect.disabled=false;ayahSelect.innerHTML=`<option value="">اختر الآية</option>${Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===ayah?'selected':''}>الآية ${i+1}</option>`).join('')}`;ayahSelect.value=String(ayah);}
  const prev=$('#myPrevAyah'),next=$('#myNextAyah');if(prev)prev.disabled=ayah<=1;if(next)next.disabled=ayah>=max;
  if('mediaSession' in navigator&&myAudioContext.id)try{const old=navigator.mediaSession.metadata;navigator.mediaSession.metadata=new MediaMetadata({title:old?.title||'تلاواتي',artist:`سورة ${s?.name||''} — الآية ${ayah}`,album:'تلاواتي',artwork:[{src:'assets/icons/icon-192.png',sizes:'192x192',type:'image/png'}]});}catch(_){}
}
async function saveManualRecitationReference(){if(!myAudioContext.id)return;const rec=await idbGetRecitation(myAudioContext.id);if(!rec)return;rec.surah=myAudioContext.surah?+myAudioContext.surah:null;rec.manualAyah=myAudioContext.manualAyah?+myAudioContext.manualAyah:null;await idbPutRecitation(rec);}
function setManualRecitationSurah(sid){sid=+sid||null;myAudioContext.surah=sid;myAudioContext.manualAyah=null;updateManualAyahDisplay();saveManualRecitationReference().catch(()=>{});}
function setManualRecitationAyah(a){const sid=+myAudioContext.surah||0;if(!sid){myAudioContext.manualAyah=null;updateManualAyahDisplay();return;}a=+a||null;if(!a){myAudioContext.manualAyah=null;updateManualAyahDisplay();saveManualRecitationReference().catch(()=>{});return;}const max=surahMap.get(sid)?.ayahCount||1;myAudioContext.manualAyah=Math.max(1,Math.min(max,a));updateManualAyahDisplay();saveManualRecitationReference().catch(()=>{});}
function nudgeManualRecitationAyah(delta){if(!myAudioContext.surah||!myAudioContext.manualAyah)return;setManualRecitationAyah((+myAudioContext.manualAyah)+delta);}
function syncMyRecitationAyah(){updateManualAyahDisplay();updateMyRecitationProgress();}
async function buildSilenceAlignment(rec){
  if(!rec.surah)throw new Error('اختر السورة أولًا');const rows=ayahsBySurah.get(+rec.surah)||[];if(!rows.length)throw new Error('السورة غير صحيحة');if((rec.size||rec.blob?.size||0)>180*1024*1024)throw new Error('الملف كبير للتحليل المحلي داخل المتصفح؛ استخدم Munajjam AI لتجنب استهلاك الذاكرة.');
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('المتصفح لا يدعم تحليل الصوت');const ctx=new AC();let buf;try{buf=await ctx.decodeAudioData((await rec.blob.arrayBuffer()).slice(0));}finally{ctx.close().catch(()=>{});}const sr=buf.sampleRate,data=buf.getChannelData(0),windowSec=.12,step=Math.max(1,Math.floor(sr*windowSec)),energies=[];for(let i=0;i<data.length;i+=step){let sum=0,n=Math.min(step,data.length-i);for(let j=0;j<n;j+=Math.max(1,Math.floor(n/60))){const v=data[i+j];sum+=v*v;}energies.push(Math.sqrt(sum/Math.max(1,Math.ceil(n/Math.max(1,Math.floor(n/60))))));}
  const threshold=Math.max(.0025,percentile(energies,.22)*1.55),silences=[];let start=null;for(let i=0;i<energies.length;i++){if(energies[i]<=threshold&&start===null)start=i;if((energies[i]>threshold||i===energies.length-1)&&start!==null){const end=i,dur=(end-start)*windowSec;if(dur>=.24)silences.push(((start+end)/2)*windowSec);start=null;}}
  const duration=buf.duration,weights=rows.map(x=>Math.max(4,Math.sqrt(normalizeArabic(x[3]||'').replace(/\s+/g,'').length)*5)),total=weights.reduce((a,b)=>a+b,0);let cum=0,prev=0;const boundaries=[0];for(let i=0;i<rows.length-1;i++){cum+=weights[i];const target=duration*cum/total,window=Math.max(3.5,Math.min(12,duration/rows.length*1.8));let best=null,dist=Infinity;for(const s of silences){const d=Math.abs(s-target);if(d<=window&&d<dist&&s>prev+.18){best=s;dist=d;}}const b=Math.max(prev+.18,Math.min(duration-.18,best??target));boundaries.push(b);prev=b;}boundaries.push(duration);
  return rows.map((x,i)=>({ayah:x[2],start_time:boundaries[i]*1000,end_time:boundaries[i+1]*1000,_localSilence:true}));
}
function normalizeMunajjamResults(data){const raw=data?.result||data?.results||data?.alignments||data?.data?.result||data?.data?.results||data?.data||[];if(!Array.isArray(raw))return[];return raw.map((x,i)=>({ayah:+(x.ayah_number??x.ayah?.ayah_number??x.ayah??i+1),start_time:1000*+(x.start_time??x.start??0),end_time:1000*+(x.end_time??x.end??0),confidence:x.confidence??x.score??null,_munajjam:true})).filter(x=>x.ayah>0&&x.end_time>x.start_time);}
async function runMunajjamAlignment(rec,onStatus=()=>{}){
  if(!rec.surah)throw new Error('اختر السورة أولًا');const base=String(state.settings.alignmentEndpoint||'').trim().replace(/\/$/,'');if(!base)throw new Error('أضف رابط خادم Munajjam من الإعدادات أولًا');onStatus('رفع الملف إلى Munajjam…');const fd=new FormData();fd.append('file',rec.blob,rec.name);fd.append('riwaya','hafs');const post=await fetchWithTimeout(`${base}/align/${+rec.surah}`,{method:'POST',body:fd},120000);if(!post.ok)throw new Error(`Munajjam HTTP ${post.status}`);const j=await post.json(),job=j.job_id||j.id;if(!job){const direct=normalizeMunajjamResults(j);if(direct.length)return direct;throw new Error('لم يرجع الخادم job_id');}
  for(let i=0;i<300;i++){await new Promise(r=>setTimeout(r,2000));onStatus(`تحليل ذكي… ${Math.min(99,Math.round((i+1)/3))}%`);const r=await fetchWithTimeout(`${base}/align/status/${encodeURIComponent(job)}`,{},20000);if(!r.ok)continue;const d=await r.json(),status=String(d.status||d.state||'').toLowerCase();const rows=normalizeMunajjamResults(d);if(rows.length&&(status.includes('complete')||status.includes('done')||status.includes('success')||!status))return rows;if(status.includes('fail')||status.includes('error'))throw new Error(d.error||d.message||'فشل التحليل');}throw new Error('استغرق التحليل وقتًا أطول من الحد المحدد');
}
async function saveRecitationSurah(id,surah){const rec=await idbGetRecitation(id);if(!rec)return;rec.surah=+surah||null;if(!rec.surah)rec.manualAyah=null;await idbPutRecitation(rec);if(myAudioContext.id===id){myAudioContext.surah=rec.surah;myAudioContext.manualAyah=(+rec.manualAyah>0?+rec.manualAyah:null);updateManualAyahDisplay();}showToast(rec.surah?'تم حفظ السورة للتسجيل':'تم إلغاء السورة الافتراضية');if(currentView==='my_recitations')renderCurrent();}
async function alignRecitation(id,mode){const rec=await idbGetRecitation(id);if(!rec)return;const status=$(`[data-align-status="${id}"]`,view);const set=t=>{if(status)status.textContent=t};try{set(mode==='ai'?'جارٍ بدء Munajjam…':'جارٍ تحليل السكتات…');const timings=mode==='ai'?await runMunajjamAlignment(rec,set):await buildSilenceAlignment(rec);rec.timings=timings;rec.alignmentMode=mode==='ai'?'munajjam':'silence';await idbPutRecitation(rec);set(`تمت مزامنة ${timings.length} آية`);showToast('تم حفظ المزامنة');if(myAudioContext.id===id){myAudioContext.timings=timings;myAudioContext.surah=rec.surah;}}catch(e){set(`تعذر: ${e.message}`);showToast(e.message);}}
async function deleteRecitation(id){if(!confirm('حذف هذا التسجيل من تلاواتي؟'))return;if(myAudioContext.id===id)stopMyAudio();await idbDeleteRecitation(id);showToast('تم حذف التسجيل');renderCurrent();}
function chooseMyRecitationFiles(){
  const picker=document.createElement('input');picker.type='file';picker.accept='audio/*,.mp3,.m4a,.aac,.ogg,.wav,.opus,.flac';picker.multiple=true;picker.style.position='fixed';picker.style.left='-9999px';picker.style.opacity='0';document.body.appendChild(picker);
  picker.addEventListener('change',async e=>{try{await handleMyRecitationFiles(e);}finally{picker.remove();}},{once:true});
  picker.click();
}
async function renderMyRecitations(){
  setTitles('تلاواتي','مكتبتك الصوتية المحلية');
  const recs=await idbGetRecitations();
  const active=recs.find(r=>r.id===myAudioContext.id),sid=+(myAudioContext.surah||active?.surah||0)||null,max=sid?(surahMap.get(sid)?.ayahCount||1):0,manualAyah=sid&&(+myAudioContext.manualAyah>0||+active?.manualAyah>0)?Math.max(1,Math.min(max,+myAudioContext.manualAyah||+active?.manualAyah)):null;
  myAudioContext.surah=sid;myAudioContext.manualAyah=manualAyah;
  const bgButtons=MY_PLAYER_BACKGROUNDS.map(([id,name])=>`<button class="player-bg-chip ${state.settings.myPlayerBg===id&&state.settings.myPlayerBgType!=='image'?'active':''}" data-bg-preset="${id}" title="${esc(name)}" style="--bg-preview:${(MY_PLAYER_BACKGROUNDS.find(x=>x[0]===id)||[])[2]}"></button>`).join('');
  view.innerHTML=`<section class="my-tv-stage"><div class="tv-shell"><div class="tv-player-head"><div class="tv-player-title"><b>${active?esc(active.name):'لا يوجد تسجيل محدد'}</b><small>${active?`${esc((active.name.split('.').pop()||'audio').toUpperCase())} · ${formatBytes(active.size||0)}`:'أضف ملفًا ثم شغّله'}</small></div></div><div class="tv-shell-main"><div class="tv-screen-wrap"><div class="tv-screen" id="myTvScreen" style="${myPlayerScreenStyle()}"><div class="broadcast-badge"><i id="myLiveDot"></i><span id="myLiveLabel">جاهز للبث</span></div><div id="myTrackNow" class="my-track-now">${active?`<b>${esc(active.name)}</b><small>${esc((active.name.split('.').pop()||'audio').toUpperCase())} · ${formatBytes(active.size||0)}</small>`:'<b>لا يوجد تسجيل قيد التشغيل</b><small>اختر ملفًا من القائمة</small>'}</div><div class="tv-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div id="mySyncAyah" class="my-sync-ayah"><div class="default-basmala" translate="no">${BASMALA_UTHMANI}</div></div><button id="screenPlayBtn" class="screen-play-btn" type="button">▶</button><button id="addMyRecitations" class="screen-add-btn" type="button">＋ إضافة تسجيلات</button></div><div class="my-transport"><div class="my-time-line"><span id="myTimeCurrent">0:00</span><input id="mySeek" type="range" min="0" max="1" step="0.1" value="0" aria-label="موضع التشغيل"><span id="myTimeTotal">0:00</span></div></div><div class="manual-quran-picker"><label>السورة<select id="myManualSurah" class="select"><option value="" ${!sid?'selected':''}>بدون سورة</option>${Q.surahs.map(s=>`<option value="${s.id}" ${s.id===sid?'selected':''}>${s.id}. ${esc(s.name)}</option>`).join('')}</select></label><button id="myPrevAyah" class="btn btn-surface" type="button" ${!manualAyah?'disabled':''}>‹ الآية السابقة</button><label>الآية<select id="myManualAyah" class="select" ${sid?'':'disabled'}><option value="" ${!manualAyah?'selected':''}>${sid?'اختر الآية':'اختر السورة أولًا'}</option>${sid?Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===manualAyah?'selected':''}>الآية ${i+1}</option>`).join(''):''}</select></label><button id="myNextAyah" class="btn btn-surface" type="button" ${!manualAyah?'disabled':''}>الآية التالية ›</button></div><div class="tv-controls manual-volume"><button id="myVolDown" type="button" aria-label="خفض الصوت">−</button><label>قوة الصوت <b id="myGainOut">${Math.round((myAudioContext.gain??1)*100)}%</b></label><input id="myGain" type="range" min="0" max="400" value="${Math.round((myAudioContext.gain??1)*100)}"><button id="myVolUp" type="button" aria-label="رفع الصوت">＋</button></div></div><aside class="player-side-tools"><div class="side-tool-title">خلفيات</div><div class="player-bg-side">${bgButtons}</div><button class="side-tool-btn" id="myBgUploadMini" type="button">صورة</button><button class="side-tool-btn" id="myGifUploadMini" type="button">GIF</button><button class="side-tool-btn" id="myBgClearMini" type="button">مسح</button></aside><input id="myBgFile" type="file" accept="image/*,.gif" hidden></div></div></section><div class="notice">اختَر تسجيلًا ثم حدِّد السورة والآية يدويًا. زر التشغيل داخل جسم المشغل، ويمكنك السحب إلى أي دقيقة ورفع أو خفض الصوت من 0% إلى 400%.</div><section class="my-rec-grid">${recs.length?recs.map(r=>`<article class="card my-rec-card ${r.id===myAudioContext.id?'playing':''}"><div class="my-rec-title"><button data-play-my="${r.id}" class="my-play">▶</button><div class="my-rec-fileline"><h3>${esc(r.name)}</h3><small><b>${esc((r.name.split('.').pop()||'audio').toUpperCase())}</b> · ${formatBytes(r.size)}${+r.surah?` · سورة ${esc(surahMap.get(+r.surah)?.name||'')}`:''}</small></div></div><div class="form-row"><label>السورة الافتراضية لهذا التسجيل</label><select class="select" data-my-surah="${r.id}"><option value="" ${!r.surah?'selected':''}>بدون سورة</option>${Q.surahs.map(s=>`<option value="${s.id}" ${+r.surah===s.id?'selected':''}>${s.id}. ${esc(s.name)}</option>`).join('')}</select></div><div class="my-rec-actions"><button class="btn btn-primary" data-play-my="${r.id}">تشغيل على الشاشة</button><button class="btn btn-danger" data-delete-my="${r.id}">حذف</button></div></article>`).join(''):'<div class="empty"><span class="big">♫</span><h3>لا توجد تسجيلات بعد</h3><p>أضف MP3 أو M4A أو أي ملف صوت يدعمه هاتفك.</p></div>'}</section>`;
  $('#addMyRecitations').onclick=chooseMyRecitationFiles;
  $('#myBgUploadMini').onclick=()=>{const f=$('#myBgFile');f.accept='image/*';f.click();};
  $('#myGifUploadMini').onclick=()=>{const f=$('#myBgFile');f.accept='.gif,image/gif';f.click();};
  $('#myBgClearMini').onclick=clearMyPlayerBackgroundImage;
  const bgFile=$('#myBgFile'); if(bgFile){bgFile.onchange=e=>setMyPlayerBackgroundImage(e.target.files?.[0]).catch(err=>showToast(err.message));}
  $$('[data-bg-preset]',view).forEach(b=>b.onclick=()=>setMyPlayerBackgroundPreset(b.dataset.bgPreset));
  const setGain=v=>{myAudioContext.gain=Math.max(0,Math.min(4,+v/100));$('#myGain').value=String(Math.round(myAudioContext.gain*100));$('#myGainOut').textContent=Math.round(myAudioContext.gain*100)+'%';ensureLocalGain();if(localGainNode){myAudio.volume=1;localGainNode.gain.value=myAudioContext.gain;}else if(myAudio){myAudio.volume=Math.min(1,myAudioContext.gain);}};
  $('#myGain').oninput=e=>setGain(e.target.value);$('#myVolDown').onclick=()=>setGain(Math.max(0,Math.round(myAudioContext.gain*100)-10));$('#myVolUp').onclick=()=>setGain(Math.min(400,Math.round(myAudioContext.gain*100)+10));
  $('#screenPlayBtn').onclick=()=>toggleMyAudio();
  $('#mySeek').oninput=e=>{if(myAudio?.src&&Number.isFinite(myAudio.duration))myAudio.currentTime=Math.max(0,Math.min(myAudio.duration,+e.target.value||0));updateMyRecitationProgress();};
  $('#myManualSurah').onchange=e=>setManualRecitationSurah(e.target.value);$('#myManualAyah').onchange=e=>setManualRecitationAyah(e.target.value);$('#myPrevAyah').onclick=()=>nudgeManualRecitationAyah(-1);$('#myNextAyah').onclick=()=>nudgeManualRecitationAyah(1);
  $$('[data-play-my]',view).forEach(b=>b.onclick=()=>playMyRecitation(b.dataset.playMy));
  $$('[data-my-surah]',view).forEach(sel=>sel.onchange=()=>saveRecitationSurah(sel.dataset.mySurah,sel.value));
  $$('[data-delete-my]',view).forEach(b=>b.onclick=()=>deleteRecitation(b.dataset.deleteMy));
  if(myAudioContext.playing)updateMyRecitationLiveState(true);updateManualAyahDisplay();updateMyRecitationProgress();
}



async function renderQA(){
  setTitles('السؤال الموثق','إجابة من البيانات المحلية فقط');
  view.innerHTML=`<div class="notice">هذا ليس نموذج ذكاء اصطناعي حرًا. يبحث في القرآن والوحدات المثبتة ويعرض النصوص المطابقة مع مراجعها. عند عدم وجود دليل يعرض: No verified source found.</div><article class="card"><textarea id="qaInput" class="textarea" placeholder="اكتب سؤالك أو الكلمات المفتاحية…"></textarea><button id="qaRun" class="btn btn-primary">البحث عن مصدر موثّق</button></article><div id="qaOut" style="margin-top:14px"></div>`;
  $('#qaRun').onclick=async()=>{const q=$('#qaInput').value.trim(),n=normalizeArabic(q);if(!n)return showToast('اكتب السؤال');const terms=n.split(' ').filter(x=>x.length>2);const scored=[];for(const x of Q.ayahs){const txt=normalizeArabic(x[3]);const score=terms.reduce((v,t)=>v+(txt.includes(t)?1:0),0);if(score)scored.push({score,kind:'quran',s:x[1],a:x[2],text:x[3],source:'القرآن الكريم — Tanzil'});}for(const m of await idbGetModules()){for(const [ref,r] of Object.entries(m.records||{})){const txt=normalizeArabic(r.content||'');const score=terms.reduce((v,t)=>v+(txt.includes(t)?1:0),0);if(score){const [s,a]=ref.split(':').map(Number);scored.push({score,kind:'module',s,a,text:r.content,source:m.title,module:m,rec:r});}}}scored.sort((a,b)=>b.score-a.score);const top=scored.slice(0,20);$('#qaOut').innerHTML=top.length?`<div class="success notice">عُثر على ${top.length} مقطعًا مطابقًا. هذه نتائج استرجاع وليست فتوى أو استنباطًا آليًا.</div><div class="result-list">${top.map((r,i)=>`<article class="result-card" data-qa="${i}"><div class="result-head"><span>${esc(r.source)}</span><span>${r.s}:${r.a}</span></div><div class="result-text">${esc(r.text)}</div>${r.module?citationHtml(r.module,r.rec):''}</article>`).join('')}</div>`:'<div class="empty"><span class="big">∅</span><h3>No verified source found.</h3><p>لا يوجد مصدر مثبت يطابق كلمات السؤال.</p></div>';$$('[data-qa]',view).forEach(c=>c.onclick=()=>{const r=top[+c.dataset.qa];openReader(r.s,r.a)});};
}

async function renderAdmin(){
  setTitles('مركز البيانات','الفحص والاستيراد والنسخ الاحتياطي');const mods=await idbGetModules();const qcheck=validateQuran();
  view.innerHTML=`<div class="settings-grid"><article class="card"><h3>فحص قاعدة القرآن</h3><div class="stat-grid"><div class="stat"><b>${qcheck.surahs}</b><span>سورة</span></div><div class="stat"><b>${qcheck.ayahs}</b><span>آية</span></div><div class="stat"><b>${qcheck.duplicates}</b><span>تكرار</span></div></div><div class="notice ${qcheck.ok?'success':'danger'}">${qcheck.ok?'اجتاز الفحص البنيوي المحلي.':'توجد مشكلة في البيانات.'}</div><button class="btn btn-surface" id="downloadValidation">تنزيل التقرير</button></article><article class="card"><h3>الوحدات المثبتة</h3><p><b>${mods.length}</b> وحدة — ${mods.reduce((n,m)=>n+Object.keys(m.records||{}).length,0)} سجل</p><div class="module-actions"><button class="btn btn-primary" id="discoverQuranEnc">اكتشاف المصادر العربية في QuranEnc</button><button class="btn btn-surface" id="installVerifiedAdmin">تثبيت المصادر الخمسة</button></div><div id="discoverStatus" class="muted"></div></article></div>
  <div class="section-title"><div><h2>النسخ الاحتياطي</h2><p>تصدير الإعدادات والمفضلة والوحدات.</p></div></div><article class="card"><div class="module-actions"><button class="btn btn-primary" id="exportBackup">تصدير نسخة كاملة</button><button class="btn btn-surface" id="importBackup">استيراد نسخة</button><button class="btn btn-surface" id="importModuleAdmin">استيراد وحدة JSON</button><button class="btn btn-danger" id="resetApp">مسح بيانات المستخدم</button></div></article>
  <div class="section-title"><div><h2>فهرس QuranEnc المكتشف</h2><p>يعتمد على API الرسمي ويُحفظ محليًا.</p></div></div><div id="remoteCatalog" class="library-grid">${renderRemoteCatalog()}</div>`;
  $('#downloadValidation').onclick=()=>downloadJson('aljame-validation.json',qcheck);$('#exportBackup').onclick=exportFullBackup;$('#importBackup').onclick=()=>$('#backupFile').click();$('#importModuleAdmin').onclick=()=>$('#moduleFile').click();$('#resetApp').onclick=resetUserData;$('#discoverQuranEnc').onclick=discoverQuranEnc;$('#installVerifiedAdmin').onclick=syncAllVerified;bindRemoteCatalog();
}
function validateQuran(){const seen=new Set();let duplicates=0,missing=[];for(const x of Q.ayahs){const k=refKey(x[1],x[2]);if(seen.has(k))duplicates++;seen.add(k);if(!x[3])missing.push(k);}const perSurah=Q.surahs.map(s=>({id:s.id,expected:s.ayahCount,actual:(ayahsBySurah.get(s.id)||[]).length}));return {timestamp:new Date().toISOString(),source:Q.meta,surahs:Q.surahs.length,ayahs:Q.ayahs.length,duplicates,empty:missing.length,mismatchedSurahs:perSurah.filter(x=>x.expected!==x.actual),ok:Q.surahs.length===114&&Q.ayahs.length===6236&&duplicates===0&&missing.length===0&&perSurah.every(x=>x.expected===x.actual)};}
async function discoverQuranEnc(){const status=$('#discoverStatus');status.textContent='جارٍ الاتصال…';try{const res=await fetch('https://quranenc.com/api/v1/translations/list/ar?localization=ar');if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();state.remoteCatalog=(Array.isArray(data)?data:(data.result||data.data||[])).map(x=>({key:x.key,id:`quranenc_${x.key}`,title:x.title||x.name||x.key,description:x.description||'',version:x.version||'',lastUpdate:x.last_update||''}));saveState();status.textContent=`تم اكتشاف ${state.remoteCatalog.length} مصدرًا.`;$('#remoteCatalog').innerHTML=renderRemoteCatalog();bindRemoteCatalog();}catch(e){status.textContent='تعذر الاكتشاف: '+e.message;}}
function renderRemoteCatalog(){return (state.remoteCatalog||[]).map(x=>`<article class="card module-card"><div class="module-head"><span class="module-icon">▤</span><div><h3>${esc(x.title)}</h3><p>${esc(x.description||x.key)}</p></div></div><div class="module-meta"><span class="chip">${esc(x.version||'')}</span><span class="chip">${esc(x.lastUpdate||'')}</span></div><button class="btn btn-primary" data-install-remote="${esc(x.key)}">جلب وتثبيت</button></article>`).join('')||'<div class="empty">اضغط «اكتشاف المصادر» عند توفر الإنترنت.</div>';}
function bindRemoteCatalog(){$$('[data-install-remote]',view).forEach(b=>b.onclick=()=>{const x=state.remoteCatalog.find(r=>r.key===b.dataset.installRemote);if(x)syncQuranEnc({id:x.id,key:x.key,title:x.title,type:'translation',author:'الجهة الناشرة كما في QuranEnc',version:x.version})});}
async function exportFullBackup(){const modules=await idbGetModules();downloadJson(`aljame-backup-${new Date().toISOString().slice(0,10)}.json`,{format:'aljame-backup',version:1,appVersion:APP_VERSION,exportedAt:new Date().toISOString(),state,modules});}
function resetUserData(){if(!confirm('سيتم حذف المفضلة والإعدادات فقط، مع إبقاء الوحدات المثبتة. متابعة؟'))return;state=cloneValue(DEFAULT_STATE);saveState();applySettings();showToast('تمت إعادة بيانات المستخدم');renderCurrent();}

function renderSettings(){
  setTitles('الإعدادات','المظهر وإدارة المصادر');const fontOptions=selected=>FONT_PRESETS.map(f=>`<option value="${f[0]}" ${f[0]===selected?'selected':''}>${esc(f[1])}</option>`).join('');
  const groupedThemes=THEME_GROUPS.map(([gid,title])=>`<section class="theme-group"><h3>${esc(title)}</h3><div class="theme-grid">${THEMES.filter(t=>t.group===gid).map(t=>`<button class="theme-swatch ${t.id===state.settings.theme?'active':''}" data-theme="${t.id}"><span class="theme-colors"><i style="background:${t.bg}"></i><i style="background:${t.text}"></i></span><small>${esc(t.name)}</small></button>`).join('')}</div></section>`).join('');
  view.innerHTML=`<section class="settings-hub"><article class="settings-entry"><span class="settings-entry-icon">${uiIcon('library')}</span><div><h3>المكتبة وإدارة المصادر</h3><p>تثبيت المصادر المتاحة فعليًا وإدارتها.</p></div><button class="btn btn-primary" data-nav="library">فتح المكتبة</button></article><article class="settings-entry"><span class="settings-entry-icon">${uiIcon('database')}</span><div><h3>مركز البيانات</h3><p>الفحص والاستيراد والنسخ الاحتياطي.</p></div><button class="btn btn-surface" data-nav="admin">فتح المركز</button></article></section>
  <div class="section-title"><div><h2>الوضع النهاري والليلي</h2><p>اختيار سريع مع ضمان وضوح النصوص والقوائم.</p></div></div><div class="mode-switcher"><button class="mode-btn ${state.settings.colorMode==='day'?'active':''}" data-color-mode="day">☀️ نهاري</button><button class="mode-btn ${state.settings.colorMode==='night'?'active':''}" data-color-mode="night">🌙 ليلي</button></div>
  <article class="card setting-card munajjam-settings"><h3>مزامنة تلاواتي — Munajjam AI</h3><p>اختياري: ضع رابط خادم Munajjam API (مثال: <code>http://192.168.1.10:8000</code>). عند تركه فارغًا تبقى المزامنة المحلية بالسكتات متاحة.</p><div class="form-row"><label>رابط الخادم</label><input id="alignmentEndpoint" class="input" placeholder="http://localhost:8000" value="${esc(state.settings.alignmentEndpoint||'')}"></div><div class="module-actions"><button id="saveAlignmentEndpoint" class="btn btn-primary">حفظ الرابط</button><a class="btn btn-surface" target="_blank" rel="noopener" href="https://github.com/Itqan-community/Munajjam">فتح Munajjam على GitHub</a></div></article>
  <div class="section-title"><div><h2>المظهر والقراءة</h2><p>خصّص الخطوط والأحجام وألوان التجويد.</p></div></div><div class="settings-grid"><article class="card setting-card"><h3>الخطوط</h3><div class="form-row"><label>خط القرآن</label><select id="quranFont" class="select">${fontOptions(state.settings.quranFont)}</select></div><div class="form-row"><label>خط التفاسير والكتب</label><select id="tafsirFont" class="select">${fontOptions(state.settings.tafsirFont)}</select></div><div class="form-row"><label>خط واجهة التطبيق</label><select id="uiFont" class="select">${fontOptions(state.settings.uiFont)}</select></div><div class="preview-box"><div class="preview-quran" translate="no">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ</div><p class="preview-tafsir">معاينة واضحة على الخلفية الحالية.</p></div></article><article class="card setting-card"><h3>حجم القراءة</h3><div class="form-row"><label>حجم القرآن</label><div class="range-row"><input id="quranSize" type="range" min="20" max="52" value="${state.settings.quranSize}"><output id="quranSizeOut">${state.settings.quranSize}</output></div></div><div class="form-row"><label>حجم التفسير</label><div class="range-row"><input id="tafsirSize" type="range" min="14" max="34" value="${state.settings.tafsirSize}"><output id="tafsirSizeOut">${state.settings.tafsirSize}</output></div></div><div class="form-row"><label>تباعد السطور</label><div class="range-row"><input id="lineHeight" type="range" min="1.5" max="3" step="0.05" value="${state.settings.lineHeight}"><output id="lineHeightOut">${state.settings.lineHeight}</output></div></div><label class="switch-row"><span>إظهار ألوان أحكام التجويد في المصحف</span><span class="switch"><input id="readerTajweed" type="checkbox" ${state.settings.readerTajweed?'checked':''}><span class="slider"></span></span></label><label class="switch-row"><span>جعل كلمات الآية قابلة للنقر</span><span class="switch"><input id="wordClick" type="checkbox" ${state.settings.wordClick?'checked':''}><span class="slider"></span></span></label></article></div>
  <div class="section-title"><div><h2>الخلفيات والألوان</h2><p>الـ20 تركيبة التي طلبتها، مع نص ثابت وواضح بلا شفافية مزعجة.</p></div></div>${groupedThemes}<article class="notice">داخل كل قسم ستجد زر «ألوان القسم» لتعيين خلفية خاصة به دون تغيير بقية التطبيق.</article><button id="resetSettings" class="btn btn-surface" style="margin-top:14px">استعادة الإعدادات الافتراضية</button>`;
  $('#saveAlignmentEndpoint').onclick=()=>{state.settings.alignmentEndpoint=$('#alignmentEndpoint').value.trim().replace(/\/$/,'');saveState();showToast('تم حفظ رابط Munajjam');};
  const bindSelect=(id,key)=>{$(`#${id}`).onchange=e=>{state.settings[key]=e.target.value;saveState();applySettings();renderCurrent();}};bindSelect('quranFont','quranFont');bindSelect('tafsirFont','tafsirFont');bindSelect('uiFont','uiFont');const bindRange=(id,key,out,parse)=>{$(`#${id}`).oninput=e=>{state.settings[key]=parse(e.target.value);$(`#${out}`).value=e.target.value;saveState();applySettings();}};bindRange('quranSize','quranSize','quranSizeOut',Number);bindRange('tafsirSize','tafsirSize','tafsirSizeOut',Number);bindRange('lineHeight','lineHeight','lineHeightOut',Number);
  $('#wordClick').onchange=e=>{state.settings.wordClick=e.target.checked;saveState()};$('#readerTajweed').onchange=e=>{state.settings.readerTajweed=e.target.checked;saveState()};$$('[data-color-mode]',view).forEach(b=>b.onclick=()=>{state.settings.colorMode=b.dataset.colorMode;state.settings.theme=b.dataset.colorMode==='night'?'navy-deep':'ivory-navy';saveState();applySettings();renderCurrent();});$$('[data-theme]',view).forEach(b=>b.onclick=()=>{state.settings.theme=b.dataset.theme;const t=THEMES.find(x=>x.id===b.dataset.theme);state.settings.colorMode=t?.mode||state.settings.colorMode;saveState();applySettings();renderCurrent()});$('#resetSettings').onclick=()=>{state.settings=cloneValue(DEFAULT_STATE.settings);saveState();applySettings();renderCurrent()};
}


function renderAbout(){
  setTitles('حول التطبيق','المصادر والشفافية');
  view.innerHTML=`<section class="hero" style="min-height:210px"><div class="hero-copy"><h1>الجامع لكلام الجامع</h1><p>نسخة HTML مستقلة مبنية بـ HTML وCSS وJavaScript فقط، ويمكن رفعها إلى GitHub Pages أو تغليفها كتطبيق موبايل.</p></div><img class="hero-logo" src="${LOGO_SRC}" alt=""></section>
  <article class="card"><h3>النص القرآني</h3><div class="table-wrap"><table class="table"><tr><th>المصدر</th><td>Tanzil Project</td></tr><tr><th>نوع النص</th><td>الرسم العثماني</td></tr><tr><th>الإصدار</th><td>1.1 — فبراير 2021</td></tr><tr><th>السور والآيات</th><td>114 سورة — 6236 آية</td></tr><tr><th>شرط الاستخدام</th><td>نسخ وتوزيع النص كما هو دون تعديل، مع الإشارة إلى Tanzil وربط المستخدم بالمصدر.</td></tr><tr><th>بصمة ملف المصدر</th><td class="code">${esc(Q.meta.sha256||'غير متاحة')}</td></tr></table></div></article>
  <article class="card"><h3>QuranEnc</h3><p>يستخدم مركز البيانات API لجلب التراجم والتفاسير المتاحة. شروط إعادة النشر المعلنة تشمل عدم التعديل أو الإضافة أو الحذف، وذكر الناشر وQuranEnc.com ورقم الإصدار، والإبقاء على معلومات النسخة وتحديثها.</p></article>
  <article class="card"><h3>الصوتيات</h3><p>يدعم التطبيق تسجيلات السور الكاملة للمصاحف الإذاعية، والتسجيلات آية بآية عند توفرها، ومكتبة «تلاواتي» المحلية مع اختيار السورة والآية يدويًا. لا تحتوي الحزمة نفسها على ملفات MP3 خارجية.</p></article>
  <article class="card"><h3>حدود النسخة</h3><p>لا تتضمن الحزمة تلقائيًا كتبًا أو تفاسير غير واضح ترخيصها. جميع أقسام المواصفات موجودة كبنية قابلة للتوسعة، لكن محتوى كل قسم لا يظهر إلا من وحدة موثقة.</p><div class="code">HTML + CSS + JavaScript\nNo React / No Flutter / No backend required\nCore works from index.html\nPWA caching requires localhost or HTTPS</div></article>`;
}

function handleModuleFile(e){const file=e.target.files?.[0];e.target.value='';if(!file)return;const reader=new FileReader();reader.onload=async()=>{try{const mod=JSON.parse(reader.result);validateModule(mod);await idbPutModule(mod);installedModules=await idbGetModules();showToast('تم تثبيت الوحدة');if(['library','admin','home'].includes(currentView))renderCurrent();}catch(err){alert('تعذر استيراد الوحدة: '+err.message)}};reader.readAsText(file,'utf-8');}
function validateModule(mod){const required=['id','title','type','source','version','license','records'];for(const k of required)if(!mod[k])throw new Error(`الحقل المطلوب مفقود: ${k}`);if(typeof mod.records!=='object'||Array.isArray(mod.records))throw new Error('records يجب أن يكون كائنًا بمفاتيح مثل 2:255');for(const k of Object.keys(mod.records)){if(!/^\d{1,3}:\d{1,3}$/.test(k))throw new Error(`مرجع غير صحيح: ${k}`);const [s,a]=k.split(':').map(Number);if(!ayahByRef.has(refKey(s,a)))throw new Error(`المرجع غير موجود في القرآن: ${k}`);const r=mod.records[k];if(typeof r==='string')mod.records[k]={content:r};else if(!r.content&&!r.translation)throw new Error(`لا يوجد محتوى في السجل ${k}`);}mod.formatVersion=mod.formatVersion||1;mod.installedAt=new Date().toISOString();}
function handleBackupFile(e){const file=e.target.files?.[0];e.target.value='';if(!file)return;const reader=new FileReader();reader.onload=async()=>{try{const b=JSON.parse(reader.result);if(b.format!=='aljame-backup')throw new Error('هذا الملف ليس نسخة احتياطية للجامع');if(!confirm('سيتم استبدال إعدادات المستخدم وإضافة/تحديث الوحدات الموجودة في النسخة. متابعة؟'))return;state=deepMerge(cloneValue(DEFAULT_STATE),b.state||{});saveState();for(const m of b.modules||[]){validateModule(m);await idbPutModule(m);}installedModules=await idbGetModules();applySettings();showToast('تمت استعادة النسخة الاحتياطية');renderCurrent();}catch(err){alert('تعذر الاستعادة: '+err.message)}};reader.readAsText(file,'utf-8');}
function downloadJson(filename,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}

let dbPromise;
function openDB(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('aljame_db',3);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('modules'))db.createObjectStore('modules',{keyPath:'id'});if(!db.objectStoreNames.contains('recitations'))db.createObjectStore('recitations',{keyPath:'id'});if(!db.objectStoreNames.contains('textcache'))db.createObjectStore('textcache',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
async function idbPutModule(mod){try{const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction('modules','readwrite');tx.objectStore('modules').put(mod);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{throw new Error('تعذر فتح التخزين المحلي. شغّل التطبيق عبر localhost أو HTTPS لإدارة الوحدات.');}}
async function idbGetModules(){try{const db=await openDB();return await new Promise((resolve,reject)=>{const req=db.transaction('modules').objectStore('modules').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}catch{return [];}}
async function idbGetModule(id){try{const db=await openDB();return await new Promise((resolve,reject)=>{const req=db.transaction('modules').objectStore('modules').get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}catch{return null;}}
async function idbDeleteModule(id){try{const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction('modules','readwrite');tx.objectStore('modules').delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{throw new Error('تعذر فتح التخزين المحلي. شغّل التطبيق عبر localhost أو HTTPS لإدارة الوحدات.');}}
async function idbPutRecitation(rec){try{const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction('recitations','readwrite');tx.objectStore('recitations').put(rec);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('تعذر حفظ الملف'));});}catch(e){recitationMemory.set(rec.id,rec);return;}}
async function idbGetRecitations(){let rows=[];try{const db=await openDB();rows=await new Promise((resolve,reject)=>{const req=db.transaction('recitations').objectStore('recitations').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}catch(_){}const merged=new Map(rows.map(x=>[x.id,x]));for(const [id,rec] of recitationMemory)merged.set(id,rec);return [...merged.values()].sort((a,b)=>String(b.addedAt||'').localeCompare(String(a.addedAt||'')));}
async function idbGetRecitation(id){if(recitationMemory.has(id))return recitationMemory.get(id);try{const db=await openDB();return await new Promise((resolve,reject)=>{const req=db.transaction('recitations').objectStore('recitations').get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}catch{return null;}}
async function idbDeleteRecitation(id){recitationMemory.delete(id);try{const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction('recitations','readwrite');tx.objectStore('recitations').delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{return;}}
async function idbTextCacheGet(id){try{const db=await openDB();return await new Promise((resolve,reject)=>{const req=db.transaction('textcache').objectStore('textcache').get(id);req.onsuccess=()=>resolve(req.result?.value??null);req.onerror=()=>reject(req.error);});}catch{return null;}}
async function idbTextCachePut(id,value){try{const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction('textcache','readwrite');tx.objectStore('textcache').put({id,value,at:Date.now()});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{return;}}


async function bootstrap(){
  applySettings();initNav();installedModules=await idbGetModules().catch(()=>[]);
  if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
  $('#app').hidden=false;setTimeout(()=>{$('#splash').classList.add('hide');setTimeout(()=>$('#splash').remove(),650)},500);
  routeFromHash();
}
bootstrap().catch(err=>{console.error(err);document.body.innerHTML=`<div class="fatal">حدث خطأ أثناء تشغيل التطبيق: ${esc(err.message)}</div>`});
})();
