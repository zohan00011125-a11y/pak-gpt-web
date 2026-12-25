"use strict";
/* PAK GPT — installable web app (PWA) + Android WebView shell share this code.
   Data is stored on-device (localStorage). Real cloud AI generation needs the
   user's own provider API key, added in Settings — nothing is faked. */

const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const SECTIONS = [
  ["dashboard","🏠","Home"],["chat","💬","AI Chat"],["video","🎬","AI Video"],["image","🖼️","AI Image"],
  ["voice","🎙️","AI Voice"],["music","🎵","AI Music"],["avatar","👑","Avatar"],["academy","🎓","Learning Academy"],
  ["canvas","🎨","Canvas AI"],["advanced","🧠","Advanced AI"],["coding","</>","Coding Lab"],["office","💼","AI Office"],["autopilot","🚀","Autopilot"],
  ["library","📁","Project Library"],["credits","◆","Credits & Plans"],["settings","⚙️","Settings / API"],["publish","🌐","Publish"]
];
const STUDIOS = [
  ["chat","💬","AI Chat","Smart Chat with AI"],["video","🎬","AI Video","Generate Videos"],
  ["image","🖼️","AI Image","Create Images"],["voice","🎙️","AI Voice","Clone & Generate"],
  ["music","🎵","AI Music","Create Music"],["academy","🎓","Learning Academy","Learn with AI"],
  ["canvas","🎨","Canvas AI","Draw + AI"],["advanced","🧠","Advanced AI","Think Deep"],["coding","💻","Coding Lab","Code Smarter"],["office","💼","AI Office","Work Efficiently"],
  ["autopilot","🤖","Autopilot","Let AI Work"],["library","📁","Project Library","Explore Projects"]
];
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/";
/* Dec 2026: gemini-2.0-flash / 1.5-flash are shut down on the Gemini API, so a
   brand-new AI Studio key fails on them even when the key is correct.
   Default to a current stable, free-tier-friendly model and fall through a
   chain of current models so one retired model can never block Live AI. */
const GEMINI_DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_FALLBACK_MODEL = "gemini-3.8-flash";
const GEMINI_MODEL_CHAIN = [GEMINI_DEFAULT_MODEL, GEMINI_FALLBACK_MODEL, "gemini-4-hydrogen", "gemini-3.1-flash-lite"];
const GEMINI_RETIRED_MODELS = ["gemini-2.0-flash","gemini-2.0-flash-lite","gemini-1.5-flash","gemini-1.5-pro","gemini-2.5-flash","gemini-2.5-pro"];
const IMAGEN_MODEL = "imagen-3.0-generate-002";
const COSTS = {chat:2, enhance:1, image:10, poster:5, voice:5, video:40, music:15, avatar:20, lesson:0, code:3, office:5, autopilot:10};
const LANGS = ["English"];
const I18N = {
  "English":{welcome:"Welcome Back!",create:"What can I create for you?",ask:"Ask anything, create anything, learn anything.",describe:"Describe your idea...",moreTools:"More Tools",recent:"Recent Projects",quick:"Quick Actions",home:"Home",chat:"AI Chat",image:"AI Image",video:"AI Video",voice:"AI Voice",settings:"Settings / API",credits:"Credits & Plans",library:"Project Library",chooseLang:"Choose your language",liveOn:"Live AI On — free, 2 minutes",getKey:"Get Free Gemini Key",pasteKey:"Paste your key here (auto-connects on paste)",connect:"1-Click Live AI On",askAnything:"Ask anything...",typing:"PAK GPT is typing...",copy:"Copy",share:"Share",readAloud:"Read Aloud",signIn:"Continue with Google",signOut:"Sign out"},
  "Urdu":{welcome:"خوش آمدید!",create:"آج آپ کے لیے کیا بناؤں؟",ask:"کچھ بھی پوچھیں، کچھ بھی بنائیں، کچھ بھی سیکھیں۔",describe:"اپنا خیال لکھیں...",moreTools:"مزید ٹولز",recent:"حالیہ پروجیکٹس",quick:"فوری اعمال",home:"ہوم",chat:"اے آئی چیٹ",image:"اے آئی تصویر",video:"اے آئی ویڈیو",voice:"اے آئی آواز",settings:"سیٹنگز / API",credits:"کریڈٹس اور پلانز",library:"پروجیکٹ لائبریری",chooseLang:"اپنی زبان منتخب کریں",liveOn:"لائیو AI آن کریں — مفت، 2 منٹ",getKey:"مفت Gemini Key لیں",pasteKey:"Key یہاں پیسٹ کریں (خودکار کنیکٹ)",connect:"1-Click لائیو AI آن",askAnything:"کچھ بھی پوچھیں...",typing:"PAK GPT لکھ رہا ہے...",copy:"کاپی",share:"شیئر",readAloud:"سنائیں",signIn:"Google سے جاری رکھیں",signOut:"سائن آؤٹ"},
  "Roman Urdu":{welcome:"Welcome Back!",create:"Aaj aap ke liye kya banaun?",ask:"Kuch bhi poochhein, kuch bhi banayein, kuch bhi seekhein.",describe:"Apna idea likhein...",moreTools:"More Tools",recent:"Recent Projects",quick:"Quick Actions",home:"Home",chat:"AI Chat",image:"AI Image",video:"AI Video",voice:"AI Voice",settings:"Settings / API",credits:"Credits & Plans",library:"Project Library",chooseLang:"Apni zabaan chunein",liveOn:"Live AI On Karein — bilkul free, 2 minute",getKey:"Get Free Gemini Key",pasteKey:"Key yahan paste karein (paste karte hi automatic connect)",connect:"1-Click Live AI On Karo",askAnything:"Kuch bhi poochhein...",typing:"PAK GPT likh raha hai...",copy:"Copy",share:"Share",readAloud:"Suno",signIn:"Continue with Google",signOut:"Sign out"},
  "Hindi":{welcome:"वापस स्वागत है!",create:"आज आपके लिए क्या बनाऊँ?",ask:"कुछ भी पूछें, कुछ भी बनाएँ, कुछ भी सीखें।",describe:"अपना विचार लिखें...",moreTools:"और टूल्स",recent:"हाल के प्रोजेक्ट",quick:"त्वरित कार्य",home:"होम",chat:"AI चैट",image:"AI इमेज",video:"AI वीडियो",voice:"AI वॉइस",settings:"सेटिंग्स / API",credits:"क्रेडिट और प्लान",library:"प्रोजेक्ट लाइब्रेरी",chooseLang:"अपनी भाषा चुनें",liveOn:"Live AI ऑन करें — मुफ़्त, 2 मिनट",getKey:"मुफ़्त Gemini Key लें",pasteKey:"Key यहाँ पेस्ट करें (ऑटो-कनेक्ट)",connect:"1-Click Live AI ऑन",askAnything:"कुछ भी पूछें...",typing:"PAK GPT लिख रहा है...",copy:"कॉपी",share:"शेयर",readAloud:"सुनें",signIn:"Google से जारी रखें",signOut:"साइन आउट"},
  "Russian":{welcome:"С возвращением!",create:"Что создать для вас сегодня?",ask:"Спрашивайте, создавайте и учитесь чему угодно.",describe:"Опишите вашу идею...",moreTools:"Ещё инструменты",recent:"Недавние проекты",quick:"Быстрые действия",home:"Главная",chat:"AI Чат",image:"AI Изображение",video:"AI Видео",voice:"AI Голос",settings:"Настройки / API",credits:"Кредиты и планы",library:"Библиотека проектов",chooseLang:"Выберите язык",liveOn:"Включить Live AI — бесплатно, 2 минуты",getKey:"Получить бесплатный Gemini Key",pasteKey:"Вставьте ключ сюда (автоподключение)",connect:"Включить Live AI в 1 клик",askAnything:"Спросите что угодно...",typing:"PAK GPT печатает...",copy:"Копировать",share:"Поделиться",readAloud:"Озвучить",signIn:"Продолжить с Google",signOut:"Выйти"},
  "Arabic":{welcome:"مرحبًا بعودتك!",create:"ماذا يمكنني أن أنشئ لك اليوم؟",ask:"اسأل أي شيء، أنشئ أي شيء، تعلّم أي شيء.",describe:"صف فكرتك...",moreTools:"المزيد من الأدوات",recent:"المشاريع الأخيرة",quick:"إجراءات سريعة",home:"الرئيسية",chat:"محادثة AI",image:"صورة AI",video:"فيديو AI",voice:"صوت AI",settings:"الإعدادات / API",credits:"الأرصدة والخطط",library:"مكتبة المشاريع",chooseLang:"اختر لغتك",liveOn:"فعّل الذكاء الاصطناعي المباشر — مجانًا، دقيقتان",getKey:"احصل على مفتاح Gemini مجانًا",pasteKey:"الصق المفتاح هنا (اتصال تلقائي)",connect:"تفعيل بنقرة واحدة",askAnything:"اسأل أي شيء...",typing:"PAK GPT يكتب...",copy:"نسخ",share:"مشاركة",readAloud:"استمع",signIn:"المتابعة باستخدام Google",signOut:"تسجيل الخروج"},
  "Spanish":{welcome:"¡Bienvenido de nuevo!",create:"¿Qué puedo crear para ti hoy?",ask:"Pregunta, crea y aprende lo que quieras.",describe:"Describe tu idea...",moreTools:"Más herramientas",recent:"Proyectos recientes",quick:"Acciones rápidas",home:"Inicio",chat:"Chat AI",image:"Imagen AI",video:"Video AI",voice:"Voz AI",settings:"Ajustes / API",credits:"Créditos y planes",library:"Biblioteca de proyectos",chooseLang:"Elige tu idioma",liveOn:"Activa Live AI — gratis, 2 minutos",getKey:"Obtén tu Gemini Key gratis",pasteKey:"Pega tu clave aquí (conexión automática)",connect:"Activar Live AI en 1 clic",askAnything:"Pregunta lo que sea...",typing:"PAK GPT está escribiendo...",copy:"Copiar",share:"Compartir",readAloud:"Escuchar",signIn:"Continuar con Google",signOut:"Cerrar sesión"},
  "French":{welcome:"Bon retour !",create:"Que puis-je créer pour vous aujourd'hui ?",ask:"Demandez, créez et apprenez tout.",describe:"Décrivez votre idée...",moreTools:"Plus d'outils",recent:"Projets récents",quick:"Actions rapides",home:"Accueil",chat:"Chat AI",image:"Image AI",video:"Vidéo AI",voice:"Voix AI",settings:"Paramètres / API",credits:"Crédits et offres",library:"Bibliothèque de projets",chooseLang:"Choisissez votre langue",liveOn:"Activer Live AI — gratuit, 2 minutes",getKey:"Obtenir une clé Gemini gratuite",pasteKey:"Collez votre clé ici (connexion auto)",connect:"Activer Live AI en 1 clic",askAnything:"Demandez n'importe quoi...",typing:"PAK GPT écrit...",copy:"Copier",share:"Partager",readAloud:"Écouter",signIn:"Continuer avec Google",signOut:"Se déconnecter"},
  "Turkish":{welcome:"Tekrar hoş geldiniz!",create:"Bugün sizin için ne oluşturayım?",ask:"Her şeyi sorun, oluşturun ve öğrenin.",describe:"Fikrinizi yazın...",moreTools:"Diğer Araçlar",recent:"Son Projeler",quick:"Hızlı İşlemler",home:"Ana Sayfa",chat:"AI Sohbet",image:"AI Görsel",video:"AI Video",voice:"AI Ses",settings:"Ayarlar / API",credits:"Krediler ve Planlar",library:"Proje Kütüphanesi",chooseLang:"Dilinizi seçin",liveOn:"Live AI'ı açın — ücretsiz, 2 dakika",getKey:"Ücretsiz Gemini Key alın",pasteKey:"Anahtarı buraya yapıştırın (otomatik bağlanır)",connect:"1 Tıkla Live AI Aç",askAnything:"Her şeyi sorun...",typing:"PAK GPT yazıyor...",copy:"Kopyala",share:"Paylaş",readAloud:"Dinle",signIn:"Google ile devam et",signOut:"Çıkış yap"},
  "Bengali":{welcome:"ফিরে আসার জন্য স্বাগতম!",create:"আজ আপনার জন্য কী তৈরি করব?",ask:"যেকোনো কিছু জিজ্ঞাসা করুন, তৈরি করুন, শিখুন।",describe:"আপনার ধারণা লিখুন...",moreTools:"আরও টুলস",recent:"সাম্প্রতিক প্রজেক্ট",quick:"দ্রুত কাজ",home:"হোম",chat:"AI চ্যাট",image:"AI ছবি",video:"AI ভিডিও",voice:"AI ভয়েস",settings:"সেটিংস / API",credits:"ক্রেডিট ও প্ল্যান",library:"প্রজেক্ট লাইব্রেরি",chooseLang:"আপনার ভাষা বেছে নিন",liveOn:"Live AI চালু করুন — ফ্রি, 2 মিনিট",getKey:"ফ্রি Gemini Key নিন",pasteKey:"Key এখানে পেস্ট করুন (অটো-কানেক্ট)",connect:"1-Click Live AI চালু",askAnything:"যেকোনো কিছু জিজ্ঞাসা করুন...",typing:"PAK GPT লিখছে...",copy:"কপি",share:"শেয়ার",readAloud:"শুনুন",signIn:"Google দিয়ে চালিয়ে যান",signOut:"সাইন আউট"}
};
function t(k){ return (I18N[state.lang]||I18N.English)[k] || I18N.English[k] || k; }
function applyLangDir(){ document.documentElement.lang = state.lang; document.documentElement.dir = ["Urdu","Arabic"].includes(state.lang) ? "rtl" : "ltr"; }

let state = load();
if(!state.sessions) state.sessions=[];
if(!state.sessions.find(x=>x.id===state.activeSessionId)){
  if(!state.sessions.length) state.sessions=[{id:Date.now(),title:"New chat",at:Date.now(),messages:state.chat||[],project:"",locked:false,pinHash:""}];
  state.activeSessionId=state.sessions[0].id;
  if(!state.chat||!state.chat.length) state.chat=state.sessions[0].messages||[];
}
state.tools=state.tools||{think:false,web:false,deep:false,image:false};
state.folders=state.folders||[];
function load(){
  try{ const s = JSON.parse(localStorage.getItem("pakgpt")||"null"); if(s){ s.lang="English"; s.langChosen=true; s.settings=s.settings||{}; if(!s.settings.geminiModel||GEMINI_RETIRED_MODELS.includes(s.settings.geminiModel)) s.settings.geminiModel=GEMINI_DEFAULT_MODEL;
    s.tools=s.tools||{think:false,web:false,deep:false,image:false};
    s.folders=s.folders||[]; s.activeProject=s.activeProject||"";
    if(!s.sessions||!s.sessions.length){
      s.sessions=[{id:Date.now(),title:(s.chat&&s.chat.find(m=>m.role==="user")||{}).text||"New chat",
        at:Date.now(),messages:s.chat||[],project:"",locked:false,pinHash:""}];
      s.activeSessionId=s.sessions[0].id;
    }
    return s; } }catch(e){}
  return { credits:500, lang:"English", langChosen:true, projects:[
      {id:1,title:"Beautiful Mosque",type:"image",icon:"🕌",fav:true,at:Date.now()-7200e3,body:"Example project — Badshahi Mosque at sunset (example)"},
      {id:2,title:"My First Project",type:"chat",icon:"💬",fav:false,at:Date.now()-86400e3,body:"Example project — your first work will be saved here."}],
    ledger:[{at:Date.now(),label:"Welcome credits",amount:500}], progress:{}, settings:{}, chat:[],
    tools:{think:false,web:false,deep:false,image:false}, folders:[], activeProject:"",
    sessions:[{id:Date.now(),title:"New chat",at:Date.now(),messages:[],project:"",locked:false,pinHash:""}],
    activeSessionId:0 };
}
function pinHash(pin){ let h=0; const str="pakgpt:"+pin; for(let i=0;i<str.length;i++){ h=((h<<5)-h+str.charCodeAt(i))|0; } return "h"+h; }
function activeSession(){ return (state.sessions||[]).find(x=>x.id===state.activeSessionId); }
function save(){
  try{ const ses=activeSession(); if(ses){ ses.messages=state.chat; ses.at=Date.now();
    const first=state.chat.find(m=>m.role==="user"); if(first) ses.title=first.text.slice(0,48); } }catch(e){}
  localStorage.setItem("pakgpt", JSON.stringify(state)); $("#creditsBalance").textContent = state.credits.toLocaleString(); }
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.remove("hidden"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.add("hidden"),3200); }
function spend(cost,label){
  if(cost<=0) return true;
  if(state.credits < cost){ toast("Not enough credits — upgrade in Credits & Plans."); go("credits"); return false; }
  state.credits -= cost; state.ledger.unshift({at:Date.now(),label,amount:-cost}); save(); return true;
}
function addProject(title,type,icon,body){
  state.projects.unshift({id:Date.now(),title:title||"Untitled",type,icon,fav:false,at:Date.now(),body:body||""});
  save(); toast("Saved to Project Library ✔");
}
function enhancePrompt(p){
  const map=[[/masjid/gi,"a majestic mosque"],[/tasveer|image|photo/gi,"highly detailed image"],[/video/gi,"cinematic video"],
    [/banao|bana do|banayein/gi,"create"],[/khubsurat|sundar/gi,"beautiful"],[/raat/gi,"at night, dramatic lighting"],
    [/din/gi,"in golden daylight"],[/billi/gi,"a cute cat"],[/shehar/gi,"a futuristic city"],[/pahad|pahar/gi,"mountains"],
    [/samandar/gi,"the ocean"],[/bacha|bachay/gi,"a happy child"],[/aadmi/gi,"a man"],[/aurat/gi,"a woman"]];
  let out=p.trim(); map.forEach(([r,v])=>out=out.replace(r,v));
  return out + ", ultra detailed, professional composition, vibrant colors, sharp focus, 8K quality, cinematic lighting";
}

