(() => {
const L = window.LESSON, W = L.words;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const derange = (n) => { if (n < 2) return [0]; let a; do a = shuffle([...Array(n).keys()]); while (a.some((v, i) => v === i)); return a; };
const img = (f) => /^(p_|p\/loa|book|logo|gau|classroom|pair_)/.test(f) ? `../shared/img/${f}` : `media/img/${f}`;
const C = (i) => "c" + (i % 6);

/* ---------- lưu tiến độ ---------- */
const KEY = L.id;
let save = { i: 0, stars: [] };
/* không khôi phục tiến độ cũ: mỗi lần vào bài là bắt đầu mới */
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

/* ---------- âm thanh đọc: CHỈ phát file ghi âm có sẵn, không dùng giọng máy ---------- */
let player = null, playMarks = [], onStop = null;
function stopAudio() {
  if (player) { player.pause(); player = null; }
  playMarks.forEach(e => e.classList.remove("playing")); playMarks = [];
  if (onStop) { const f = onStop; onStop = null; f(); }
}
function play(name, node, rate = 1) {
  stopAudio();
  if (node) { node.classList.add("playing"); playMarks.push(node); }
  return new Promise(res => {
    const a = player = new Audio(`media/a/${name}.mp3`);
    a.playbackRate = rate;
    const done = () => { node && node.classList.remove("playing"); onStop = null; res(); };
    onStop = res;
    a.onended = done; a.onerror = done; a.play().catch(done);
  });
}

/* ---------- âm thanh hiệu ứng khi tương tác (tạo bằng WebAudio, không phải giọng đọc) ---------- */
let ac = null, lastSfx = 0, sfxOn = true;
try { sfxOn = localStorage.getItem("sfx") !== "off"; } catch (e) {}
function note(f, t, dur, type = "sine", vol = .14, to) {
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + dur + .03);
}
const SFX = {
  tap:   () => note(720, 0, .09, "triangle", .12, 980),
  flip:  () => { note(380, 0, .12, "sine", .1, 760); note(900, .07, .08, "sine", .07); },
  page:  () => note(300, 0, .16, "sine", .07, 620),
  ok:    () => [659, 831, 988].forEach((f, i) => note(f, i * .08, .22, "triangle", .15)),
  no:    () => { note(250, 0, .18, "square", .06, 200); note(180, .16, .26, "square", .06, 140); },
  star:  () => [1319, 1568, 2093].forEach((f, i) => note(f, i * .07, .18, "sine", .09)),
  door:  () => { note(988, 0, .5, "sine", .13); note(784, .28, .7, "sine", .13); },
  win:   () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .13, .26, "triangle", .14))
};
function sfx(name) {
  lastSfx = performance.now();
  if (!sfxOn) return;
  try { ac = ac || new AudioContext(); if (ac.state === "suspended") ac.resume(); SFX[name](); } catch (e) {}
}

/* ---------- gấu trúc đỏ ---------- */
const gau = () => "<span hidden></span>";
const CHEER = ["thich", "ok", "votay", "anmung", "matim", "mungro", "hoho", "tim"], OOPS = ["ngacnhien", "hoi", "suyngam", "khoc"];
let reactN = 0, reactAt = 0;
function react(good) {
  if (!good || performance.now() - reactAt < 900) return;
  reactAt = performance.now();
  for (let k = 0; k < 18; k++) {
    const p = el(`<i class="burst" style="left:${800 + (k % 6 - 3) * 34}px;top:420px;--x:${Math.cos(k * .35) * (180 + k * 9)}px;--y:${Math.sin(k * .7) * 170 - 60}px;background:${["#F3A9BC", "#F7C9D4", "#F4CE6A"][k % 3]}"></i>`);
    $("#stage").appendChild(p); setTimeout(() => p.remove(), 950);
  }
}
/* gấu nhỏ cạnh tiêu đề, mỗi dạng slide một dáng */
const PEEK = { ticket: ["ok"], match: ["hoi"], cast: ["cuoivay", "vaytay"], words: ["doc"], word: ["chibang", "thich", "nhaymat", "ok", "vaytay", "tim"], hanzi: ["quyettam", "doc", "suyngam"], connect: ["nghi", "ok"],
  video: ["ngacnhien", "matim"], dialog: ["vaytay", "cuoi", "reo"], tip: ["chibang"], quiz: ["hoi"], listen: ["kinhram"], roleplay: ["tim"], doors: ["chao"], memory: ["suyngam"], order: ["quyettam"], fill: ["doc"],
  lines: ["thich"], tu: ["chibang", "doc", "thich", "ok", "nhaymat", "tim"], vd: ["doc", "vaytay", "ok", "thich"], nuoc: ["hoi"], group: ["cuoivay"], summary: ["votay"], sents: ["doc", "chibang", "thich", "ok"], intro: ["vaytay"], twister: ["cuoi"], egg: ["ngacnhien"], belt: ["ngau"], vending: ["nhaymat"], review: ["votay"], finale: ["anmung"] };

const norm = (t) => String(t).replace(/[，。！？、,.!?\s—…]/g, "");
const clip = (t) => L.audio[norm(t)] || null;
const lineClip = (l) => l.a || clip(l.h);
/* nút loa chỉ xuất hiện khi chữ đó có ghi âm */
const spk = (text) => clip(text) ? `<button class="spk" data-clip="${clip(text)}" aria-label="Nghe">${I("sound", 24)}</button>` : "";
const sayIfAny = (text, node) => { const c = clip(text); if (c) play(c, node); };

