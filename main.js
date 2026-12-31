const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* ---------- proof behind highlighted claims ---------- */
const proof = $("#proof");
document.querySelectorAll(".claim").forEach((b) => {
  b.setAttribute("aria-haspopup", "dialog");
  b.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey) return; // it is also a normal link to the proof
    e.preventDefault();
    const p = PROOF[b.dataset.proof];
    $("#proof-title").textContent = p.title;
    $("#proof-body").replaceChildren(el("p", { textContent: p.text }), el("p", {}, el("a", { textContent: p.link[0], href: p.link[1] })));
    proof.showModal();
    // Next to the claim on a wide screen, at the bottom of a phone
    if (innerWidth > 640) {
      const r = b.getClientRects()[0], w = proof.offsetWidth, h = proof.offsetHeight;
      proof.style.left = `${Math.max(16, Math.min(r.left, innerWidth - w - 16))}px`;
      proof.style.top = `${r.bottom + h + 24 < innerHeight ? r.bottom + 10 : Math.max(16, r.top - h - 10)}px`;
    } else proof.style.left = proof.style.top = "";
  });
});
proof.addEventListener("click", (e) => { if (e.target === proof) proof.close(); });

/* ---------- revenue chart ---------- */
function drawChart() {
  const box = $("#chart"), W = box.clientWidth, H = W < 560 ? 170 : 220, top = 26, bottom = H - 24;
  const max = Math.max(...REVENUE.map((d) => d[1])), min = Math.min(0, ...REVENUE.map((d) => d[1]));
  const x = (i) => (i / (REVENUE.length - 1)) * W, y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top);
  const cut = REVENUE.findIndex((d) => d[0] === CHANGE_DAY);
  const mean = (a) => a.reduce((s, d) => s + d[1], 0) / a.length;
  const before = mean(REVENUE.slice(0, cut)), after = mean(REVENUE.slice(cut));
  const path = (from, to) => REVENUE.slice(from, to).map((d, i) => `${i ? "L" : "M"}${x(i + from).toFixed(1)} ${y(d[1]).toFixed(1)}`).join("");
  const lakh = (v) => `Average ₹${(v / 1e5).toFixed(2)} lakh a day`, edge = x(cut - 0.5);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Revenue fell: ${lakh(before)} before 16 April, ${lakh(after)} after.">
    <rect class="after" x="${edge}" y="0" width="${W - edge}" height="${bottom}"/>
    <line class="axis" x1="0" x2="${W}" y1="${bottom}" y2="${bottom}"/>
    <path class="line old" d="${path(0, cut + 1)}"/><path class="line" d="${path(cut, REVENUE.length)}"/>
    <line class="mean" x1="0" x2="${edge}" y1="${y(before)}" y2="${y(before)}"/><line class="mean" x1="${edge}" x2="${W}" y1="${y(after)}" y2="${y(after)}"/>
    <text x="0" y="14">${lakh(before)}</text><text x="${edge + 8}" y="14">${lakh(after)}</text>
    <text x="0" y="${H - 4}">19 Mar</text><text x="${edge}" y="${H - 4}">16 Apr</text><text x="${W}" y="${H - 4}" text-anchor="end">13 May</text></svg>`;
}
drawChart();
let width = innerWidth;
addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; drawChart(); } });

/* ---------- the case ---------- */
const table = (s) => el("table", {},
  el("thead", {}, el("tr", {}, ...s.columns.map((c) => el("th", { textContent: c, scope: "col" })))),
  el("tbody", {}, ...s.rows.map((r) => el("tr", {}, ...r.map((c) => el("td", { textContent: c }))))));
const cards = SUSPECTS.map((s, i) => {
  const b = el("button", { type: "button", textContent: s.name });
  b.addEventListener("click", () => open(i));
  return b;
});
$("#suspects").append(...cards);

function open(i) {
  const s = SUSPECTS[i], name = el("button", { type: "button", className: "button", textContent: "This is the cause" });
  cards.forEach((c, n) => c.setAttribute("aria-pressed", n === i));
  name.addEventListener("click", () => {
    cards[i].classList.add(s.right ? "solved" : "out");
    const verdict = el("div", { className: "verdict" }, el("h3", { textContent: s.right ? "Correct" : "Not this one" }), el("p", { textContent: s.right || s.wrong }));
    if (s.right) verdict.append(el("p", {}, (() => { const b = el("button", { type: "button", className: "text", textContent: "Watch the agents solve it" }); b.addEventListener("click", watch); return b; })()));
    name.replaceWith(verdict);
  });
  $("#evidence").replaceChildren(el("h3", { textContent: s.name }), el("p", { textContent: s.looked }), table(s), name);
}
open(0);

/* ---------- fine-tuning results ---------- */
$("#bars").append(...TUNING.map((t) => {
  const bar = (label, n, cls) => {
    const fill = el("i", { className: cls }); fill.style.width = `${(100 * n) / t.total}%`;
    return el("div", { className: "bar" }, el("span", { textContent: label }), el("div", { className: "track" }, fill), el("b", { textContent: `${n} of ${t.total}` }));
  };
  return el("div", { className: "row" }, el("p", { textContent: t.name }), el("div", {}, bar("Before", t.before, "b"), bar("After", t.after, "a")));
}));

/* ---------- demo film ---------- */
const film = $("#film");
function watch() { film.showModal(); film.querySelector("video").play().catch(() => {}); }
$("#watch").addEventListener("click", watch);
film.addEventListener("close", () => film.querySelector("video").pause());
film.addEventListener("click", (e) => { if (e.target === film) film.close(); });

/* ---------- floating windows ---------- */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 961px) and (min-height: 560px)");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const tunnel = $("#work"), articles = [...tunnel.querySelectorAll("article")], dots = [...tunnel.querySelectorAll(".dots a")];
const layers = [...document.querySelectorAll("#scene > *")].map((n, i) => ({ n, i, depth: +n.dataset.depth, tilt: +n.dataset.tilt }));
let mx = 0, my = 0, tx = 0, ty = 0, cam = 0;
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true });

const deep = () => wide.matches && !still;
const shape = () => tunnel.classList.toggle("deep", deep());
shape(); wide.addEventListener("change", () => { shape(); articles.forEach((a) => { a.removeAttribute("style"); a.inert = false; a.querySelectorAll(".air > *").forEach((n) => n.removeAttribute("style")); }); });

/* A link to a project scrolls to the point where its window is in front */
const jump = (i) => scrollTo({ top: tunnel.offsetTop + (i / articles.length) * (tunnel.offsetHeight - innerHeight) + innerHeight * 0.25, behavior: still ? "auto" : "smooth" });
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const i = articles.findIndex((x) => `#${x.id}` === a.getAttribute("href"));
  if (i >= 0 && deep()) { e.preventDefault(); jump(i); }
}));