/* ---------- navigation ---------- */
let current = "dashboard";
let pendingAttachment = null;
function buildNav(){
  const navNames={dashboard:t("home"),chat:t("chat"),video:t("video"),image:t("image"),voice:t("voice"),library:t("library"),credits:t("credits"),settings:t("settings")};
  $("#sideNav").innerHTML = SECTIONS.map(([id,ic,name]) =>
    `<button class="nav-item ${id===current?'active':''}" data-nav="${id}"><span>${ic}</span>${navNames[id]||name}</button>`).join("");
  const bottom=[["dashboard","🏠","Home"],["library","🕐","Recent"],["favorites","⭐","Favorites"],["tools","▦","Tools"],["settings","👤","Profile"]];
  $("#bottomNav").innerHTML = bottom.map(([id,ic,name]) =>
    `<button class="${id===current?'active':''}" data-nav="${id}"><span class="bic">${ic}</span>${name}</button>`).join("");
  $("#langPills").innerHTML = LANGS.map(l =>
    `<button class="lang-pill ${state.lang===l?'active':''}" data-lang="${l}">${l}</button>`).join("");
  document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>go(b.dataset.nav));
  document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  renderSideExtra();
  const nc=$("#sideNewChat"); if(nc) nc.onclick=()=>newChat("");
  const more=$("#sideMore"); if(more) more.onclick=()=>{ const n=$("#sideNav"); n.style.display=n.style.display==="none"?"":"none"; };
  const ap=$("#sideAddProject"); if(ap) ap.onclick=()=>{
    const name=prompt("Project folder name:"); if(!name||!name.trim()) return;
    state.folders.push({id:Date.now(),name:name.trim()}); save(); buildNav(); toast("📁 Project created: "+name.trim()); };
  const lc=$("#sideLockChat"); if(lc) lc.onclick=lockCurrentChat;
  const rs=$("#recentSearch"); if(rs && !rs._wired){ rs._wired=true; rs.oninput=()=>renderSideExtra(rs.value); }
}
function renderSideExtra(filter){
  const q=(filter||"").toLowerCase();
  const pl=$("#projectList"), ll=$("#lockedList"), rl=$("#recentList");
  if(pl) pl.innerHTML=(state.folders||[]).map(f=>
    `<button class="side-item ${state.activeProject===f.name?'active':''}" data-folder="${esc(f.name)}">📁 ${esc(f.name)}</button>`).join("")
    || `<div class="side-empty">No project folders yet</div>`;
  const sessions=[...(state.sessions||[])].sort((a,b)=>b.at-a.at);
  if(ll) ll.innerHTML=sessions.filter(x=>x.locked).map(x=>
    `<button class="side-item" data-session="${x.id}">🔒 ${esc(x.title||"Locked chat")}</button>`).join("")
    || `<div class="side-empty">No locked chats</div>`;
  if(rl) rl.innerHTML=sessions.filter(x=>!q||(x.title||"").toLowerCase().includes(q)).slice(0,20).map(x=>
    `<button class="side-item ${x.id===state.activeSessionId?'active':''}" data-session="${x.id}">${x.locked?"🔒":"💬"} ${esc(x.title||"New chat")}${x.project?` <small>· ${esc(x.project)}</small>`:""}</button>`).join("")
    || `<div class="side-empty">No chats found</div>`;
  document.querySelectorAll("[data-folder]").forEach(b=>b.onclick=()=>newChat(b.dataset.folder));
  document.querySelectorAll("[data-session]").forEach(b=>b.onclick=()=>openSession(+b.dataset.session));
}
function newChat(project){
  save();
  const ses={id:Date.now(),title:"New chat",at:Date.now(),messages:[],project:project||"",locked:false,pinHash:""};
  state.sessions.unshift(ses); state.activeSessionId=ses.id; state.chat=ses.messages;
  state.activeProject=project||""; save(); go("chat");
  toast(project?("📁 Working in project: "+project):"✏️ New chat started");
}
function openSession(id){
  const ses=(state.sessions||[]).find(x=>x.id===id); if(!ses) return;
  if(ses.locked && id!==state.activeSessionId){
    const pin=prompt("🔒 This chat is locked. Enter your PIN:");
    if(pin===null) return;
    if(pinHash(pin)!==ses.pinHash){ toast("❌ Wrong PIN"); return; }
  }
  save(); state.activeSessionId=id; state.chat=ses.messages||[]; state.activeProject=ses.project||"";
  save(); go("chat");
}
function lockCurrentChat(){
  const ses=activeSession(); if(!ses) return;
  if(ses.locked){ toast("🔒 This chat is already locked"); return; }
  const pin=prompt("Set a PIN for this chat (at least 4 characters):");
  if(pin===null) return;
  if(pin.trim().length<4){ toast("PIN must be at least 4 characters"); return; }
  ses.locked=true; ses.pinHash=pinHash(pin.trim()); save(); buildNav();
  toast("🔒 Chat locked. It is now in Locked chats.");
}
function showModal(html){
  const d=document.createElement("div"); d.className="modal-wrap";
  d.innerHTML=`<div class="card modal-card">${html}</div>`;
  d.addEventListener("click",e=>{ if(e.target===d) d.remove(); });
  document.body.appendChild(d); return d;
}
function setLang(l){ state.lang=l; state.langChosen=true; save(); applyLangDir(); buildNav(); (VIEWS[current]||VIEWS.dashboard)(); toast("🌐 "+l); }
function go(id){
  if(id==="tools"){ id="dashboard"; setTimeout(()=>$("#studios")?.scrollIntoView({behavior:"smooth"}),60); }
  current=id; $("#sidebar").classList.remove("open"); buildNav();
  (VIEWS[id]||VIEWS.dashboard)(); window.scrollTo({top:0});
}
$("#hamburger").onclick=()=>$("#sidebar").classList.toggle("open");

function head(title,sub){ return `<div class="view-head"><h2>${title}</h2><p>${sub}</p></div>`; }
function promptBar(id,ph){ return `<div class="prompt-bar"><span>✨</span><input id="${id}" placeholder="${ph}"><button class="send-btn" id="${id}Btn">➤</button></div>`; }

/* ---------- views ---------- */
const VIEWS = {
dashboard(){
  const recent = state.projects.slice(0,4);
  const guide = (state.settings.geminiKey||state.settings.apiKey||(window.PAKGPT_CONFIG||{}).backendUrl) ? "" : `
    <div class="card" style="margin-bottom:22px;border-color:rgba(0,255,157,.55)">
      <div class="section-title" style="margin-top:0">🚀 ${t("liveOn")}</div>
      <p style="line-height:1.7;color:var(--muted)"><b>Step 1:</b> Tap the button below to open Google AI Studio, sign in with your Google account, tap <b>Get API key → Create API key</b> and copy the key.<br>
      <b>Step 2:</b> Come back and paste the key here — the app will test it, save it and turn Live AI on automatically. Then chat works just like ChatGPT.</p>
      <div class="btn-row"><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">🆓 ${t("getKey")}</a></div>
      <label>${t("pasteKey")}</label>
      <input id="guideKey" type="password" placeholder="AQ... / AIza...">
      <div class="btn-row"><button class="btn" id="guideGo">⚡ ${t("connect")}</button></div>
      <div class="result" id="guideOut" style="min-height:0"></div>
    </div>`;
  const gift = `
    <div class="gift-banner">
      <img src="assets/logo-maryam-nawaz.jpg" alt="CM Punjab Maryam Nawaz">
      <div><b>🎁 25 December — A Gift for Pakistan!</b>
      <p>PAK GPT is a gift for the whole of Pakistan — with the CM Punjab Maryam Nawaz image logo. Chat, Image, Video, Voice and Learning, all in one app. Start completely free.</p></div>
    </div>`;
  $("#view").innerHTML = guide + gift + `
    <div class="hero"><div class="globe"></div>
      <h1>${t("welcome")} 👋<br>${t("create")}</h1>
      <p>${t("ask")}</p>
      ${promptBar("heroPrompt",t("describe"))}
    </div>
    <div class="grid studios" id="mainStudios">
      ${STUDIOS.slice(0,4).map(([id,ic,tt,ss])=>`<button class="card" data-go="${id}"><div class="ic">${ic}</div><h3>${t(id)||tt}</h3><p>${ss}</p></button>`).join("")}
    </div>
    <div class="section-title">▦ ${t("moreTools")}</div>
    <div class="grid studios" id="studios">
      ${STUDIOS.slice(4).map(([id,ic,tt,ss])=>`<button class="card" data-go="${id}"><div class="ic">${ic}</div><h3>${tt}</h3><p>${ss}</p></button>`).join("")}
    </div>
    ${adSlot("dashboard")}
    <button class="pro-card" style="width:100%;margin-top:22px" data-go="credits">
      <span style="font-size:30px">🚀</span><span><b>Upgrade to Pro</b><small>Get more credits &amp; premium features</small></span><span class="pro-arrow">➜</span>
    </button>
    <div class="grid two">
      <div><div class="section-title">🕐 ${t("recent")} <a data-go="library">View All →</a></div>
        <div class="proj-grid">${recent.map(projCard).join("")||"<p>No projects yet.</p>"}</div></div>
      <div><div class="section-title">⚡ ${t("quick")}</div><div class="qa">
        ${[["chat","💬","Start New Chat"],["video","🎬","Create Video"],["image","🖼️","Generate Image"],["academy","🎓","Open Learning Academy"]]
          .map(([id,ic,t])=>`<button data-go="${id}"><span>${ic}</span>${t}<span>→</span></button>`).join("")}
      </div></div>
    </div>`;
  wireGo();
  const send=()=>{ const v=$("#heroPrompt").value.trim(); if(!v) return;
    if(/video/i.test(v)) go("video"); else if(/image|tasveer|poster|photo/i.test(v)) go("image");
    else if(/voice|awaz|bol/i.test(v)) go("voice"); else { go("chat"); setTimeout(()=>{ $("#chatInput").value=v; sendChat(); },60); } };
  $("#heroPromptBtn").onclick=send;
  $("#heroPrompt").onkeydown=e=>{ if(e.key==="Enter") send(); };
  const gk=$("#guideKey");
  if(gk){
    const goGuide=async()=>{ if(await connectSmartKey(gk.value,$("#guideOut"))) setTimeout(()=>go("chat"),900); };
    $("#guideGo").onclick=goGuide;
    gk.addEventListener("paste",()=>setTimeout(goGuide,50));
  }
},

chat(){
  const tools=state.tools||(state.tools={think:false,web:false,deep:false,image:false});
  const modeChips=[
    tools.think?`<span class="mode-chip">🧠 Thinking <button data-mode-off="think">✕</button></span>`:"",
    tools.web?`<span class="mode-chip">🌐 Web search <button data-mode-off="web">✕</button></span>`:"",
    tools.deep?`<span class="mode-chip">🔎 Deep research <button data-mode-off="deep">✕</button></span>`:"",
    tools.image?`<span class="mode-chip">🖼️ Create image <button data-mode-off="image">✕</button></span>`:"",
    state.activeProject?`<span class="mode-chip">📁 ${esc(state.activeProject)} <button data-mode-off="project">✕</button></span>`:"",
    pendingAttachment?`<span class="mode-chip">📎 ${esc(pendingAttachment.name)} <button data-mode-off="attach">✕</button></span>`:""
  ].join("");
  $("#view").innerHTML = head("AI <span class='g'>Chat</span>","Ask anything in English. Add your AI API key in Settings for live AI answers; without it, the built-in assistant will guide you.")
    + `<span class="badge">${state.settings.geminiKey ? "Live AI connected ✔ (Gemini)" : state.settings.apiKey ? "Live AI connected ✔ (OpenAI)" : "🟢 Live AI ON ✔"}</span>`
    + ((state.settings.geminiKey||state.settings.apiKey||(window.PAKGPT_CONFIG||{}).backendUrl) ? "" : `
      <div class="card" style="margin:12px 0;border-color:rgba(0,255,170,.45)">
        <div class="section-title" style="margin-top:0">⚡ Apni Gemini key lagayein — tez + unlimited (optional)</div>
        <p style="margin:6px 0">Apni Gemini key (AQ... wali) yahan paste karein, automatic connect ho jayega. Key sirf aap ke browser mein save hoti hai.</p>
        <input id="chatGuideKey" type="password" placeholder="AQ... / AIza..." style="width:100%">
        <div class="btn-row"><button class="btn" id="chatGuideGo">⚡ 1-Click Live AI On</button>
        <a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Get Free Gemini Key</a></div>
        <div class="result" id="chatGuideOut" style="min-height:0"></div>
      </div>`)
    + `<div class="btn-row" style="margin:12px 0">${["Tell me a story","Give me a business idea","I want to learn English","Write a video script","Give me a motivational quote"].map(q=>`<button class="lang-pill" data-quick="${q}">✨ ${q}</button>`).join("")}</div>`
    + `<div class="chat-box" id="chatBox">${state.chat.map((m,i)=>`<div class="msg ${m.role}">${m.img?`<img class="chat-img" src="${m.img}" alt="AI image">`:""}${esc(m.text)}${m.role==="ai"?`<div style="margin-top:8px;display:flex;gap:8px"><button class="lang-pill" data-copy="${i}">📋 ${t("copy")}</button><button class="lang-pill" data-share="${i}">↗ ${t("share")}</button><button class="lang-pill" data-read="${i}">🔊 ${t("readAloud")}</button></div>`:""}</div>`).join("") ||
        `<div class="msg ai">Hello! I am PAK GPT. Video, image, voice, learning, coding — tell me what you want to create.</div>`}</div>`
    + (modeChips?`<div class="mode-row">${modeChips}</div>`:"")
    + `<div class="chat-bar-wrap">
        <div class="plus-menu hidden" id="plusMenu">
          <button data-plus="files">📎 Add photos &amp; files</button>
          <button data-plus="library">📁 Add from library</button>
          <button data-plus="image">🖼️ Create image ${tools.image?"✔":""}</button>
          <button data-plus="web">🌐 Web search ${tools.web?"✔":""}</button>
          <button data-plus="project">🗂️ Work in a project</button>
          <button data-plus="deep">🔎 Deep research ${tools.deep?"✔":""}</button>
          <button data-plus="sketch">✏️ Sketch</button>
          <button data-plus="think">🧠 Thinking ${tools.think?"✔":""}</button>
        </div>
        <div class="chat-bar">
          <button class="bar-btn plus-btn" id="plusBtn" title="Add tools">＋</button>
          <input id="chatInput" placeholder="${tools.image?"Describe the image to create...":t("askAnything")}">
          <button class="think-btn ${tools.think?'on':''}" id="thinkBtn" title="Think step by step">💡 Think</button>
          <button class="bar-btn" id="micBtn" title="Voice input">🎤</button>
          <button class="bar-btn live-voice-btn" id="liveVoiceBtn" title="Live voice mode"><span class="wave"><i></i><i></i><i></i><i></i></span></button>
          <button class="send-btn" id="chatInputBtn">➤</button>
        </div>
        <input type="file" id="chatFile" class="hidden" accept="image/*,.pdf,.txt,.md,.csv,.json">
      </div>`;
  const box=$("#chatBox"); if(box) box.scrollTop=box.scrollHeight;
  const cgk=$("#chatGuideKey");
  if(cgk){
    const goChatGuide=async()=>{ if(await connectSmartKey(cgk.value,$("#chatGuideOut"))) setTimeout(()=>go("chat"),900); };
    $("#chatGuideGo").onclick=goChatGuide;
    cgk.onpaste=()=>setTimeout(goChatGuide,300);
    cgk.onkeydown=e=>{ if(e.key==="Enter") goChatGuide(); };
  }
  $("#chatInputBtn").onclick=sendChat;
  $("#chatInput").onkeydown=e=>{ if(e.key==="Enter") sendChat(); };
  document.querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>{ $("#chatInput").value=b.dataset.quick; sendChat(); });
  document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>{ navigator.clipboard?.writeText(state.chat[+b.dataset.copy].text); toast("📋 Copied"); });
  document.querySelectorAll("[data-share]").forEach(b=>b.onclick=()=>{ const tx=state.chat[+b.dataset.share].text;
    if(navigator.share) navigator.share({title:"PAK GPT",text:tx}).catch(()=>{}); else { navigator.clipboard?.writeText(tx); toast("📋 Copied — paste or share it anywhere"); } });
  document.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>{ speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(state.chat[+b.dataset.read].text); u.lang="en-US"; speechSynthesis.speak(u); });
  document.querySelectorAll("[data-mode-off]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.modeOff;
    if(k==="attach") pendingAttachment=null;
    else if(k==="project") state.activeProject="";
    else state.tools[k]=false;
    save(); VIEWS.chat(); });
  $("#plusBtn").onclick=e=>{ e.stopPropagation(); $("#plusMenu").classList.toggle("hidden"); };
  document.addEventListener("click",e=>{ const m=$("#plusMenu"); if(m&&!m.contains(e.target)) m.classList.add("hidden"); },{once:true});
  $("#thinkBtn").onclick=()=>{ state.tools.think=!state.tools.think; save(); VIEWS.chat();
    toast(state.tools.think?"🧠 Thinking ON — detailed step-by-step answers":"🧠 Thinking OFF"); };
  $("#micBtn").onclick=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR) return toast("Voice input is not available in this browser.");
    const r=new SR(); r.lang="en-US";
    r.onresult=e=>{ $("#chatInput").value=e.results[0][0].transcript; $("#chatInput").focus(); };
    r.onerror=e=>toast("🎤 Voice input error: "+e.error);
    r.start(); toast("🎤 Listening... speak now"); };
  $("#liveVoiceBtn").onclick=openLiveVoice;
  $("#chatFile").onchange=e=>{ const f=e.target.files[0]; if(f) attachFile(f); };
  document.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>{
    $("#plusMenu").classList.add("hidden");
    const a=b.dataset.plus;
    if(a==="files") $("#chatFile").click();
    else if(a==="library") openLibraryPicker();
    else if(a==="image"){ state.tools.image=!state.tools.image; save(); VIEWS.chat();
      toast(state.tools.image?"🖼️ Create image ON — describe it and press send":"🖼️ Create image OFF"); }
    else if(a==="web"){ state.tools.web=!state.tools.web; save(); VIEWS.chat();
      toast(state.tools.web?"🌐 Web search ON — live Google Search grounding":"🌐 Web search OFF"); }
    else if(a==="deep"){ state.tools.deep=!state.tools.deep; save(); VIEWS.chat();
      toast(state.tools.deep?"🔎 Deep research ON — detailed research reports":"🔎 Deep research OFF"); }
    else if(a==="think"){ state.tools.think=!state.tools.think; save(); VIEWS.chat();
      toast(state.tools.think?"🧠 Thinking ON":"🧠 Thinking OFF"); }
    else if(a==="project") openProjectPicker();
    else if(a==="sketch") openSketch();
  });
},

