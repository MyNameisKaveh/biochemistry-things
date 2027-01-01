export default String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Biochemistry Things</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script src="https://cdn.jsdelivr.net/npm/3dmol@2.5.5/build/3Dmol-min.js"></script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;1,500&family=Jost:wght@400;500&display=swap">
<style>
  :root { --bg: #f3eee4; --card: #fbf8f1; --fg: #1d1a16; --muted: #7b7165; --accent: #a9322a; --on: #fbf8f1;
    --arrow: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 18' fill='none' stroke='black' stroke-width='3'%3E%3Cpath d='M1 9h23M16 2l8 7-8 7'/%3E%3C/svg%3E");
    --second: #1f4a3c; --line: rgba(29,26,22,.16);
    --display: Lora, Georgia, serif; --text: Jost, Futura, "Century Gothic", system-ui, sans-serif; }
  :root.dark { --bg: #15120f; --card: #1e1a16; --fg: #f0e9dc; --muted: #a3988a; --accent: #d9574a; --on: #15120f;
    --second: #86b5a2; --line: rgba(240,233,220,.16); }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body { margin: 0 auto; max-width: 640px; padding: 0 18px 48px; background: var(--bg); color: var(--fg); font: 16px/1.6 var(--text); overflow-wrap: anywhere; }
  header { position: sticky; top: 0; z-index: 5; background: var(--bg); padding: 10px 0 8px; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0 12px; border-bottom: 1px solid var(--fg); }
  #trail { flex-basis: 100%; display: flex; align-items: center; gap: 7px; overflow-x: auto; white-space: nowrap; scrollbar-width: none; padding-top: 4px; color: var(--muted); }
  #trail button { background: none; color: var(--accent); padding: 4px 0; font: italic 500 15px var(--display); letter-spacing: 0; text-transform: none; max-width: 180px; overflow: hidden; text-overflow: ellipsis; flex: none; }
  #trail button[aria-current] { color: var(--fg); }
  form { flex: 1; min-width: 0; display: flex; align-items: flex-end; gap: 10px; }
  input { flex: 1; min-width: 0; padding: 8px 0; border: 0; border-radius: 0; background: none; color: var(--fg); font: italic 500 18px var(--display); outline: none; }
  button { border: 0; border-radius: 2px; padding: 9px 16px; background: var(--accent); color: var(--on); font: 500 12px var(--text); letter-spacing: .14em; text-transform: uppercase; cursor: pointer; }
  button:active { opacity: .7; }
  #back { background: none; color: var(--accent); padding: 8px 2px; }
  .arrow, #back::before, .buttons button::after { content: ""; display: block; width: 18px; height: 13px; flex: none; background: currentColor; -webkit-mask: var(--arrow) center / contain no-repeat; mask: var(--arrow) center / contain no-repeat; }
  #back::before { transform: scaleX(-1); }
  .card { margin-top: 18px; padding-top: 14px; border-top: 3px solid var(--accent); }
  h1 { font: 600 30px/1.15 var(--display); letter-spacing: -.01em; margin: 0 0 6px; }
  .value { white-space: pre-line; }
  .mono { font: 13px/1.7 ui-monospace, monospace; user-select: all; }
  .label { color: var(--second); font-size: 11px; font-weight: 500; letter-spacing: .16em; text-transform: uppercase; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; margin-top: 14px; }
  .field { border-top: 1px solid var(--line); padding: 10px 0; }
  .wide { grid-column: 1 / -1; }
  summary { cursor: pointer; padding: 2px 0; }
  .buttons { display: flex; flex-direction: column; margin-top: 16px; border-bottom: 1px solid var(--line); }
  .buttons:empty { display: none; }
  .buttons button { display: flex; justify-content: space-between; gap: 12px; text-align: left; border-top: 1px solid var(--line); border-radius: 0; padding: 14px 2px; background: none; color: var(--fg); font: 400 16px var(--text); letter-spacing: 0; text-transform: none; }
  .buttons button { align-items: center; }
  .buttons button::after { color: var(--accent); }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .chips button, .list button { background: none; color: var(--fg); border: 1px solid var(--line); border-radius: 99px; font: italic 500 15px var(--display); letter-spacing: 0; text-transform: none; padding: 6px 14px; }
  .source { display: inline-block; margin-top: 12px; font: italic 500 14px var(--display); color: var(--accent); }
  #viewer { position: relative; height: 310px; border-radius: 2px; overflow: hidden; background: #fff; margin-top: 16px; border: 1px solid var(--line); }
  #note { color: #444; padding: 12px; }
  details.card { border-top: 1px solid var(--fg); margin-top: 14px; padding-top: 10px; }
  .list { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 10px; }
  .loading { height: 110px; border-top-color: var(--line); animation: pulse 1s ease-in-out infinite alternate; background: var(--card); }
  @keyframes pulse { to { opacity: .4; } }
  .zoom { overflow: hidden; background: #fff; border-radius: 2px; border: 1px solid var(--line); margin-top: 16px; user-select: none; }
  .zoom img { display: block; width: 100%; transform-origin: 0 0; -webkit-user-drag: none; }
  .tools { display: flex; gap: 8px; margin-top: 8px; }
  .tools button { flex: 1; background: none; color: var(--fg); border: 1px solid var(--line); }
  .item { color: var(--accent); text-underline-offset: 3px; }
  .nav { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 12px 0 4px; }
  .nav button { background: var(--card); color: var(--fg); border: 1px solid var(--line); padding: 12px 4px; font: 400 14px var(--text); letter-spacing: 0; text-transform: none; }
  .heading { margin-top: 24px; }
  .chips .label { flex-basis: 100%; }
  [hidden], #trail[hidden] { display: none; }
</style>
</head>
<body>
<header>
<button id="back" type="button" aria-label="Back" hidden></button>
<form id="search"><input id="q" type="search" placeholder="Protein, molecule, disease" autocomplete="off"><button>Search</button></form>
<nav id="trail" aria-label="Path" hidden></nav>
</header>
<main id="out"></main>
<script>
  var out = document.getElementById("out"), back = document.getElementById("back");
  var history_ = [], current = 0;
  var input = document.getElementById("q"), trail = document.getElementById("trail");
  var tg = window.Telegram && Telegram.WebApp;
  var dark = tg && tg.initData ? tg.colorScheme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
  if (tg) { tg.ready(); tg.expand(); }

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function button(item) {
    // The bot uses emoji; this design does without them.
    var b = el("button", item.label.replace(/^[^\p{L}\p{N}]+/u, ""));
    b.onclick = function () {
      // A "back" button returns to its place in the path instead of adding a step.
      var isReturn = item.label.indexOf("\u2B05") === 0;
      load("feature=" + encodeURIComponent(item.feature) + "&data=" + encodeURIComponent(item.data), { isReturn: isReturn });
    };
    return b;
  }
  // Pages already seen in this visit open at once.
  var seen = new Map();
  function get(query) {
    if (seen.has(query)) return Promise.resolve(seen.get(query));
    return fetch("api?" + query).then(function (r) {
      return r.json().then(function (reply) {
        if (r.ok && reply.source) seen.set(query, reply);
        return reply;
      });
    });
  }
  function load(query, how) {
    how = how || {};
    var ticket = ++current;
    out.replaceChildren(el("div", "", "card loading"), el("div", "", "card loading"));
    get(query).then(function (reply) {
      if (ticket !== current) return;
      if (!how.isBack) remember(query, reply, how);
      back.hidden = history_.length < 2;
      showTrail();
      render(reply);
    }).catch(function () {
      if (ticket === current) out.replaceChildren(el("div", "Could not load. Please try again.", "card"));
    });
  }
  function current_query_has_value() { return history_[history_.length - 1].query !== "q="; }
  // The path: one step per page, such as Home, Asthma, FGFR1, Structure.
  function remember(query, reply, how) {
    var label = query === "q=" ? "Home" : reply.crumb || reply.title || how.typed || "Result";
    var step = { query: query, label: label, typed: how.typed || "" };
    // A new search starts a new path.
    if (how.typed) history_ = history_.slice(0, 1).filter(function (s) { return s.query === "q="; });
    if (how.isReturn) {
      for (var i = history_.length - 1; i >= 0; i--) {
        if (history_[i].label === label) { history_.length = i; break; }
      }
    }
    // Another page of the same thing replaces the step.
    var last = history_[history_.length - 1];
    if (last && last.label === label) history_.pop();
    history_.push(step);
  }
  function showTrail() {
    input.value = history_[history_.length - 1].typed;
    trail.hidden = history_.length < 2;
    trail.replaceChildren();
    history_.forEach(function (step, i) {
      if (i) trail.append(el("span", "\u203A"));
      var b = el("button", step.label);
      b.type = "button";
      if (i === history_.length - 1) b.setAttribute("aria-current", "page");
      else b.onclick = function () { goTo(i); };
      trail.append(b);
    });
    trail.scrollLeft = trail.scrollWidth;
  }
  function goTo(i) {
    history_.length = i + 1;
    load(history_[i].query, { isBack: true });
  }
  function render(reply) {
    out.replaceChildren();
    if (reply.model) viewer(reply.model, reply.image);
    else if (reply.image && reply.image.indexOf("https://") === 0) zoomable(reply.image, reply.title);
    var card = el("div", "", "card");
    if (reply.title) card.append(el("h1", reply.title));
    var nav = el("div", "", "nav");
    (reply.buttons || []).forEach(function (b) { if (b.nav) nav.append(button(b)); });
    if (nav.childNodes.length) card.append(nav);
    if (reply.text) card.append(el("div", reply.text, "value"));
    var grid = el("div", "", "grid");
    (reply.fields || []).forEach(function (f) {
      var fold = f.style === "fold", value = String(f.value);
      var box = el(fold ? "details" : "div", "", "field");
      if (fold || value.length > 22 || f.style === "block" || f.style === "mono") box.className += " wide";
      box.append(el(fold ? "summary" : "div", f.label, "label"));
      box.append(f.items ? linked(f) : el("div", value, f.style === "mono" ? "value mono" : "value"));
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
      var a = el("a", reply.source.name + " ↗", "source");
      a.href = reply.source.url; a.target = "_blank"; a.rel = "noopener";
      card.append(a);
    }
    if (!current_query_has_value()) {
      var chips = el("div", "", "chips");
      function group(title, names) {
        chips.append(el("div", title, "label"));
        names.forEach(function (name) {
          var c = el("button", name);
          c.onclick = function () { load("q=" + encodeURIComponent(name), { typed: name }); };
          chips.append(c);
        });
      }
      group("Examples of proteins", ["insulin", "TP53", "HK1", "BRCA1"]);
      group("Examples of molecules", ["glucose", "ATP", "cholesterol"]);
      group("Examples of diseases", ["asthma", "diabetes"]);
      card.append(chips);
    }
    out.append(card);
    var buttons = el("div", "", "buttons");
    var rest = (reply.buttons || []).filter(function (b) { return !b.nav; });
    rest.forEach(function (b) { buttons.append(button(b)); });
    if (nav.childNodes.length && rest.length) out.append(el("div", "Other matches", "label heading"));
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
  // One line per item, each name opening its own page.
  function linked(field) {
    var list = el("div", "", "value");
    field.items.forEach(function (item) {
      var line = el("div"), a = el("a", item.name + " \u2197", "item");
      if (item.url.indexOf("https://") === 0) a.href = item.url;
      a.target = "_blank"; a.rel = "noopener";
      line.append(a);
      if (item.note) line.append(" \u00b7 " + item.note);
      list.append(line);
    });
    if (field.more) list.append(el("div", field.more));
    return list;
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
    img.onerror = function () { box.replaceWith(el("div", "The picture could not load.", "field")); tools.remove(); };

    function tool(label, action) { var b = el("button", label); b.type = "button"; b.onclick = action; tools.append(b); }
    tool("−", function () { zoomAt(1 / 1.5, box.clientWidth / 2, box.clientHeight / 2); });
    tool("+", function () { zoomAt(1.5, box.clientWidth / 2, box.clientHeight / 2); });
    tool("Full size", function () {
      if (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) Telegram.WebApp.openLink(src);
      else window.open(src, "_blank", "noopener");
    });
    box.append(img); out.append(box, tools); apply();
  }
  function viewer(model, fallback) {
    // A PDB id for proteins, or {url, format} for other models.
    var url = model.url || "https://files.rcsb.org/download/" + encodeURIComponent(model) + ".cif";
    var format = model.format || "cif";
    var box = el("div"); box.id = "viewer";
    var note = el("div", "Loading 3D model…"); note.id = "note";
    box.append(note); out.append(box);
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (data) {
      if (!box.isConnected) return;
      note.remove();
      var v = $3Dmol.createViewer(box, { backgroundColor: "white" });
      v.addModel(data, format);
      if (format === "sdf") v.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.25 } });
      else {
        v.setStyle({}, { cartoon: { colorscheme: "chain" } });
        v.setStyle({ hetflag: true }, { stick: {} });
        v.setStyle({ resn: "HOH" }, {});
      }
      v.zoomTo(); v.render();
    }).catch(function () {
      note.textContent = "3D model is not available here. Use the link below.";
      // Show the flat drawing instead, when there is one.
      if (fallback && box.isConnected) { var img = el("img"); img.src = fallback; img.style.width = "100%"; box.replaceChildren(img); }
    });
  }
  document.getElementById("search").onsubmit = function (e) {
    e.preventDefault();
    var q = document.getElementById("q").value.trim();
    if (q) { document.getElementById("q").blur(); load("q=" + encodeURIComponent(q), { typed: q }); }
  };
  back.onclick = function () { goTo(history_.length - 2); };
  // A link such as t.me/bot?startapp=protein_P19367 opens that record directly.
  var start = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || new URLSearchParams(location.search).get("tgWebAppStartParam");
  var linked_to = /^([a-z]+)_([A-Za-z0-9.-]+)$/.exec(start || "");
  if (linked_to) {
    history_ = [{ query: "q=", label: "Home", typed: "" }];
    load("feature=" + linked_to[1] + "&data=" + encodeURIComponent(linked_to[2]));
  } else load("q=");
</script>
</body>
</html>`;