/* ---------- sao ---------- */
function star(key, from) {
  if (save.stars.includes(key)) return;
  save.stars.push(key); persist();
  setTimeout(() => sfx("star"), 260);
  const stage = $("#stage"), s = el(`<span class="fly">${I("star", 52)}</span>`);
  const sr = stage.getBoundingClientRect(), k = sr.width / 1600;
  const pos = (n) => { const r = n.getBoundingClientRect(); return [(r.left + r.width / 2 - sr.left) / k - 26, (r.top + r.height / 2 - sr.top) / k - 26]; };
  const [x, y] = pos(from && from.isConnected ? from : $("#slide")), [tx, ty] = pos($("#stars"));
  s.style.left = x + "px"; s.style.top = y + "px"; stage.appendChild(s);
  s.getBoundingClientRect(); s.style.left = tx + "px"; s.style.top = ty + "px";
  setTimeout(() => { s.remove(); drawStars(); const b = $("#stars"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }, 800);
}
const drawStars = () => $("#stars").innerHTML = `${I("star", 32)}<span>${save.stars.length}</span>`;
function right(node, key) { node && node.classList.add("ok"); sfx("ok"); react(true); if (key) star(key, node); }
function wrong(node) { if (!node) return; sfx("no"); react(false); node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake"); }

/* ---------- khung chung ---------- */
let cur = 0, cleanup = null;
window.APP = { slide: () => window.LESSON.slides[cur], go: (i) => go(i), n: () => window.LESSON.slides.length };
const peekN = {};
function frame(s, icon, tag, hint = "") {
  const box = $("#slide");
  box.innerHTML = `<div class="head"><span class="tag">${I(icon, 36)}${tag}</span><h1>${s.title}</h1>${PEEK[s.type] ? gau(PEEK[s.type][(peekN[s.type] = L.slides.filter((x, k) => x.type === s.type && k < cur).length) % PEEK[s.type].length], "peek") : ""}<span class="hint">${hint}</span></div><div class="body"></div>`;
  return $(".body", box);
}
const exLine = ([h, p, v], i) => `<div class="ex ${C(i + 1)}"><span class="zh">${h}</span><span class="sub"><span class="py">${p}</span><br>${v}</span>${spk(h)}</div>`;
/* đường nối giữa hai phần tử (toạ độ theo khung 1600x900) */
function drawLine(svg, a, b, vertical, color) {
  const k = $("#stage").getBoundingClientRect().width / 1600, o = svg.getBoundingClientRect();
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const p1 = vertical ? [ra.left + ra.width / 2, ra.bottom] : [ra.right, ra.top + ra.height / 2];
  const p2 = vertical ? [rb.left + rb.width / 2, rb.top] : [rb.left, rb.top + rb.height / 2];
  const f = ([x, y]) => [(x - o.left) / k, (y - o.top) / k];
  const [x1, y1] = f(p1), [x2, y2] = f(p2);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const d = vertical ? `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}` : `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  svg.insertAdjacentHTML("beforeend", `<path d="${d}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" pathLength="1" class="draw"/>`);
}
const LINEC = ["#FF8FB1", "#54C9A8", "#9C86F0", "#F4B63F"];
const pager = (n, i, got) => `<div class="dots">${Array.from({ length: n }, (_, k) => `<span class="${got.has(k) ? "ok" : k === i ? "cur" : ""}">${k + 1}</span>`).join("")}</div>`;
const footNav = (i, n, got, mid) => `<div class="foot"><button class="btn" id="prev" ${i ? "" : "disabled"}>${I("left", 18)} Câu trước</button>${mid || `<b>Đúng ${got.size}/${n}</b>`}<button class="btn solid" id="next" ${i < n - 1 ? "" : "disabled"}>Câu sau ${I("right", 18)}</button></div>`;

/* ---------- phần dùng chung của slide từ mới ---------- */
function wordFrame(s, icon, tag, hint, tabs) {
  const w = W[s.word], d = window.WINFO[s.word], uniq = [...new Set([...w.h])];
  const b = frame(s, icon, tag, hint);
  b.innerHTML = `<div class="whead ${C(Object.keys(W).indexOf(s.word))}"><img src="${img(w.img)}" alt=""><span class="zh big">${w.h}</span><span class="py">${w.p}</span><span class="hv">Hán Việt: <b>${d.hv}</b></span><span class="mean"><b>${w.v}</b> <i>(${d.pos})</i></span>${spk(w.h)}<span class="tabs">${tabs && uniq.length > 1 ? uniq.map(c => `<button class="btn">${c}</button>`).join("") : ""}</span></div><div class="tu"></div>`;
  return { b, chars: uniq, d, w };
}
function wordTabs(b, chars, draw) {
  const show = (c, i) => { stopAudio(); $$(".tabs .btn", b).forEach((t, k) => t.classList.toggle("on", k === i)); draw(c, i); };
  $$(".tabs .btn", b).forEach((t, i) => t.onclick = () => show(chars[i], i));
  show(chars[0], 0);
}
function writingPad(box, c) {
  const v = $("video", box), glass = $(".glass", box), again = $("#again", box);
  if (again) again.onclick = () => { $$(".trace,canvas", glass).forEach(x => x.remove()); v.style.display = ""; v.currentTime = 0; v.play(); };
  $("#trace", box).onclick = () => {
    if (v) { v.pause(); v.style.display = "none"; } $$(".trace,canvas,.glyph", glass).forEach(x => x.remove());
    glass.append(el(`<div class="trace zh">${c}</div>`), el(`<canvas width="300" height="300" aria-label="Vùng tô chữ"></canvas>`));
    const cv = $("canvas", glass), g = cv.getContext("2d");
    g.lineWidth = 13; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#7B6FC4";
    const xy = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
    let down = false;
    cv.onpointerdown = (e) => { down = true; cv.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...xy(e)); };
    cv.onpointermove = (e) => { if (down) { g.lineTo(...xy(e)); g.stroke(); } };
    cv.onpointerup = cv.onpointercancel = () => down = false;
  };
}

/* ---------- các loại slide ---------- */
const R = {
  cover(s) {
    $("#slide").innerHTML = `<div class="coverbg"></div><div class="cover">
      <div class="board"><div class="zh">${L.coverZh}</div><h2>${L.title}</h2><p>${L.titlePy} · ${L.titleVi}</p></div>
      <img class="bk" src="${img("book.png")}" alt="新HSK教程1">${L.coverPhoto ? `<img class="coverphoto" src="${img(L.coverPhoto)}" alt="">` : ""}${gau("chao")}
      <button class="btn solid">${I("train", 34)} Bắt đầu hành trình</button></div>`;
    $("#slide .btn").onclick = () => go(cur + 1);
  },

  ticket(s) {
    const b = frame(s, "ticket", "Soát vé", "Bấm “Đóng dấu” để lên tàu");
    b.innerHTML = `<div class="ticket"><div class="main">
      <div class="row"><img src="${img("logo.png")}" style="height:50px" alt=""><span class="py" style="margin-left:auto;font-size:19px">北京地铁 ${L.metro.name} · HSK 1</span></div>
      <div><div class="zh" style="font-size:56px;line-height:1.2">第${L.no}课 · ${L.title}</div><div class="py" style="font-size:22px">${L.titlePy} — ${L.titleVi}</div></div>
      ${L.goals.map((g, i) => `<div class="goal ${C(i)}"><b>${i + 1}</b>${g}</div>`).join("")}
      <div class="net">${netRow()}</div>
    </div><div class="stub">
      ${gau("ok", "mascot", "height:190px")}
      <div style="text-align:center;font-size:20px"><b>HÀNH KHÁCH</b><br><span style="font-size:31px;font-weight:900">Cả lớp mình</span><br>${L.metro.name} · ${L.metro.stations.length} ga</div>
      <button class="btn solid" id="stampBtn">${I("check", 28)} Đóng dấu</button></div></div>`;
    $("#stampBtn", b).onclick = (e) => {
      const btn = e.currentTarget; sfx("door");
      $(".stub", b).appendChild(el(`<div class="stamp">出发</div>`));
      star("ticket", btn); btn.innerHTML = `Lên tàu ${I("right", 20)}`; btn.onclick = () => go(cur + 1);
    };
  },

  match(s) {
    const b = frame(s, "suitcase", "Khởi động", "Chọn một lời ở bên phải → bấm vào tranh đúng");
    b.innerHTML = `<div class="matchwrap"><div class="pics">${s.pics.map(([f, k], i) => `<button class="lightbox ${C(i)}" data-k="${k}"><span class="scr"><img src="${img(f)}" alt="Tranh ${i + 1}"></span><span class="cap zh">${i + 1}</span></button>`).join("")}</div>
      <div class="side">${s.opts.map((k, i) => `<button class="opt ${C(i + 2)}" data-k="${k}"><span class="k">${"ABCDEF"[i]}</span><span><span class="zh">${W[k].h}</span><small>${W[k].p}</small></span></button>`).join("")}<button class="btn" id="ans">${I("eye", 26)} Xem đáp án</button></div></div>`;
    let sel = null, n = 0;
    const solve = (p) => {
      const o = $(`.opt[data-k="${p.dataset.k}"]`, b);
      o.classList.add("used"); o.classList.remove("sel"); p.classList.add("ok");
      $(".cap", p).textContent = `${$(".k", o).textContent[0]} · ${W[p.dataset.k].h}`; n++;
    };
    $$(".opt", b).forEach(o => o.onclick = () => { $$(".opt", b).forEach(x => x.classList.remove("sel")); o.classList.add("sel"); sel = o.dataset.k; sayIfAny(W[sel].h); });
    $$(".lightbox", b).forEach(p => p.onclick = () => {
      if (p.classList.contains("ok") || !sel) return;
      if (p.dataset.k === sel) { solve(p); sfx("ok"); react(true); sel = null; if (n === s.pics.length) star(s.key, p); } else wrong(p);
    });
    $("#ans", b).onclick = () => $$(".lightbox:not(.ok)", b).forEach(solve);
  },

  cast(s) {
    const b = frame(s, "heart", "Làm quen", "Những người đi cùng chuyến tàu suốt khoá học");
    b.innerHTML = `<div class="cast">${s.who.map((k, i) => { const p = L.people[k]; return `<div class="pass ${C(i)}"><img src="${img(p.img)}" alt=""><span class="zh">${p.h}</span><span class="py">${p.p}</span><p>${p.v}</p></div>`; }).join("")}</div>`;
  },

  section(s) {
    const sec = L.lines[s.line], m = L.metro, box = $("#slide");
    const win = (x, w) => `<rect x="${x}" y="70" width="${w}" height="92" rx="20" fill="#EAF6FF"/><path d="M${x + 14} 150l40-64h22l-40 64z" fill="#fff" opacity=".8"/>`;
    const door = (x) => `<rect x="${x}" y="56" width="120" height="212" rx="16" fill="#fff"/>${win(x + 10, 46)}${win(x + 64, 46)}<path d="M${x + 60} 58v208" stroke="${m.color}" stroke-width="5"/>`;
    const order = ["l2", "l1", "l10", "l8"].indexOf(s.line);
    box.innerHTML = `<div class="transfer" style="--next:${sec.color}">
      <div class="platform"></div>
      <svg class="arrive" width="1280" height="320" viewBox="0 0 1280 320">
        <path d="M10 70Q10 20 70 20H1120Q1240 40 1272 190V250Q1272 280 1240 280H40Q10 280 10 250Z" fill="${m.color}"/>
        <rect x="10" y="190" width="1262" height="34" fill="#fff" opacity=".85"/>
        ${door(90)}${win(240, 150)}${win(405, 150)}${door(580)}${win(730, 150)}${win(895, 120)}
        <path d="M1050 60h60q90 20 122 120h-182z" fill="#EAF6FF"/>
        <circle cx="1245" cy="246" r="13" fill="#FFE27A"/>
        <g fill="#51467A">${[130, 220, 520, 610, 960, 1050].map(x => `<circle cx="${x}" cy="284" r="28"/>`).join("")}</g>
        <text x="880" y="251" font-size="30" font-weight="900" fill="#fff" text-anchor="middle" font-family="KaiW,serif">北京地铁 · ${m.name}</text>
      </svg>
      <div class="sign"><span class="badge">${sec.no}</span><span><span class="zh">${s.st}站 · ${sec.zh}</span><small>Đã đến ga ${s.py} · ${sec.part}</small></span></div>
      ${gau(["vaytay", "reo", "mungro", "hoho"][order])}
      <button class="btn">Đi tiếp ${I("right", 20)}</button></div>`;
    $(".transfer .btn", box).onclick = () => go(cur + 1);
    setTimeout(() => sfx("door"), 900);
  },

  words(s) {
    const b = frame(s, "book", "Từ mới", "Bấm thẻ để lật xem nghĩa");
    b.innerHTML = `<div class="row"><button class="btn solid" id="all">${I("play", 18)} Nghe cả bảng từ</button><button class="btn" id="open">Lật hết</button><button class="btn" id="close">Úp hết</button><button class="btn" id="hidepy">Che pinyin</button></div>
      <div class="rack ${s.words.length > 7 ? "many" : ""}">${s.words.map((k, i) => { const w = W[k]; return `<div class="tcard"><div class="flip" tabindex="0" role="button" aria-label="Lật thẻ ${w.h}">
        <div class="face fr ${C(i)}"><span class="zh">${w.h}</span><span class="py">${w.p}</span></div>
        <div class="face bk ${C(i + 3)}"><img src="${img(w.img)}" alt=""><b>${w.short || w.v}</b></div></div>${spk(w.h)}</div>`; }).join("")}</div>${gau("quyettam", "corner l")}${gau("cuoivay", "corner r")}`;
    const seen = new Set();
    $$(".tcard", b).forEach((card, i) => {
      const f = $(".flip", card);
      const flip = () => { f.classList.toggle("flipped"); sfx("flip"); seen.add(i); sayIfAny(W[s.words[i]].h, card); if (seen.size === s.words.length) star("words" + cur, card); };
      f.onclick = flip;
      f.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
    });
    $("#open", b).onclick = () => $$(".flip", b).forEach(f => f.classList.add("flipped"));
    $("#close", b).onclick = () => $$(".flip", b).forEach(f => f.classList.remove("flipped"));
    $("#hidepy", b).onclick = (e) => { $(".rack", b).classList.toggle("nopy"); e.currentTarget.classList.toggle("on"); };
    $("#all", b).onclick = () => play(s.full);
  },

  word(s) {
    const w = W[s.word];
    const b = frame(s, "suitcase", "Từ mới", clip(w.h) ? "Bấm loa để nghe đọc mẫu" : "");
    const ci = Object.keys(W).indexOf(s.word);
    b.innerHTML = `<div class="wordpage"><div class="main card ${C(ci)}"><div class="py">${w.p}</div><div class="zh">${w.h}</div><div class="vi ${w.v.length > 30 ? "long" : ""}">${w.v}</div>${spk(w.h)}</div>
      <div class="side2"><div class="photo">${[w.img, w.img2, w.img3].filter(Boolean).map(f => `<img src="${img(f)}" alt="">`).join("")}</div>
      <div class="phr">${(w.phrases || []).map((p, i) => `<span class="zh ${C(ci + i + 2)}">${p}${spk(p)}</span>`).join("")}</div></div></div>`;
    const sp = $(".main .spk", b);
    if (sp) sp.addEventListener("click", () => star("word_" + s.word, sp));
  },

  connect(s) {
    const b = frame(s, "link", "Ôn tập", "Bấm một chữ → pinyin của nó → nghĩa của nó");
    const orders = [derange(s.rows.length), derange(s.rows.length), derange(s.rows.length)];
    b.innerHTML = `<div class="connect"><svg width="100%" height="100%"></svg>${[0, 1, 2].map(col => `<div class="col" style="left:${["20px", "calc(50% - 165px)", "calc(100% - 350px)"][col]}">${orders[col].map((r, i) => `<button class="${col === 0 ? "zh " : ""}${C(col * 2 + i)}" data-col="${col}" data-r="${r}">${s.rows[r][col]}</button>`).join("")}</div>`).join("")}</div>`;
    const svg = $("svg", b);
    let chain = [], done = 0;
    const clear = () => { chain.forEach(x => x.classList.remove("sel")); chain = []; };
    $$(".connect button", b).forEach(x => x.onclick = () => {
      if (x.classList.contains("ok")) return;
      const col = +x.dataset.col;
      if (col === 0) { clear(); chain = [x]; x.classList.add("sel"); sayIfAny(s.rows[x.dataset.r][0]); return; }
      if (col !== chain.length || x.dataset.r !== chain[0].dataset.r) { wrong(x); return; }
      chain.push(x); x.classList.add("sel"); sfx(chain.length === 3 ? "ok" : "tap"); if (chain.length === 3) react(true);
      drawLine(svg, chain[col - 1], x, false, LINEC[done % 4]);
      if (chain.length === 3) { chain.forEach(y => { y.classList.remove("sel"); y.classList.add("ok"); }); chain = []; if (++done === s.rows.length) star(s.key, x); }
    });
    /* nếu bỏ dở một chuỗi thì xoá đường đang nối */
    b.addEventListener("click", (e) => { const t = e.target.closest('button[data-col="0"]'); if (t) { const keep = done * 2; $$("path", svg).slice(keep).forEach(p => p.remove()); } }, true);
  },

  video(s) {
    const t = L.texts[s.text];
    const b = frame(s, "play", "Xem phim", "Xem lần 1 không nhìn chữ, lần 2 nhại theo");
    b.innerHTML = `<div class="videobox"><video src="media/v/${t.video}" controls playsinline preload="metadata"></video>
      <div class="tasks"><div class="card c4"><span class="zh" style="font-size:22px">${t.scene}</span><br>${t.sceneVi}</div>${t.ask ? t.ask.map(([q, a], i) => `<div class="card ${C(i + 3)}"><span class="zh" style="font-size:23px">${q}</span><br><span class="zh blur" style="font-size:23px">${a}</span></div>`).join("") : `<div class="card c3"><b>Lần 1:</b> Ai đang nói với ai?</div><div class="card c0"><b>Lần 2:</b> Nghe được lời nào?</div><div class="card c1"><b>Lần 3:</b> Nhại theo từng câu.</div>`}
      <button class="btn solid" id="vp">${I("play", 18)} Phát video</button></div></div>`;
    const v = $("video", b);
    $("#vp", b).onclick = () => { v.currentTime = 0; v.play(); };
    v.onplay = () => stopAudio();
    v.onended = () => star("video" + s.text, v);
  },

  dialog(s) {
    const t = L.texts[s.text];
    const b = frame(s, "chat", "Câu chuyện", "Bấm vào bong bóng để nghe từng câu");
    const side = (who) => who === t.lines[0].who ? "" : "r";
    const speakers = [...new Set(t.lines.map(l => l.who))];
    const tone = Object.fromEntries(speakers.map((w, i) => [w, ["c0", "c4", "c3"][i % 3]]));
    b.innerHTML = `<div class="dlg"><div class="left"><img src="${img(t.img)}" alt="Cảnh bài khoá ${t.no}"><div class="card c2" style="padding:10px 18px"><span class="zh" style="font-size:21px">${t.scene}</span><br>${t.sceneVi}</div>
      <div class="row"><button class="btn solid" id="all">${I("play", 18)} Nghe bài khoá</button><button class="btn" id="slow">Đọc chậm</button><button class="btn on" id="tpy">Pinyin</button><button class="btn on" id="tvi">Nghĩa</button></div>
      <div class="row"><b>Đóng vai (che lời):</b>${speakers.map(w => `<button class="btn mask" data-w="${w}">${L.people[w].h}</button>`).join("")}</div></div>
      <div class="chat ${t.lines.length > 4 ? "many" : ""}">${t.lines.map((l, i) => `<div class="msg ${side(l.who)}"><div class="av"><img src="${img(L.people[l.who].img)}" alt=""><div class="zh">${L.people[l.who].h}</div></div>
        <div class="bubble ${tone[l.who]}" tabindex="0" data-w="${l.who}"><span class="zh">${l.h}</span><span class="py t">${l.p}</span><span class="vi t">${l.v}</span></div></div>`).join("")}</div></div>`;
    const bubbles = $$(".bubble", b), heard = new Set();
    let run = 0;
    bubbles.forEach((x, i) => {
      x.onclick = () => { run++; x.classList.remove("masked"); play(lineClip(t.lines[i]), x); heard.add(i); if (heard.size === bubbles.length) star("dlg" + s.text, x); };
      x.onkeydown = (e) => { if (e.key === "Enter") x.click(); };
    });
    const playAll = async (rate) => {
      const me = ++run;
      for (let i = 0; i < bubbles.length; i++) {
        if (me !== run || !bubbles[i].isConnected) return;
        await play(lineClip(t.lines[i]), bubbles[i], rate);
        await new Promise(r => setTimeout(r, 450));
      }
      if (me === run) star("dlg" + s.text, bubbles[bubbles.length - 1]);
    };
    cleanup = () => run++;
    $("#all", b).onclick = () => playAll(1);
    $("#slow", b).onclick = () => playAll(.75);
    $("#tpy", b).onclick = (e) => { e.currentTarget.classList.toggle("on"); $(".chat", b).classList.toggle("hide-py"); };
    $("#tvi", b).onclick = (e) => { e.currentTarget.classList.toggle("on"); $(".chat", b).classList.toggle("hide-vi"); };
    $$(".mask", b).forEach(m => m.onclick = () => { m.classList.toggle("on"); bubbles.filter(x => x.dataset.w === m.dataset.w).forEach(x => x.classList.toggle("masked", m.classList.contains("on"))); });
  },

  tip(s) {
    const b = frame(s, "signal", "Bí kíp", "Mỗi bảng chỉ dẫn một điểm");
    b.innerHTML = `<div class="tabs">${s.points.map(p => `<button class="btn" style="font:900 20px VN;padding:9px 22px">${p.tab}</button>`).join("")}</div>
      <div class="tip"><div class="guide"><div class="card c2">${s.mascot}</div>${gau(s.key === "tip1" ? "chibang" : s.key === "tip2" ? "tim" : "doc")}</div><div class="panel"></div></div>`;
    const done = new Set();
    const show = (i) => {
      stopAudio();
      const p = s.points[i], pane = $(".panel", b), order = shuffle(p.q.opts.map((_, k) => k));
      $$(".tabs .btn", b).forEach((t, k) => t.classList.toggle("on", k === i));
      pane.innerHTML = `<h2>${p.head}</h2><div class="blocks">${p.blocks.map((x, k) => `<span class="${C(k * 2 + i)}">${x}</span>`).join("")}</div><div style="font-size:21px">${p.note}</div>
        ${p.ex.map(exLine).join("")}
        <div class="quick">Thử nhanh: ${p.q.ask}<div style="margin-top:8px">${order.map(k => `<button class="btn" data-k="${k}">${p.q.opts[k]}</button>`).join("")}</div></div>`;
      $$(".quick .btn", pane).forEach(o => o.onclick = () => {
        if (+o.dataset.k === p.q.ok) { right(o); done.add(i); if (done.size === s.points.length) star(s.key, o); } else { o.classList.add("no"); wrong(o); }
      });
    };
    $$(".tabs .btn", b).forEach((t, i) => t.onclick = () => show(i));
    show(0);
  },

  quiz(s) {
    const b = frame(s, "gate", "Thử thách", "Đọc tình huống → chọn câu đúng");
    let i = 0; const got = new Set();
    const show = () => {
      stopAudio();
      const q = s.qs[i], order = shuffle(q.opts.map((_, k) => k));
      b.innerHTML = `${pager(s.qs.length, i, got)}<div class="quiz"><div class="ask ${C(i + 4)}">${gau("hoi")}<div class="say"><span class="zh">${q.ask}</span><span class="py">${q.py}</span>${spk(q.ask)}</div></div>
        <div class="answers">${order.map((k, n) => `<button class="opt ${C(n * 2 + i)}" data-k="${k}"><span class="k">${"ABC"[n]}</span><span class="zh">${q.opts[k]}</span></button>`).join("")}<div class="why"></div></div></div>${footNav(i, s.qs.length, got)}`;
      $$(".opt", b).forEach(o => o.onclick = () => {
        if (+o.dataset.k === q.ok) {
          right(o); got.add(i); $(".why", b).textContent = "Chính xác! " + q.why;
          $$(".opt", b).forEach(x => x !== o && x.classList.add("used"));
          $$(".dots span", b)[i].className = "ok"; $(".foot b", b).textContent = `Đúng ${got.size}/${s.qs.length}`;
          if (got.size === s.qs.length) star(s.key, o);
        } else { wrong(o); $(".why", b).textContent = "Chưa đúng, thử lại nhé!"; }
      });
      $("#prev", b).onclick = () => { i--; show(); };
      $("#next", b).onclick = () => { i++; show(); };
    };
    show();
  },

  listen(s) {
    const b = frame(s, "ear", "Nghe", "Bấm nút phát rồi chọn đáp án");
    let i = 0; const got = new Set();
    const show = () => {
      stopAudio();
      const [text, opts, ok] = s.rounds[i];
      b.innerHTML = `${pager(s.rounds.length, i, got)}<div class="quiz" style="justify-content:center"><div class="pa"><img class="loa" src="${img("p_teacher_face.svg")}" alt=""><div class="screen">听力 · Câu ${i + 1}<div class="eq">${"<i></i>".repeat(8)}</div><b>请注意听</b></div><button class="spk" aria-label="Phát">${I("play", 46)}</button></div>
        <div class="answers">${opts.map((o, k) => `<button class="opt ${C(k * 2 + i + 1)}" data-k="${k}"><span class="k">${"ABC"[k]}</span><span class="zh">${o}</span></button>`).join("")}<div class="why"></div></div></div>${footNav(i, s.rounds.length, got)}`;
      const pa = $(".pa", b);
      $(".spk", pa).onclick = () => play(clip(text), pa);
      $$(".opt", b).forEach(o => o.onclick = () => {
        if (+o.dataset.k === ok) { right(o); got.add(i); $$(".dots span", b)[i].className = "ok"; $(".why", b).textContent = "Tai thính quá!"; $(".foot b", b).textContent = `Đúng ${got.size}/${s.rounds.length}`; if (got.size === s.rounds.length) star(s.key, o); }
        else { wrong(o); $(".why", b).textContent = "Nghe lại một lần nữa nhé."; }
      });
      $("#prev", b).onclick = () => { i--; show(); };
      $("#next", b).onclick = () => { i++; show(); };
    };
    show();
  },

  roleplay(s) {
    const b = frame(s, "chat", "Cùng nói", "两人一组 · Hai người một cặp, dùng tên thật");
    b.innerHTML = `<div class="role">${["A", "B"].map((x, i) => `<div class="seatcard ${C(i ? 1 : 4)}"><b style="font-size:30px">Bạn ${x}</b><input placeholder="Tên của bạn ${x}" aria-label="Tên bạn ${x}" maxlength="18"><div class="say" id="s${x}">___，你好！</div><div class="py" style="font-size:22px">___, nǐ hǎo!</div></div>`).join("")}
      <div class="seatcard c3" style="flex:0 0 330px">${gau("tim")}<div style="font-size:21px;font-weight:800;line-height:1.7">1. Gõ tên hai bạn<br>2. A chào B bằng tên của B<br>3. B chào lại A<br>4. Đổi: chào “<span class="zh">老师</span>”</div><button class="btn solid" id="done">${I("check", 28)} Đã nói xong</button></div></div>`;
    const inp = $$("input", b);
    inp.forEach((e, i) => e.oninput = () => $("#s" + (i ? "A" : "B"), b).textContent = `${e.value.trim() || "___"}，你好！`);
    $("#done", b).onclick = (e) => star(s.key, e.currentTarget);
  },

  doors(s) {
    const b = frame(s, "gate", "Thử thách", "Chọn một tấm thiệp rồi bấm hòm thư đúng (hoặc kéo thả)");
    const order = shuffle(s.cards.map((_, i) => i));
    b.innerHTML = `<div class="cards">${order.map((i, n) => `<button class="rider ${C(n)}" draggable="true" data-i="${i}"><img src="${img(s.cards[i][0])}" alt="" draggable="false">${s.cards[i][1]}</button>`).join("")}</div>
      <div class="doors">${s.cars.map((c, i) => `<div class="door" tabindex="0" role="button" data-c="${i}"><span class="zh">${c}</span>${spk(c)}<div class="on"></div></div>`).join("")}</div>`;
    let sel = null, left = s.cards.length;
    const pick = (c) => { $$(".rider", b).forEach(x => x.classList.toggle("sel", x === c)); sel = c; };
    const drop = (door) => {
      if (!sel) return;
      const card = s.cards[+sel.dataset.i];
      if (card[2] === +door.dataset.c) {
        $(".on", door).appendChild(el(`<img src="${img(card[0])}" alt="${card[1]}">`)); sel.remove(); sel = null;
        sfx("ok"); react(true); setTimeout(() => sayIfAny(s.cars[+door.dataset.c], door), 380);
        if (--left === 0) star(s.key, door);
      } else wrong(door);
    };
    $$(".rider", b).forEach(c => { c.onclick = () => pick(c); c.ondragstart = (e) => { e.dataTransfer.setData("text", c.dataset.i); pick(c); }; });
    $$(".door", b).forEach(d => { d.onclick = (e) => { if (!e.target.closest(".spk")) drop(d); }; d.onkeydown = (e) => e.key === "Enter" && drop(d); d.ondragover = (e) => e.preventDefault(); d.ondrop = (e) => { e.preventDefault(); drop(d); }; });
  },

  order(s) {
    const b = frame(s, "link", "Thử thách", "Bấm các mảnh giấy theo đúng thứ tự để thành câu");
    let i = 0; const got = new Set();
    const show = () => {
      stopAudio();
      const [vi, parts] = s.qs[i], answer = parts.join("");
      let mix = shuffle(parts.map((_, k) => k));
      if (mix.every((k, n) => k === n)) mix.reverse();
      const picked = [];
      b.innerHTML = `${pager(s.qs.length, i, got)}<div class="prompt">${vi}</div><div class="slot"></div>
        <div class="row center">${mix.map(k => `<button class="word ${C(k + i)}" data-k="${k}">${parts[k]}</button>`).join("")}</div>
        <div class="row center" style="height:56px;margin-top:14px"><b class="why"></b><span class="spk-here"></span></div>
        ${footNav(i, s.qs.length, got, `<span class="row"><button class="btn" id="undo">${I("redo", 22)} Gỡ mảnh cuối</button><button class="btn" id="hint">Gợi ý</button></span>`)}`;
      const slot = $(".slot", b), why = $(".why", b);
      const draw = () => slot.innerHTML = picked.map(k => `<span class="word ${C(k + i)}">${parts[k]}</span>`).join("");
      $$("button.word", b).forEach(w => w.onclick = () => {
        picked.push(+w.dataset.k); w.disabled = true; draw();
        if (picked.length < parts.length) return;
        if (picked.map(k => parts[k]).join("") === answer) {
          right(slot); got.add(i); $$(".dots span", b)[i].className = "ok"; why.textContent = "Đúng rồi! Đọc to cả câu nhé.";
          $(".spk-here", b).innerHTML = spk(answer); if (got.size === s.qs.length) star(s.key, slot);
        } else { wrong(slot); why.textContent = "Chưa đúng thứ tự, gỡ mảnh cuối để sửa."; }
      });
      $("#undo", b).onclick = () => { if (!picked.length || slot.classList.contains("ok")) return; const k = picked.pop(); $(`button.word[data-k="${k}"]`, b).disabled = false; why.textContent = ""; draw(); };
      $("#hint", b).onclick = () => why.textContent = "Mảnh đầu tiên là: " + parts[0];
      $("#prev", b).onclick = () => { i--; show(); };
      $("#next", b).onclick = () => { i++; show(); };
    };
    show();
  },

  fill(s) {
    const b = frame(s, s.audio ? "ear" : "pencil", s.audio ? "Nghe" : "Điền từ", s.audio ? "Nghe hai lần → chọn ô trống → bấm từ để điền" : "Chọn ô trống → bấm từ để điền");
    b.innerHTML = `<div class="row center">${s.audio ? `<button class="btn solid" id="p">${I("play", 18)} Nghe bài</button>` : ""}${s.bank.map((w, i) => `<button class="btn bank zh ${C(i)}" style="font-size:32px">${w}</button>`).join("")}</div>
      <div style="display:flex;flex-direction:column;gap:16px;margin-top:24px">${s.rows.map(([who, pre, post], i) => `<div class="frow ${C(i + 2)}"><b class="zh">${who}</b><span class="zh">${pre}</span><button class="blank zh" data-i="${i}" aria-label="Ô trống ${i + 1}"></button><span class="zh">${post}</span></div>`).join("")}</div>`;
    let at = 0, left = s.rows.length;
    const blanks = $$(".blank", b);
    const focus = (i) => { at = i; blanks.forEach((x, k) => x.classList.toggle("cur", k === i && !x.classList.contains("ok"))); };
    blanks.forEach((x, i) => x.onclick = () => focus(i));
    $$(".bank", b).forEach(w => w.onclick = () => {
      const x = blanks[at];
      if (x.classList.contains("ok")) return;
      if (w.textContent === s.rows[at][3]) { x.textContent = w.textContent; x.classList.remove("cur"); right(x); if (--left === 0) star(s.key, x); else focus(blanks.findIndex(q => !q.classList.contains("ok"))); }
      else wrong(x);
    });
    if (s.audio) $("#p", b).onclick = () => play(s.audio);
    focus(0);
  },

  lines(s) {
    const b = frame(s, "link", "Luyện tập", "Bấm một hình rồi bấm câu tương ứng để nối dây");
    b.innerHTML = `<div class="lines2"><svg width="100%" height="100%"></svg><div class="top3">${s.pics.map(([f], i) => `<button data-i="${i}"><img src="${img(f)}" alt="Hình ${i + 1}"></button>`).join("")}</div>
      <div class="bot3">${s.order.map((i, n) => `<button class="${C(n * 2)}" data-i="${i}"><span class="py">${s.pics[i][2]}</span><span class="zh">${s.pics[i][1]}</span></button>`).join("")}</div></div>`;
    const svg = $("svg", b);
    let sel = null, left = s.pics.length;
    $$(".top3 button", b).forEach(x => x.onclick = () => { if (x.classList.contains("ok")) return; $$(".top3 button", b).forEach(y => y.classList.remove("sel")); x.classList.add("sel"); sel = x; });
    $$(".bot3 button", b).forEach(y => y.onclick = () => {
      sayIfAny(s.pics[y.dataset.i][1]);
      if (!sel || y.classList.contains("ok")) return;
      if (sel.dataset.i === y.dataset.i) { drawLine(svg, sel, y, true, LINEC[left % 4]); sel.classList.remove("sel"); right(sel); right(y); sel = null; if (--left === 0) star(s.key, y); }
      else wrong(y);
    });
  },

  twister(s) {
    const b = frame(s, "ear", "Luyện đọc", "Nghe → nhại theo → tăng tốc");
    b.innerHTML = `<div class="row center" style="margin-bottom:16px"><button class="btn solid" id="full">${I("play", 18)} Nghe cả bài</button><button class="btn" id="slow">Chậm 0.75×</button><button class="btn" id="fast">Nhanh 1.25×</button><button class="btn" id="hide">Che pinyin</button><button class="btn" id="ok">${I("check", 26)} Cả lớp đọc được</button></div>
      <div class="twist">${s.parts.map(([h, p, v], i) => `<button class="tw ${C(i)}" data-i="${i}"><span class="zh">${h}</span><span class="py t">${p}</span><span class="vi">${v}</span></button>`).join("")}
      ${s.cards.map(([h, p, v, big]) => `<div class="ma"><span class="bignum">${big}</span><span class="zh">${h}</span><strong>${p}</strong><b>${v}</b></div>`).join("")}</div>`;
    $$(".tw", b).forEach((c, i) => c.onclick = () => play("tw" + (i + 1), c));
    $("#full", b).onclick = () => play(s.audio);
    $("#slow", b).onclick = () => play(s.audio, null, .75);
    $("#fast", b).onclick = () => play(s.audio, null, 1.25);
    $("#hide", b).onclick = (e) => { e.currentTarget.classList.toggle("on"); $(".twist", b).classList.toggle("hide-py"); };
    $("#ok", b).onclick = (e) => star(s.key, e.currentTarget);
  },

  egg(s) {
    const b = frame(s, "egg", "Phần thưởng", s.hint);
    b.innerHTML = `<div class="videobox"><video src="media/v/caidan.mp4" controls playsinline preload="metadata"></video>
      <div class="tasks">${s.cards.map(([a, v], i) => `<div class="card ${C(i + 1)}"><b class="zh" style="font-size:25px">${a}</b><br>${v}</div>`).join("")}<button class="btn solid" id="vp">${I("egg", 30)} ${s.play}</button></div></div>`;
    const v = $("video", b);
    $("#vp", b).onclick = () => v.play();
    v.onplay = () => { stopAudio(); star(s.key, v); };
  },

  belt(s) {
    const b = frame(s, "gift", "Trò chơi", "Bắt đúng tấm thiệp trước khi gió cuốn đi");
    const keys = Object.keys(W);
    b.innerHTML = `<div class="hud"><span class="box c0">${I("heart", 28)}<span id="hp">3</span></span><div class="order" id="ord">Chuẩn bị…</div><button class="spk" id="hear" aria-label="Nghe lại">${I("sound", 24)}</button><span class="box c3">${I("star", 28)}<span id="sc">0</span></span><span class="box c1">Chuỗi <span id="cb">0</span></span></div>
      <div class="beltzone"><div class="belt"></div><div class="xray">好运来</div><div class="veil"></div></div>
      <div class="row center" style="margin-top:10px"><button class="btn" id="mode">Chế độ: Đọc nghĩa</button><button class="btn" id="pause">Tạm dừng</button><button class="btn" id="re">${I("redo", 22)} Chơi lại</button></div>`;
    const zone = $(".beltzone", b), veil = $(".veil", b);
    let hp, score, combo, target, bags = [], running = false, raf = 0, last = 0, listen = false, timer = 0;
    const hud = () => { $("#hp", b).textContent = hp; $("#sc", b).textContent = score; $("#cb", b).textContent = combo; };
    const wave = () => {
      bags.forEach(x => x.n.remove()); bags = [];
      target = shuffle(keys.filter(k => k !== target))[0];
      const opts = shuffle([target, ...shuffle(keys.filter(k => k !== target)).slice(0, 3)]);
      opts.forEach((k, i) => {
        const n = el(`<button class="bag ${C(i * 2 + score)}">${W[k].h}</button>`);
        const bag = { k, n, x: -120 + i * 250 };
        n.style.left = bag.x + "px"; zone.appendChild(n); bags.push(bag);
        n.onclick = () => hit(bag);
      });
      $("#ord", b).textContent = listen ? "Nghe và bắt đúng tấm thiệp" : `Tìm thiệp: “${W[target].short || W[target].v}”`;
      $("#hear", b).style.visibility = listen ? "visible" : "hidden";
      if (listen) play(clip(W[target].h));
    };
    const miss = () => { hp--; combo = 0; hud(); if (hp <= 0) over(); };
    const hit = (bag) => {
      if (!running) return;
      if (bag.k !== target) { wrong(bag.n); miss(); return; }
      bag.n.classList.add("good"); score++; combo++; hud(); sfx("ok"); react(true); const said = clip(W[target].h); setTimeout(() => play(said), 380);
      $("#ord", b).textContent = `${W[target].h} ${W[target].p}`;
      if (score >= 5) star(s.key, bag.n);
      running = false; cancelAnimationFrame(raf); timer = setTimeout(() => { wave(); start(); }, 1300);
    };
    const step = (t) => {
      if (!running) return;
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      const v = 100 + Math.min(score, 15) * 7;
      bags.forEach(x => { x.x += v * dt; x.n.style.left = x.x + "px"; });
      const tb = bags.find(x => x.k === target);
      if (tb && tb.x > zone.clientWidth - 150) { miss(); if (hp > 0) wave(); }
      if (running) raf = requestAnimationFrame(step);
    };
    const start = () => { running = true; last = performance.now(); raf = requestAnimationFrame(step); };
    const halt = () => { running = false; cancelAnimationFrame(raf); clearTimeout(timer); };
    const over = () => { halt(); veil.style.display = ""; veil.innerHTML = `${gau("khoc", "", "height:160px")}<div>Hết lượt! Bạn bắt đúng ${score} tấm.</div><button class="btn solid">Chơi lại</button>`; $(".btn", veil).onclick = reset; };
    const reset = () => { halt(); $$(".nap", zone).forEach(x => x.remove()); hp = 3; score = combo = 0; hud(); veil.style.display = "none"; wave(); start(); };
    const intro = () => {
      hp = 3; score = combo = 0; hud(); $("#hear", b).style.visibility = "hidden";
      veil.innerHTML = `${gau("kinhram", "", "height:160px")}<div>Thiệp bay theo gió. Bắt đúng tấm có chữ Hán được yêu cầu.<br>Có 3 mạng, bắt đúng 5 tấm là được sao.</div><button class="btn solid">${I("play", 18)} Bắt đầu</button>`;
      $(".btn", veil).onclick = reset;
    };
    $("#re", b).onclick = reset;
    $("#hear", b).onclick = () => play(clip(W[target].h));
    $("#mode", b).onclick = (e) => { listen = !listen; e.currentTarget.textContent = "Chế độ: " + (listen ? "Nghe âm" : "Đọc nghĩa"); halt(); intro(); veil.style.display = ""; bags.forEach(x => x.n.remove()); bags = []; $("#ord", b).textContent = "Chuẩn bị…"; };
    $("#pause", b).onclick = (e) => {
      if (running) { halt(); e.currentTarget.textContent = "Đi tiếp"; zone.appendChild(el(gau("ngap", "nap"))); }
      else if (hp > 0 && bags.length && veil.style.display === "none") { clearTimeout(timer); $$(".nap", zone).forEach(x => x.remove()); if (bags.some(x => x.n.classList.contains("good"))) wave(); start(); e.currentTarget.textContent = "Tạm dừng"; }
    };
    cleanup = halt;
    intro();
  },

  vending(s) {
    const b = frame(s, "ticket", "Vận dụng", "Rút thăm → hai bạn diễn tình huống → xem đáp án mẫu");
    let deck = [], opened = 0;
    b.innerHTML = `<div class="vend"><div class="machine"><div class="screen"><span class="zh">抽签筒</span>Mỗi lá thăm là một tình huống</div><div class="keys">${"<i></i>".repeat(9)}</div><button class="btn" id="buy" style="background:#FFE27A;font-size:24px">${I("ticket", 34)} Rút thăm</button><div class="slotline"></div>${gau("nhaymat", "", "height:140px")}</div>
      <div class="printout"><div style="color:var(--soft)">Bấm “Rút thăm” để mở lá thăm đầu tiên</div></div></div>`;
    const out = $(".printout", b);
    $("#buy", b).onclick = () => {
      stopAudio();
      if (!deck.length) deck = shuffle(s.cards);
      const [q, a] = deck.pop(); sfx("door");
      out.innerHTML = `<div>${q}</div><div class="zh blur">${a}</div><div class="row center"><button class="btn" id="a">${I("eye", 26)} Đáp án mẫu</button><span class="here"></span></div>`;
      out.classList.remove("new"); void out.offsetWidth; out.classList.add("new");
      $("#a", out).onclick = () => { $(".zh", out).classList.add("show"); $(".here", out).innerHTML = spk(a); if (++opened >= 3) star(s.key, out); };
    };
  },

  review(s) {
    const b = frame(s, "book", "Ôn từ", "Nhìn tranh, đọc to, rồi bấm thẻ để nghe");
    const keys = Object.keys(W), pages = Array.from({ length: Math.ceil(keys.length / 12) }, (_, i) => keys.slice(i * 12, i * 12 + 12)), seen = new Set();
    let hidden = false;
    b.innerHTML = `<div class="row center" style="margin-bottom:12px">${pages.map((p, i) => `<button class="btn tabp">Trang ${i + 1} · ${p.length} từ</button>`).join("")}<button class="btn" id="hide">Che chữ để đố</button></div><div class="board2"></div>`;
    const show = (n) => {
      stopAudio();
      $$(".tabp", b).forEach((t, i) => t.classList.toggle("on", i === n));
      $(".board2", b).innerHTML = pages[n].map((k, i) => `<button class="wcard ${C(i)}" data-k="${k}"><img src="${img(W[k].img)}" alt=""><span><span class="zh">${W[k].h}</span><span class="py">${W[k].p}</span><b>${W[k].short || W[k].v}</b></span></button>`).join("");
      $(".board2", b).classList.toggle("hid", hidden);
      $$(".wcard", b).forEach(x => x.onclick = () => { x.classList.add("open"); sayIfAny(W[x.dataset.k].h, x); seen.add(x.dataset.k); if (seen.size === keys.length) star(s.key, x); });
    };
    $$(".tabp", b).forEach((t, i) => t.onclick = () => show(i));
    $("#hide", b).onclick = (e) => { hidden = !hidden; e.currentTarget.classList.toggle("on", hidden); $$(".wcard", b).forEach(x => x.classList.remove("open")); $(".board2", b).classList.toggle("hid", hidden); };
    show(0);
  },

  sents(s) {
    const b = frame(s, "chat", s.reverse ? "Luyện dịch" : "例句", s.reverse ? "Nói bằng tiếng Trung, rồi bấm vào chỗ mờ để kiểm tra" : "Đọc to câu tiếng Trung, rồi bấm vào chỗ mờ để kiểm tra nghĩa");
    b.innerHTML = `<div class="sents ${s.rows.length > 4 ? "tight" : ""} ${s.wide ? "wide" : ""}"><div class="pics">${(s.imgs || [s.img]).map(f => `<img src="${img(f)}" alt="">`).join("")}</div><div class="list">${s.rows.map(([h, v], i) => `<div class="ex ${C(i + s.rows.length)}">${s.reverse ? `<span class="vn">${v}</span><span class="zh sub blur">${h}</span>` : `<span class="zh">${h}</span><span class="sub blur">${v}</span>`}${spk(h)}</div>`).join("")}</div></div>`;
    const seen = new Set();
    $$(".sub", b).forEach((x, i) => x.addEventListener("click", () => { seen.add(i); if (seen.size === s.rows.length) star(s.key, x); }));
  },

  intro(s) {
    const b = frame(s, "chat", "Cùng nói", "Gõ tên thật của hai bạn rồi đóng vai");
    const lines = [["a", "你好！我叫{A}。", "Nǐ hǎo! Wǒ jiào {A}."], ["b", "你好！我叫{B}。", "Nǐ hǎo! Wǒ jiào {B}."], ["a", "很高兴认识你。", "Hěn gāoxìng rènshi nǐ."], ["b", "认识你我也很高兴。", "Rènshi nǐ wǒ yě hěn gāoxìng."]];
    b.innerHTML = `<div class="intro"><div class="who c4"><img src="${img("pair_a.png")}" alt=""><input placeholder="Tên bạn A" aria-label="Tên bạn A" maxlength="14"></div>
      <div class="talk">${lines.map(([w, h], i) => `<div class="say2 ${w} ${C(i + 1)}"><span class="zh" data-i="${i}"></span><span class="py" data-p="${i}"></span>${spk(h)}</div>`).join("")}
      <div class="row center"><button class="btn solid" id="done">${I("check", 26)} Đã nói xong</button><button class="btn" id="hp">Che pinyin</button></div></div>
      <div class="who c1"><img src="${img("pair_b.png")}" alt=""><input placeholder="Tên bạn B" aria-label="Tên bạn B" maxlength="14"></div></div>`;
    const inp = $$("input", b);
    const draw = () => {
      const A = inp[0].value.trim() || "XX", B = inp[1].value.trim() || "XXX";
      lines.forEach(([, h, p], i) => {
        $(`[data-i="${i}"]`, b).textContent = h.replace("{A}", A).replace("{B}", B);
        $(`[data-p="${i}"]`, b).textContent = p.replace("{A}", A).replace("{B}", B);
      });
    };
    inp.forEach(e => e.oninput = draw); draw();
    $("#done", b).onclick = (e) => star(s.key, e.currentTarget);
    $("#hp", b).onclick = (e) => { e.currentTarget.classList.toggle("on"); $(".talk", b).classList.toggle("nop"); };
  },

  group(s) {
    const b = frame(s, "chat", "Cùng nói", "Điền thông tin, đọc to cả đoạn, rồi mời một nhóm lên trình bày");
    b.innerHTML = `<div class="group"><div class="form card c2">${s.fields.map(([k, label, ph]) => `<label>${label}<input data-k="${k}" maxlength="16" placeholder="${ph || ""}"></label>`).join("")}</div>
      <div class="out"><img class="grpimg" src="${img(s.img)}" alt=""><div class="card c4"><b>Ví dụ</b><br><span class="zh" style="font-size:28px">${s.example}</span></div>
      <div class="card c0 mine zh"></div><div class="row center"><button class="btn solid" id="done">${I("check", 26)} Nhóm đã trình bày</button></div></div></div>`;
    const draw = () => { $(".mine", b).textContent = s.fields.reduce((t, [k]) => t.split("{" + k + "}").join($(`[data-k="${k}"]`, b).value.trim() || "___"), s.template); };
    $$("input", b).forEach(e => e.oninput = draw);
    $("#done", b).onclick = (e) => star(s.key, e.currentTarget);
    draw();
  },

  summary(s) {
    const b = frame(s, "check", "Tự đánh giá", "我理解并会用 · Em hiểu và em dùng được chưa?");
    b.innerHTML = `<div class="summary">${s.rows.map(([k, ex], i) => `<div class="srow ${C(i)}"><b>${k}</b><span class="zh">${ex}</span><button class="btn" aria-pressed="false">Hiểu</button><button class="btn" aria-pressed="false">Dùng được</button></div>`).join("")}</div>`;
    $$(".srow .btn", b).forEach(x => x.onclick = () => {
      const on = x.classList.toggle("on"); x.setAttribute("aria-pressed", on);
      if ($$(".srow .btn.on", b).length >= s.rows.length) star(s.key, x);
    });
  },

  /* mỗi từ mới hai slide: (1) viết & nhớ, (2) câu ví dụ & từ liên quan */
  tu(s) {
    const { b, chars, d } = wordFrame(s, "brush", "Từ mới", "Xem nét → ghép chữ → cách nhớ", true);
    const seen = new Set();
    wordTabs(b, chars, (c, idx) => {
      const h = window.CHARS[c], box = $(".tu", b), names = h.names || [], n = h.n || names.length;
      const cells = h.st ? Array.from({ length: h.n }, (_, i) => `<span class="no"><i class="cell" style="background-image:url(media/st/${h.u}.png);background-size:${h.n * 100}% 100%;background-position:${h.n > 1 ? i / (h.n - 1) * 100 : 0}% 0"></i><small><em>${i + 1}</em> ${names[i] || ""}</small></span>`).join("")
        : names.map((k, i) => `<span class="no txt"><small><em>${i + 1}</em> ${k}</small></span>`).join("");
      box.className = "tu";
      box.innerHTML = `<div class="col a">
          <div class="glass">${h.gif ? `<video src="media/gif/${h.u}.mp4" poster="media/gif/${h.u}.jpg" muted playsinline autoplay></video>` : `<div class="zh glyph">${c}</div>`}</div>
          <div class="row center">${h.gif ? `<button class="btn" id="again">Xem lại nét</button>` : ""}<button class="btn" id="trace">Tự tô</button></div>
          <div class="cname"><span class="zh">${c}</span><span><b>${h.py}</b> · ${h.hv}<br>${h.mean}</span></div>
          ${h.kind ? `<span class="kind c3">Lục thư: ${h.kind}</span>` : ""}
        </div>
        <div class="col m">
          <div class="coupler">${h.parts.map(([p, m], i) => `<span class="wg ${C(i + idx)}"><span class="zh">${p}</span><small>${m}</small></span>`).join("")}<span class="wg res"><span class="zh">${c}</span><small>${h.hv}</small></span></div>
          <div class="row center"><button class="btn" id="merge">${I("link", 24)} Ghép chữ</button></div>
          <div class="strokes card c4 ${n > 8 ? "tight" : ""}"><b>${c} · ${n} nét, viết theo thứ tự</b><div>${cells}</div></div>
        </div>
        <div class="col z memo2 card c3"><div class="pic"><img src="${img(d.main)}" alt="Minh hoạ"></div>${d.memo ? `<p><b>Cách nhớ:</b> ${d.memo}</p>` : ""}${d.tip ? `<p class="usage c1">${d.tip}</p>` : ""}</div>`;
      writingPad(box, c);
      $("#merge", box).onclick = () => $(".coupler", box).classList.toggle("merged");
      seen.add(c); if (seen.size === chars.length) setTimeout(() => star("tu_" + s.word, $(".whead", b)), 300);
    });
  },

  vd(s) {
    const { b, d, w } = wordFrame(s, "chat", "Ví dụ", "Đọc to từng câu · bấm thẻ để che nghĩa và tự dịch", false);
    const box = $(".tu", b), n = d.ex.length;
    const rel = d.rel.length ? `<div class="rel2 card c1"><h3>Từ vựng liên quan · ${w.h}</h3><div class="list ${d.rel.length > 6 ? "two" : ""}">${d.rel.map(([h, p, v, f]) => `<div class="r">${f ? `<img src="${img(f)}" alt="">` : "<span></span>"}<span class="zh">${h}</span><span class="txt"><span class="py">${p}</span><span>${v}</span></span></div>`).join("")}</div></div>` : "";
    box.className = "tu vdp" + (rel ? (n ? "" : " relonly") : " exonly");
    box.innerHTML = rel + (n ? `<div class="exwrap n${Math.min(n, 4)}">${d.ex.map(([h, p, v, f], i) => `<button class="excard ${C(i)}"><span class="pic"><img src="${img(f || d.main)}" alt=""></span><span class="tx"><span class="zh">${h}</span><span class="py">${p}</span><span class="vi">${v}</span></span></button>`).join("")}</div>` : "");
    $$(".excard", box).forEach(x => x.onclick = () => x.classList.toggle("hidvi"));
    setTimeout(() => { if (b.isConnected) star("vd_" + s.word, $(".whead", b)); }, 2500);
  },

  finale(s) {
    const b = frame(s, "flag", "Ga cuối", `到站了 · Đã đi hết ${L.metro.name}!`);
    b.innerHTML = `<div class="finale"><div class="l"><h2 class="zh">下课！</h2><div class="card c3" style="font-size:40px;font-weight:900;display:flex;gap:12px;align-items:center">${I("star", 50)} ${save.stars.length} sao</div>
      ${gau("anmung")}
      <button class="btn" id="reset">${I("redo", 24)} Đi lại từ đầu</button></div>
      <div class="r">${snake()}${netRow()}</div></div>`;
    $("#reset", b).onclick = () => { save = { i: 0, stars: [] }; persist(); drawStars(); go(0); };
    for (let i = 0; i < 60; i++) {
      const c = el(`<i class="confetti c${i % 6}" style="left:${Math.random() * 1600}px;filter:saturate(2);animation-duration:${2.4 + Math.random() * 2}s;animation-delay:${Math.random()}s"></i>`);
      $("#stage").appendChild(c); setTimeout(() => c.remove(), 6000);
    }
    setTimeout(() => sfx("win"), 300);
  },

  bye(s) {
    $("#slide").innerHTML = `<div class="coverbg"></div><div class="cover"><div class="board"><div class="zh" style="font-size:100px">同学们，<br>再见！</div></div>
      <img class="bk" src="${img("book.png")}" alt="新HSK教程1">${gau("cuichao")}
      ${clip("同学们再见") ? `<button class="btn solid">${I("sound", 26)} Nghe lời chào</button>` : ""}</div>`;
    const bb = $("#slide .btn"); if (bb) bb.onclick = (e) => play(clip("同学们再见"), e.currentTarget);
  }
};

/* ---------- toa tàu: cửa sổ hai bên, tay vịn, cảnh Bắc Kinh chạy qua ---------- */
function drawCar() {
  const skyline = (x) => `<g transform="translate(${x} 0)">
    <path d="M0 640 q80 -70 170 0 t170 0 t170 0 t170 0 V900 H0z" fill="#BFE6C8"/>
    <rect x="20" y="520" width="40" height="150" rx="8" fill="#B9A9E8"/><path d="M90 670V470l22 -34 22 34v200z" fill="#9FC7F2"/>
    <g transform="translate(170 520)"><path d="M50 0l8 20h-16z" fill="#F4B63F"/><path d="M10 52Q50 10 90 52zM0 90Q50 46 100 90zM-8 128Q50 80 108 128z" fill="#6C8EE0"/><path d="M20 52h60v24H20zM12 90h76v24H12zM4 128h92v26H4z" fill="#F29A9A"/></g>
    <path d="M320 670V540l50-30v40l40-22v142z" fill="#FFC9A8"/><rect x="430" y="480" width="34" height="190" rx="16" fill="#D5B8F0"/>
    <circle cx="500" cy="610" r="34" fill="#9ED9B0"/><rect x="495" y="620" width="10" height="50" fill="#8C6F60"/></g>`;
  const windowSide = (x, id) => `<clipPath id="${id}"><rect x="${x}" y="176" width="42" height="560" rx="21"/></clipPath>
    <rect x="${x - 6}" y="170" width="54" height="572" rx="27" fill="#fff"/>
    <g clip-path="url(#${id})"><rect x="${x}" y="176" width="42" height="560" fill="#CDEBFF"/><ellipse cx="${x + 20}" cy="260" rx="40" ry="18" fill="#fff"/><g transform="translate(${x} 20)"><g class="city">${skyline(0)}${skyline(600)}${skyline(1200)}</g></g></g>`;
  const strap = (x, c, d) => `<g class="sway" style="animation-delay:${d}s"><path d="M${x} 108v18" stroke="#8B7FB5" stroke-width="7"/><path d="M${x - 15} 146L${x} 124l15 22z" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/></g>`;
  const colors = ["#FF9EBB", "#7FD6C2", "#FFD56B", "#B7A4F5"];
  $("#car").innerHTML = `<svg width="1600" height="900" viewBox="0 0 1600 900">
    <rect x="0" y="104" width="1600" height="9" rx="4" fill="#C9C0E6"/>
    ${[60, 190, 330, 1270, 1410, 1540].map((x, i) => strap(x, colors[i % 4], -i * .4)).join("")}
    ${[520, 660, 800, 940, 1080].map((x, i) => strap(x, colors[(i + 2) % 4], -i * .55)).join("")}
    ${windowSide(8, "winL")}${windowSide(1550, "winR")}
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${12 + i * 132}" y="800" width="122" height="60" rx="26" fill="${colors[i % 4]}"/>`).join("")}</svg>`;
}

/* ---------- điều hướng ---------- */
/* 15 bài = 15 tuyến */
function netRow() {
  return `<div class="netrow"><b>HSK1</b>${L.network.map((c, i) => `<span class="${String(i + 1) === L.metro.badge ? "on" : ""}" style="--c:${c}" title="Bài ${i + 1} · ${i + 1}号线">${i + 1}</span>`).join("")}<small>15 bài = 15 tuyến</small></div>`;
}
const firstAt = (n) => L.slides.findIndex(x => x.n === n);
/* bản đồ cả tuyến, uốn 4 hàng, mỗi hàng 9 ga */
function snake() {
  const N = L.metro.stations.length, per = L.metro.loop ? Math.ceil(N / 2) : N <= 10 ? N : 9, rows = Math.ceil(N / per);
  const gap = L.metro.loop ? 170 : 100, W0 = per * 100;
  const cell = (n) => { const r = n / per | 0, c = n % per; return [(r % 2 ? per - 1 - c : c) * 100 + 50, r * gap + 32]; };
  const pts = L.metro.stations.map((_, n) => cell(n));
  const bend = (a, x, y) => { const d = x > W0 / 2 ? 60 : -60; return `C${a[0] + d} ${a[1]} ${x + d} ${y} ${x} ${y}`; };
  let path = pts.map(([x, y], n) => n === 0 ? `M${x} ${y}` : pts[n - 1][1] === y ? `L${x} ${y}` : bend(pts[n - 1], x, y)).join("");
  if (L.metro.loop) path += bend(pts[N - 1], pts[0][0], pts[0][1]);
  const here = L.slides[cur].n;
  return `<svg class="snake" viewBox="-30 0 ${W0 + 60} ${(rows - 1) * gap + 92}"><path d="${path}" fill="none" stroke="${L.metro.color}" stroke-width="10" stroke-linecap="round"/>
    ${L.metro.loop ? `<text x="${W0 / 2}" y="${gap / 2 + 52}" text-anchor="middle" font-size="26" font-family="KaiW,serif" fill="${L.metro.color}">${L.metro.name} · 环线</text>` : ""}
    ${L.metro.stations.map(([zh], n) => { const [x, y] = pts[n], at = firstAt(n), sl = L.slides[at], c = L.lines[sl.line].color, label = sl.type === "section" ? L.slides[at + 1] : sl;
      return `<g data-go="${at}" class="st" tabindex="0" role="button" aria-label="${zh}"><rect x="${x - 48}" y="${y - 18}" width="96" height="72" fill="transparent"/>
        <circle cx="${x}" cy="${y}" r="${n === here ? 17 : 12}" fill="${n === here ? "#FFE27A" : n < here ? c : "#fff"}" stroke="${c}" stroke-width="6"/>
        <text x="${x}" y="${y + 34}" text-anchor="middle" font-size="${zh.length > 4 ? 13 : 16}" font-family="KaiW,serif" fill="#43355E">${zh}</text>
        <text x="${x}" y="${y + 50}" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">${label.title.split(" · ")[0]}</text></g>`; }).join("")}</svg>`;
}
/* bảng LED trong toa: hiện 9 ga quanh ga hiện tại */
const WIN = 9;
let drawnFrom = -1;
function drawRoute(s) {
  const m = L.metro, sec = L.lines[s.line], N = m.stations.length;
  const from = Math.max(0, Math.min(N - WIN, s.n - 4)), at = s.n - from;
  const stage = $("#stage");
  stage.style.setProperty("--line", sec.color); stage.style.setProperty("--metro", m.color);
  sec.wall.forEach((c, i) => stage.style.setProperty("--w" + (i + 1), c));
  $("#badge").textContent = m.badge;
  $("#lname").innerHTML = `<b>${m.name}</b><span>第 ${s.n + 1}/${N} 站</span><span>${s.py}</span>`;
  const x = (i) => `calc(70px + (100% - 140px) * ${i / Math.max(1, WIN - 1)})`;
  const route = $("#route");
  if (drawnFrom !== from) {
    drawnFrom = from;
    route.innerHTML = `${from > 0 ? '<em class="more l">‹‹</em>' : ""}${from + WIN < N ? '<em class="more r">››</em>' : ""}<div class="rail"><div class="done"></div></div>
      ${m.stations.slice(from, from + WIN).map(([zh], i) => `<button class="stn" style="left:${x(i)}" data-go="${firstAt(from + i)}" title="${zh}"><i>${zh}</i></button>`).join("")}
      <svg id="train" viewBox="0 0 46 24" style="left:${x(at)}"><path d="M1 8q0-7 8-7h24q10 2 12 13v3q0 3-3 3H4q-3 0-3-3z" fill="${m.color}" stroke="#fff" stroke-width="2"/><rect x="6" y="5" width="8" height="7" rx="2" fill="#fff"/><rect x="18" y="5" width="8" height="7" rx="2" fill="#fff"/><path d="M30 5h5q5 2 6 7H30z" fill="#fff"/><circle cx="12" cy="20" r="3.500" fill="#fff"/><circle cx="34" cy="20" r="3.500" fill="#fff"/></svg>
      <div class="whole"><div></div></div>`;
    void route.offsetWidth;
  }
  $$(".stn", route).forEach((d, i) => { d.classList.toggle("past", i < at); d.classList.toggle("now", i === at); });
  $("#train").style.left = x(at);
  $(".done", route).style.width = at / Math.max(1, WIN - 1) * 100 + "%";
  $(".whole div", route).style.width = (s.n + 1) / N * 100 + "%";
}
function go(i, quiet) {
  i = Math.max(0, Math.min(L.slides.length - 1, i));
  const back = i < cur;
  if (cleanup) { cleanup(); cleanup = null; }
  stopAudio(); $$("#slide video").forEach(v => { v.onpause = v.onplay = v.onended = null; v.pause(); });
  $$(".confetti, .react, .zoom").forEach(c => c.remove());
  cur = i; save.i = i; persist();
  const s = L.slides[i], box = $("#slide");
  drawRoute(s);
  box.className = "";
  R[s.type](s);
  void box.offsetWidth; if (!quiet) box.className = back ? "back" : "in";
  $("#count").textContent = `${i + 1} / ${L.slides.length}`;
  $("#prevBtn").disabled = !i; $("#nextBtn").disabled = i === L.slides.length - 1;
  history.replaceState(null, "", "#" + (i + 1));
}
window.goSlide = go;

function drawMap() {
  $("#map .lines").innerHTML = snake() + netRow();
}
function fit() {
  const k = Math.min(innerWidth / 1600, innerHeight / 900);
  $("#stage").style.transform = `translate(-50%,-50%) scale(${k})`;
}
document.addEventListener("click", (e) => {
  const sp = e.target.closest("[data-clip]"); if (sp) play(sp.dataset.clip, sp);
}, true);
document.addEventListener("click", (e) => {
  const bl = e.target.closest(".blur"); if (bl) bl.classList.add("show");
  const g = e.target.closest("[data-go]"); if (g) { $("#map").hidden = true; go(+g.dataset.go); }
});
$("#prevBtn").innerHTML = I("left", 28); $("#nextBtn").innerHTML = I("right", 28); $("#fsBtn").innerHTML = I("expand", 26); 
$("#mapBtn").innerHTML = `${I("map", 32)}<span>Bản đồ</span>`;
$("#prevBtn").onclick = () => go(cur - 1);
$("#nextBtn").onclick = () => go(cur + 1);
$("#mapBtn").onclick = () => { drawMap(); $("#map").hidden = false; };
$("#mapClose").onclick = () => $("#map").hidden = true;
$("#fsBtn").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
const sfxIcon = () => { $("#sfxBtn").innerHTML = I(sfxOn ? "speaker" : "mute", 30); };
$("#sfxBtn").onclick = () => { sfxOn = !sfxOn; try { localStorage.setItem("sfx", sfxOn ? "on" : "off"); } catch (e) {} sfxIcon(); sfx("ok"); };
sfxIcon();
$("#contact").innerHTML = `<a class="hub" href="../index.html" title="Về bản đồ 15 tuyến">${I("map", 24)}15 TUYẾN</a><span><b>TIẾNG TRUNG CÔ MẪN NHI</b></span><span>${I("phone", 26)}0822744351</span><span>${I("fb", 26)}Nguyễn Thị Hải Linh</span>`;
/* tiếng "tách" khi bấm nút; không đè lên tiếng đúng/sai hay tiếng đọc */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, [role=button], .blur, .bubble");
  if (!t || t.closest("[data-clip], .bubble, .pa, .tw, #sfxBtn")) return;
  const page = t.matches("#prevBtn, #nextBtn");
  const since = performance.now();
  setTimeout(() => { if (lastSfx < since - 5) sfx(page ? "page" : "tap"); }, 0);
}, true);
document.addEventListener("keydown", (e) => {
  if (/INPUT|VIDEO|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === "Escape") { $("#map").hidden = true; return; }
  if (!$("#map").hidden) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); sfx("page"); go(cur + 1); }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); sfx("page"); go(cur - 1); }
});
/* ================= GIAO DIỆN "SỔ TAY HOA ĐÀO" (chèn vào trong app.js) ================= */
const SEC = ["air", "l1", "l2", "l3", "l4"];
const secFirst = (k) => L.slides.findIndex(x => x.line === k);