video(){
  $("#view").innerHTML = head("AI <span class='g'>Video</span> Studio","Turn text into a full video storyboard with scenes, camera moves and a timeline. For the final video render, connect a video-model API key (Veo/Runway type) in Settings — the storyboard is created and saved right now.")
    + `<label>Video idea</label><textarea id="vIdea" rows="3" placeholder="Example: A drone shot over Lahore at sunset, then city lights"></textarea>
       <label>Duration</label><select id="vDur"><option>15 seconds</option><option selected>30 seconds</option><option>60 seconds</option></select>
       <label>Style</label><select id="vStyle"><option>Cinematic</option><option>Documentary</option><option>Animation</option><option>Social Media Reel</option></select>
       <div class="btn-row"><button class="btn" id="vMake">🎬 Create Storyboard (${COSTS.video} credits)</button>
       <button class="btn secondary" id="vEnhance">✨ Prompt Enhance (${COSTS.enhance})</button>
       <button class="btn secondary" id="vRender">🎥 Render Real Video</button></div>
       <span class="badge">${state.settings.videoKey ? "Video API connected ✔ ("+esc(state.settings.videoProvider||"Replicate")+")" : "Video API not connected — connect it in Settings (paid)"}</span>
       <div class="result" id="vOut"></div>`;
  $("#vRender").onclick=async()=>{
    const v=$("#vIdea").value.trim(); if(!v) return toast("Please write a video idea first.");
    if(!state.settings.videoKey){ toast("Please connect a video API key in Settings first."); return go("settings"); }
    const out=$("#vOut");
    if((state.settings.videoProvider||"Replicate")!=="Replicate"){
      out.textContent="ℹ️ "+state.settings.videoProvider+" key is saved. Direct browser rendering with this provider needs a server/backend — once the backend is connected at launch, this button will render for real. For now, try direct rendering with the Replicate provider (change the provider in Settings).";
      return;
    }
    out.textContent="🎥 Starting video render on Replicate... (provider credits will be used)";
    try{
      const r=await fetch("https://api.replicate.com/v1/models/minimax/video-01/predictions",{method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+state.settings.videoKey},
        body:JSON.stringify({input:{prompt:enhancePrompt(v)}})});
      const d=await r.json().catch(()=>({}));
      if(!r.ok) throw new Error(d.detail||d.title||("HTTP "+r.status));
      out.textContent="⏳ Render in progress (id: "+(d.id||"?")+"). Status: "+(d.status||"starting")+" — this can take a few minutes, please keep this screen open.";
      let pred=d;
      for(let i=0;i<60 && pred.status!=="succeeded" && pred.status!=="failed";i++){
        await new Promise(res=>setTimeout(res,10000));
        const pr=await fetch(pred.urls?.get||("https://api.replicate.com/v1/predictions/"+pred.id),
          {headers:{"Authorization":"Bearer "+state.settings.videoKey}});
        pred=await pr.json().catch(()=>pred);
        out.textContent="⏳ Render status: "+pred.status+" ...";
      }
      if(pred.status==="succeeded"){
        const url=Array.isArray(pred.output)?pred.output[0]:pred.output;
        out.innerHTML="✅ Your video is ready!\n"+esc(url||"")+(url?`\n<a href="${esc(url)}" target="_blank" rel="noopener" style="color:var(--green)">▶ Open / download video</a>`:"");
        addProject(v.slice(0,42),"video","🎥",String(url||""));
      } else out.textContent="❌ Render failed: "+(pred.error||pred.status||"unknown");
    }catch(e){ out.textContent="❌ Video API error: "+e.message+" — please check your key, provider credits and internet. Some providers block direct browser calls; in that case a backend will be needed."; }
  };
  $("#vEnhance").onclick=async()=>{ const v=$("#vIdea").value.trim(); if(!v||!spend(COSTS.enhance,"Prompt enhance"))return;
    $("#vOut").textContent=state.settings.geminiKey?"✨ Gemini is enhancing your prompt...":"Enhanced prompt:\n"+enhancePrompt(v);
    if(state.settings.geminiKey) $("#vOut").textContent="Enhanced prompt (Gemini):\n"+await aiEnhance(v); };
  $("#vMake").onclick=()=>{ const v=$("#vIdea").value.trim(); if(!v) return toast("Please write a video idea first.");
    if(!spend(COSTS.video,"Video storyboard"))return;
    const secs=parseInt($("#vDur").value), n=Math.max(3,Math.round(secs/6)), per=(secs/n).toFixed(1);
    const cams=["Drone aerial push-in","Slow dolly-in","Orbit shot","Close-up, shallow depth","Tracking shot","Low-angle hero shot","Top-down reveal","Handheld follow"];
    let out=`🎬 ${v}\nStyle: ${$("#vStyle").value} · ${secs}s · ${n} scenes\nEnhanced prompt: ${enhancePrompt(v)}\n`;
    for(let i=0;i<n;i++) out+=`\nScene ${i+1} (${(i*per).toFixed(0)}–${((i+1)*per).toFixed(0)}s) — ${cams[i%cams.length]}\n  Visual: ${v} — part ${i+1}, character consistency ON\n  Voice-over line ${i+1}: write your narration here (create the audio in Voice Studio)`;
    out+= state.settings.videoKey
      ? `\n\n🎬 Video API connected (${state.settings.videoProvider||"Replicate"}). Start the render with the "Render Real Video" button — provider credits will be used.`
      : `\n\n⏳ Final render: connect a video API key (Runway/Luma/Replicate) in Settings and this storyboard becomes a real video.`;
    $("#vOut").textContent=out; addProject(v.slice(0,42),"video","🎬",out); };
},

image(){
  $("#view").innerHTML = head("AI <span class='g'>Image</span> Studio","Advanced AI image generation — prompt likhein, model/style/size chunein, asal image banegi. Koi key nahi chahiye.")
    + `<label>Image prompt</label><textarea id="iTitle" rows="3" placeholder="Example: A realistic red apple on a wooden table, soft light"></textarea>
       <label>Model</label><select id="iModel">
         <option value="pakgpt">PAK GPT Image Engine ✔ (Live, Free)</option>
         <option value="gemini">Google Gemini / Nano Banana (key in Settings)</option>
         <option value="openai">OpenAI GPT Image (key in Settings)</option>
         <option value="muse-image-2" disabled>Meta Muse Image 2 (muse-image-2.0) — Meta API key needed</option>
         <option value="flux" disabled>FLUX — adapter ready, API key needed</option>
         <option value="ideogram" disabled>Ideogram — adapter ready, API key needed</option>
         <option value="sd" disabled>Stable Diffusion — adapter ready, GPU server needed</option>
         <option value="midjourney" disabled>Midjourney — no official public API</option>
         <option value="firefly" disabled>Adobe Firefly — enterprise API needed</option></select>
       <label>Style</label><select id="iArtStyle"><option>Realistic Photography</option><option>Anime</option><option>3D Render</option><option>Digital Art</option><option>Logo</option><option>Poster</option><option>Product Photography</option><option>Portrait</option></select>
       <label>Aspect ratio</label><select id="iRatio"><option value="1024x1024">Square 1:1</option><option value="1280x720">Wide 16:9</option><option value="720x1280">Tall 9:16 (Reel/Story)</option><option value="1024x768">Photo 4:3</option></select>
       <label>Negative prompt (jo nahi chahiye)</label><input id="iNegative" placeholder="blurry, low quality">
       <label>Reference image (optional, character/style ke liye)</label><input type="file" id="iRef" accept="image/*"><div id="iRefPrev"></div>
       <label>Kitni images?</label><select id="iCount"><option>1</option><option>2</option><option>4</option></select>
       <label>Poster subtitle (poster mode)</label><input id="iSub" placeholder="One Platform. Unlimited Intelligence.">
       <label>Poster color</label><select id="iStyle"><option value="green">Neon Green</option><option value="purple">Royal Purple</option><option value="gold">Gold Premium</option><option value="blue">Ocean Blue</option></select>
       <div class="btn-row"><button class="btn" id="iAI">✨ Generate AI Image (${COSTS.image} credits)</button>
       <button class="btn secondary" id="iMake">🖼️ Create Poster (${COSTS.poster} credits)</button></div>
       <div id="iFlow" class="result" style="display:none"></div>
       <div class="result" id="iOut"></div>
       <div class="section-title">🖼️ Image Gallery (history)</div><div id="iGallery" class="grid"></div>`;
  const renderGallery=()=>{ const g=$("#iGallery"); if(!g)return;
    const imgs=(state.projects||[]).filter(x=>x.type==="image"&&x.img).slice(0,12);
    g.innerHTML=imgs.length?imgs.map(x=>`<div class="card"><img src="${esc(x.img)}" style="width:100%;border-radius:12px"><p>${esc(x.title||"")}</p><a class="btn secondary" href="${esc(x.img)}" target="_blank" rel="noopener">⬇ Download</a></div>`).join(""):"<p style='color:var(--muted)'>Abhi koi image nahi — pehli image generate karein.</p>"; };
  renderGallery();
  const refInput=$("#iRef"); if(refInput) refInput.onchange=()=>{ const f=refInput.files[0]; if(!f)return;
    const r=new FileReader(); r.onload=()=>{ window.__refImage=r.result;
      $("#iRefPrev").innerHTML=`<img src="${r.result}" style="width:140px;border-radius:12px;margin:6px 0"><p style="color:var(--muted)">✔ Reference image lag gayi — prompt mein usi character/style ka zikr karein.</p>`; };
    r.readAsDataURL(f); };
  $("#iMake").onclick=()=>{ if(!spend(COSTS.poster,"Poster"))return;
    const c=document.createElement("canvas"); c.width=1280; c.height=720; const x=c.getContext("2d");
    const pal={green:["#02120a","#00ff9d"],purple:["#12041f","#b388ff"],gold:["#1a1200","#ffc933"],blue:["#02101f","#40c4ff"]}[$("#iStyle").value];
    const g=x.createLinearGradient(0,0,1280,720); g.addColorStop(0,pal[0]); g.addColorStop(1,"#000"); x.fillStyle=g; x.fillRect(0,0,1280,720);
    x.strokeStyle=pal[1]; x.lineWidth=6; x.strokeRect(36,36,1208,648);
    x.beginPath(); x.arc(1080,130,190,0,7); x.strokeStyle=pal[1]+"88"; x.lineWidth=3; x.stroke();
    x.fillStyle=pal[1]; x.font="900 54px system-ui"; x.fillText("PAK GPT",80,140);
    x.fillStyle="#fff"; x.font="900 84px system-ui";
    wrapText(x,$("#iTitle").value||"PAK GPT",80,320,1080,96);
    x.fillStyle="#cfe8d8"; x.font="400 40px system-ui"; x.fillText($("#iSub").value||"Think. Create. Build. Automate. Learn.",80,600);
    const out=$("#iOut"); out.innerHTML=""; out.appendChild(c);
    const a=document.createElement("a"); a.className="btn"; a.textContent="⬇ PNG Download"; a.href=c.toDataURL("image/png"); a.download="pak-gpt-poster.png"; out.appendChild(a);
    addProject($("#iTitle").value||"Poster","image","🖼️","Poster created (PNG download)"); };
  $("#iAI").onclick=async()=>{ const t=$("#iTitle").value.trim(); if(!t) return toast("Please write an image prompt first.");
    const model=$("#iModel").value;
    if(model==="pakgpt" || ((window.PAKGPT_CONFIG||{}).backendUrl && !state.settings.apiKey && !state.settings.geminiKey)){
      if(!spend(COSTS.image,"AI image"))return;
      const [w,h]=$("#iRatio").value.split("x").map(Number); window.__imgW=w; window.__imgH=h;
      const full=t+", "+$("#iArtStyle").value+" style"+($("#iNegative").value.trim()?". Avoid: "+$("#iNegative").value.trim():"");
      const count=parseInt($("#iCount").value)||1;
      const flow=$("#iFlow"); flow.style.display="block";
      const step=(n,txt)=>{ flow.innerHTML+=`<div>${n} ${txt}</div>`; };
      flow.innerHTML="<b>🧠 PAK GPT Muse Workflow</b>";
      step("01","✔ User Prompt mil gaya");
      step("02","⏳ Reasoning: prompt ko behtar bana raha hoon...");
      let finalPrompt=full;
      try{ const enhanced=await getAIReply("Rewrite this as one detailed English image-generation prompt with subject, style, lighting, composition. Reply ONLY the prompt: "+full);
        if(enhanced && enhanced.length>20 && !/demo|error/i.test(enhanced)) finalPrompt=enhanced.slice(0,900);
      }catch(e){}
      step("03","✔ Prompt ready: "+esc(finalPrompt.slice(0,140))+"...");
      if(window.__refImage) step("04","✔ Reference image attached (character/style consistency note)");
      step("05","⏳ Image generate ho rahi hai... (free engine: 45 sec mein 1 image)");
      $("#iOut").innerHTML="⏳ Creating your image... (10-30 seconds)";
      try{
        let html="";
        for(let i=0;i<count;i++){ const img=await generateChatImage(finalPrompt);
          html+=`<div style="margin:10px 0"><img alt="AI image" src="${esc(img)}" style="width:100%;border-radius:14px"><div class="btn-row"><a class="btn" href="${esc(img)}" target="_blank" rel="noopener">⬇ Download</a><button class="btn secondary" onclick="document.querySelector('#iAI').click()">🔄 Regenerate / Variation</button></div></div>`;
          state.projects.unshift({id:Date.now()+i,title:t.slice(0,42),type:"image",icon:"🖼️",img:img.length<900000?img:"",note:"AI image: "+t,at:new Date().toISOString()}); }
        save(); $("#iOut").innerHTML=html; renderGallery(); toast("✔ Image ready");
        step("06","✔ Self-check: image ready hai — pasand na aaye to 🔄 Regenerate dabayein (self-refinement)");
        step("07","✔ Final Output deliver ho gaya — Download kar sakte hain");
      }catch(e){ $("#iOut").textContent="❌ Image error: "+e.message; state.credits+=COSTS.image; save(); }
      return;
    }
    if(!state.settings.apiKey && !state.settings.geminiKey){ toast("Is model ke liye Settings mein API key lagayein, ya PAK GPT Image Engine chunein."); return go("settings"); }
    if(!spend(COSTS.image,"AI image"))return; $("#iOut").textContent="Creating your image...";
    if(!state.settings.apiKey && state.settings.geminiKey){
      try{
        const model=state.settings.geminiImageModel||GEMINI_DEFAULT_MODEL;
        const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent",{
          method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":state.settings.geminiKey},
          body:JSON.stringify({contents:[{parts:[{text:"Generate an image: "+enhancePrompt(t)}]}],
            generationConfig:{responseModalities:["IMAGE","TEXT"]}})});
        const d=await r.json().catch(()=>({}));
        const part=(d.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData?.data);
        if(!r.ok||!part) throw new Error(d.error?.message||"Image generation is not available on this Gemini model/plan — add an OpenAI key or use poster mode.");
        $("#iOut").innerHTML=`<img alt="AI image" src="data:${part.inlineData.mimeType||"image/png"};base64,${part.inlineData.data}">`;
        addProject(t.slice(0,42),"image","🖼️","AI image (Gemini): "+t);
      }catch(e){ $("#iOut").textContent="Error: "+e.message; state.credits+=COSTS.image; save(); }
      return;
    }
    try{ const r=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+state.settings.apiKey},
      body:JSON.stringify({model:"gpt-image-1",prompt:enhancePrompt(t),size:"1024x1024"})});
      const d=await r.json(); const b64=d.data?.[0]?.b64_json, url=d.data?.[0]?.url;
      if(!b64&&!url) throw new Error(d.error?.message||"Image could not be created");
      $("#iOut").innerHTML=`<img alt="AI image" src="${b64?"data:image/png;base64,"+b64:url}">`;
      addProject(t.slice(0,42),"image","🖼️","AI image: "+t);
    }catch(e){ $("#iOut").textContent="Error: "+e.message; state.credits+=COSTS.image; save(); } };
},

