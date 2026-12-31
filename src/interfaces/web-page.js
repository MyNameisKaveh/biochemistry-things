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
    --accent: var(--tg-theme-button-color, #1f9d8b); --on: var(--tg-theme-button-text-color, #fff); }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 12px 16px 40px; background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, sans-serif; overflow-wrap: anywhere; }
  form { display: flex; gap: 8px; }
  input { flex: 1; min-width: 0; padding: 12px; border: 0; border-radius: 12px; background: var(--card); color: var(--fg); font-size: 16px; }
  button { border: 0; border-radius: 12px; padding: 11px 14px; background: var(--accent); color: var(--on); font-size: 15px; }
  #back { margin-top: 10px; background: var(--card); color: var(--fg); }
  .card { background: var(--card); border-radius: 16px; padding: 14px; margin-top: 12px; }
  h1 { font-size: 20px; margin: 0; }
  .label { color: var(--muted); font-size: 13px; }
  .value { white-space: pre-line; }
  .field { margin-top: 10px; }
  .buttons { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
  #viewer { position: relative; height: 320px; border-radius: 16px; overflow: hidden; background: #fff; margin-top: 12px; }
  #note { color: #444; padding: 12px; }
  details { margin-top: 12px; } summary { padding: 8px 0; }
  .list { display: flex; flex-wrap: wrap; gap: 6px; }
  .list button { background: var(--bg); color: var(--fg); font-size: 13px; padding: 8px 10px; }
  a { color: var(--accent); }
  img { display: block; width: 100%; background: #fff; border-radius: 16px; margin-top: 12px; }
  [hidden] { display: none; }
</style>
</head>
<body>
<form id="search"><input id="q" placeholder="Gene or protein, e.g. TP53" autocomplete="off"><button>Search</button></form>
<button id="back" hidden>← Back</button>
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
    out.replaceChildren(el("div", "Loading…", "card"));
    fetch("api?" + query).then(function (r) { return r.json(); }).then(function (reply) {
      if (ticket !== current) return;
      if (!isBack) history_.push(query);
      back.hidden = history_.length < 2;
      render(reply);
    }).catch(function () {
      if (ticket === current) out.replaceChildren(el("div", "Could not load. Please try again.", "card"));
    });
  }
  function render(reply) {
    out.replaceChildren();
    if (reply.model) viewer(reply.model);
    else if (reply.image && reply.image.indexOf("https://") === 0) {
      var link = el("a"); link.href = reply.image; link.target = "_blank"; link.rel = "noopener";
      var img = el("img"); img.src = reply.image; img.alt = reply.title || ""; img.onerror = function () { link.remove(); };
      link.append(img); out.append(link);
    }
    var card = el("div", "", "card");
    if (reply.title) card.append(el("h1", (reply.icon ? reply.icon + " " : "") + reply.title));
    if (reply.text) card.append(el("div", reply.text, "value"));
    (reply.fields || []).forEach(function (f) {
      var box = el(f.style === "fold" ? "details" : "div", "", "field");
      box.append(el(f.style === "fold" ? "summary" : "div", (f.icon ? f.icon + " " : "") + f.label, "label"));
      box.append(el("div", String(f.value), "value"));
      card.append(box);
    });
    if (reply.source && reply.source.url.indexOf("https://") === 0) {
      var a = el("a", "🔗 " + reply.source.name);
      a.href = reply.source.url; a.target = "_blank"; a.rel = "noopener";
      var p = el("div", "", "field"); p.append(a); card.append(p);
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