drawCar = function () { $("#car").innerHTML = ""; };
drawRoute = function (s) {
  const sec = L.lines[s.line], stage = $("#stage");
  stage.style.setProperty("--line", sec.color); stage.style.setProperty("--metro", sec.color);
  sec.wall.forEach((c, i) => stage.style.setProperty("--w" + (i + 1), c));
  $("#badge").textContent = "第1课";
  $("#lname").innerHTML = `<b class="zh">${L.title}</b><span>${L.titleVi}</span>`;
  $("#route").innerHTML = SEC.map((k, i) => {
    const x = L.lines[k], mine = L.slides.map((t, n) => [t, n]).filter(([t]) => t.line === k), now = k === s.line;
    const done = now ? (mine.findIndex(([, n]) => n === cur) + 1) / mine.length : SEC.indexOf(s.line) > i ? 1 : 0;
    return `<button class="tape ${C(i)} ${now ? "now" : ""}" data-go="${mine[0][1]}"><b><span class="zh">${x.zh}</span> ${x.part}</b><i><u style="width:${done * 100}%"></u></i></button>`;
  }).join("");
};
drawMap = function () {
  $("#map .lines").innerHTML = SEC.map((k, i) => `<div class="msec ${C(i)}"><h3><span class="zh">${L.lines[k].zh}</span> ${L.lines[k].part}</h3><div>${L.slides.map((t, n) => t.line !== k || t.type === "section" ? "" : `<button data-go="${n}" class="${n === cur ? "now" : ""}"><b>${n + 1}</b><span>${t.title}</span></button>`).join("")}</div></div>`).join("");
};