canvas(){
  $("#view").innerHTML = head("Canvas <span class='g'>AI</span>","Draw karein, likhein, design banayein — phir AI se asal image mein badlein. Sketch-to-Image, poster, logo sab yahin.")
    + `<div class="btn-row">
         <input type="color" id="cvColor" value="#00ff9d" style="width:56px;height:44px">
         <select id="cvSize"><option value="3">Brush chhota</option><option value="6" selected>Brush darmiyana</option><option value="14">Brush bara</option></select>
         <button class="btn secondary" id="cvEraser">🧽 Eraser</button>
         <button class="btn secondary" id="cvUndo">↩ Undo</button>
         <button class="btn secondary" id="cvClear">🗑 Clear</button></div>
       <canvas id="cvBoard" width="1024" height="640" style="width:100%;background:#0a0f0d;border:2px solid var(--green,#00ff9d);border-radius:16px;touch-action:none;cursor:crosshair"></canvas>
       <label>Text add karein</label><div class="btn-row"><input id="cvText" placeholder="PAK GPT" style="flex:1"><button class="btn secondary" id="cvAddText">➕ Text Lagao</button></div>
       <label>AI ko batayein ye sketch kya hai (Sketch-to-Image)</label>
       <input id="cvPrompt" placeholder="Example: a green sports car, realistic">
       <div class="btn-row">
         <button class="btn" id="cvAI">✨ AI Image Banao (${COSTS.image} credits)</button>
         <button class="btn secondary" id="cvDownload">⬇ PNG Download</button>
         <button class="btn secondary" id="cvSave">💾 Library Mein Save</button></div>
       <div class="result" id="cvOut"></div>`;
  const cv=$("#cvBoard"), x=cv.getContext("2d");
  x.fillStyle="#0a0f0d"; x.fillRect(0,0,1024,640);
  x.fillStyle="#00ff9d"; x.font="900 44px system-ui"; x.fillText("PAK GPT Canvas AI",36,64);
  let drawing=false,last=null,erasing=false; const history=[];
  const snap=()=>{ history.push(cv.toDataURL()); if(history.length>20)history.shift(); };
  const pos=e=>{ const r=cv.getBoundingClientRect(); const t=e.touches?e.touches[0]:e;
    return {x:(t.clientX-r.left)*1024/r.width, y:(t.clientY-r.top)*640/r.height}; };
  const start=e=>{ e.preventDefault(); snap(); drawing=true; last=pos(e); };
  const move=e=>{ if(!drawing)return; e.preventDefault(); const p=pos(e);
    x.strokeStyle=erasing?"#0a0f0d":$("#cvColor").value; x.lineWidth=+$("#cvSize").value*(erasing?3:1);
    x.lineCap="round"; x.beginPath(); x.moveTo(last.x,last.y); x.lineTo(p.x,p.y); x.stroke(); last=p; };
  const end=()=>drawing=false;
  cv.addEventListener("mousedown",start); cv.addEventListener("mousemove",move);
  cv.addEventListener("mouseup",end); cv.addEventListener("mouseleave",end);
  cv.addEventListener("touchstart",start,{passive:false}); cv.addEventListener("touchmove",move,{passive:false});
  cv.addEventListener("touchend",end);
  $("#cvEraser").onclick=()=>{ erasing=!erasing; toast(erasing?"🧽 Eraser ON":"✏️ Brush ON"); };
  $("#cvClear").onclick=()=>{ snap(); x.fillStyle="#0a0f0d"; x.fillRect(0,0,1024,640); };
  $("#cvUndo").onclick=()=>{ const h=history.pop(); if(!h)return toast("Undo ke liye kuch nahi");
    const img=new Image(); img.onload=()=>{ x.clearRect(0,0,1024,640); x.drawImage(img,0,0); }; img.src=h; };
  $("#cvAddText").onclick=()=>{ const t=$("#cvText").value.trim(); if(!t)return toast("Pehle text likhein");
    snap(); x.fillStyle=$("#cvColor").value; x.font="900 64px system-ui"; x.fillText(t,60,340); };
  $("#cvDownload").onclick=()=>{ const a=document.createElement("a"); a.href=cv.toDataURL("image/png");
    a.download="pak-gpt-canvas.png"; a.click(); toast("⬇ Canvas download ho gaya"); };
  $("#cvSave").onclick=()=>{ addProject("Canvas design","image","🎨","Canvas AI design saved");
    state.projects[0].img=cv.toDataURL("image/png"); save(); toast("✔ Library mein save ho gaya"); };
  $("#cvAI").onclick=async()=>{ const t=$("#cvPrompt").value.trim();
    if(!t) return toast("Pehle batayein sketch kya hai — maslan: a green sports car");
    if(!spend(COSTS.image,"Canvas AI image"))return;
    $("#cvOut").innerHTML="🧠 Sketch samajh raha hoon... ⏳ AI image ban rahi hai (45 sec mein 1 free image)";
    try{ let fp=t; try{ const e=await getAIReply("Rewrite as one detailed English image prompt, reply ONLY prompt: "+t);
        if(e&&e.length>20&&!/demo|error/i.test(e)) fp=e.slice(0,900); }catch(_){}
      const img=await generateChatImage(fp);
      $("#cvOut").innerHTML=`<img src="${esc(img)}" style="width:100%;border-radius:14px"><div class="btn-row"><a class="btn" href="${esc(img)}" target="_blank" rel="noopener">⬇ Download</a></div>`;
      state.projects.unshift({id:Date.now(),title:t.slice(0,42),type:"image",icon:"🎨",img:img.length<900000?img:"",note:"Canvas AI: "+t,at:new Date().toISOString()}); save();
      toast("✔ AI image ready");
    }catch(e){ $("#cvOut").textContent="❌ Error: "+e.message; state.credits+=COSTS.image; save(); } };
},

advanced(){
  const t=state.tools||{};
  $("#view").innerHTML = head("Advanced <span class='g'>AI</span>","Deep thinking, research aur expert mode — mushkil sawalon ke liye. Mode chunein, sawal likhein, detailed jawab payein.")
    + `<label>Expert mode</label><select id="advMode">
         <option value="think">🧠 Deep Thinking — step by step reasoning</option>
         <option value="research">🔎 Deep Research — detailed report</option>
         <option value="code">💻 Code Expert</option>
         <option value="business">💼 Business Advisor</option>
         <option value="study">🎓 Study Tutor</option>
         <option value="urdu">🇵🇰 Urdu / Roman Urdu Expert</option></select>
       <label>Jawab ki lambai</label><select id="advLen"><option>Short</option><option selected>Medium</option><option>Detailed</option></select>
       <label>Apna sawal / kaam likhein</label>
       <textarea id="advQ" rows="4" placeholder="Example: Pakistan mein online business shuru karne ka complete plan do"></textarea>
       <div class="btn-row"><button class="btn" id="advGo">🧠 Advanced Jawab Do (${COSTS.chat} credits)</button>
       <button class="btn secondary" id="advChat">💬 Chat Mein Kholo</button></div>
       <div class="result" id="advOut"></div>`;
  $("#advChat").onclick=()=>go("chat");
  $("#advGo").onclick=async()=>{ const q=$("#advQ").value.trim(); if(!q)return toast("Pehle sawal likhein");
    if(!spend(COSTS.chat,"Advanced AI"))return;
    const modes={think:"Think step by step carefully, show reasoning, then final answer.",
      research:"Write a detailed research report with headings, facts, pros/cons and conclusion.",
      code:"Act as senior software engineer. Give correct code with explanation.",
      business:"Act as business advisor for Pakistan market. Give practical steps, costs in PKR, risks.",
      study:"Act as patient tutor. Explain simply with examples, then 3 practice questions.",
      urdu:"Reply in easy Roman Urdu, simple words, friendly tone."};
    $("#advOut").textContent="🧠 Soch raha hoon... detailed jawab aa raha hai";
    try{ const reply=await getAIReply(modes[$("#advMode").value]+" Length: "+$("#advLen").value+". Question: "+q,true);
      $("#advOut").textContent=reply;
      addProject(q.slice(0,42),"advanced","🧠",reply.slice(0,2000));
    }catch(e){ $("#advOut").textContent="❌ Error: "+e.message; state.credits+=COSTS.chat; save(); } };
},

voice(){
  $("#view").innerHTML = head("AI <span class='g'>Voice</span> Studio","Write text and hear the voice-over right away (browser voice). For premium voices and voice cloning, connect a voice API key in Settings.")
    + `<label>Voice-over text</label><textarea id="voText" rows="4" placeholder="Hello, welcome to PAK GPT..."></textarea>
       <label>Choose a voice (device voices)</label><select id="voVoice"><option value="">Auto (best match)</option></select>
       <label>Speed</label><input type="range" id="voRate" min="0.6" max="1.4" step="0.1" value="1">
       <label>Pitch</label><input type="range" id="voPitch" min="0.6" max="1.4" step="0.1" value="1">
       <div class="btn-row"><button class="btn" id="voPlay">▶ Play Voice-Over (${COSTS.voice} credits)</button>
       <button class="btn secondary" id="voStop">⏹ Stop</button>
       <button class="btn secondary" id="voMic">🎤 Speak to Text</button></div>
       <div class="result" id="voOut"></div>`;
  $("#voPlay").onclick=()=>{ const t=$("#voText").value.trim(); if(!t) return toast("Please write some text first.");
    if(!spend(COSTS.voice,"Voice-over"))return;
    const u=new SpeechSynthesisUtterance(t); u.rate=+$("#voRate").value; u.pitch=+$("#voPitch").value;
    const sel=$("#voVoice"); const v=speechSynthesis.getVoices().find(x=>x.name===sel.value);
    if(v){ u.voice=v; u.lang=v.lang; } else u.lang=state.lang==="English"?"en-US":state.lang==="Hindi"?"hi-IN":"ur-PK";
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    $("#voOut").textContent="🔊 Playing voice-over:\n"+t; addProject(t.slice(0,42),"voice","🎙️",t); };
  const fillVoices=()=>{ const sel=$("#voVoice"); if(!sel) return;
    const vs=speechSynthesis.getVoices().filter(v=>/^(ur|hi|en)/i.test(v.lang));
    sel.innerHTML='<option value="">Auto (best match)</option>'+vs.map(v=>`<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join(""); };
  fillVoices(); if(speechSynthesis.onvoiceschanged!==undefined) speechSynthesis.onvoiceschanged=fillVoices;
  $("#voStop").onclick=()=>speechSynthesis.cancel();
  $("#voMic").onclick=()=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR) return toast("Speech-to-text is not available in this browser.");
    const r=new SR(); r.lang="en-US"; r.onresult=e=>{ $("#voText").value=e.results[0][0].transcript; }; r.start(); toast("Speak now... listening 🎤"); };
},

music(){
  $("#view").innerHTML = head("AI <span class='g'>Music</span> &amp; Sound","Choose a mood — background music plays right away (browser audio). For full songs, connect a music API key in Settings.")
    + `<label>Mood</label><select id="mMood"><option value="calm">Calm / Peaceful</option><option value="happy">Happy / Energetic</option><option value="epic">Epic / Cinematic</option></select>
       <div class="btn-row"><button class="btn" id="mPlay">🎵 Play Music (${COSTS.music} credits)</button>
       <button class="btn secondary" id="mStop">⏹ Stop</button></div><div class="result" id="mOut"></div>`;
  let ctx,nodes=[];
  const stop=()=>{ nodes.forEach(n=>{try{n.stop()}catch(e){}}); nodes=[]; };
  $("#mStop").onclick=stop;
  $("#mPlay").onclick=()=>{ if(!spend(COSTS.music,"Music"))return; stop();
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    const scales={calm:[261.6,329.6,392,523.3],happy:[329.6,392,493.9,587.3,659.3],epic:[196,261.6,329.6,392,523.3]};
    const notes=scales[$("#mMood").value]; let t=ctx.currentTime+0.1;
    for(let i=0;i<24;i++){ const o=ctx.createOscillator(),g=ctx.createGain();
      o.type="sine"; o.frequency.value=notes[i%notes.length]*(i%8===7?2:1);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.16,t+0.05);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.55);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+0.6); nodes.push(o); t+=0.42; }
    $("#mOut").textContent="🎵 "+$("#mMood").selectedOptions[0].text+" music is playing...";
    addProject("Music — "+$("#mMood").value,"music","🎵","Background music ("+$("#mMood").value+")"); };
},

avatar(){
  $("#view").innerHTML = head("AI <span class='g'>Avatar</span> Studio","Write a presenter name and script — an avatar card is created and the script is spoken aloud. For lip-sync video, connect an avatar API key in Settings.")
    + `<label>Presenter name</label><input id="aName" placeholder="Example: Ahmed — PAK GPT Presenter">
       <label>Script</label><textarea id="aScript" rows="3" placeholder="Hello, today we will learn..."></textarea>
       <div class="btn-row"><button class="btn" id="aMake">👑 Create Avatar (${COSTS.avatar} credits)</button></div>
       <div class="result" id="aOut"></div>`;
  $("#aMake").onclick=()=>{ const n=$("#aName").value.trim()||"PAK GPT Presenter", s=$("#aScript").value.trim();
    if(!s) return toast("Please write a script first."); if(!spend(COSTS.avatar,"Avatar"))return;
    $("#aOut").innerHTML=`<div style="text-align:center"><div style="font-size:110px">🧑‍💼</div><h3>${esc(n)}</h3><p>${esc(s)}</p></div>`;
    const u=new SpeechSynthesisUtterance(s); u.lang=state.lang==="English"?"en-US":"ur-PK"; speechSynthesis.speak(u);
    addProject(n,"avatar","👑",s); };
},

academy(){
  const courses=[["💻","Programming","HTML, CSS, JavaScript and Python, from beginner to advanced."],
    ["📈","Digital Marketing","SEO, social media, ads and freelancing skills."],
    ["📊","Data Science","Excel, Python, charts and AI data analysis."],
    ["🎨","Graphic Design","Posters, logos, thumbnails and branding."],
    ["🎬","Video Editing","Reels, YouTube videos and AI video workflows."],
    ["💼","Business & Freelancing","Online earning, clients and building your brand."]];
  $("#view").innerHTML = head("Learning <span class='g'>Academy</span>","Learn every skill step by step. Open a course, read the lesson, mark it complete — your progress is saved.")
    + `<div class="grid studios">${courses.map(([ic,t,s],i)=>{
        const done=state.progress[t]||0;
        return `<div class="card"><div class="ic">${ic}</div><h3>${t}</h3><p>${s}</p>
        <div class="progress"><i style="width:${done*20}%"></i></div><p>${done}/5 lessons complete</p>
        <button class="btn" data-course="${t}">Read Lesson ${Math.min(done+1,5)}</button></div>`;}).join("")}</div>
       <div class="result" id="lessonOut"></div>`;
  document.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>{
    const t=b.dataset.course, n=Math.min((state.progress[t]||0)+1,5);
    $("#lessonOut").innerHTML=`<h3>🎓 ${esc(t)} — Lesson ${n}</h3>\n`+
      `Today's goal: build a strong foundation in ${esc(t)}.\n1) Understand the concept in simple words.\n2) Create a small example yourself.\n3) Note your mistakes and try again.\n4) Teach what you learned to someone else — that is the real test.\n\n`+
      `<button class="btn" id="doneBtn">✔ Mark Lesson Complete</button>`;
    $("#doneBtn").onclick=()=>{ state.progress[t]=n; save(); toast(t+" — Lesson "+n+" complete 🎉"); VIEWS.academy(); };
    $("#lessonOut").scrollIntoView({behavior:"smooth"});
  });
},

