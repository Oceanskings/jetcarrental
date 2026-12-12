/* ===== SETTINGS: edit here ===== */
const CONFIG = {
  whatsapp: "971507416896",          // WhatsApp number, digits only, with country code
  phoneDisplay: "+971 50 741 6896",
  // Partner hotels. The "Recommended by leading hotels" block only appears once at least one hotel is listed.
  // Example: {name:"Hotel Name", logo:"assets/img/hotel-name.webp"}
  hotels: []
};
/* =============================== */

const waLink = msg => "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);

document.querySelectorAll(".js-phone").forEach(e => e.textContent = CONFIG.phoneDisplay);

document.querySelectorAll(".js-wa").forEach(a => {
  a.href = waLink(a.dataset.msg || "Hi Jet Cars!");
  a.target = "_blank"; a.rel = "noopener";
});

/* ===== Booking box ===== */
const SLOTS = { first: "06:30", last: "17:00", step: 30 };   // time slots, edit here

const booker = document.getElementById("booker");
const dateInput = document.getElementById("bkDate");
const bkBtn = document.getElementById("bkBtn");
const bkSummary = document.getElementById("bkSummary");
const pick = name => booker.querySelector(`input[name="${name}"]:checked`);
const fmtDate = d => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const today = new Date(); const tomorrow = new Date(Date.now() + 864e5);
dateInput.min = today.toISOString().slice(0, 10);

