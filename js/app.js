let L = "bn";
const $ = (s, root = document) => root.querySelector(s);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tx = (value) => esc(value?.[L] ?? "");
const locale = () => L === "bn" ? "bn-BD" : "en-GB";
const fmt = (date, options = {}) => new Intl.DateTimeFormat(locale(), { timeZone: "Asia/Dhaka", ...options }).format(new Date(date));
const day = (date) => fmt(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const timed = (event) => String(event.start).includes("T");
const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());
let opened = false, audioContext, musicTimer, noteIndex = 0;
const musicNodes = new Set();
const notes = [392,440,523,587,659,587,523,440,392,523,659,784,659,587,523,440];

function alpona(className = "alpona") {
  const petals = Array.from({length: 12}, (_, i) => `<g transform="rotate(${i * 30} 100 100)"><path d="M100 8C112 24 112 38 100 48C88 38 88 24 100 8Z"/><path d="M100 57C114 68 119 81 100 91C81 81 86 68 100 57Z"/><circle cx="100" cy="56" r="3"/><path d="M76 20q10-4 12 8"/></g>`).join("");
  return `<svg class="${className}" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7">${petals}<circle cx="100" cy="100" r="38"/><circle cx="100" cy="100" r="32" stroke-dasharray="2 5"/><circle cx="100" cy="100" r="82" stroke-dasharray="1 7"/></g><circle cx="100" cy="100" r="4" fill="currentColor"/></svg>`;
}
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function setLanguage(lang) {
  L = lang === "en" ? "en" : "bn";
  try { localStorage.setItem("wedding-language", L); } catch (_) {}
  const url = new URL(location.href); url.searchParams.set("lang", L); try { history.replaceState({}, "", url); } catch (_) {}
  // cross-fade between languages where the browser supports it
  if (document.startViewTransition && !calm()) document.startViewTransition(render); else render();
}
function names() { return `${tx(CONFIG.bride)} ${L === "bn" ? "ও" : "&"} ${tx(CONFIG.groom)}`; }
function eventMarkup(event, index) {
  const dateText = isValidDate(event.start) ? day(event.start) : T[L].tba;
  const timeText = timed(event) && isValidDate(event.start) ? fmt(event.start,{hour:"numeric",minute:"2-digit",hour12:true}) : "";
  const map = event.map ? `<a class="text-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.map)}">${T[L].map} ↗</a>` : "";
  return `<article class="event-card reveal" style="--card-index:${index}"><span class="event-number">0${index+1}</span><div class="event-symbol" aria-hidden="true">${index===0?"✿":index===1?"❧":"✦"}</div><h3>${tx(event.name)}</h3><p class="event-line">${tx(event.line)}</p><p class="event-date">${esc(dateText)}</p>${timeText?`<p class="event-time">${esc(timeText)}</p>`:""}<p class="event-place">${event.place ? tx(event.place) : T[L].tba}</p>${map?`<div class="event-links">${map}</div>`:""}</article>`;
}
function render() {
  const t = T[L]; document.documentElement.lang = L;
  $("#lang").textContent = L === "bn" ? "EN" : "বাং";
  $("#lang").setAttribute("aria-label", L === "bn" ? "ভাষা পরিবর্তন করুন" : "Switch language");
  $("#cover-art").innerHTML = alpona("alpona cover-alpona");
  $("#hero-art").innerHTML = alpona("alpona hero-alpona");
  $("#presence-art").innerHTML = alpona("alpona presence-alpona");
  $("#closing-art").innerHTML = alpona("alpona closing-alpona");
  $("#cover-names").textContent = names(); $("#hero-names").textContent = names(); $("#closing-names").textContent = names();
  $("#cover-date").textContent = day(CONFIG.weddingDate); $("#hero-date").textContent = day(CONFIG.weddingDate);
  $("#groom-parents").textContent = CONFIG.groomParents[L]; $("#groom-full").textContent = CONFIG.groomFull[L];
  $("#bride-parents").textContent = CONFIG.brideParents[L]; $("#bride-full").textContent = CONFIG.brideFull[L];
  document.querySelectorAll("[data-i18n]").forEach(el => { const value = t[el.dataset.i18n]; if (typeof value === "string") el.textContent = value; });
  $("#events").innerHTML = CONFIG.events.length ? CONFIG.events.map(eventMarkup).join("") : `<p>${t.noEvents}</p>`;
  const storyText = CONFIG.story?.[L] || ""; $("#story-section").hidden = !storyText; $("#story-copy").textContent = storyText;
  const photos = Array.isArray(CONFIG.photos) ? CONFIG.photos : []; $("#gallery-section").hidden = photos.length === 0;
  $("#gallery").innerHTML = photos.map((src,i) => `<figure class="gallery-photo photo-${Math.min(photos.length,4)}"><img src="${esc(src)}" alt="${esc(t.guestPhoto)} ${i+1}" loading="lazy" decoding="async"></figure>`).join("");
  document.querySelectorAll(".sample-note").forEach(el=>el.remove());
  if (CONFIG.sample) { const note = document.createElement("p"); note.className="sample-note"; note.textContent=t.sample; $("#main").prepend(note); }
  if (opened) document.querySelectorAll(".event-card").forEach(el=>el.classList.add("is-visible"));
  tick();
  $("#music").setAttribute("aria-label", $("#music").getAttribute("aria-pressed")==="true" ? t.pauseMusic : t.playMusic);
  if (opened && revealObserver) document.querySelectorAll(".reveal:not(.is-visible)").forEach(el=>revealObserver.observe(el));
}
function tick() {
  const target = new Date(CONFIG.weddingDate).getTime(); let seconds = Math.max(0, Math.floor((target-Date.now())/1000));
  if (!Number.isFinite(seconds) || seconds <= 0) { $("#count").innerHTML = `<p class="count-done">${T[L].done}</p>`; return; }
  const values = [Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];
  const units = document.querySelectorAll("#count .count-unit");
  if (units.length !== 4) {
    $("#count").innerHTML = values.map((value,i)=>`<div class="count-unit"><b>${value.toLocaleString(locale())}</b><span>${T[L].u[i]}</span></div>`).join("");
    return;
  }
  units.forEach((unit,i) => {
    const b = unit.firstElementChild, text = values[i].toLocaleString(locale());
    unit.lastElementChild.textContent = T[L].u[i];
    if (b.textContent === text) return;
    b.textContent = text;
    if (!calm()) b.animate?.([{opacity:.25,transform:"translateY(-6px)"},{opacity:1,transform:"none"}], {duration:350,easing:"ease-out"});
  });
}
function playMusic(on) {
  const button=$("#music"); button.setAttribute("aria-pressed",String(on)); button.textContent=on?"Ⅱ":"♫"; button.setAttribute("aria-label",on?T[L].pauseMusic||"Pause music":"Play music");
  clearInterval(musicTimer); musicNodes.forEach(o=>o.stop()); musicNodes.clear(); if(!on)return;
  const Audio=window.AudioContext||window.webkitAudioContext; if(!Audio)return;
  audioContext=audioContext||new Audio(); audioContext.resume().catch(()=>{});
  // Queue notes a little ahead so playback stays even when a background tab slows timers down.
  let next=0;
  const queue=()=>{
    if(next<audioContext.currentTime) next=audioContext.currentTime+.05;
    while(next<audioContext.currentTime+2.5){
      const osc=audioContext.createOscillator(),gain=audioContext.createGain();
      osc.type="sine";osc.frequency.value=notes[noteIndex++%notes.length];
      gain.gain.setValueAtTime(.035,next);gain.gain.exponentialRampToValueAtTime(.001,next+.8);
      osc.connect(gain).connect(audioContext.destination);osc.start(next);osc.stop(next+.85);
      musicNodes.add(osc);osc.onended=()=>musicNodes.delete(osc);
      next+=.65;
    }
  };
  queue(); musicTimer=setInterval(queue,500);
}
let revealObserver;
function setupReveal() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
    // Only hide elements after the observer is successfully created; if anything fails,
    // the default CSS keeps every section visible.
    document.documentElement.classList.add("js-motion");
    document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));
  } catch (_) {
    document.documentElement.classList.remove("js-motion");
    revealObserver?.disconnect();
    revealObserver=null;
  }
}
function openInvitation() {
  if (opened) return; opened = true;
  const cover = $("#cover");
  const enter = () => {
    cover.hidden = true; $("#main").hidden = false; $("#main").prepend($("#utility-bar"));
    window.scrollTo({top:0,behavior:"instant"}); $("#main").classList.add("is-entering");
    setupReveal();
  };
  if (calm()) return enter();
  cover.classList.add("is-opening");
  // timers rather than animation events, so the invitation always opens
  window.setTimeout(() => cover.classList.add("is-leaving"), 1250);
  window.setTimeout(enter, 1750);
}

const queryLang=new URLSearchParams(location.search).get("lang");
try { L=queryLang==="en"||queryLang==="bn"?queryLang:(localStorage.getItem("wedding-language")||"bn"); } catch (_) { L=queryLang==="en"?"en":"bn"; }
$("#open").addEventListener("click",openInvitation);
$(".envelope-scene").addEventListener("click",openInvitation);
$("#lang").addEventListener("click",()=>setLanguage(L==="bn"?"en":"bn"));
$("#music").addEventListener("click",()=>playMusic($("#music").getAttribute("aria-pressed")!=="true"));
// Keep the guest's on/off choice across tab switches; wake audio if the browser paused it.
document.addEventListener("visibilitychange",()=>{if(!document.hidden && $("#music").getAttribute("aria-pressed")==="true") audioContext?.resume().catch(()=>{});});
$(".cover-frame").append($("#utility-bar"));
render(); setInterval(tick,1000);