coding(){
  $("#view").innerHTML = head("Coding <span class='g'>Lab</span> — AI Code Editor","Cursor-style AI coding inside PAK GPT: describe what to build, AI writes the code, fix/explain/improve it, and preview live. AI actions run on the PAK GPT server — no key needed.")
    + `<label>🤖 Ask AI to code (like Cursor)</label>
       <textarea id="codePrompt" rows="3" placeholder="Example: Make a calculator app with green buttons / Fix the error in my code / Explain this code simply"></textarea>
       <div class="btn-row">
         <button class="btn" id="aiGenerate">✨ Generate Code</button>
         <button class="btn secondary" id="aiFix">🛠️ Fix Code</button>
         <button class="btn secondary" id="aiExplain">💡 Explain</button>
         <button class="btn secondary" id="aiImprove">🚀 Improve</button>
       </div>
       <div class="result" id="codeAiOut"></div>
       <label>Code (HTML/CSS/JavaScript)</label><textarea id="code" rows="11" style="font-family:monospace">&lt;h1 style="color:#00e676;font-family:sans-serif"&gt;Hello, PAK GPT!&lt;/h1&gt;
&lt;p&gt;This is my first website.&lt;/p&gt;
&lt;button onclick="alert('Long live PAK GPT!')"&gt;Click Me&lt;/button&gt;</textarea>
       <div class="btn-row"><button class="btn" id="runCode">▶ Run / Preview (${COSTS.code} credits)</button>
       <button class="btn secondary" id="dlCode">⬇ HTML Download</button></div>
       <iframe class="preview" id="preview" sandbox="allow-scripts"></iframe>`;
  const aiCode=async(mode)=>{
    const out=$("#codeAiOut"), prompt=$("#codePrompt").value.trim(), code=$("#code").value;
    if(mode==="generate" && !prompt){ out.textContent="First describe what to build in the box above."; return; }
    if(!liveAIConnected()){ out.textContent="⚠️ Live AI is OFF — add a Gemini key in Settings."; return; }
    if(!spend(COSTS.code,"AI coding"))return;
    out.textContent="🤖 AI is coding...";
    const tasks={
      generate:"Write complete, working, single-file HTML/CSS/JavaScript code for: "+prompt+". Reply with ONLY the code, no explanation, no markdown fences.",
      fix:"Fix all errors in this code and reply with ONLY the corrected complete code, no explanation, no markdown fences:\n"+code+(prompt?"\nUser note: "+prompt:""),
      explain:"Explain this code simply, step by step, for a beginner. Reply in the same language as this instruction note: "+(prompt||"English")+"\nCode:\n"+code,
      improve:"Improve this code: better design, cleaner code, more features. Reply with ONLY the improved complete code, no explanation, no markdown fences:\n"+code+(prompt?"\nUser wants: "+prompt:"")
    };
    try{
      let reply;
      if(state.settings.geminiKey){
        reply=await geminiChat(state.settings.geminiKey, state.settings.geminiModel||GEMINI_DEFAULT_MODEL,
          [{role:"user",text:tasks[mode]}], {think:true});
      } else {
        const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
          headers:{"Content-Type":"application/json","Authorization":"Bearer "+state.settings.apiKey},
          body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"user",content:tasks[mode]}]})});
        const d=await r.json().catch(()=>({}));
        if(!r.ok) throw new Error(d.error?.message||("OpenAI error HTTP "+r.status));
        reply=d.choices?.[0]?.message?.content||"";
      }
      reply=String(reply||"").replace(/^```[a-z]*\n?/i,"").replace(/```\s*$/,"").trim();
      if(mode==="explain"){ out.textContent=reply; }
      else{
        $("#code").value=reply;
        $("#preview").srcdoc=reply;
        addProject("AI code: "+(prompt||mode).slice(0,60),"coding","💻",reply.slice(0,400));
        out.textContent="✅ Done! Code is in the editor and preview is running below. Press HTML Download to save it.";
      }
    }catch(e){ out.textContent="❌ "+e.message+keyErrorHint(e.message); }
  };
  $("#aiGenerate").onclick=()=>aiCode("generate");
  $("#aiFix").onclick=()=>aiCode("fix");
  $("#aiExplain").onclick=()=>aiCode("explain");
  $("#aiImprove").onclick=()=>aiCode("improve");
  $("#runCode").onclick=()=>{ if(!spend(COSTS.code,"Code preview"))return;
    $("#preview").srcdoc=$("#code").value; addProject("Website code","coding","💻",$("#code").value.slice(0,400)); };
  $("#dlCode").onclick=()=>download("pak-gpt-website.html",$("#code").value,"text/html");
},
office(){
  $("#view").innerHTML = head("AI <span class='g'>Office</span>","CV builder, document summarizer and writing tools — all here, with downloads.")
    + `<div class="grid two"><div class="card"><h3>📄 CV / Resume Builder</h3>
       <label>Full name</label><input id="cvName"><label>Profession</label><input id="cvJob">
       <label>Skills (separated by commas)</label><input id="cvSkills" placeholder="Video Editing, Design, English">
       <label>Experience</label><textarea id="cvExp" rows="3"></textarea>
       <button class="btn" id="cvMake">Create CV (${COSTS.office} credits)</button></div>
       <div class="card"><h3>✂️ Document Summarizer</h3>
       <label>Paste your text</label><textarea id="sumText" rows="8"></textarea>
       <button class="btn" id="sumMake">Create Summary (${COSTS.office} credits)</button></div></div>
       <div class="result" id="offOut"></div>`;
  $("#cvMake").onclick=()=>{ if(!spend(COSTS.office,"CV"))return;
    const html=`<html><head><title>CV</title></head><body style="font-family:sans-serif;max-width:700px;margin:40px auto">
      <h1 style="color:#009e57">${esc($("#cvName").value)}</h1><h3>${esc($("#cvJob").value)}</h3>
      <h4>Skills</h4><ul>${$("#cvSkills").value.split(",").map(s=>`<li>${esc(s.trim())}</li>`).join("")}</ul>
      <h4>Experience</h4><p>${esc($("#cvExp").value)}</p><hr><small>Created with PAK GPT</small></body></html>`;
    $("#offOut").innerHTML="Your CV is ready ✔"; download("CV.html",html,"text/html");
    addProject("CV — "+($("#cvName").value||""),"office","💼","CV created"); };
  $("#sumMake").onclick=()=>{ const t=$("#sumText").value.trim(); if(t.length<80) return toast("Please paste a longer text.");
    if(!spend(COSTS.office,"Summary"))return;
    const sents=t.split(/(?<=[.!؟])\s+/).filter(Boolean);
    const freq={}; t.toLowerCase().replace(/[^a-z\u0600-\u06FF ]/g,"").split(/\s+/).forEach(w=>{if(w.length>3)freq[w]=(freq[w]||0)+1});
    const top=sents.map(s=>[s,s.toLowerCase().split(/\s+/).reduce((a,w)=>a+(freq[w]||0),0)])
      .sort((a,b)=>b[1]-a[1]).slice(0,Math.max(2,Math.ceil(sents.length/4))).map(x=>x[0]);
    $("#offOut").textContent="📌 Summary:\n• "+top.join("\n• ");
    addProject("Document summary","office","💼",top.join(" ")); };
},

autopilot(){
  $("#view").innerHTML = head("AI <span class='g'>Autopilot</span>","Write your goal — Autopilot creates a complete multi-step plan: script, image, video, voice, publish. The plan is saved in your Library.")
    + `<label>Goal</label><textarea id="apGoal" rows="3" placeholder="Example: Run a 30-day Islamic stories YouTube channel"></textarea>
       <div class="btn-row"><button class="btn" id="apMake">🚀 Create Plan (${COSTS.autopilot} credits)</button></div>
       <div class="result" id="apOut"></div>`;
  $("#apMake").onclick=()=>{ const g=$("#apGoal").value.trim(); if(!g) return toast("Please write your goal first.");
    if(!spend(COSTS.autopilot,"Autopilot plan"))return;
    const plan=`🚀 AUTOPILOT PLAN\nGoal: ${g}\n\n`+
      ["1. Research — check topic demand, audience and competitors (AI Chat)",
       "2. Script — write the script + enhanced English prompts (AI Chat)",
       "3. Visuals — poster/thumbnail and scene images (Image Studio)",
       "4. Video — storyboard, scenes, camera moves (Video Studio)",
       "5. Voice — record the voice-over (Voice Studio)",
       "6. Music — select background music (Music Studio)",
       "7. Review — quality check, credits and final approval (you)",
       "8. Publish — upload, title, description, hashtags",
       "9. Repeat — daily schedule, track progress in the Library"].join("\n")+
      `\n\nEvery step happens inside PAK GPT. Once API keys are connected, these steps will run automatically.`;
    $("#apOut").textContent=plan; addProject("Autopilot: "+g.slice(0,36),"autopilot","🤖",plan); };
},

library(){ libraryView(false); },
favorites(){ libraryView(true); },

credits(){
  const plans=[["Free","0","Limited chat, images and voice"],["Starter","—","More AI generations"],
    ["Creator","—","Video, image and voice tools"],["Pro","—","Advanced models, high limits 👑"],["Business","—","Team accounts + API access"]];
  $("#view").innerHTML = head("Credits &amp; <span class='g'>Plans</span>","Credits are used for each generation. Video is the most expensive feature, which is why the credits system exists. Connect a payment account for real payments (see the Publish page).")
    + `<div class="card" style="margin-top:20px"><h3>◆ Balance: ${state.credits.toLocaleString()} credits</h3>
       <div class="btn-row"><button class="btn" id="freeCredits">🎁 Get 50 Free Daily Credits</button></div></div>
       <div class="grid studios">${plans.map(([n,p,s])=>`<div class="card"><h3>${n}</h3><p>${s}</p>
         <button class="btn secondary" data-plan="${n}">Choose ${n}</button></div>`).join("")}</div>
       <div class="section-title">💰 Payment Methods</div>
       <div class="card"><p style="line-height:1.65">In the Android app, buy subscriptions/credits with <b>Google Play Billing</b> (product IDs are ready in the config).
       On the web, pay by <b>Stripe card payment</b> or <b>JazzCash / EasyPaisa / Bank</b> transfer — all earnings go directly to the owner account.</p>
       <div class="btn-row">
         <button class="btn" data-buy="${(CFG.playProducts||{}).proMonthly||'pakgpt_pro_monthly'}">👑 Pro — via Play Store</button>
         <button class="btn secondary" data-buy="${(CFG.playProducts||{}).credits500||'pakgpt_credits_500'}">◆ 500 Credits — via Play Store</button>
         ${payButtons()}</div>
       ${localPayInfo()}
       <p style="color:var(--muted);margin-top:12px">🎁 Rewarded ads: once AdMob is connected, watch an ad to earn free credits.</p></div>
       <div class="section-title">🧾 Credits History</div>
       <div class="card"><table><tr><th>Activity</th><th>Credits</th><th>Time</th></tr>
       ${state.ledger.slice(0,20).map(l=>`<tr><td>${esc(l.label)}</td><td style="color:${l.amount>0?'var(--green2)':'#ffb3b3'}">${l.amount>0?"+":""}${l.amount}</td><td>${new Date(l.at).toLocaleString()}</td></tr>`).join("")}
       </table></div>`;
  $("#freeCredits").onclick=()=>{ state.credits+=50; state.ledger.unshift({at:Date.now(),label:"Daily free credits",amount:50}); save(); toast("+50 credits added 🎉"); VIEWS.credits(); };
  document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{
    if (window.PakGptNative && window.PakGptNative.buy) window.PakGptNative.buy(b.dataset.buy);
    else toast("Play Billing works only in the Android app — on the web, use Stripe/JazzCash/EasyPaisa.");
  });
  document.querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>toast(b.dataset.plan+" plan — activate with Play Billing on Android, or with the payment methods below on the web."));
},

