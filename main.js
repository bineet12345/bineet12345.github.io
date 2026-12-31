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
shape(); wide.addEventListener("change", () => { shape(); active = -1; measure(); articles.forEach((a) => { a.removeAttribute("style"); a.inert = false; a.querySelectorAll(".air > *, .say").forEach((n) => { n.removeAttribute("style"); n._was = {}; }); }); });

/* A link to a project scrolls to the point where its window is in front */
const jump = (i) => scrollTo({ top: tunnel.offsetTop + (i / articles.length) * (tunnel.offsetHeight - innerHeight) + innerHeight * 0.25, behavior: still ? "auto" : "smooth" });
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const i = articles.findIndex((x) => `#${x.id}` === a.getAttribute("href"));
  if (i >= 0 && deep()) { e.preventDefault(); jump(i); }
}));

// Write a style only when it really changed
const put = (n, key, value) => { const old = (n._was ??= {}); if (old[key] !== value) n.style[key] = old[key] = value; };
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;

function hero(t) {
  const gone = clamp(scrollY / innerHeight), size = wide.matches ? 1 : 0.4;
  layers.forEach(({ n, i, depth, tilt }) => {
    const me = n.classList.contains("me"), float = me ? 0 : Math.sin(t / 1700 + i * 2.1) * 9 * size, sway = me ? 0 : Math.cos(t / 2300 + i * 1.7) * 2.2;
    n.style.transform = `perspective(1300px) translate3d(${-mx * depth * 26 * size}px, ${-my * depth * 16 * size + float - gone * depth * 90 * size}px, ${gone * depth * 90 * size}px) rotateY(${tilt + mx * (me ? 0 : 5) + sway}deg) rotateX(${me ? 0 : -my * 4 + 3}deg)`;
  });
}

let top0 = 0, span = 1, active = -1;
const measure = () => { top0 = tunnel.offsetTop; span = Math.max(1, tunnel.offsetHeight - innerHeight); };
measure(); addEventListener("resize", measure); addEventListener("load", measure);
const parts = articles.map((a) => { const [main, g1, g2] = a.querySelector(".air").children; return { a, main, g1, g2, say: a.querySelector(".say"), video: main.querySelector("video") }; });

function corridor(t, dt) {
  const n = parts.length, aim = clamp((scrollY - top0) / span) * n;
  cam += (aim - cam) * (1 - Math.exp(-dt / 90)); // same speed on every screen, 60 or 144 Hz
  if (Math.abs(aim - cam) < 0.0005) cam = aim;
  const now = Math.min(n - 1, Math.floor(cam));
  parts.forEach(({ a, main, g1, g2, say }, i) => {
    // d: 0 to 1 while this window is in front, negative while it waits, above 1 once it has flown past
    const d = cam - i, last = i === n - 1, side = i % 2 ? 1 : -1;
    const arrive = i === 0 ? 1 : ease((d + 0.3) / 0.45), leave = last ? 0 : ease((d - 0.72) / 0.28);
    const shown = r2(clamp((d + 1.1) * 1.6) * (0.35 + 0.65 * arrive) * (1 - leave));
    put(main, "visibility", shown ? "visible" : "hidden");
    if (shown) {
      const z = -1100 * (1 - arrive) - 400 * Math.max(0, -d) + 380 * leave, x = (1 - arrive) * (side * 220 - 100) + leave * 300;
      put(main, "transform", `perspective(1500px) translate3d(${r1(x - mx * 10)}px, ${r1((1 - arrive) * -60 - my * 8)}px, ${r1(z)}px) rotateY(${r2(-13 + clamp(d) * 9 + mx * 5 - leave * 20)}deg) rotateX(${r2(4 - my * 4)}deg)`);
      put(main, "opacity", shown);
    }
    [[g1, 1, 120], [g2, -1, 190]].forEach(([g, s, lift]) => {
      const show = r2(ease((d + (i ? 0.02 : 0.4)) / 0.22) * (last ? 1 : 1 - ease((d - 0.62) / 0.2)));
      put(g, "visibility", show ? "visible" : "hidden");
      if (!show) return;
      put(g, "transform", `perspective(1500px) translate3d(${r1(-mx * 26 + (1 - show) * 90 * s)}px, ${r1(-my * 18 + Math.sin(t / 1800 + i + s) * 7)}px, ${r1(lift * show)}px) rotateY(${r2(-10 + mx * 6)}deg)`);
      put(g, "opacity", show);
    });
    const words = r2((i === 0 ? 1 : ease(d / 0.2)) * (last ? 1 : 1 - ease((d - 0.7) / 0.18)));
    put(say, "visibility", words ? "visible" : "hidden");
    put(say, "opacity", words);
    put(say, "transform", `translate3d(0, ${r1((1 - words) * (d > 0.5 ? -36 : 36))}px, 0)`);
  });
  if (now !== active) {
    active = now;
    parts.forEach(({ a }, i) => { a.style.zIndex = i === now ? 9 : 5 - i; a.inert = i !== now; dots[i].setAttribute("aria-current", i === now); });
  }
}

