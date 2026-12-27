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
function names() { return `${tx(CONFIG.groom)} ${L === "bn" ? "ও" : "&"} ${tx(CONFIG.bride)}`; }
function calendarDates(event) {
  if (timed(event)) {
    const start = new Date(event.start), end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
    return `${utc(start)}/${utc(end)}`;
  }
  const [y,m,d] = event.start.slice(0,10).split("-").map(Number);
  const start = new Date(Date.UTC(y,m-1,d)); start.setUTCDate(start.getUTCDate()+1);
  const next = `${start.getUTCFullYear()}${String(start.getUTCMonth()+1).padStart(2,"0")}${String(start.getUTCDate()).padStart(2,"0")}`;
  return `${event.start.slice(0,10).replace(/-/g,"")}/${next}`;
}
function googleCalendar(event) {
  const title = `${event.name[L]} — ${CONFIG.groom[L]} & ${CONFIG.bride[L]}`;
  const params = new URLSearchParams({ action:"TEMPLATE", text:title, dates:calendarDates(event), details:event.line?.[L] || "", ...(event.place?.[L] ? {location:event.place[L]} : {}) });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
function icsEscape(value) { return String(value || "").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;"); }
function downloadCalendar() {
  const stamp = new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const entries = CONFIG.events.map(event => {
    const title = `${event.name[L]} — ${CONFIG.groom[L]} & ${CONFIG.bride[L]}`;
    const description = event.line?.[L] || "";
    let dates;
    if (timed(event)) {
      const start = new Date(event.start), end = new Date(start.getTime()+3*3600000);
      dates = `DTSTART:${start.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")}\nDTEND:${end.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")}`;
    } else {
      const [y,m,d] = event.start.slice(0,10).split("-").map(Number); const end = new Date(Date.UTC(y,m-1,d+1));
      dates = `DTSTART;VALUE=DATE:${event.start.slice(0,10).replace(/-/g,"")}\nDTEND;VALUE=DATE:${end.toISOString().slice(0,10).replace(/-/g,"")}`;
    }
    return `BEGIN:VEVENT\nUID:${encodeURIComponent(event.name.en)}-${event.start}@mahi-suchi\nDTSTAMP:${stamp}\n${dates}\nSUMMARY:${icsEscape(title)}\nDESCRIPTION:${icsEscape(description)}${event.place?.[L] ? `\nLOCATION:${icsEscape(event.place[L])}` : ""}\nEND:VEVENT`;
  }).join("\n");
  const blob = new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Mahi and Suchi//Wedding Invitation//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n${entries}\nEND:VCALENDAR`.replace(/\n/g,"\r\n")], {type:"text/calendar;charset=utf-8"});
  const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = "mahi-suchi-wedding.ics"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function eventMarkup(event, index) {
  const dateText = isValidDate(event.start) ? day(event.start) : T[L].tba;
  const timeText = timed(event) && isValidDate(event.start) ? fmt(event.start,{hour:"numeric",minute:"2-digit",hour12:true}) : "";
  const map = event.map ? `<a class="text-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.map)}">${T[L].map} ↗</a>` : "";
  return `<article class="event-card reveal" style="--card-index:${index}"><span class="event-number">0${index+1}</span><div class="event-symbol" aria-hidden="true">${index===0?"✿":index===1?"❧":"✦"}</div><h3>${tx(event.name)}</h3><p class="event-line">${tx(event.line)}</p><p class="event-date">${esc(dateText)}</p>${timeText?`<p class="event-time">${esc(timeText)}</p>`:""}<p class="event-place">${event.place ? tx(event.place) : T[L].tba}</p><div class="event-links">${map}<a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(googleCalendar(event))}">${T[L].cal} ↗</a></div></article>`;
}
function render() {
  const formState = { name:$("#guest-name").value, attendance:$("#attendance").value, guests:$("#guest-count").value, note:$("#guest-note").value, selected:[...document.querySelectorAll('input[name="events"]:checked')].map(el=>el.value) };
  const t = T[L]; document.documentElement.lang = L;
  $("#lang").textContent = L === "bn" ? "EN" : "বাং";
  $("#lang").setAttribute("aria-label", L === "bn" ? "ভাষা পরিবর্তন করুন" : "Switch language");
  $("#cover-art").innerHTML = alpona("alpona cover-alpona");
  $("#hero-art").innerHTML = alpona("alpona hero-alpona");
  $("#closing-art").innerHTML = alpona("alpona closing-alpona");
  $("#cover-names").textContent = names(); $("#hero-names").textContent = names(); $("#closing-names").textContent = names();
  $("#cover-date").textContent = day(CONFIG.weddingDate); $("#hero-date").textContent = day(CONFIG.weddingDate);
  $("#groom-parents").textContent = CONFIG.groomParents[L]; $("#groom-full").textContent = CONFIG.groomFull[L];
  $("#bride-parents").textContent = CONFIG.brideParents[L]; $("#bride-full").textContent = CONFIG.brideFull[L];
  document.querySelectorAll("[data-i18n]").forEach(el => { const value = t[el.dataset.i18n]; if (typeof value === "string") el.textContent = value; });
  $("#events").innerHTML = CONFIG.events.length ? CONFIG.events.map(eventMarkup).join("") : `<p>${t.noEvents}</p>`;
  $("#event-choices").innerHTML = CONFIG.events.map((event,i) => `<label class="check-option"><input type="checkbox" name="events" value="${i}" ${formState.selected.includes(String(i))?"checked":""}><span>${tx(event.name)}</span></label>`).join("");
  $("#guest-name").value=formState.name; $("#attendance").value=formState.attendance; $("#guest-count").value=formState.guests; $("#guest-note").value=formState.note;
  const storyText = CONFIG.story?.[L] || ""; $("#story-section").hidden = !storyText; $("#story-copy").textContent = storyText;
  const photos = Array.isArray(CONFIG.photos) ? CONFIG.photos : []; $("#gallery-section").hidden = photos.length === 0;
  $("#gallery").innerHTML = photos.map((src,i) => `<figure class="gallery-photo photo-${Math.min(photos.length,4)}"><img src="${esc(src)}" alt="${esc(t.guestPhoto)} ${i+1}" loading="lazy" decoding="async"></figure>`).join("");
  $("#guest-count-wrap").hidden = $("#attendance").value === "no";
  $("#event-choice-wrap").hidden = $("#attendance").value === "no";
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
function formData() {
  const name = $("#guest-name").value.trim(), attending = $("#attendance").value, guests = Number($("#guest-count").value);
  const events = [...document.querySelectorAll('input[name="events"]:checked')].map(el => CONFIG.events[Number(el.value)]?.name[L]).filter(Boolean);
  if (!name) return {error:T[L].needName, focus:$("#guest-name")};
  if (attending === "yes" && (!Number.isInteger(guests) || guests < 1 || guests > 10)) return {error:T[L].invalidGuests,focus:$("#guest-count")};
  if (attending === "yes" && events.length === 0) return {error:T[L].chooseEvent,focus:$("#event-choice-wrap")};
  return {name,attending,guests:attending === "yes" ? guests : 0,events:attending === "yes" ? events : [],note:$("#guest-note").value.trim()};
}
function whatsappMessage(data) {
  return `${T[L].name}: ${data.name}\n${data.attending === "yes" ? T[L].yes : T[L].no}${data.attending === "yes" ? `\n${T[L].countLabel}: ${data.guests}\n${T[L].eventsAttending}: ${data.events.join(", ")}` : ""}${data.note ? `\n${T[L].note}: ${data.note}` : ""}`;
}
function validateForm() {
  const data = formData(); if (data.error) { $("#form-status").textContent=data.error; data.focus?.focus(); return null; }
  $("#form-status").textContent=""; return data;
}
function sendWhatsApp() {
  const data=validateForm(); if(!data)return;
  const message=whatsappMessage(data);
  if (!CONFIG.whatsapp) { $("#form-status").textContent=T[L].sheetMissing; return; }
  const url=`https://wa.me/${encodeURIComponent(CONFIG.whatsapp)}?text=${encodeURIComponent(message)}`;
  const link = document.createElement("a");
  link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
  document.body.append(link); link.click(); link.remove();
}
async function copyRsvp() {
  const data=validateForm(); if(!data)return;
  const message=whatsappMessage(data);
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(message);
    $("#form-status").textContent=T[L].copied;
  } catch (_) {
    let fallback=$("#copy-fallback");
    if(!fallback){fallback=document.createElement("textarea");fallback.id="copy-fallback";fallback.readOnly=true;fallback.rows=4;fallback.setAttribute("aria-label",T[L].copyMessage);$("#rsvp-form").append(fallback);}
    fallback.value=message;fallback.focus();fallback.select();
    $("#form-status").textContent=T[L].copyFailed;
  }
}
function submitSheet(event) {
  event.preventDefault(); const data=validateForm(); if(!data)return;
  if (!CONFIG.rsvpEndpoint) { $("#form-status").textContent=T[L].sheetMissing; return; }
  // Open synchronously in the submit gesture to avoid mobile popup blockers.
  const popup=window.open("about:blank","wedding-rsvp-result");
  if (!popup) { $("#form-status").textContent=T[L].popupBlocked; return; }
  const form=$("#rsvp-form");
  const payload={...data, submissionId:(window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`), language:L, website:form.elements.website.value};
  const post=document.createElement("form"); post.method="POST"; post.action=CONFIG.rsvpEndpoint; post.target="wedding-rsvp-result"; post.hidden=true;
  Object.entries(payload).forEach(([key,value])=>{const input=document.createElement("input");input.type="hidden";input.name=key;input.value=Array.isArray(value)?value.join(" | "):String(value);post.append(input);});
  document.body.append(post); post.submit(); post.remove();
  $("#sheet-submit").disabled=true;
  $("#form-status").textContent=T[L].sheetOpen;
}
function playMusic(on) {
  const button=$("#music"); button.setAttribute("aria-pressed",String(on)); button.textContent=on?"Ⅱ":"♫"; button.setAttribute("aria-label",on?T[L].pauseMusic||"Pause music":"Play music");
  clearInterval(musicTimer); if(!on)return;
  const Audio=window.AudioContext||window.webkitAudioContext; if(!Audio)return;
  audioContext=audioContext||new Audio(); audioContext.resume().catch(()=>{});
  musicTimer=setInterval(()=>{if(!audioContext||document.hidden)return;const osc=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;osc.type="sine";osc.frequency.value=notes[noteIndex++%notes.length];gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.001,now+.8);osc.connect(gain).connect(audioContext.destination);osc.start(now);osc.stop(now+.85);},650);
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
    setupReveal(); playMusic(false);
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
// without Google Sheets set up, WhatsApp is the main button
if (!CONFIG.rsvpEndpoint) { $("#sheet-submit").hidden = true; $("#whatsapp-fallback").classList.replace("button-outline","button-gold"); }
$("#lang").addEventListener("click",()=>setLanguage(L==="bn"?"en":"bn"));
$("#music").addEventListener("click",()=>playMusic($("#music").getAttribute("aria-pressed")!=="true"));
document.addEventListener("visibilitychange",()=>{if(document.hidden)playMusic(false);});
$("#rsvp-form").addEventListener("submit",submitSheet);
$("#whatsapp-fallback").addEventListener("click",sendWhatsApp);
$("#copy-rsvp").addEventListener("click",copyRsvp);
$("#download-ics").addEventListener("click",downloadCalendar);
$("#attendance").addEventListener("change",()=>{const yes=$("#attendance").value==="yes";$("#guest-count-wrap").hidden=!yes;$("#event-choice-wrap").hidden=!yes;});
$(".cover-frame").append($("#utility-bar"));
render(); setInterval(tick,1000);