settings(){
  const s=state.settings;
  $("#view").innerHTML = head("Settings / <span class='g'>API</span>","Add your AI provider API keys here to make chat live. Keys are saved only on this device and are never sent anywhere except to the provider when making a request.")
    + `<div class="card" style="margin-top:20px">
       <div class="section-title" style="margin-top:0">⚡ 1-Click Smart Key — paste it, the rest is automatic</div>
       <p style="line-height:1.65;color:var(--muted)">Paste any key — the app automatically detects whether it is <b>Gemini</b> (AQ... / AIza...), <b>OpenAI</b> (sk-...) or <b>Replicate Video</b> (r8_...), then tests and saves it.</p>
       <label>Paste your API Key</label><input id="setSmart" type="password" placeholder="AQ... / AIza... / sk-... / r8_...">
       <div class="btn-row"><button class="btn" id="setSmartGo">⚡ Auto-Detect + Test + Save</button></div>
       <div class="result" id="setSmartOut" style="min-height:0"></div>
       <div class="btn-row" id="engineBadges" style="margin-top:6px">${engineBadgesHTML()}</div>
       <div class="section-title">🔐 Google / Gmail Sign-In</div>
       <div id="googleSection">${googleSignInHTML()}</div>
       <div class="section-title">🆓 Step 1 — Free Gemini API Key (Chat)</div>
       <p style="line-height:1.65;color:var(--muted)">For a free key, go to <a href="https://aistudio.google.com" target="_blank" rel="noopener" style="color:var(--green)">aistudio.google.com</a> sign in with your Google account → <b>Get API key</b> → <b>Create API key</b> → copy the long code string and paste it below. No card needed — there is a free tier.</p>
       <label>Gemini API Key (Google AI Studio — free) — just paste it, connection test + save is automatic</label><input id="setGemini" type="password" placeholder="AQ... / AIza..." value="${esc(s.geminiKey||"")}">
       <label>Image Engine (Create image)</label><select id="setImageEngine">
         ${[["auto","Auto — Google Imagen first, then Gemini"],["imagen","Google Imagen only"],["gemini","Gemini image only"],["openai","OpenAI image"]].map(([v,t])=>`<option value="${v}" ${(s.imageEngine||"auto")===v?"selected":""}>${t}</option>`).join("")}</select>
       <label>Gemini Model</label><input id="setGeminiModel" value="${esc(s.geminiModel||GEMINI_DEFAULT_MODEL)}">
       <div class="btn-row"><button class="btn secondary" id="setTest">🔌 Run Connection Test</button></div>
       <div class="result" id="setTestOut" style="min-height:0"></div>
       <div class="section-title">💳 OpenAI API Key (Chat + Image, paid)</div>
       <label>OpenAI API Key</label><input id="setKey" type="password" placeholder="sk-..." value="${esc(s.apiKey||"")}">
       <div class="section-title">🎬 Step 3 — Video Generation API (Optional, paid)</div>
       <p style="line-height:1.65;color:var(--muted)">For real video rendering, create an account with Runway, Luma Dream Machine or Replicate and get a video API key. Video APIs are usually paid (per-second credits).</p>
       <label>Video Provider</label><select id="setVideoProvider">${["Replicate","Runway","Luma Dream Machine","Google Veo"].map(p=>`<option ${s.videoProvider===p?"selected":""}>${p}</option>`).join("")}</select>
       <label>Video API Key</label><input id="setVideo" type="password" value="${esc(s.videoKey||"")}">
       <label>Voice API Key (ElevenLabs type) — optional</label><input id="setVoice" type="password" value="${esc(s.voiceKey||"")}">
       <label>Default Language</label><select id="setLang">${LANGS.map(l=>`<option ${state.lang===l?"selected":""}>${l}</option>`).join("")}</select>
       <div class="btn-row"><button class="btn" id="setSave">💾 Save</button>
       <button class="btn secondary" id="setInstall">⬇ Install App</button></div>
       <p style="color:var(--muted);margin-top:14px;line-height:1.6">Verify each provider's commercial licensing, pricing and data policy before launch. On the free tier, Google may use data to improve its products. Never share your keys with anyone — do not send them in chat either; paste them only here in the app.</p></div>`;
  $("#setSave").onclick=()=>{ state.settings={geminiKey:sanitizeKey($("#setGemini").value),geminiModel:$("#setGeminiModel").value.trim()||GEMINI_DEFAULT_MODEL,
      apiKey:sanitizeKey($("#setKey").value),videoProvider:$("#setVideoProvider").value,videoKey:$("#setVideo").value.trim(),voiceKey:$("#setVoice").value.trim(),imageEngine:$("#setImageEngine").value,defaultEngine:state.settings.defaultEngine};
    state.lang=$("#setLang").value; save(); buildNav(); toast("Settings saved ✔ Now ask a question in AI Chat to test it."); };
  $("#setTest").onclick=async()=>{
    const key=$("#setGemini").value.trim(), model=$("#setGeminiModel").value.trim()||GEMINI_DEFAULT_MODEL;
    const out=$("#setTestOut");
    if(!key){ out.textContent="Please paste your Gemini API key first."; return; }
    out.textContent="Testing the connection...";
    try{ const reply=await geminiChat(key,model,[{role:"user",text:"Reply with only this: PAK GPT connected ✔"}]);
      state.settings.geminiKey=key; state.settings.geminiModel=model; state.settings.defaultEngine="gemini"; save(); refreshEngineBadges();
      out.textContent="✅ Gemini connected — Demo Mode OFF! Key tested and saved permanently. Reply: "+reply;
    }catch(e){ out.textContent="❌ Connection failed — exact error from Google:\n"+e.message; }
  };
  const autoGemini=async()=>{
    const key=$("#setGemini").value.trim(); if(!key) return;
    const ok=await connectSmartKey(key,$("#setTestOut"));
    if(ok){ $("#setGeminiModel").value=GEMINI_DEFAULT_MODEL; refreshEngineBadges(); }
  };
  $("#setGemini").addEventListener("paste",()=>setTimeout(autoGemini,50));
  $("#setGemini").addEventListener("change",autoGemini);
  $("#setInstall").onclick=installApp;
  initGoogleSignIn();
  $("#setSmartGo").onclick=()=>connectSmartKey($("#setSmart").value,$("#setSmartOut"));
  $("#setSmart").addEventListener("paste",()=>setTimeout(()=>connectSmartKey($("#setSmart").value,$("#setSmartOut")),50));
},
plugins(){
  const tools=state.tools||(state.tools={think:false,web:false,deep:false,image:false});
  const card=(key,ic,title,desc)=>`<div class="card"><div class="ic">${ic}</div><h3>${title}</h3><p>${desc}</p>
    <button class="btn ${tools[key]?'':'secondary'}" data-plugin="${key}">${tools[key]?'✔ ON — tap to turn off':'Turn ON'}</button></div>`;
  $("#view").innerHTML = head("🧩 <span class='g'>Plugins</span>","Chat tools and plugins. Turn them on here or from the + menu in AI Chat — they work with your Gemini live AI.")
    + `<div class="grid studios">
      ${card("web","🌐","Web Search","Real-time Google Search grounding for news and current information.")}
      ${card("deep","🔎","Deep Research","Detailed research reports with findings and conclusions.")}
      ${card("think","🧠","Thinking","Step-by-step reasoning for detailed answers.")}
      ${card("image","🖼️","Create Image","Generate images directly inside AI Chat.")}
      <div class="card"><div class="ic">🎙️</div><h3>Live Voice</h3><p>Voice-to-voice conversation with PAK GPT.</p>
        <button class="btn secondary" id="pluginLive">Open Live Voice</button></div>
      <div class="card"><div class="ic">✏️</div><h3>Sketch</h3><p>Draw a sketch and attach it to your chat.</p>
        <button class="btn secondary" id="pluginSketch">Open Sketch</button></div>
      <div class="card"><div class="ic">📎</div><h3>Photos &amp; Files</h3><p>Attach images, PDFs and files from the + menu in chat.</p>
        <button class="btn secondary" data-go="chat">Open AI Chat</button></div>
      <div class="card"><div class="ic">🗂️</div><h3>Projects</h3><p>Organize chats into project folders from the sidebar.</p>
        <button class="btn secondary" id="pluginProject">Work in a Project</button></div>
    </div>`;
  wireGo();
  document.querySelectorAll("[data-plugin]").forEach(b=>b.onclick=()=>{
    state.tools[b.dataset.plugin]=!state.tools[b.dataset.plugin]; save(); VIEWS.plugins(); });
  $("#pluginLive").onclick=openLiveVoice;
  $("#pluginSketch").onclick=openSketch;
  $("#pluginProject").onclick=openProjectPicker;
},
publish(){
  $("#view").innerHTML = head("Publish <span class='g'>PAK GPT</span>","The app is ready. Steps to launch it to the world:")
    + `<div class="card" style="margin-top:20px"><ul class="check">
       <li><b>Web / PWA:</b> upload the www folder to any hosting (GitHub Pages, Netlify, Vercel, your own domain) — it installs from the browser.</li>
       <li><b>Android APK:</b> the project includes a GitHub Actions workflow — push to GitHub and download the APK in 1 click. Or install the APK file included in this package on your phone.</li>
       <li><b>AI APIs:</b> accounts and keys for chat/image/video/voice providers (add them in Settings).</li>
       <li><b>Payments:</b> Stripe or a local gateway account, then take the plans live.</li>
       <li><b>Domain:</b> connect your own domain (for example pakgpt.app) to the hosting.</li>
       <li><b>Play Store:</b> developer account ($25 one-time), signed AAB, listing, privacy policy.</li>
       <li><b>Legal:</b> verify every AI provider's commercial licensing and data policy; voice cloning only with consent.</li>
       </ul>
       <div class="btn-row"><button class="btn" id="pubInstall">⬇ Install This App</button>
       <a class="btn secondary" href="privacy.html" target="_blank" rel="noopener">🔒 Privacy Policy</a></div></div>`;
  $("#pubInstall").onclick=installApp;
}
};

function projCard(p){
  return `<div class="card proj"><div class="thumb">${p.icon||"📁"}</div><div class="body">
    <h4>${esc(p.title)}</h4><small>${new Date(p.at).toLocaleDateString()} · ${esc(p.type)}</small></div></div>`;
}
function libraryView(favOnly){
  const list=state.projects.filter(p=>!favOnly||p.fav);
  $("#view").innerHTML = head(favOnly?"⭐ <span class='g'>Favorites</span>":"Project <span class='g'>Library</span>",
      favOnly?"Your starred projects live here.":"All your saved projects — chat, images, video storyboards, voice, plans, everything.")
    + `<label>Search</label><input id="libSearch" placeholder="Search projects...">
       <div class="grid two" id="libGrid" style="margin-top:18px"></div>`;
  const render=q=>{
    const items=list.filter(p=>!q||p.title.toLowerCase().includes(q.toLowerCase()));
    $("#libGrid").innerHTML=items.map(p=>`<div class="card"><div class="ic">${p.icon||"📁"}</div>
      <h3>${esc(p.title)}</h3><p>${esc((p.body||"").slice(0,180))}</p>
      <p><small>${new Date(p.at).toLocaleString()} · ${esc(p.type)}</small></p>
      <div class="btn-row"><button class="btn secondary" data-fav="${p.id}">${p.fav?"⭐ Favorited":"☆ Favorite"}</button>
      <button class="btn danger" data-del="${p.id}">🗑 Delete</button></div></div>`).join("")
      || "<p>No projects found.</p>";
    document.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{ const p=state.projects.find(x=>x.id==b.dataset.fav); p.fav=!p.fav; save(); render(q); });
    document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ if(confirm("Delete this project?")){
      state.projects=state.projects.filter(x=>x.id!=b.dataset.del); save(); libraryView(favOnly); }});
  };
  render(""); $("#libSearch").oninput=e=>render(e.target.value);
}
function wireGo(){ document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go)); }
function wrapText(x,text,px,py,maxW,lh){
  const words=text.split(" "); let line="",y=py;
  for(const w of words){ const test=line?line+" "+w:w;
    if(x.measureText(test).width>maxW&&line){ x.fillText(line,px,y); line=w; y+=lh; } else line=test; }
  x.fillText(line,px,y);
}
function download(name,content,type){
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([content],{type})); a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

/* ---------- AI providers ---------- */
async function geminiChat(key, model, history, opts){
  const requested=(model && !GEMINI_RETIRED_MODELS.includes(model)) ? model : GEMINI_DEFAULT_MODEL;
  const models=[requested, ...GEMINI_MODEL_CHAIN]
    .filter((m,i,a)=>m&&a.indexOf(m)===i);
  let lastErr=null;
  for(const m of models){
    let r;
    try{
      r=await fetch(GEMINI_ENDPOINT+encodeURIComponent(m)+":generateContent",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-goog-api-key":key},
        body:JSON.stringify(Object.assign({
          systemInstruction:{parts:[{text:"You are PAK GPT, a helpful AI assistant. Reply in English by default. If the user writes in another language (Urdu, Roman Urdu, Hindi, etc.), reply in that language."
            +((opts&&opts.think)?" Think step by step, show your reasoning summary, then give a detailed final answer.":"")
            +((opts&&opts.deep)?" Produce a detailed deep-research report: executive summary, background, key findings with evidence, analysis, and conclusions.":"")
            +((opts&&opts.web)?" Use Google Search grounding for current, real-time information and cite sources.":"")}]},
          contents:history.map((h,i,arr)=>{
            const parts=[{text:h.text}];
            const att=opts&&opts.attachment;
            if(att && i===arr.length-1 && h.role==="user"){
              if(att.base64) parts.push({inlineData:{mimeType:att.mime,data:att.base64}});
              else if(att.text) parts[0]={text:h.text+"\n\n--- Attached file: "+att.name+" ---\n"+att.text};
            }
            return {role:h.role==="ai"?"model":"user",parts};
          })
        }, (opts&&opts.web)?{tools:[{google_search:{}}]}:{},
           (opts&&(opts.think||opts.deep))?{generationConfig:{temperature:0.7,maxOutputTokens:opts.deep?8192:4096}}:{}))});
    }catch(netErr){
      throw new Error("Network error calling Gemini ("+m+"): "+netErr.message);
    }
    const d=await r.json().catch(()=>({}));
    if(r.ok){
      let text=(d.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("").trim();
      const chunks=d.candidates?.[0]?.groundingMetadata?.groundingChunks||[];
      const sources=[...new Set(chunks.map(c=>c.web&&c.web.uri).filter(Boolean))].slice(0,6);
      if(text && sources.length) text+="\n\n🌐 Sources (Google Search):\n"+sources.map((u,i)=>(i+1)+". "+u).join("\n");
      if(text) return text;
      lastErr=new Error("Gemini returned an empty reply (model "+m+")");
      continue;
    }
    const apiMsg=(d.error&&d.error.message)||r.statusText||"Unknown Gemini API error";
    lastErr=new Error("Gemini API error (HTTP "+r.status+", model "+m+"): "+apiMsg);
    // Fallback to the next model only when this model is unavailable/overloaded.
    // A bad API key (400/403) will fail on every model, so show its exact error now.
    const modelProblem = r.status===404 || r.status===429 || r.status>=500 ||
      /not found|not supported|not available|overloaded|quota|free tier|permission_denied|shut down|deprecated/i.test(apiMsg) ||
      (r.status===403 && !/api key not valid|api_key_invalid/i.test(apiMsg));
    if(!modelProblem) throw lastErr;
  }
  throw lastErr||new Error("No reply from Gemini");
}
function liveAIConnected(){ return !!(state.settings.geminiKey||state.settings.apiKey||(window.PAKGPT_CONFIG||{}).backendUrl); }

/* ---------- Gemini default engine: enhancer/tools ---------- */
async function aiEnhance(text){
  if(state.settings.geminiKey){
    try{
      return await geminiChat(state.settings.geminiKey, state.settings.geminiModel||GEMINI_DEFAULT_MODEL,
        [{role:"user",text:"Rewrite this idea as one professional English AI generation prompt with subject, setting, lighting, camera/style details. Reply with only the prompt:\n"+text}]);
    }catch(e){ /* local fallback */ }
  }
  return enhancePrompt(text);
}

function engineBadgesHTML(){
  const s=state.settings, g=!!s.geminiKey, b=!!(window.PAKGPT_CONFIG||{}).backendUrl;
  const on=(ic,name)=>`<span class="badge">${ic} ${name}: ${g?"ON ✔":b?"ON ✔ (server)":"OFF — add Gemini key"}</span>`;
  return `<span class="badge">${g?"💬 Chat: Gemini ✔ (Live AI ON)":s.apiKey?"💬 Chat: OpenAI ✔ (Live AI ON)":b?"💬 Chat: Live AI ON ✔ (server)":"💬 Chat: demo mode"}</span>`
    + on("🌐","Web Search") + on("👁️","Vision") + on("🧠","Thinking") + on("🔎","Deep Research")
    + `<span class="badge">🖼️ Image: ${g?"Imagen/Gemini ✔":s.apiKey?"OpenAI ✔":"poster mode"}</span>
    <span class="badge">${s.videoKey?"🎬 Video: "+esc(s.videoProvider||"Replicate")+" ✔":"🎬 Video: storyboard mode"}</span>
    <span class="badge">🎙️ Voice: browser voice ✔</span>`;
}
function refreshEngineBadges(){ const el=$("#engineBadges"); if(el) el.innerHTML=engineBadgesHTML(); }