let before = 0;
function frame(t) {
  const dt = Math.min(60, t - before || 16), y = scrollY; before = t;
  const k = 1 - Math.exp(-dt / 180);
  mx += (tx - mx) * k; my += (ty - my) * k;
  if (y < innerHeight) hero(t);
  if (deep() && y > top0 - innerHeight && y < top0 + span + innerHeight) corridor(t, dt);
  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* One set of clips at a time: the opening ones, or only the project in front */
if (!still) {
  const all = [...document.querySelectorAll(".win video")], visible = new Set();
  const update = () => {
    const y = scrollY, inHero = y < innerHeight * 0.6;
    all.forEach((v) => {
      const own = parts.findIndex((p) => p.video === v);
      const on = visible.has(v) && !document.hidden && (own < 0 ? inHero || !deep() : !deep() || (own === active && !inHero));
      if (on && v.paused) v.play().catch(() => {}); else if (!on && !v.paused) v.pause();
    });
  };
  const seen = new IntersectionObserver((list) => { list.forEach((e) => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)); update(); }, { threshold: 0.05 });
  all.forEach((v) => seen.observe(v));
  setInterval(update, 250);
}

/* ---------- numbers count up once ---------- */
if (!still) new IntersectionObserver((list, self) => list.forEach((e) => {
  if (!e.isIntersecting) return;
  self.disconnect();
  const all = [...document.querySelectorAll("[data-n]")], t0 = performance.now();
  const run = (t) => {
    const k = clamp((t - t0) / 1200), z = 1 - (1 - k) ** 4;
    all.forEach((b) => { b.textContent = (b.dataset.n * z).toFixed(b.dataset.d || 0) + b.dataset.s; });
    if (k < 1) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
}), { threshold: 0.4 }).observe($("#nums"));

/* ---------- VideoAgent: the two speech routes ---------- */
{
  const routes = { en: ["<b>Whisper</b>English goes to an open speech model running on the same machine.", "<b>Transcript</b>The chunks are joined back into one text."], hi: [$("#s1").innerHTML, $("#s2").innerHTML] };
  ["en", "hi"].forEach((id) => $(`#${id}`).addEventListener("click", () => {
    [$("#s1").innerHTML, $("#s2").innerHTML] = routes[id];
    $("#en").setAttribute("aria-pressed", id === "en"); $("#hi").setAttribute("aria-pressed", id === "hi");
  }));
}

/* ---------- a misheard sentence corrects itself while noise settles into speech ---------- */
{
  // [word, clarity needed to hear it, what is heard before that]
  const words = [["I"], ["build", 0.2, "billed"], ["AI", 0.3, "a eye"], ["that"], ["listens,", 0.6, "lessens,"], ["and"], ["I"], ["study", 0.42, "steady"], ["what"], ["happens"], ["when"], ["it"], ["mishears.", 0.75, "Miss Here’s."]];
  const norm = (s) => s.toLowerCase().replace(/[^a-z ]/g, "").split(" "), truth = norm(words.map((w) => w[0]).join(" "));
  // Word error rate = word-level edit distance / length of the true sentence
  const wer = (h) => { let row = [0, ...h.map((_, j) => j + 1)]; truth.forEach((t, i) => { const n = [i + 1]; h.forEach((w, j) => n.push(Math.min(row[j + 1] + 1, n[j] + 1, row[j] + (t === w ? 0 : 1)))); row = n; }); return Math.round((100 * row[h.length]) / truth.length); };
  let shown = "";
  const hear = (c) => {
    const h = words.map((w) => (w[1] && c < w[1] ? w[2] : w[0])), k = h.join(" ");
    if (k === shown) return; shown = k;
    $("#heard").innerHTML = '<span aria-hidden="true">' + words.map((w, i) => (h[i] === w[0] ? w[0] : `<i>${h[i]}</i>`)).join(" ") + "</span>";
    $("#wer").textContent = wer(norm(k)) + "%"; $("#cue").textContent = c >= 0.75 ? "Loud and clear" : "Scroll to tune in";
  };
  const cv = $("#sky"), gl = cv.getContext("webgl", { alpha: false, antialias: false });
  let draw = () => {};
  if (gl) {
    const vs = `attribute vec2 g;attribute vec3 r;uniform float P,T,A,D;uniform vec2 M;varying vec3 c;varying float a;
    vec3 tint(float t){t=clamp(t,0.,1.);vec3 p=vec3(.06,.17,.33),q=vec3(.25,.47,.7),s=vec3(.66,.83,.96),u=vec3(1.,.93,.8);
      return t<.33?mix(p,q,t*3.):t<.66?mix(q,s,(t-.33)*3.):mix(s,u,(t-.66)*3.);}
    float sq(float x){return x*x;}
    void main(){float t=g.x*7.+T*.22,f=g.y;float env=pow(abs(sin(t*1.9)*sin(t*.77+1.)),.6);
      float h=env*(exp(-sq((f-.2-.03*sin(t*2.3))*11.))*1.25+exp(-sq((f-.45-.09*sin(t*1.6))*12.))+exp(-sq((f-.73+.07*sin(t*1.1))*14.))*.7);
      vec3 land=vec3((g.x-.5)*17.,h*1.9-2.6,(.5-f)*8.);
      float th=r.x*6.2832+T*.12,ph=acos(2.*r.y-1.),ra=2.3+.5*sin(r.z*40.+T*1.6)+1.1*r.z*r.z;
      vec3 fog=vec3(sin(ph)*cos(th),cos(ph),sin(ph)*sin(th))*ra+vec3(A>1.?3.3:0.,A>1.?-.3:-1.2,0.);
      float m=smoothstep(r.z*.5,r.z*.5+.5,P);vec3 p=mix(fog,land,m);
      float y=M.x*.18+(1.-P)*.3,x=.32*P+M.y*.08;
      p.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*p.xz;p.yz=mat2(cos(x),sin(x),-sin(x),cos(x))*p.yz;p.z-=9.;
      float k=A>1.?1.9:1.55;gl_Position=vec4(p.x*k/A,p.y*k,0.,-p.z);
      gl_PointSize=D*mix(2.3,1.9+h*2.2,m)*9./-p.z;c=mix(tint(.25+r.y*.5),tint(h*.95),m);a=mix(.75,.42+h*.6,m)*smoothstep(-17.,-9.,p.z);}`;
    const fs = `precision mediump float;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*a*smoothstep(.5,.2,d),1.);}`;
    const pr = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
    gl.linkProgram(pr); gl.useProgram(pr);
    const nx = innerWidth < 760 ? 140 : 230, ny = innerWidth < 760 ? 48 : 64, N = nx * ny, d = new Float32Array(N * 5);
    for (let i = 0; i < N; i++) d.set([(i % nx) / nx, Math.floor(i / nx) / ny, Math.random(), Math.random(), Math.random()], i * 5);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    for (const [n, s, o] of [["g", 2, 0], ["r", 3, 8]]) { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 20, o); }
    const [uP, uT, uA, uD, uM] = ["P", "T", "A", "D", "M"].map((n) => gl.getUniformLocation(pr, n));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0.016, 0.031, 0.059, 1);
    draw = (P, T) => {
      const q = Math.min(devicePixelRatio || 1, 1.25), W = Math.round(cv.clientWidth * q), H = Math.round(cv.clientHeight * q);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uP, P); gl.uniform1f(uT, T); gl.uniform1f(uA, W / H); gl.uniform1f(uD, q); gl.uniform2f(uM, mx, my); gl.drawArrays(gl.POINTS, 0, N);
    };
  }
  const voice = $("#voice"), vow = $("#vow");
  vow.innerHTML = vow.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
  const lit = [...vow.children];
  let P = 0, lastOn = -1;
  if (still) { voice.classList.add("static"); lit.forEach((x) => x.classList.add("on")); hear(1); requestAnimationFrame(() => draw(1, 4)); }
  else {
    let near = false;
    const loop = (t) => {
      if (!near) return;
      const r = voice.getBoundingClientRect(), want = clamp(-r.top / Math.max(1, r.height - innerHeight) / 0.85);
      P += (want - P) * 0.12;
      if (r.bottom > 0 && r.top < innerHeight) { hear(P); draw(P, t / 1000); }
      const v = vow.getBoundingClientRect(), on = Math.round(clamp((innerHeight * 0.85 - v.top) / (v.height + innerHeight * 0.25)) * lit.length);
      if (on !== lastOn) { lastOn = on; lit.forEach((x, i) => x.classList.toggle("on", i < on)); }
      requestAnimationFrame(loop);
    };
    const close = new Set();
    const watchNear = new IntersectionObserver((list) => {
      list.forEach((e) => e.isIntersecting ? close.add(e.target) : close.delete(e.target));
      const was = near; near = close.size > 0;
      if (near && !was) requestAnimationFrame(loop);
    }, { rootMargin: "30%" });
    watchNear.observe(voice); watchNear.observe(vow);
    hear(0);
  }
}