/* khung bài cao theo màn hình: thanh dưới luôn sát đáy */
fit = function () {
  const k = Math.min(innerWidth / 1600, innerHeight / 900), stage = $("#stage");
  stage.style.height = Math.min(1100, Math.max(900, innerHeight / k)) + "px";
  stage.style.transform = `translate(-50%,-50%) scale(${k})`;
};
document.addEventListener("fullscreenchange", () => setTimeout(() => fit(), 300));

$("#contact").innerHTML = ``;
$("#mapBtn").innerHTML = `${I("book", 30)}<span>Mục lục</span>`;

/* âm lượng cho mọi file nghe */
(() => {
  let vol = 100;
  try { const v = localStorage.getItem("hoadaovol"); if (v !== null && !isNaN(+v)) vol = Math.max(0, Math.min(100, +v)); } catch (e) {}
  let current = null;
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (this.tagName === "AUDIO") { current = this; this.volume = vol / 100; } return orig.apply(this, arguments); };
  const box = el(`<span class="vol"><b>Âm lượng</b><button id="volDown" aria-label="Giảm âm lượng">−</button><input id="volBar" type="range" min="0" max="100" step="5" aria-label="Âm lượng file nghe"><button id="volUp" aria-label="Tăng âm lượng">+</button><i id="volNum"></i></span>`);
  $("#floor").insertBefore(box, $("#nav"));
  const bar = $("#volBar", box), num = $("#volNum", box);
  const set = (v) => {
    vol = Math.max(0, Math.min(100, v)); bar.value = vol; num.textContent = vol + "%";
    if (current) current.volume = vol / 100;
    try { localStorage.setItem("hoadaovol", vol); } catch (e) {}
  };
  $("#volDown", box).onclick = () => set(vol - 10);
  $("#volUp", box).onclick = () => set(vol + 10);
  bar.oninput = () => set(+bar.value);
  bar.onkeydown = (e) => e.stopPropagation();
  set(vol);
})();
document.addEventListener("paste", (e) => {
  if (!e.target.closest || !e.target.closest(".wtext")) return;
  e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});