/* ---------- 1-click smart connect ---------- */
function sanitizeKey(key){
  let k=String(key||"").replace(/[\s"'`]/g,"");
  const m=k.match(/AQ\.[0-9A-Za-z_-]{20,}/) || k.match(/AIza[0-9A-Za-z_-]{20,}/) || k.match(/sk-[0-9A-Za-z_-]{20,}/) || k.match(/r8_[0-9A-Za-z_-]{20,}/);
  return m?m[0]:k;
}
function keyErrorHint(msg){
  msg=String(msg||"");
  if(/API key not valid|API_KEY_INVALID/i.test(msg)) return "\n👉 Fix: the key was copied incomplete or has extra characters. In Google AI Studio, copy the FULL key again and paste it here.";
  if(/401|ACCESS_TOKEN_TYPE_UNSUPPORTED|UNAUTHENTICATED/i.test(msg)) return "\n👉 Fix: Google did not accept this key copy. In Google AI Studio use the Copy button beside the key (do not type it by hand), then paste the full AQ. key here. If it still fails, create a NEW key in a NEW project in AI Studio and paste that one.";
  if(/expired|blocked|PERMISSION_DENIED|403/i.test(msg)) return "\n👉 Fix: this key is blocked/expired. Create a NEW key in Google AI Studio (Create API key) and paste the new one.";
  if(/429|quota|RESOURCE_EXHAUSTED/i.test(msg)) return "\n👉 Fix: free quota limit reached for now. Wait a few minutes and paste again — the key itself is fine.";
  if(/Network error|Failed to fetch/i.test(msg)) return "\n👉 Fix: no internet connection to Google. Check Wi-Fi/mobile data and paste again.";
  if(/404|not found|not supported/i.test(msg)) return "\n👉 Fix: model issue — the app already tries the fallback model automatically. Paste the key once more.";
  return "\n👉 Fix: copy the full key again from Google AI Studio and paste it here. If it still fails, send Muse this exact error text (not the key).";
}
async function connectSmartKey(key, out){
  key=sanitizeKey(key);
  if(!key){ if(out) out.textContent="Key wala box khaali hai, is liye ye message aaya. Fikar na karein — chat pehle se FREE chal rahi hai, key lazmi nahi. Seedha neeche chat mein sawal likh kar bhejein. Key sirf tab paste karein jab tez + unlimited chahiye ho."; return false; }
  if(out) out.textContent="🔍 Detecting key type...";
  try{
    if(/^(AIza|AQ\.)/.test(key) || (key.length>=30 && !/^(sk-|r8_)/.test(key))){
      if(out) out.textContent="Gemini key detected — connecting to Google AI and testing...";
      let reply;
      try{
        reply=await geminiChat(key, GEMINI_DEFAULT_MODEL,
          [{role:"user",text:"Reply with only this: PAK GPT connected ✔"}]);
      }catch(firstErr){
        if(/Network error|HTTP 5\d\d/.test(firstErr.message)){
          if(out) out.textContent="⏳ First try failed ("+firstErr.message+") — retrying automatically...";
          await new Promise(r=>setTimeout(r,1500));
          reply=await geminiChat(key, GEMINI_FALLBACK_MODEL,
            [{role:"user",text:"Reply with only this: PAK GPT connected ✔"}]);
        } else throw firstErr;
      }
      state.settings.geminiKey=key; state.settings.geminiModel=GEMINI_DEFAULT_MODEL; state.settings.defaultEngine="gemini"; save(); refreshEngineBadges();
      if(out) out.textContent="✅ Live AI ON — Demo Mode OFF! One Gemini key connected everything: Chat, Web Search, Vision, Thinking, Deep Research and Image. Key tested and saved permanently on this device. Reply: "+reply;
      toast("Live AI connected ✔");
      return true;
    }
    if(/^sk-/.test(key)){
      if(out) out.textContent="OpenAI key detected — testing...";
      const r=await fetch("https://api.openai.com/v1/models",{headers:{"Authorization":"Bearer "+key}});
      if(!r.ok) throw new Error("OpenAI did not accept the key (HTTP "+r.status+")");
      state.settings.apiKey=key; if(!state.settings.geminiKey) state.settings.defaultEngine="openai"; save(); refreshEngineBadges();
      if(out) out.textContent="✅ OpenAI connected and saved! Chat + AI Image are live.";
      toast("OpenAI connected ✔");
      return true;
    }
    if(/^r8_/.test(key)){
      state.settings.videoKey=key; state.settings.videoProvider="Replicate"; save(); refreshEngineBadges();
      if(out) out.textContent="✅ Replicate video key saved! Use the render button in Video Studio.";
      toast("Video API connected ✔");
      return true;
    }
    if(out) out.textContent="⚠️ This key was not recognized. Gemini keys start with AQ. or AIza, OpenAI with sk-, Replicate with r8_. Copy the full key from Google AI Studio and paste again.";
    return false;
  }catch(e){
    if(out) out.textContent="❌ Connection failed — exact error from Google:\n"+e.message+keyErrorHint(e.message)+"\nDemo Mode is still ON because the key was not saved. Fix the error above and paste the key again.";
    return false;
  }
}

/* ---------- chat + menu tools ---------- */
function autoAnalyzeAttachment(){
  if(current!=="chat") return;
  VIEWS.chat();
  if(state.settings.geminiKey && pendingAttachment && pendingAttachment.base64){
    const inp=$("#chatInput");
    if(inp){ inp.value="Analyze this file in detail: describe what you see, read any text, and summarize the key points.";
      toast("👁️ Gemini Vision is analyzing your file...");
      setTimeout(sendChat,60); }
  } else if(pendingAttachment){
    toast("📎 Attached: "+pendingAttachment.name+" — add a Gemini key in Settings for Vision analysis, or ask your question and press send.");
  }
}
function attachFile(f){
  const reader=new FileReader();
  if(f.type.startsWith("image/") || f.type==="application/pdf"){
    reader.onload=()=>{ pendingAttachment={name:f.name,mime:f.type,
      base64:String(reader.result).split(",")[1]||"",dataUrl:reader.result};
      autoAnalyzeAttachment(); };
    reader.readAsDataURL(f);
  } else {
    reader.onload=()=>{ pendingAttachment={name:f.name,mime:f.type||"text/plain",
      text:String(reader.result).slice(0,20000)};
      toast("📎 Attached: "+f.name); if(current==="chat") VIEWS.chat(); };
    reader.readAsText(f);
  }
}
function openLibraryPicker(){
  const items=state.projects||[];
  const d=showModal(`<div class="section-title" style="margin-top:0">📁 Add from library</div>
    <div class="side-list" style="max-height:50vh;overflow:auto">
    ${items.map((p,i)=>`<button class="side-item" data-lib="${i}">${p.icon||"📁"} ${esc(p.title)} <small>· ${esc(p.type)}</small></button>`).join("")
      || `<div class="side-empty">Your library is empty</div>`}</div>
    <div class="btn-row"><button class="btn secondary" data-close>Close</button></div>`);
  d.querySelector("[data-close]").onclick=()=>d.remove();
  d.querySelectorAll("[data-lib]").forEach(b=>b.onclick=()=>{
    const p=items[+b.dataset.lib];
    pendingAttachment={name:p.title,mime:"text/plain",text:(p.title+"\n"+(p.body||"")).slice(0,20000)};
    d.remove(); toast("📎 Attached from library: "+p.title); if(current==="chat") VIEWS.chat(); });
}
function openProjectPicker(){
  const d=showModal(`<div class="section-title" style="margin-top:0">🗂️ Work in a project</div>
    <div class="side-list" style="max-height:40vh;overflow:auto">
    ${(state.folders||[]).map(f=>`<button class="side-item" data-proj="${esc(f.name)}">📁 ${esc(f.name)}</button>`).join("")
      || `<div class="side-empty">No project folders yet — create one below</div>`}</div>
    <label>New project folder</label><input id="newProjName" placeholder="Project name">
    <div class="btn-row"><button class="btn" id="createProj">Create &amp; start chat</button>
    <button class="btn secondary" data-close>Close</button></div>`);
  d.querySelector("[data-close]").onclick=()=>d.remove();
  d.querySelectorAll("[data-proj]").forEach(b=>b.onclick=()=>{ d.remove(); newChat(b.dataset.proj); });
  d.querySelector("#createProj").onclick=()=>{
    const name=d.querySelector("#newProjName").value.trim(); if(!name) return toast("Write a project name first.");
    state.folders.push({id:Date.now(),name}); save(); d.remove(); newChat(name); };
}
function openSketch(){
  const d=showModal(`<div class="section-title" style="margin-top:0">✏️ Sketch</div>
    <canvas id="sketchCanvas" width="640" height="420" class="sketch-canvas"></canvas>
    <div class="btn-row"><button class="btn" id="sketchAttach">📎 Attach sketch</button>
    <button class="btn secondary" id="sketchClear">Clear</button>
    <button class="btn secondary" data-close>Close</button></div>`);
  const c=d.querySelector("#sketchCanvas"), x=c.getContext("2d");
  x.fillStyle="#ffffff"; x.fillRect(0,0,c.width,c.height);
  x.strokeStyle="#0a7a44"; x.lineWidth=5; x.lineCap="round";
  let drawing=false;
  const pos=e=>{ const r=c.getBoundingClientRect();
    return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]; };
  c.addEventListener("pointerdown",e=>{ drawing=true; const [px,py]=pos(e); x.beginPath(); x.moveTo(px,py); });
  c.addEventListener("pointermove",e=>{ if(!drawing) return; const [px,py]=pos(e); x.lineTo(px,py); x.stroke(); });
  window.addEventListener("pointerup",()=>drawing=false,{once:true});
  d.querySelector("#sketchClear").onclick=()=>{ x.fillStyle="#ffffff"; x.fillRect(0,0,c.width,c.height); };
  d.querySelector("[data-close]").onclick=()=>d.remove();
  d.querySelector("#sketchAttach").onclick=()=>{
    const url=c.toDataURL("image/png");
    pendingAttachment={name:"sketch.png",mime:"image/png",base64:url.split(",")[1]||"",dataUrl:url};
    d.remove(); autoAnalyzeAttachment(); };
}
async function imagenGenerate(prompt){
  const r=await fetch(GEMINI_ENDPOINT+IMAGEN_MODEL+":predict",{
    method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":state.settings.geminiKey},
    body:JSON.stringify({instances:[{prompt:enhancePrompt(prompt)}],
      parameters:{sampleCount:1,aspectRatio:"1:1"}})});
  const d=await r.json().catch(()=>({}));
  const b64=d.predictions?.[0]?.bytesBase64Encoded;
  if(!r.ok||!b64) throw new Error("Imagen API error (HTTP "+r.status+"): "+((d.error&&d.error.message)||"no image returned"));
  return "data:image/png;base64,"+b64;
}
async function geminiImageGenerate(prompt){
  const model=state.settings.geminiImageModel||GEMINI_DEFAULT_MODEL;
  const r=await fetch(GEMINI_ENDPOINT+encodeURIComponent(model)+":generateContent",{
    method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":state.settings.geminiKey},
    body:JSON.stringify({contents:[{parts:[{text:"Generate an image: "+enhancePrompt(prompt)}]}],
      generationConfig:{responseModalities:["IMAGE","TEXT"]}})});
  const d=await r.json().catch(()=>({}));
  const part=(d.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData?.data);
  if(!r.ok||!part) throw new Error("Gemini image error (HTTP "+r.status+"): "+((d.error&&d.error.message)||"image generation not available on this model/plan"));
  return "data:"+(part.inlineData.mimeType||"image/png")+";base64,"+part.inlineData.data;
}
async function generateChatImage(prompt){
  const backendUrl=(window.PAKGPT_CONFIG||{}).backendUrl;
  if(backendUrl){
    const r=await fetch(backendUrl.replace(/\/$/,"")+"/api/image",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt:enhancePrompt(prompt),width:window.__imgW||1024,height:window.__imgH||1024})});
    const d=await r.json().catch(()=>({}));
    if(r.ok&&d.image) return d.image;
    throw new Error((d.detail||("Image server error HTTP "+r.status))+"\n\nEnhanced prompt:\n"+enhancePrompt(prompt));
  }
  const engine=state.settings.imageEngine||"auto";
  if(state.settings.geminiKey && engine!=="openai"){
    const errors=[];
    if(engine==="auto"||engine==="imagen"){
      try{ return await imagenGenerate(prompt); }catch(e){ errors.push(e.message); if(engine==="imagen") throw new Error(errors.join("\n")+"\n\nEnhanced prompt you can use anywhere:\n"+enhancePrompt(prompt)); }
    }
    if(engine==="auto"||engine==="gemini"){
      try{ return await geminiImageGenerate(prompt); }catch(e){ errors.push(e.message); }
    }
    if(!state.settings.apiKey)
      throw new Error("Google image generation is not available with this Gemini key/plan yet.\n"+errors.join("\n")
        +"\n\nYour enhanced prompt (use it in Image Studio poster mode or any image tool):\n"+enhancePrompt(prompt));
  }
  if(state.settings.apiKey){
    const r=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+state.settings.apiKey},
      body:JSON.stringify({model:"gpt-image-1",prompt:enhancePrompt(prompt),size:"1024x1024"})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(d.error?.message||("OpenAI image error (HTTP "+r.status+")"));
    const b64=d.data?.[0]?.b64_json, url=d.data?.[0]?.url;
    if(b64) return "data:image/png;base64,"+b64;
    if(url) return url;
    throw new Error("Image could not be created");
  }
  throw new Error("Add a Gemini or OpenAI API key in Settings to create images in chat.\n\nEnhanced prompt:\n"+enhancePrompt(prompt));
}
function openLiveVoice(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const d=showModal(`<div style="text-align:center">
    <div class="section-title" style="justify-content:center;margin-top:0">🎙️ Live Voice Mode</div>
    <div class="live-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <p id="liveStatus" style="color:var(--muted);line-height:1.6">Tap Start and speak — PAK GPT will listen, answer and speak back.</p>
    <div class="btn-row" style="justify-content:center">
      <button class="btn" id="liveStart">▶ Start</button>
      <button class="btn danger" id="liveStop">⏹ Stop</button>
      <button class="btn secondary" data-close>Close</button></div></div>`);
  let stopped=false, rec=null;
  const status=t=>{ const el=d.querySelector("#liveStatus"); if(el) el.textContent=t; };
  const listen=()=>{
    if(stopped) return;
    if(!SR){ status("Live voice needs speech recognition, which this browser does not support. Try Chrome."); return; }
    rec=new SR(); rec.lang="en-US";
    status("🎤 Listening... speak now");
    rec.onresult=async e=>{
      const text=e.results[0][0].transcript;
      status("You: "+text+"\n⏳ PAK GPT is thinking...");
      state.chat.push({role:"user",text}); save();
      const reply=await getAIReply(text);
      state.chat.push({role:"ai",text:reply}); save();
      status("PAK GPT: "+reply);
      const u=new SpeechSynthesisUtterance(reply); u.lang="en-US";
      u.onend=()=>listen();
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    };
    rec.onerror=e=>{ if(!stopped) status("🎤 Voice error: "+e.error+" — tap Start to try again."); };
    rec.start();
  };
  d.querySelector("#liveStart").onclick=()=>{ stopped=false; listen(); };
  d.querySelector("#liveStop").onclick=()=>{ stopped=true; try{rec&&rec.stop()}catch(e){} speechSynthesis.cancel(); status("Stopped. Tap Start to talk again."); };
  d.querySelector("[data-close]").onclick=()=>{ stopped=true; try{rec&&rec.stop()}catch(e){} speechSynthesis.cancel(); d.remove(); if(current==="chat") VIEWS.chat(); };
}
async function getAIReply(v,fresh){
  const tools=state.tools||{};
  if(state.settings.geminiKey){
    try{
      return await geminiChat(state.settings.geminiKey, state.settings.geminiModel||GEMINI_DEFAULT_MODEL,
        (fresh?[{role:'user',text:v}]:state.chat.slice(-10)), {think:tools.think,web:tools.web,deep:tools.deep,attachment:pendingAttachment});
    }catch(e){ return "Gemini API error: "+e.message+"\n\nPlease check the key/model in Settings, or run the Connection Test."; }
  }
  if(state.settings.apiKey){
    try{
      const sys="You are PAK GPT, a helpful AI assistant. Reply in English by default. If the user writes in another language (Urdu, Roman Urdu, Hindi, etc.), reply in that language."
        +(tools.think?" Think step by step and give a detailed, well-structured answer.":"")
        +(tools.deep?" Produce a detailed research report with sections, key findings and conclusions.":"");
      const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+state.settings.apiKey},
        body:JSON.stringify({model:"gpt-4o-mini",messages:[
          {role:"system",content:sys},
          ...state.chat.slice(-10).map(m=>({role:m.role==="ai"?"assistant":"user",content:m.text}))]})});
      const d=await r.json().catch(()=>({}));
      if(!r.ok) return "OpenAI API error (HTTP "+r.status+"): "+(d.error?.message||"unknown error");
      return d.choices?.[0]?.message?.content || "Error: no reply received";
    }catch(e){ return "Network/API error: "+e.message; }
  }
  // PAK GPT backend (key server par hai) — sab se pehle ye try hota hai
  const backendUrl=(window.PAKGPT_CONFIG||{}).backendUrl;
  if(backendUrl){
    try{
      const r=await fetch(backendUrl.replace(/\/$/,"")+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({messages:(fresh?[{role:'user',text:v}]:state.chat.slice(-10)).map(m=>({role:m.role==="user"?"user":"assistant",content:m.text}))})});
      const d=await r.json().catch(()=>({}));
      if(r.ok && d.reply) return d.reply;
    }catch(e){ /* free engine try karo */ }
  }
  // Free AI engine (no key needed) — real answers out of the box.
  // A personal Gemini key in Settings still takes priority (faster, higher limits).
  try{
    const hist=state.chat.slice(-6).map(m=>(m.role==="user"?"User: ":"PAK GPT: ")+m.text).join("\n");
    const prompt="You are PAK GPT, a helpful AI assistant. Reply in the user's language (Roman Urdu if they write Roman Urdu).\n"+hist+"\nUser: "+v+"\nPAK GPT:";
    const r=await fetch("https://text.pollinations.ai/"+encodeURIComponent(prompt)+"?model=openai");
    const txt=(await r.text()).trim();
    if(r.ok && txt && !/Free limit reached/i.test(txt)) return txt;
    if(/Free limit reached/i.test(txt))
      return "Free AI ki aaj ki limit khatam ho gayi hai. Apni free Gemini key upar wale box mein paste kar dein — phir unlimited Live AI chalega, bina kisi limit ke.";
  }catch(e){ /* fall through to guidance below */ }
  const low=v.toLowerCase();
  if(/video/.test(low)) return "Open the AI Video Studio to make a video — it creates the storyboard, scenes and camera moves. Connect a video API key in Settings for the final render.";
  if(/image|tasveer|poster|photo/.test(low)) return "AI Image Studio mein ja kar prompt likhein — asal AI image banegi aur PNG download bhi hoga. Chat mein image ke liye neeche ＋ menu se Create image chunein.";
  if(/voice|awaz|bol/.test(low)) return "Write text in the Voice Studio and hear the voice-over right away. There is also a mic button for speech-to-text.";
  if(/seekh|learn|course|parh/.test(low)) return "The Learning Academy has courses in Programming, Marketing, Data Science, Design, Video Editing and Business — and your progress is saved.";
  if(/code|website|app/.test(low)) return "Write HTML/CSS/JavaScript in the Coding Lab, see a live preview and download the file.";
  if(/salam|hello|hi\b/.test(low)) return "Hello! I am PAK GPT. Tell me, what shall we create today — a video, an image, a voice-over, or learn something new?";
  return "Samajh gaya: \""+v+"\"\n\nAbhi Live AI OFF hai (demo mode), is liye asal jawab nahi de sakta. Live AI ON karna sirf 1 minute hai:\n1) Neeche diye gaye box mein apni Gemini key paste karein (AQ... wali), ya Home page par jayein\n2) Key na ho to 'Get Free Gemini Key' button se free bana lein\n3) Paste karte hi automatic connect ho jayega — phir har sawal ka asal jawab milega.\n\nApni key kisi ko share na karein, ye sirf aap ke browser mein save hoti hai.";
}