/* ---------- cards you can throw ---------- */
{
  const box = $("#table"), small = matchMedia("(max-width: 760px)"), CW = 264, CH = 164, n = CARDS.length;
  const cardsEls = CARDS.map((c) => el("button", { type: "button", className: `card ${c.tone}` }, el("b", { textContent: c.t }), el("span", { textContent: c.s })));
  box.append(...cardsEls);
  let bodies = [], moving = false, held = null, z = 1, skip = false;
  const lay = () => { const W = box.clientWidth, H = box.clientHeight, cols = W > 1080 ? 4 : 3, rows = Math.ceil(n / cols); return CARDS.map((_, i) => ({ x: (W / cols) * ((i % cols) + 0.5 + (i >= cols && n % cols ? (cols - (n % cols)) / 2 : 0)) - CW / 2 + [-10, 8, -6, 12, -12, 8, 4][i], y: (H / rows) * (Math.floor(i / cols) + 0.5) - CH / 2 + [8, -12, 14, -6, 10, -10, 6][i], r: [-7, 4, -3, 6, -4, 7, -5][i], vx: 0, vy: 0, vr: 0 })); };
  const paint = () => bodies.forEach((b, i) => { cardsEls[i].style.transform = small.matches ? "" : `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.r}deg)`; });
  const step = () => {
    const W = box.clientWidth - CW, H = box.clientHeight - CH; let live = !!held;
    bodies.forEach((b, i) => {
      if (held && held.i === i) return;
      b.x += b.vx; b.y += b.vy; b.r += b.vr; b.vx *= 0.965; b.vy *= 0.965; b.vr *= 0.95;
      if (b.x < 0 || b.x > W) { b.x = clamp(b.x, 0, W); b.vx *= -0.7; b.vr += b.vy * 0.04; }
      if (b.y < 0 || b.y > H) { b.y = clamp(b.y, 0, H); b.vy *= -0.7; b.vr -= b.vx * 0.04; }
      if (Math.hypot(b.vx, b.vy) > 0.05 || Math.abs(b.vr) > 0.02) live = true;
    });
    // A thrown card nudges the ones it hits
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = bodies[i], b = bodies[j], dx = b.x - a.x, dy = b.y - a.y, sp = Math.hypot(a.vx - b.vx, a.vy - b.vy);
      if (sp > 1.5 && Math.abs(dx) < CW * 0.8 && Math.abs(dy) < CH * 0.8) { const l = Math.hypot(dx, dy) || 1, f = sp * 0.12; b.vx += (dx / l) * f; b.vy += (dy / l) * f; a.vx -= (dx / l) * f; a.vy -= (dy / l) * f; }
    }
    paint(); if (live) requestAnimationFrame(step); else moving = false;
  };
  const go = () => { if (!moving) { moving = true; requestAnimationFrame(step); } };
  const reset = () => { bodies = lay(); paint(); };
  cardsEls.forEach((c, i) => {
    c.addEventListener("pointerdown", (e) => { if (small.matches || e.button) return; c.setPointerCapture(e.pointerId); c.style.zIndex = ++z; held = { i, px: e.clientX, py: e.clientY, d: 0, t: e.timeStamp }; skip = false; bodies[i].vx = bodies[i].vy = 0; go(); });
    c.addEventListener("pointermove", (e) => {
      if (!held || held.i !== i) return;
      const b = bodies[i], dx = e.clientX - held.px, dy = e.clientY - held.py, dt = Math.max(8, e.timeStamp - held.t) / 16.7;
      b.x += dx; b.y += dy; b.vx = b.vx * 0.4 + (dx / dt) * 0.6; b.vy = b.vy * 0.4 + (dy / dt) * 0.6;
      held = { ...held, px: e.clientX, py: e.clientY, d: held.d + Math.abs(dx) + Math.abs(dy), t: e.timeStamp }; if (held.d > 7) skip = true;
    });
    const drop = (e) => { if (!held || held.i !== i) return; const b = bodies[i]; if (still || e.timeStamp - held.t > 90) b.vx = b.vy = 0; b.vx = clamp(b.vx, -45, 45); b.vy = clamp(b.vy, -45, 45); b.vr = b.vx * 0.12; held = null; go(); };
    c.addEventListener("pointerup", drop); c.addEventListener("pointercancel", drop);
    c.addEventListener("click", () => {
      if (skip) { skip = false; return; }
      const x = CARDS[i], r = c.getBoundingClientRect();
      $("#proof-title").textContent = x.t;
      $("#proof-body").replaceChildren(el("p", { textContent: x.p }), ...(x.a ? [el("p", {}, el("a", { textContent: x.a[0], href: x.a[1] }))] : []));
      proof.showModal();
      if (innerWidth > 640) { proof.style.left = `${clamp(r.left, 16, innerWidth - proof.offsetWidth - 16)}px`; proof.style.top = `${clamp(r.top, 16, innerHeight - proof.offsetHeight - 16)}px`; } else proof.style.left = proof.style.top = "";
    });
  });
  $("#tidy").addEventListener("click", reset);
  if (small.matches) $("#hint").textContent = "Swipe through, and tap one to read more.";
  let bw = 0; new ResizeObserver(() => { if (box.clientWidth !== bw) { bw = box.clientWidth; reset(); } }).observe(box);
}