const twisterBase = R.twister, vdBase = R.vd;
Object.assign(R, {
  cover(s) {
    $("#slide").innerHTML = `<div class="cv">
      <div class="polar a"><img src="media/img/s_nimenhao.jpg" alt=""><span class="zh">你们好！</span></div>
      <div class="polar b"><img src="media/img/scene2.jpg" alt=""><span class="zh">大家好！</span></div>
      <div class="ttl"><em>HSK 1 · 第一课 · Bài 1</em><h1 class="zh">${L.title}</h1><p>${L.titlePy}</p><p class="v">${L.titleVi}</p>
        <button class="btn solid">${I("flower", 32)} Vào bài học</button></div>
      <img class="who" src="${img("p_teacher.svg")}" alt="Cô giáo"></div>`;
    $("#slide .btn").onclick = () => go(cur + 1);
  },

  ticket(s) {
    const b = frame(s, "book", "Mục lục", "Bấm một dòng để đến thẳng phần đó");
    const at = [L.slides.findIndex(x => x.type === "unlock"), secFirst("l1"), secFirst("l2"), secFirst("l3"), secFirst("l4")];
    b.innerHTML = `<div class="goals"><div class="list">${L.goals.map((g, i) => `<button class="goal ${C(i)}" data-go="${at[i]}"><b>${i + 1}</b><span>${g}</span></button>`).join("")}</div><img src="${img("p_teacher.svg")}" alt=""></div>`;
  },

  section(s) {
    const sec = L.lines[s.line], i = SEC.indexOf(s.line), box = $("#slide");
    const pics = { l1: ["s_nihao.jpg", "w_nihao.jpg"], l2: ["scene2.jpg", "s_nimenhao.jpg"], l3: ["w_xie1.jpg", "w_zaijian.jpg"], l4: ["tw_pic.jpg", "trio_b.jpg"] }[s.line];
    box.innerHTML = `<div class="chap">
      <div class="polar a"><img src="media/img/${pics[0]}" alt=""></div><div class="polar b"><img src="media/img/${pics[1]}" alt=""></div>
      <div class="mid"><span class="num zh">${sec.no}</span><h2 class="zh">${sec.zh}</h2><p>${sec.part}</p><button class="btn solid">Lật trang ${I("right", 20)}</button></div></div>`;
    $(".chap .btn", box).onclick = () => go(cur + 1);
    setTimeout(() => sfx("door"), 300);
  },

  unlock(s) {
    const b = frame(s, "heart", "Làm quen", "Bấm AI小语 và 王一飞 để xem giới thiệu · các bạn khác 待解锁");
    b.innerHTML = `<div class="unlock"><div class="faces">${s.who.map((k, i) => { const p = L.people[k], open = s.open.includes(k); return `<button class="face2 ${open ? "" : "lock"}" data-k="${k}"><span class="ring ${C(i)}"><img src="${img(p.img)}" alt=""></span>${open ? `<b class="zh">${p.h}</b><span class="py">${p.p}</span>` : ""}<u>待解锁</u></button>`; }).join("")}</div><div class="bio"></div></div>`;
    const bio = $(".bio", b), seen = new Set();
    const show = (k) => { const p = L.people[k]; bio.innerHTML = `<img src="${img(p.img)}" alt=""><div><span class="zh">${p.h}</span> <span class="py">${p.p}</span><p>${p.v}</p></div>`; };
    $$(".face2", b).forEach(x => x.onclick = () => {
      if (x.classList.contains("lock")) { wrong(x); return; }
      $$(".face2", b).forEach(y => y.classList.toggle("sel", y === x));
      show(x.dataset.k); seen.add(x.dataset.k); if (seen.size === s.open.length) star("unlock", x);
    });
    show(s.open[0]);
  },

  room(s) {
    const b = frame(s, "chat", "Trong lớp", "Đọc to · bấm thẻ để che chữ rồi tự nói lại");
    const same = s.cards.every(c => c[0] === s.cards[0][0]);
    const card = ([f, zh, py, vi], i) => `<button class="rcard ${C(i)}">${same ? "" : `<img src="${img(f)}" alt="">`}<span class="py">${py}</span><span class="zh">${zh}</span><span class="vi">${vi}</span></button>`;
    b.innerHTML = same ? `<div class="room hero"><img src="${img(s.cards[0][0])}" alt=""><div>${s.cards.map(card).join("")}</div></div>`
      : `<div class="room n${s.cards.length}">${s.cards.map(card).join("")}</div>`;
    const seen = new Set();
    $$(".rcard", b).forEach((x, i) => x.onclick = () => { x.classList.toggle("hid"); seen.add(i); if (seen.size === s.cards.length) star("room" + cur, x); });
  },

  big(s) {
    const b = frame(s, "eye", "Tình huống", s.tall ? "Nhìn từng khung, đoán nhân vật đang nói gì" : "Quan sát tranh, nói thử rồi nghe mẫu");
    b.innerHTML = `<div class="bigp">${s.tall ? [1, 2, 3, 4].map(i => `<img class="q" src="media/img/comic${i}.jpg" alt="Khung ${i}">`).join("") : `<img src="${img(s.img)}" alt="">`}${s.say && clip(s.say) ? `<button class="btn solid say">${I("sound", 26)} Nghe</button>` : ""}</div>`;
    const bt = $(".say", b);
    if (bt) bt.onclick = () => play(clip(s.say), bt);
  },

  trio(s) {
    const b = frame(s, "eye", "Chọn lời chào", "Nhìn xem trước mặt là ai rồi chọn lời chào đúng");
    let i = 0; const got = new Set();
    const show = () => {
      stopAudio();
      const [f, ans, why] = s.rounds[i];
      b.innerHTML = `${pager(s.rounds.length, i, got)}<div class="trio"><img src="${img(f)}" alt="Tranh ${i + 1}"><div class="answers">${s.opts.map((o, k) => `<button class="opt ${C(k + i)}" data-o="${o}"><span class="k">${"ABC"[k]}</span><span class="zh">${o}</span></button>`).join("")}<div class="why"></div></div></div>${footNav(i, s.rounds.length, got)}`;
      $$(".opt", b).forEach(o => o.onclick = () => {
        if (o.dataset.o === ans) {
          right(o); got.add(i); $$(".dots span", b)[i].className = "ok"; $(".why", b).textContent = "Đúng rồi! " + why; $(".foot b", b).textContent = `Đúng ${got.size}/${s.rounds.length}`;
          sayIfAny(ans, o); if (got.size === s.rounds.length) star(s.key, o);
        } else { wrong(o); $(".why", b).textContent = "Chưa đúng, nhìn kỹ lại tranh nhé."; }
      });
      $("#prev", b).onclick = () => { i--; show(); };
      $("#next", b).onclick = () => { i++; show(); };
    };
    show();
  },

  tones(s) {
    const b = frame(s, "music", "Thanh điệu", "Nghe file của PPT, đọc theo · bấm thẻ để đánh dấu");
    b.innerHTML = `<div class="row center"><button class="btn solid" id="p">${I("play", 18)} Nghe file thanh điệu</button><button class="btn" id="stop">Dừng</button></div>
      <div class="tones">${s.rows.map(([no, py, zh, vi, f], i) => `<button class="tcol ${C(i)}"><b class="zh">${no}</b><span class="mark">${py}</span><img src="${img(f)}" alt=""><span class="zh h">${zh}</span><span class="vi">${vi}</span></button>`).join("")}</div>`;
    const seen = new Set();
    $$(".tcol", b).forEach((x, i) => x.onclick = () => { x.classList.toggle("sel"); seen.add(i); if (seen.size === 4) star(s.key, x); });
    $("#p", b).onclick = (e) => play(s.audio, e.currentTarget);
    $("#stop", b).onclick = () => stopAudio();
  },

  pinyin(s) {
    const b = frame(s, "egg", "彩蛋", "Bấm từng nhãn để xem đâu là thanh điệu, phiên âm, chữ Hán");
    const items = [["tone", "声调", "shēngdiào", "thanh điệu"], ["py", "拼音", "pīnyīn", "phiên âm"], ["han", "汉字", "Hànzì", "chữ Hán"]];
    b.innerHTML = `<div class="zhongguo"><div class="big"><div class="pys"><span>zh<em>ō</em>ng</span><span>gu<em>ó</em></span></div><div class="hans"><span class="zh">中</span><span class="zh">国</span></div></div>
      <div class="tags">${items.map(([k, zh, py, vi], i) => `<button class="lab ${C(i)}" data-k="${k}"><span class="py">${py}</span><span class="zh">${zh}</span><b>${vi}</b></button>`).join("")}</div></div>`;
    const big = $(".big", b), seen = new Set();
    $$(".lab", b).forEach(x => x.onclick = () => {
      big.className = "big hi-" + x.dataset.k; $$(".lab", b).forEach(y => y.classList.toggle("sel", y === x));
      sfx("tap"); seen.add(x.dataset.k); if (seen.size === 3) star(s.key, x);
    });
  },

  tu(s) {
    const { b, chars } = wordFrame(s, "brush", "Từ mới", "Xem nét → nối toa → cách nhớ → ghi thêm lên bảng", true);
    const seen = new Set();
    wordTabs(b, chars, (c, idx) => {
      const h = window.CHARS[c], box = $(".tu", b);
      box.className = "tu ppt";
      box.innerHTML = `<div class="col a">
          <div class="glass"><video src="media/gif/${h.u}.mp4" poster="media/gif/${h.u}.jpg" muted playsinline autoplay></video></div>
          <div class="row center"><button class="btn" id="again">Xem lại nét</button><button class="btn" id="trace">Tự tô</button></div>
          <div class="cname"><span class="zh">${c}</span><span><b>${h.py}</b><br>${h.mean}</span></div></div>
        <div class="col m">
          <div class="coupler">${h.parts.map(([p, m], i) => `<span class="wg ${C(i + idx)}"><span class="zh">${p}</span><small>${m}</small></span>`).join("")}<span class="wg res"><span class="zh">${c}</span><small>${h.mean}</small></span></div>
          <div class="row center"><button class="btn" id="merge">${I("link", 24)} Nối toa</button></div>
          <div class="strokes"></div></div>
        <div class="col z memo2 card c3"><div class="pic"><img src="media/img/${h.pic}" alt="Minh hoạ"></div><p><b>Cách nhớ:</b> ${h.memo}</p></div>`;
      writingPad(box, c);
      $("#merge", box).onclick = () => { $(".coupler", box).classList.toggle("merged"); sfx("flip"); };
      seen.add(c); if (seen.size === chars.length) setTimeout(() => star("tu_" + s.word, $(".whead", b)), 300);
    });
  },

  /* rút thăm kiểu xin quẻ */
  vending(s) {
    const b = frame(s, "gift", "抽签 · Xin quẻ", "Lắc ống → rút một quẻ → hai bạn diễn → giải quẻ");
    const NUM = "一二三四五六七八九十", LUCK = ["上上签", "上签", "中吉签", "大吉签"];
    const sticks = Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 5.2, len = 250 + (i * 47) % 60; return `<g transform="rotate(${a} 180 330)"><rect x="172" y="${330 - len}" width="16" height="${len}" rx="5" fill="#F4D9A6" stroke="#9C6B3F" stroke-width="2.5"/><rect x="172" y="${330 - len}" width="16" height="30" rx="5" fill="#D9475F"/></g>`; }).join("");
    b.innerHTML = `<div class="qian">
      <div class="tong"><div class="shaker"><svg viewBox="0 0 360 520" width="100%" height="100%">${sticks}
          <path d="M92 250h176l-14 222q-74 30-148 0z" fill="#C6495F" stroke="#7A2F40" stroke-width="5"/>
          <path d="M112 262l8 220M148 266l3 224M212 266l-3 224M248 262l-8 220" stroke="#A93A50" stroke-width="4"/>
          <ellipse cx="180" cy="250" rx="88" ry="22" fill="#8E3348" stroke="#7A2F40" stroke-width="5"/>
          <path d="M92 252q88 40 176 0l-2 26q-86 38-172 0zM104 440q76 34 152 0l-2 24q-74 32-148 0z" fill="#E8B04B" stroke="#7A2F40" stroke-width="3"/>
          <circle cx="180" cy="364" r="52" fill="#FFF2D8" stroke="#E8B04B" stroke-width="7"/><text x="180" y="388" text-anchor="middle" font-size="68" font-family="KaiW,STKaiti,serif" fill="#9B2C43">签</text>
          <path d="M70 496h220" stroke="#C98A98" stroke-width="10" stroke-linecap="round" opacity=".4"/></svg></div>
        <div class="lot" hidden><span></span></div>
        <button class="btn solid" id="buy">${I("flower", 30)} Lắc ống thăm</button></div>
      <div class="scroll"><i class="rod"></i><div class="paper"><div class="wait"><b class="zh">心诚则灵</b>Bấm “Lắc ống thăm” để xin quẻ đầu tiên</div></div><i class="rod"></i></div></div>`;
    let deck = [], opened = 0, no = 0, busy = false, timers = [];
    const paper = $(".paper", b), shaker = $(".shaker", b), lot = $(".lot", b);
    cleanup = () => timers.forEach(clearTimeout);
    $("#buy", b).onclick = () => {
      if (busy) return;
      busy = true; stopAudio();
      if (!deck.length) deck = shuffle(s.cards.map((c, i) => [c, i]));
      const [[q, a], k] = deck.pop(), luck = LUCK[no++ % LUCK.length], num = `第${NUM[k % 10]}签`;
      lot.hidden = true; shaker.classList.add("on");
      for (let i = 0; i < 6; i++) timers.push(setTimeout(() => sfx("flip"), i * 160));
      paper.innerHTML = `<div class="wait"><b class="zh">摇一摇…</b>Đang lắc ống thăm</div>`;
      timers.push(setTimeout(() => {
        shaker.classList.remove("on"); $("span", lot).textContent = num; lot.hidden = false; sfx("door");
      }, 1100));
      timers.push(setTimeout(() => {
        busy = false;
        paper.innerHTML = `<div class="printout"><div class="head2"><span class="zh">${num}</span><em class="zh">${luck}</em></div><div class="q">${q}</div><div class="zh blur">${a}</div>
          <div class="row center"><button class="btn" id="a">${I("eye", 26)} Giải quẻ (đáp án)</button><span class="here"></span></div></div>`;
        paper.classList.remove("open"); void paper.offsetWidth; paper.classList.add("open");
        $("#a", paper).onclick = () => { $(".zh.blur", paper).classList.add("show"); $(".here", paper).innerHTML = spk(a); sfx("ok"); if (++opened >= 3) star(s.key, paper); };
      }, 1900));
    };
  },

  vd(s) {
    vdBase(s);
    const d = window.WINFO[s.word];
    if (!d.note.length) return;
    const body = $("#slide .body");
    body.classList.add("noted");
    $(".tu", body).before(el(`<div class="note2">${d.note.map(([k, t]) => `<p><b>${k}</b><span>${t}</span></p>`).join("")}</div>`));
  },

  twister(s) {
    twisterBase(s);
    const t = $("#slide .twist");
    t.parentElement.classList.add("twbody");
    t.before(el(`<img class="twpic" src="${img(s.img)}" alt="">`));
  },

  finale(s) {
    const b = frame(s, "flag", "Tổng kết", "Cả lớp tự đọc lại từng mục tiêu");
    b.innerHTML = `<div class="finale2"><img src="${img("p_teacher.svg")}" alt=""><div><h2 class="zh">下课！</h2><div class="stars">${I("star", 48)} ${save.stars.length} sao</div>
      ${L.goals.map((g, i) => `<div class="goal ${C(i)}"><b>${I("check", 22)}</b><span>${g}</span></div>`).join("")}
      <button class="btn" id="reset">${I("redo", 24)} Học lại từ đầu</button></div></div>`;
    $("#reset", b).onclick = () => { save = { i: 0, stars: [] }; persist(); drawStars(); go(0); };
    for (let i = 0; i < 50; i++) {
      const c = el(`<i class="petal fall" style="left:${Math.random() * 1600}px;animation-duration:${2.6 + Math.random() * 2}s;animation-delay:${Math.random()}s"></i>`);
      $("#stage").appendChild(c); setTimeout(() => c.remove(), 6000);
    }
    setTimeout(() => sfx("win"), 300);
  },

  bye(s) {
    $("#slide").innerHTML = `<div class="end"><div class="note"><h2 class="zh">今天的课就到这里了</h2><p class="zh">下课后也要记得及时复习哟～</p><p class="v">Buổi học hôm nay đến đây thôi. Nhớ ôn bài kịp thời sau giờ học nhé~</p>
      <button class="btn solid">${I("sound", 26)} Nghe lời chào</button></div><img src="${img("p_teacher.svg")}" alt=""></div>`;
    const bb = $("#slide .btn"); bb.onclick = () => play(clip("同学们再见"), bb);
  }
});