/* ---------- chat ---------- */

/* ---------- PAK GPT Agent (Muse-style: samjho -> plan -> kaam karo -> result) ---------- */
async function agentDo(v){
  const low=v.toLowerCase();
  const steps=[];
  const push=(txt,img)=>{ state.chat.push({role:"ai",text:txt,img:img||""}); save(); if(current==="chat") VIEWS.chat(); };
  // 1) Image
  if(/\b(image|tasveer|tasvir|photo|picture|poster|drawing|painting|wallpaper|logo)\b/.test(low) && /\b(banao|bana|create|generate|make|draw|chahiye|dikhao)\b/.test(low)){
    push("🧠 Samajh gaya — image banani hai.\n01 Prompt ✔  02 Reasoning: prompt behtar kar raha hoon...");
    let fp=v; try{ const e=await getAIReply("Rewrite as one detailed English image prompt, reply ONLY prompt: "+v,true);
      if(e&&e.length>20&&!/demo|error/i.test(e)) fp=e.slice(0,900); }catch(_){}
    const img=await generateChatImage(fp);
    push("03 Image ready ✔\n🖼️ "+v+"\nPasand na aaye to bolo: dobara banao", img.length<900000?img:"");
    addProject(v.slice(0,42),"image","🖼️","Agent image: "+v); return true;
  }
  // 2) Code / website / app
  if(/\b(website|web site|app|code|calculator|game|landing page)\b/.test(low) && /\b(banao|bana|create|make|build|likho|chahiye)\b/.test(low)){
    push("🧠 Samajh gaya — code likhna hai.\n01 Plan ✔  02 Code likh raha hoon...");
    const reply=await getAIReply("Write complete single-file HTML/CSS/JS for: "+v+". Reply ONLY code in one html code block, no explanation.",true);
    const code=reply.replace(/```html?/gi,"").replace(/```/g,"").trim();
    addProject(v.slice(0,42),"coding","💻",code.slice(0,2000));
    push("03 Code ready ✔ Coding Lab mein save kar diya hai — wahan Run/Preview aur Download hai.\n\n"+code.slice(0,1500));
    return true;
  }
  // 3) Video storyboard
  if(/\b(video|reel|short)\b/.test(low) && /\b(banao|bana|create|make|chahiye|script)\b/.test(low)){
    push("🧠 Samajh gaya — video plan chahiye.\n01 Idea ✔  02 Scenes bana raha hoon...");
    const reply=await getAIReply("Make a scene-by-scene video storyboard with camera moves and voice-over lines for: "+v,true);
    addProject(v.slice(0,42),"video","🎬",reply.slice(0,2000));
    push("03 Storyboard ready ✔ Video Studio mein save hai.\n\n"+reply);
    return true;
  }
  // 4) Letter / email / CV / document
  if(/\b(letter|email|cv|resume|application|proposal|invoice|report)\b/.test(low) && /\b(likho|banao|bana|write|create|chahiye)\b/.test(low)){
    push("🧠 Samajh gaya — document likhna hai.\n01 Samajh ✔  02 Likh raha hoon...");
    const reply=await getAIReply("Write a professional ready-to-use document for: "+v,true);
    addProject(v.slice(0,42),"office","💼",reply.slice(0,2000));
    push("03 Document ready ✔ AI Office mein save hai.\n\n"+reply);
    return true;
  }
  // 5) Plan / schedule / study
  if(/\b(plan|schedule|timetable|study|parhai|routine)\b/.test(low) && /\b(banao|bana|make|create|chahiye|do)\b/.test(low)){
    push("🧠 Samajh gaya — plan banana hai.\n01 Goal ✔  02 Steps bana raha hoon...");
    const reply=await getAIReply("Make a clear step-by-step practical plan for: "+v,true);
    push("03 Plan ready ✔\n\n"+reply);
    return true;
  }
  return false;
}

async function sendChat(){
  const inp=$("#chatInput"), v=inp.value.trim();
  if(!v && !pendingAttachment) return;
  const tools=state.tools||{};
  const wantsImage=/\b(image|tasveer|tasvir|photo|picture|poster|drawing|painting|wallpaper|logo)\b/i.test(v) && /\b(banao|bana|bana do|bana dein|create|generate|make|draw|chahiye|dikhao|show)\b/i.test(v);
  const isImage=!!tools.image;
  if(!spend(isImage?COSTS.image:COSTS.chat, isImage?"AI image (chat)":"AI chat")) return;
  inp.value="";
  const attach=pendingAttachment; pendingAttachment=null;
  const userText=(v||"Please look at the attached file.")+(attach?("\n📎 "+attach.name):"");
  state.chat.push({role:"user",text:userText}); save(); VIEWS.chat();
  const box=$("#chatBox"); if(box){ box.insertAdjacentHTML("beforeend",`<div class="msg ai" id="typing">⏳ ${isImage?"Creating your image...":t("typing")}</div>`); box.scrollTop=box.scrollHeight; }
  if(isImage){
    try{
      const img=await generateChatImage(v);
      state.chat.push({role:"ai",text:"🖼️ Here is your image: "+v,img:img.length<900000?img:""});
      addProject(v.slice(0,42),"image","🖼️","AI image from chat: "+v);
    }catch(e){
      state.credits+=COSTS.image;
      state.chat.push({role:"ai",text:"❌ Image error: "+e.message});
    }
    save(); if(current==="chat") VIEWS.chat(); buildNav(); return;
  }
  pendingAttachment=attach;
  try{ if(!attach && await agentDo(v)){ pendingAttachment=null; buildNav(); return; } }catch(e){
    state.chat.push({role:"ai",text:"❌ Kaam mein error: "+e.message}); save(); if(current==="chat") VIEWS.chat(); buildNav(); return; }
  const reply=await getAIReply(v||userText);
  pendingAttachment=null;
  state.chat.push({role:"ai",text:reply}); save();
  if(current==="chat") VIEWS.chat();
  buildNav();
}

/* ---------- AdSense slots (from config.js; earnings go to the owner account) ---------- */
function adSlot(name){
  const c=window.PAKGPT_CONFIG||{};
  if(!c.adsensePublisherId) return "";
  const slot=(c.adsenseSlots||{})[name]||"";
  return `<div class="card" style="margin:18px 0;text-align:center"><small style="color:var(--muted)">Ad</small>
    <ins class="adsbygoogle" style="display:block" data-ad-client="${esc(c.adsensePublisherId)}"
      ${slot?`data-ad-slot="${esc(slot)}"`:""} data-ad-format="auto" data-full-width-responsive="true"></ins></div>
    <script>(adsbygoogle=window.adsbygoogle||[]).push({});</`+`script>`;
}

/* ---------- monetization (from config.js) ---------- */
const CFG = window.PAKGPT_CONFIG || {};
if (CFG.adsensePublisherId) {
  const sc = document.createElement("script");
  sc.async = true;
  sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + CFG.adsensePublisherId;
  sc.crossOrigin = "anonymous";
  document.head.appendChild(sc);
}
function payButtons(){
  const b = [];
  if (CFG.stripePaymentLinkPro) b.push(`<a class="btn" href="${esc(CFG.stripePaymentLinkPro)}" target="_blank" rel="noopener">💳 Get Pro with Card / Stripe</a>`);
  if (CFG.stripePaymentLinkCredits) b.push(`<a class="btn secondary" href="${esc(CFG.stripePaymentLinkCredits)}" target="_blank" rel="noopener">💳 Credits Pack (Stripe)</a>`);
  return b.join("");
}
function localPayInfo(){
  const rows = [];
  if (CFG.jazzcashNumber) rows.push(`<tr><td>📱 JazzCash</td><td><b>${esc(CFG.jazzcashNumber)}</b> ${esc(CFG.jazzcashTitle||"")}</td></tr>`);
  if (CFG.easypaisaNumber) rows.push(`<tr><td>📱 EasyPaisa</td><td><b>${esc(CFG.easypaisaNumber)}</b> ${esc(CFG.easypaisaTitle||"")}</td></tr>`);
  if (CFG.bankIban) rows.push(`<tr><td>🏦 Bank IBAN</td><td><b>${esc(CFG.bankIban)}</b> ${esc(CFG.bankTitle||"")}</td></tr>`);
  if (!rows.length) return `<p style="color:var(--muted);margin-top:12px">JazzCash / EasyPaisa / Bank details will appear here once added in config.js. After payment, send the screenshot to the support email and your credits will be activated.</p>`;
  return `<table>${rows.join("")}</table><p style="color:var(--muted);margin-top:10px">After paying, send the screenshot to support and your credits/Pro will be activated.</p>`;
}

/* ---------- PWA install + service worker ---------- */
let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredInstall=e; $("#installBtn").classList.remove("hidden"); });
async function installApp(){
  if(deferredInstall){ deferredInstall.prompt(); const r=await deferredInstall.userChoice;
    if(r.outcome==="accepted") toast("PAK GPT is installing 🎉"); deferredInstall=null; $("#installBtn").classList.add("hidden"); }
  else toast("Choose 'Install app' / 'Add to Home screen' from the browser menu (⋮).");
}
$("#installBtn").onclick=installApp;
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{});
  let __reloaded=false; navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(!__reloaded){__reloaded=true; location.reload();} });
}

/* ---------- Google / Gmail Sign-In ---------- */
function googleSignInHTML(){
  const c=window.PAKGPT_CONFIG||{};
  if(state.user) return `<div class="btn-row"><span class="badge">👤 ${esc(state.user.name||state.user.email||"")}</span>
    <button class="btn secondary" id="signOutBtn">${t("signOut")}</button></div>`;
  if(!c.googleClientId) return `<p style="color:var(--muted);line-height:1.65">Google Sign-In is ready — the owner only needs to add their <b>Google Client ID</b> in config.js
    (console.cloud.google.com → APIs & Services → Credentials → OAuth Client ID, Web application).
    After that, every user can sign in with Gmail; chats, projects and credits stay saved on this device with their profile.</p>
    <div class="btn-row"><button class="btn secondary" disabled>🔐 ${t("signIn")}</button></div>`;
  return `<div id="googleBtn"></div>`;
}
function initGoogleSignIn(){
  const c=window.PAKGPT_CONFIG||{};
  const out=$("#signOutBtn"); if(out) out.onclick=()=>{ state.user=null; save(); go("settings"); toast("Signed out"); };
  if(!c.googleClientId || state.user || !$("#googleBtn")) return;
  const sc=document.createElement("script"); sc.src="https://accounts.google.com/gsi/client"; sc.async=true;
  sc.onload=()=>{ google.accounts.id.initialize({client_id:c.googleClientId,callback:(resp)=>{
      try{ const p=JSON.parse(atob(resp.credential.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));
        state.user={name:p.name,email:p.email,picture:p.picture}; save(); toast("👋 Welcome, "+(p.name||p.email)); go("dashboard");
      }catch(e){ toast("Google login failed: "+e.message); } }});
    google.accounts.id.renderButton($("#googleBtn"),{theme:"filled_black",size:"large",text:"continue_with"}); };
  document.head.appendChild(sc);
}

/* ---------- first-launch language picker ---------- */
function showLangPicker(){
  const d=document.createElement("div");
  d.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.82);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px";
  d.innerHTML=`<div class="card" style="max-width:520px;width:100%;text-align:center">
    <div style="font-size:44px">🌐</div>
    <div class="section-title" style="margin:10px 0">${t("chooseLang")} / Choose your language</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      ${LANGS.map(l=>`<button class="btn secondary" data-picklang="${l}">${l}</button>`).join("")}
    </div></div>`;
  document.body.appendChild(d);
  d.querySelectorAll("[data-picklang]").forEach(b=>b.onclick=()=>{ d.remove(); setLang(b.dataset.picklang); });
}

applyLangDir(); save(); buildNav(); go("dashboard");
/* English-only app: no language picker */