function hero(t) {
  const gone = clamp(scrollY / innerHeight), size = wide.matches ? 1 : 0.4;
  layers.forEach(({ n, i, depth, tilt }) => {
    const me = n.className === "me", float = me ? 0 : Math.sin(t / 1700 + i * 2.1) * 9 * size, sway = me ? 0 : Math.cos(t / 2300 + i * 1.7) * 2.2;
    n.style.transform = `perspective(1300px) translate3d(${-mx * depth * 26 * size}px, ${-my * depth * 16 * size + float - gone * depth * 130 * size}px, ${gone * depth * 220 * size}px) rotateY(${tilt + mx * (me ? 0 : 5) + sway}deg) rotateX(${me ? 0 : -my * 4 + 3}deg)`;
  });
}

function corridor() {
  const r = tunnel.getBoundingClientRect(), n = articles.length;
  if (r.top > innerHeight || r.bottom < 0) return;
  const aim = clamp(-r.top / (r.height - innerHeight)) * n;
  cam += (aim - cam) * 0.12;
  const active = Math.min(n - 1, Math.floor(cam));
  articles.forEach((a, i) => {
    // d: 0 to 1 while this window is in front, negative while it waits, above 1 once it has flown past
    const d = cam - i, last = i === n - 1;
    const arrive = i === 0 ? 1 : ease((d + 0.3) / 0.45), leave = last ? 0 : ease((d - 0.72) / 0.28);
    const [main, g1, g2] = a.querySelector(".air").children, wait = Math.max(0, -d);
    const side = i % 2 ? 1 : -1;
    const z = -1500 * (1 - arrive) - 500 * wait + 900 * leave, x = (1 - arrive) * (side * 260 - 120) + leave * 340;
    main.style.transform = `perspective(1500px) translate3d(${x - mx * 10}px, ${(1 - arrive) * -70 - my * 8}px, ${z}px) rotateY(${-13 + clamp(d) * 9 + mx * 5 + leave * -24}deg) rotateX(${4 - my * 4}deg)`;
    main.style.opacity = clamp((d + 1.35) * 1.4) * (0.35 + 0.65 * arrive) * (1 - leave);
    [[g1, 1, 170], [g2, -1, 260]].forEach(([g, s, lift]) => {
      const show = ease((d + (i ? 0.02 : 0.4)) / 0.22) * (1 - ease((d - 0.62) / 0.2) * (last ? 0 : 1));
      g.style.transform = `perspective(1500px) translate3d(${-mx * 26 + (1 - show) * 90 * s + leave * 500}px, ${-my * 18 + Math.sin(performance.now() / 1800 + i + s) * 7}px, ${lift * show}px) rotateY(${-10 + mx * 6}deg)`;
      g.style.opacity = show;
    });
    const say = a.querySelector(".say"), words = (i === 0 ? 1 : ease(d / 0.2)) * (1 - (last ? 0 : ease((d - 0.7) / 0.18)));
    say.style.opacity = words;
    say.style.transform = `translateY(${(1 - words) * (d > 0.5 ? -36 : 36)}px)`;
    a.style.zIndex = i === active ? 9 : 5 - i;
    a.inert = i !== active;
    dots[i].setAttribute("aria-current", i === active);
  });
}

function frame(t) {
  mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
  if (scrollY < innerHeight * 1.3) hero(t);
  if (deep()) corridor();
  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Only clips on screen play, and none do if the visitor prefers less motion */
if (!still) {
  const seen = new IntersectionObserver((list) => list.forEach(({ target: v, isIntersecting }) => isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
  document.querySelectorAll(".win video").forEach((v) => seen.observe(v));
}