/* ô trống cho logo / tên giáo viên: đặt shared/logo-gv.png, hoặc bấm vào ô rồi gõ tên */
(() => {
  const slot = el(`<div id="slot"><img src="../shared/logo-gv.png" alt="" hidden><span contenteditable="true" spellcheck="false" aria-label="Tên giáo viên (bấm để gõ)"></span></div>`);
  $("#top").prepend(slot);
  const pic = $("img", slot), name = $("span", slot);
  pic.onload = () => { pic.hidden = false; slot.classList.add("haspic"); };
  pic.onerror = () => pic.remove();
  try { name.textContent = localStorage.getItem("gvname") || ""; } catch (e) {}
  name.oninput = () => { try { localStorage.setItem("gvname", name.textContent.trim()); } catch (e) {} };
  name.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); name.blur(); } };
})();

addEventListener("resize", () => fit());
drawCar(); fit(); drawStars();
const fromHash = parseInt(location.hash.slice(1), 10);
go(fromHash ? fromHash - 1 : 0);
})();

/* bấm logo ở bất kỳ trang nào -> về trang chủ */
(() => {
  const css = document.createElement("style");
  css.textContent = 'img[src$="logo.png"]{cursor:pointer;transition:transform .15s}img[src$="logo.png"]:hover{transform:scale(1.06)}';
  document.head.appendChild(css);
  const mark = () => document.querySelectorAll('img[src$="logo.png"]').forEach(i => { i.title = "Về trang chủ"; i.tabIndex = 0; i.setAttribute("role", "link"); });
  const home = (e) => { if (e.target.matches && e.target.matches('img[src$="logo.png"]')) { e.preventDefault(); location.href = "../index.html"; } };
  document.addEventListener("click", home, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter") home(e); }, true);
  document.addEventListener("pointerover", mark, true);
  mark();
})();
