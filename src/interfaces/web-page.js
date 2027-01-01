export default String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Biochemistry Things</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script src="https://cdn.jsdelivr.net/npm/3dmol@2.5.5/build/3Dmol-min.js"></script>
<style>
  :root { --bg: var(--tg-theme-bg-color, #0f1417); --fg: var(--tg-theme-text-color, #e8eef0);
    --card: var(--tg-theme-secondary-bg-color, #1a2227); --muted: var(--tg-theme-hint-color, #8a9aa2);
    --accent: var(--tg-theme-button-color, #1f9d8b); --on: var(--tg-theme-button-text-color, #fff);
    --line: rgba(128,128,128,.22); }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body { margin: 0 auto; max-width: 640px; padding: 0 14px 40px; background: var(--bg); color: var(--fg); font: 15px/1.55 system-ui, sans-serif; overflow-wrap: anywhere; }
  header { position: sticky; top: 0; z-index: 5; background: var(--bg); padding: 10px 0; display: flex; gap: 8px; }
  form { flex: 1; min-width: 0; display: flex; gap: 8px; }
  input { flex: 1; min-width: 0; padding: 11px 16px; border: 1px solid var(--line); border-radius: 99px; background: var(--card); color: var(--fg); font-size: 16px; outline: none; }
  input:focus { border-color: var(--accent); }
  button { border: 0; border-radius: 99px; padding: 10px 16px; background: var(--accent); color: var(--on); font-size: 14px; cursor: pointer; }
  button:active { opacity: .7; }
  #back { background: var(--card); color: var(--fg); border: 1px solid var(--line); padding: 10px 14px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 14px 16px; margin-top: 10px; }
  h1 { font-size: 19px; line-height: 1.3; margin: 0; }
  .value { white-space: pre-line; }
  .label { color: var(--muted); font-size: 12px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
  .field { background: var(--bg); border-radius: 12px; padding: 8px 10px; }
  .wide { grid-column: 1 / -1; }
  summary { cursor: pointer; padding: 2px 0; }
  .buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .buttons button { flex: 1 1 calc(50% - 4px); border-radius: 14px; background: var(--card); color: var(--fg); border: 1px solid var(--line); }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .chips button { background: var(--bg); color: var(--fg); border: 1px solid var(--line); }
  .source { display: inline-block; margin-top: 10px; font-size: 13px; color: var(--accent); }
  #viewer { position: relative; height: 300px; border-radius: 18px; overflow: hidden; background: #fff; margin-top: 10px; }
  #note { color: #444; padding: 12px; }
  .list { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 8px; }
  .list button { background: var(--bg); color: var(--fg); font-size: 13px; padding: 8px 10px; }
  .loading { height: 110px; animation: pulse 1s ease-in-out infinite alternate; }
  @keyframes pulse { to { opacity: .4; } }
  .zoom { overflow: hidden; background: #fff; border-radius: 16px; margin-top: 12px; user-select: none; }
  .zoom img { display: block; width: 100%; transform-origin: 0 0; -webkit-user-drag: none; }
  .tools { display: flex; gap: 8px; margin-top: 8px; }
  .tools button { flex: 1; background: var(--card); color: var(--fg); }
  [hidden] { display: none; }
</style>
</head>
<body>
<header>
<button id="back" type="button" aria-label="Back" hidden>←</button>
<form id="search"><input id="q" type="search" placeholder="Gene or protein, e.g. TP53" autocomplete="off"><button>Search</button></form>
</header>
<main id="out"></main>
<script>
  var out = document.getElementById("out"), back = document.getElementById("back");
  var history_ = [], current = 0;
  if (window.Telegram && Telegram.WebApp) { Telegram.WebApp.ready(); Telegram.WebApp.expand(); }

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function button(item) {
    var b = el("button", item.label);
    b.onclick = function () { load("feature=" + encodeURIComponent(item.feature) + "&data=" + encodeURIComponent(item.data)); };
    return b;
  }
  function load(query, isBack) {
    var ticket = ++current;
    out.replaceChildren(el("div", "", "card loading"), el("div", "", "card loading"));
    fetch("api?" + query).then(function (r) { return r.json(); }).then(function (reply) {
      if (ticket !== current) return;
      if (!isBack) history_.push(query);
      back.hidden = history_.length < 2;
      render(reply);
    }).catch(function () {
      if (ticket === current) out.replaceChildren(el("div", "Could not load. Please try again.", "card"));
    });
  }
  function current_query_has_value() { return history_[history_.length - 1] !== "q="; }
  function render(reply) {
    out.replaceChildren();
    if (reply.model) viewer(reply.model);
    else if (reply.image && reply.image.indexOf("https://") === 0) zoomable(reply.image, reply.title);
    var card = el("div", "", "card");
    if (reply.title) card.append(el("h1", (reply.icon ? reply.icon + " " : "") + reply.title));
    if (reply.text) card.append(el("div", reply.text, "value"));
    var grid = el("div", "", "grid");
    (reply.fields || []).forEach(function (f) {
      var fold = f.style === "fold", value = String(f.value);
      var box = el(fold ? "details" : "div", "", "field");
      if (fold || value.length > 22 || f.style === "block") box.className += " wide";
      box.append(el(fold ? "summary" : "div", (f.icon ? f.icon + " " : "") + f.label, "label"));
      box.append(el("div", value, "value"));
      grid.append(box);
    });
    // A lone short field at the end of a row takes the full width.
    var column = 0, last = null;
    Array.from(grid.children).forEach(function (box) {
      if (box.classList.contains("wide")) { if (column) last.classList.add("wide"); column = 0; }
      else column = 1 - column;
      last = box;
    });
    if (column) last.classList.add("wide");
    if (grid.childNodes.length) card.append(grid);
    if (reply.source && reply.source.url.indexOf("https://") === 0) {
      var a = el("a", "🔗 " + reply.source.name, "source");
      a.href = reply.source.url; a.target = "_blank"; a.rel = "noopener";
      card.append(a);
    }
    if (!current_query_has_value()) {
      var chips = el("div", "", "chips");
      ["insulin", "TP53", "HK1", "BRCA1", "hemoglobin subunit beta"].forEach(function (name) {
        var c = el("button", name);
        c.onclick = function () { document.getElementById("q").value = name; load("q=" + encodeURIComponent(name)); };
        chips.append(c);
      });
      card.append(chips);
    }
    out.append(card);
    var buttons = el("div", "", "buttons");
    (reply.buttons || []).forEach(function (b) { buttons.append(button(b)); });
    out.append(buttons);
    var groups = {};
    (reply.list || []).forEach(function (i) { (groups[i.group] = groups[i.group] || []).push(i); });
    Object.keys(groups).forEach(function (name) {
      var d = el("details", "", "card"), box = el("div", "", "list");
      d.append(el("summary", name + " (" + groups[name].length + ")"), box);
      d.addEventListener("toggle", function () {
        if (d.open && !box.childNodes.length) groups[name].forEach(function (i) { box.append(button(i)); });
      });
      out.append(d);
    });
    window.scrollTo(0, 0);
  }
  // Picture with pinch zoom, drag to move and double tap to reset.
  function zoomable(src, alt) {
    var box = el("div", "", "zoom"), img = el("img"), tools = el("div", "", "tools");
    img.src = src; img.alt = alt || ""; img.draggable = false;
    var scale = 1, x = 0, y = 0, points = new Map(), lastTap = 0;
    function apply() {
      scale = Math.min(8, Math.max(1, scale));
      var maxX = box.clientWidth * (scale - 1), maxY = box.clientHeight * (scale - 1);
      x = Math.min(0, Math.max(-maxX, x)); y = Math.min(0, Math.max(-maxY, y));
      img.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
      // While zoomed the finger moves the picture; otherwise it scrolls the page.
      box.style.touchAction = scale > 1 ? "none" : "pan-y";
    }
    function zoomAt(factor, cx, cy) {
      var next = Math.min(8, Math.max(1, scale * factor)), k = next / scale;
      x = cx - (cx - x) * k; y = cy - (cy - y) * k; scale = next; apply();
    }
    function gesture() {
      var list = Array.from(points.values()), a = list[0], b = list[1] || list[0];
      var r = box.getBoundingClientRect();
      return { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top, d: Math.hypot(a.x - b.x, a.y - b.y) };
    }
    box.addEventListener("pointerdown", function (e) {
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      box.setPointerCapture(e.pointerId);
      if (points.size === 1) {
        if (Date.now() - lastTap < 300) { scale = scale > 1 ? 1 : 3; var g = gesture(); x = -g.x * (scale - 1); y = -g.y * (scale - 1); apply(); }
        lastTap = Date.now();
      }
    });
    box.addEventListener("pointermove", function (e) {
      if (!points.has(e.pointerId)) return;
      var before = gesture();
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var after = gesture();
      x += after.x - before.x; y += after.y - before.y;
      if (points.size > 1 && before.d) zoomAt(after.d / before.d, after.x, after.y); else apply();
    });
    function lift(e) { points.delete(e.pointerId); }
    box.addEventListener("pointerup", lift);
    box.addEventListener("pointercancel", lift);
    // Keep the browser from scrolling or zooming the page during a two-finger pinch.
    box.addEventListener("touchmove", function (e) { if (e.touches.length > 1 || scale > 1) e.preventDefault(); }, { passive: false });
    img.onerror = function () { box.remove(); tools.remove(); };

    function tool(label, action) { var b = el("button", label); b.type = "button"; b.onclick = action; tools.append(b); }
    tool("➖", function () { zoomAt(1 / 1.5, box.clientWidth / 2, box.clientHeight / 2); });
    tool("➕", function () { zoomAt(1.5, box.clientWidth / 2, box.clientHeight / 2); });
    tool("⛶ Full size", function () {
      if (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) Telegram.WebApp.openLink(src);
      else window.open(src, "_blank", "noopener");
    });
    box.append(img); out.append(box, tools); apply();
  }
  function viewer(id) {
    var box = el("div"); box.id = "viewer";
    var note = el("div", "Loading 3D model…"); note.id = "note";
    box.append(note); out.append(box);
    fetch("https://files.rcsb.org/download/" + encodeURIComponent(id) + ".cif").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (data) {
      if (!box.isConnected) return;
      note.remove();
      var v = $3Dmol.createViewer(box, { backgroundColor: "white" });
      v.addModel(data, "cif");
      v.setStyle({}, { cartoon: { colorscheme: "chain" } });
      v.setStyle({ hetflag: true }, { stick: {} });
      v.setStyle({ resn: "HOH" }, {});
      v.zoomTo(); v.render();
    }).catch(function () { note.textContent = "3D model is not available here. Use the link below."; });
  }
  document.getElementById("search").onsubmit = function (e) {
    e.preventDefault();
    var q = document.getElementById("q").value.trim();
    if (q) { document.getElementById("q").blur(); load("q=" + encodeURIComponent(q)); }
  };
  back.onclick = function () { history_.pop(); load(history_[history_.length - 1], true); };
  load("q=");
</script>
</body>
</html>`;