const slotBox = document.getElementById("bkSlots");
const slotNote = document.getElementById("bkSlotsNote");
const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const fmtSlot = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
for (let m = toMin(SLOTS.first); m <= toMin(SLOTS.last); m += SLOTS.step) {
  const l = document.createElement("label"); l.className = "opt opt-s";
  l.innerHTML = `<input type="radio" name="tod" value="${fmtSlot(m)}" data-min="${m}"><span><b>${fmtSlot(m)}</b></span>`;
  slotBox.appendChild(l);
}
// current time in the UAE (UTC+4), so past slots for "today" are greyed out
const uaeNowMin = () => { const d = new Date(Date.now() + 4 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
function syncSlots() {
  const isToday = pick("day").value === "today", now = uaeNowMin();
  const radios = [...slotBox.querySelectorAll("input")];
  radios.forEach(r => { r.disabled = isToday && +r.dataset.min <= now + 30; if (r.disabled) r.checked = false; });
  const open = radios.filter(r => !r.disabled);
  slotNote.hidden = open.length > 0;
  if (open.length && !open.some(r => r.checked)) open[0].checked = true;
}

function updateBooking() {
  syncSlots();
  const car = pick("car");
  const dayV = pick("day").value;
  let day = dayV === "today" ? `Today (${fmtDate(today)})` : dayV === "tomorrow" ? `Tomorrow (${fmtDate(tomorrow)})`
          : (dateInput.value ? fmtDate(new Date(dateInput.value + "T12:00")) : "Date to be confirmed");
  const loc = pick("loc").value, min = pick("min").value, slot = pick("tod"), tod = slot ? slot.value : "Time to be confirmed";
  bkSummary.innerHTML = `<b>${car.value}</b> · ${min} min<br>${loc} · ${day} · ${tod}`;
  bkBtn.href = waLink(`Hi Jet Cars, I would like to book:\n• Jet car: ${car.value}\n• Ride time: ${min} minutes\n• Location: ${loc}\n• Day: ${day}\n• Time: ${tod}\nPlease confirm availability and price. Thank you!`);
}
booker.addEventListener("change", e => {
  if (e.target === dateInput) booker.querySelector('input[name="day"][value="date"]').checked = true;
  updateBooking();
});
dateInput.addEventListener("click", () => { booker.querySelector('input[name="day"][value="date"]').checked = true; updateBooking(); });
booker.addEventListener("submit", e => e.preventDefault());
updateBooking();

/* Car cards: duration buttons + "Choose" pre-fills the booking box */
document.querySelectorAll(".car").forEach(card => {
  card.querySelector(".js-car").addEventListener("click", () => {
    const carR = booker.querySelector(`input[name="car"][value="${card.dataset.car}"]`);
    if (carR) carR.checked = true;
    updateBooking();
    booker.classList.remove("flash"); void booker.offsetWidth; booker.classList.add("flash");
  });
});

if (CONFIG.hotels.length) {
  const grid = document.getElementById("hotelGrid");
  CONFIG.hotels.forEach(h => {
    const d = document.createElement("div"); d.className = "hotel";
    if (h.logo) { const img = document.createElement("img"); img.src = h.logo; img.alt = h.name; d.appendChild(img); }
    else d.textContent = h.name;
    grid.appendChild(d);
  });
  document.getElementById("hotelsWrap").hidden = false;
}

const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

document.getElementById("yr").textContent = new Date().getFullYear();

/* ===== Motion ===== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll reveal
const revealEls = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("in"));
}

// Count-up numbers
const counters = document.querySelectorAll("[data-count]");
const countUp = el => {
  const end = +el.dataset.count, dur = 1400, t0 = performance.now();
  const tick = t => {
    const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if ("IntersectionObserver" in window && !reduceMotion) {
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => { c.textContent = "0"; cio.observe(c); });
}

// Light parallax on team photo and CTA background
const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
if (parallaxEls.length && !reduceMotion) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    parallaxEls.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const progress = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      el.style.transform = `translate3d(0, ${(-progress * 60).toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Hide the mobile booking bar while the booking box is on screen
const mbar = document.querySelector(".mbar");
if (mbar && "IntersectionObserver" in window) {
  const vis = { top: true, book: false };
  const sync = () => mbar.classList.toggle("hide", vis.top || vis.book);
  new IntersectionObserver(([e]) => { vis.top = e.isIntersecting; sync(); }, { threshold: 0.35 }).observe(document.getElementById("top"));
  new IntersectionObserver(([e]) => { vis.book = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(document.getElementById("book"));
  sync();
}

// Swipe rows on mobile: dots that follow the scroll position
document.querySelectorAll(".swipe").forEach(row => {
  const items = [...row.children]; if (items.length < 2) return;
  const dots = document.createElement("div"); dots.className = "swipe-dots"; dots.setAttribute("aria-hidden", "true");
  items.forEach(() => dots.appendChild(document.createElement("i")));
  row.after(dots);
  const sync = () => {
    const mid = row.scrollLeft + row.clientWidth / 2;
    let best = 0, dist = Infinity;
    items.forEach((it, i) => { const c = it.offsetLeft + it.offsetWidth / 2, d = Math.abs(c - mid); if (d < dist) { dist = d; best = i; } });
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === best));
  };
  row.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true }); sync();
});

/* ===== Gift intro: tap or hold 3 s → open box → image + hearts & roses → website ===== */
(() => {
  const root = document.documentElement, gift = document.getElementById("gift");
  if (!gift || !root.classList.contains("gift-lock")) return;
  const box = document.getElementById("giftBox"), ring = document.getElementById("giftRing"), fx = document.getElementById("giftFx");
  const HOLD = 3000, CIRC = 339.3; let t0 = 0, raf = 0, opened = false;

  const setRing = p => ring.style.strokeDashoffset = CIRC * (1 - p);
  const stopHold = () => { cancelAnimationFrame(raf); box.classList.remove("holding"); setRing(0); };
  const tick = now => { const p = Math.min(1, (now - t0) / HOLD); setRing(p); if (p >= 1) open(); else raf = requestAnimationFrame(tick); };

  box.addEventListener("pointerdown", e => { if (opened) return; e.preventDefault(); t0 = performance.now(); box.classList.add("holding"); raf = requestAnimationFrame(tick); });
  box.addEventListener("pointerup", () => { if (!opened) open(); });      // a single tap opens immediately
  box.addEventListener("pointerleave", () => { if (!opened) stopHold(); });
  box.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  box.addEventListener("contextmenu", e => e.preventDefault());
  document.getElementById("giftSkip").addEventListener("click", () => close(true));

  function burst() {
    const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const items = ["🌹", "❤️", "💖", "🌹", "💕", "❤️", "🌹", "💗"];
    const W = innerWidth, H = innerHeight, n = W < 600 ? 46 : 70;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.textContent = items[i % items.length];
      const size = 18 + Math.random() * 26; el.style.fontSize = size + "px";
      fx.appendChild(el);
      const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * Math.max(W, H) * 0.55;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * 0.8 - 80;
      const rot = (Math.random() - 0.5) * 540, dur = 1700 + Math.random() * 1300, delay = Math.random() * 350;
      el.animate([
        { transform: `translate(${cx}px, ${cy}px) scale(.2) rotate(0deg)`, opacity: 0 },
        { offset: .15, opacity: 1 },
        { transform: `translate(${cx + dx * .7}px, ${cy + dy * .7}px) scale(1) rotate(${rot * .6}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${cx + dx}px, ${cy + dy + 220}px) scale(.9) rotate(${rot}deg)`, opacity: 0 }
      ], { duration: dur, delay, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
    }
    // gentle rain of roses and hearts from the top
    for (let i = 0; i < (W < 600 ? 22 : 34); i++) {
      const el = document.createElement("span");
      el.textContent = items[(i * 3) % items.length]; el.style.fontSize = 16 + Math.random() * 20 + "px"; fx.appendChild(el);
      const x = Math.random() * W, drift = (Math.random() - .5) * 120;
      el.animate([
        { transform: `translate(${x}px, -40px) rotate(0deg)`, opacity: 0 },
        { offset: .1, opacity: 1 },
        { transform: `translate(${x + drift}px, ${H + 40}px) rotate(${(Math.random() - .5) * 360}deg)`, opacity: .9 }
      ], { duration: 2200 + Math.random() * 1400, delay: 500 + Math.random() * 900, easing: "linear", fill: "forwards" });
    }
  }

  function open() {
    if (opened) return; opened = true; stopHold();
    if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) {} }
    gift.classList.add("open");
    const w = document.createElement("div"); w.className = "gift-welcome"; w.innerHTML = "Welcome to <span>Jet Cars</span>"; gift.appendChild(w);
    if (!reduceMotion) burst();
    setTimeout(() => close(false), reduceMotion ? 1400 : 3600);
  }

  function close(skipped) {
    try { sessionStorage.setItem("jc_gift_seen", "1"); } catch (e) {}
    gift.classList.add("closing");
    root.classList.remove("gift-lock");
    setTimeout(() => gift.remove(), skipped ? 700 : 900);
  }
})();

/* ===== Jet car photo slideshows: auto fade, tap for next photo ===== */
(function () {
  const shows = document.querySelectorAll(".car-show");
  if (!shows.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  shows.forEach((box, k) => {
    const imgs = [...box.querySelectorAll("img")], dots = [...box.querySelectorAll(".show-dots i")];
    if (imgs.length < 2) return;
    let i = 0, timer = null, visible = false;
    const go = n => {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach((im, x) => im.classList.toggle("on", x === i));
      dots.forEach((d, x) => d.classList.toggle("on", x === i));
    };
    const start = () => { if (still || timer || !visible) return; timer = setInterval(() => go(i + 1), 2000); };
    const stop = () => { clearInterval(timer); timer = null; };
    box.addEventListener("click", () => { go(i + 1); stop(); start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => es.forEach(e => {
        visible = e.isIntersecting;
        if (visible) setTimeout(start, k * 500); else stop();
      }), { threshold: 0.5 }).observe(box);
    } else { visible = true; start(); }
  });
})();
