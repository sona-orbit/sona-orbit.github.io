// Sona Orbit language helper (2026-12-03, John: no language switch in the header; suggest the reader's language once,
// remember the choice, keep a small language list in the footer). Reads the page's own <link rel="alternate" hreflang>,
// so it works on every site without per-site setup. No server-side redirect: search engines and shared links are unaffected.
(function () {
  if (window.__soLang) return; window.__soLang = 1;
  var D = document, H = D.documentElement;
  var alts = {}, here = norm(H.getAttribute("lang") || "");
  [].forEach.call(D.querySelectorAll('link[rel="alternate"][hreflang]'), function (l) {
    var k = l.getAttribute("hreflang"); if (k && k !== "x-default") alts[norm(k)] = l.href;
  });
  var keys = Object.keys(alts);
  if (keys.length < 2) return;                       // single-language page: nothing to do
  if (!alts[here]) { for (var k in alts) if (alts[k].split("#")[0] === location.href.split("#")[0]) here = k; }

  var NAMES = { "en": "English", "zh-hant": "繁體中文", "zh-hans": "简体中文", "ja": "日本語", "ko": "한국어", "es": "Español", "de": "Deutsch",
    "fr": "Français", "pt-br": "Português", "vi": "Tiếng Việt", "th": "ไทย", "it": "Italiano", "nl": "Nederlands", "id": "Bahasa Indonesia",
    "ms": "Bahasa Melayu", "tr": "Türkçe", "pl": "Polski", "ru": "Русский", "uk": "Українська", "ar": "العربية", "hi": "हिन्दी", "sv": "Svenska" };
  var ASK = { "en": ["This page is also in English.", "Switch"], "zh-hant": ["這一頁有繁體中文版。", "切換"], "zh-hans": ["这一页有简体中文版。", "切换"],
    "ja": ["このページは日本語でも読めます。", "切り替える"], "ko": ["이 페이지는 한국어로도 볼 수 있어요.", "전환"], "es": ["Esta página también está en español.", "Cambiar"],
    "de": ["Diese Seite gibt es auch auf Deutsch.", "Wechseln"], "fr": ["Cette page existe aussi en français.", "Changer"], "pt-br": ["Esta página também está em português.", "Mudar"],
    "vi": ["Trang này có bản tiếng Việt.", "Chuyển"], "th": ["หน้านี้มีภาษาไทย", "เปลี่ยน"], "it": ["Questa pagina è anche in italiano.", "Cambia"],
    "nl": ["Deze pagina is ook in het Nederlands.", "Wisselen"], "id": ["Halaman ini juga tersedia dalam Bahasa Indonesia.", "Ganti"],
    "tr": ["Bu sayfa Türkçe olarak da var.", "Değiştir"], "pl": ["Ta strona jest też po polsku.", "Przełącz"], "ru": ["Эта страница есть и на русском.", "Перейти"],
    "uk": ["Ця сторінка є й українською.", "Перейти"], "ar": ["هذه الصفحة متوفرة بالعربية.", "تبديل"], "hi": ["यह पेज हिन्दी में भी है।", "बदलें"] };

  function norm(c) {
    c = String(c).toLowerCase().replace("_", "-");
    if (c === "zh-tw" || c === "zh-hk" || c === "zh-mo" || c.indexOf("zh-hant") === 0) return "zh-hant";
    if (c === "zh" || c === "zh-cn" || c === "zh-sg" || c.indexOf("zh-hans") === 0) return "zh-hans";
    if (c === "pt" || c.indexOf("pt-") === 0) return "pt-br";
    return c.split("-")[0];
  }
  function getC(n) { var m = D.cookie.match("(?:^|; )" + n + "=([^;]*)"); return m ? decodeURIComponent(m[1]) : ""; }
  function setC(n, v) {
    var dom = /(^|\.)sonaorbit\.app$/.test(location.hostname) ? "; domain=.sonaorbit.app" : "";
    D.cookie = n + "=" + encodeURIComponent(v) + "; path=/; max-age=31536000; SameSite=Lax" + dom;
  }
  function pick(list) { for (var i = 0; i < list.length; i++) { var c = norm(list[i]); if (alts[c]) return c; } return ""; }

  // 1. Remember a language the moment the reader chooses one anywhere on the page.
  D.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[hreflang], a[lang], [data-so-lang]");
    if (a) { var l = a.getAttribute("data-so-lang") || a.getAttribute("hreflang") || a.getAttribute("lang"); if (l && alts[norm(l)]) setC("so_lang", norm(l)); }
  }, true);
  D.addEventListener("change", function (e) {
    var s = e.target; if (s.tagName !== "SELECT") return;
    var o = s.options[s.selectedIndex]; var l = o && (o.getAttribute("lang") || o.getAttribute("hreflang") || o.value);
    for (var k in alts) if (o && (alts[k] === o.value || alts[k].indexOf(o.value) > -1 && o.value.length > 3)) l = k;
    if (l && alts[norm(l)]) setC("so_lang", norm(l));
  }, true);

  var chosen = getC("so_lang");
  // 2. A reader who already chose a language and arrived from another Sona Orbit page goes straight to that version.
  if (chosen && chosen !== here && alts[chosen] && /(^|\.)sonaorbit\.app$/.test((D.referrer.match(/^https?:\/\/([^/]+)/) || [])[1] || "")) {
    location.replace(alts[chosen]); return;
  }

  // 3. Styles: hide header language switchers (they move to the footer), suggestion bar, footer list.
  var css = D.createElement("style");
  css.textContent = "body>header details.lang,body>header details.langs,body>header details.lang-menu,body>header details.top-lang,body>header nav.top-lang," +
    "body>header .langs,body>header select.lang,body>header #language,header.top select.g,.so-hide-lang{display:none!important}" +
    ".so-lang-ask{position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:calc(100vw - 32px);display:flex;align-items:center;gap:12px;" +
    "padding:10px 10px 10px 16px;border-radius:12px;background:#1f1e1c;color:#f4f2ee;font:500 14px/1.4 -apple-system,BlinkMacSystemFont,'PingFang TC','Noto Sans',sans-serif;" +
    "box-shadow:0 6px 24px rgba(0,0,0,.25)}.so-lang-ask a{color:#1f1e1c;background:#f4f2ee;border-radius:8px;padding:8px 12px;text-decoration:none;white-space:nowrap}" +
    ".so-lang-ask button{all:unset;cursor:pointer;width:32px;height:32px;display:grid;place-items:center;border-radius:8px;font-size:18px;color:#cfccc4}" +
    ".so-lang-ask button:hover{background:rgba(255,255,255,.1)}.so-lang-ask a:focus-visible,.so-lang-ask button:focus-visible{outline:2px solid #9db0ff;outline-offset:2px}" +
    ".so-lang-foot{display:block;width:100%;margin:12px 0 0;font:400 13px/1.6 -apple-system,BlinkMacSystemFont,'PingFang TC','Noto Sans',sans-serif;opacity:.85}" +
    ".so-lang-foot summary{cursor:pointer;display:inline-flex;align-items:center;gap:6px;min-height:32px;list-style:none}.so-lang-foot summary::-webkit-details-marker{display:none}" +
    ".so-lang-foot ul{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:4px 14px}.so-lang-foot a{color:inherit;min-height:32px;display:inline-flex;align-items:center}" +
    ".so-lang-foot a[aria-current]{font-weight:700;text-decoration:none}@media print{.so-lang-ask,.so-lang-foot{display:none}}";
  (D.head || H).appendChild(css);

  function ready(f) { if (D.readyState !== "loading") f(); else D.addEventListener("DOMContentLoaded", f); }
  ready(function () {
    // Header switchers outside <header> (some sites): hide the ones near the top of the page, if the footer gets our list.
    var foot = D.querySelector("footer") || D.body;
    var tops = D.querySelectorAll("details.lang,details.langs,details.lang-menu,details.top-lang,nav.top-lang,div.langs,select.lang,#language,select.g");
    [].forEach.call(tops, function (el) { if (!foot.contains(el) && el.getBoundingClientRect().top + scrollY < 240) el.classList.add("so-hide-lang"); });

    // Long language lists already in the footer collapse into ours (only blocks that hold nothing but language links).
    var fl = [].filter.call(foot.querySelectorAll("a[href]"), function (a) { for (var k in alts) if (alts[k] === a.href) return true; return false; });
    if (fl.length >= 3) {
      var p = fl[0].parentElement;
      while (p && p !== foot && !fl.every(function (a) { return p.contains(a); })) p = p.parentElement;
      if (p && p !== foot) {
        var all = p.querySelectorAll("a[href]").length;
        if (all - fl.length <= 1) p.classList.add("so-hide-lang");
      }
    }
    // 4. Footer language list (collapsed): current language name, open to see all.
    var order = ["en", "zh-hant", "zh-hans", "ja", "ko", "es", "de", "fr", "pt-br", "it", "nl", "vi", "th", "id", "ms", "tr", "pl", "ru", "uk", "ar", "hi", "sv"];
    keys.sort(function (a, b) { return (order.indexOf(a) + 99) % 199 - (order.indexOf(b) + 99) % 199; });
    var box = D.createElement("details"); box.className = "so-lang-foot";
    var sum = D.createElement("summary"); sum.textContent = "🌐 " + (NAMES[here] || here); box.appendChild(sum);
    var ul = D.createElement("ul");
    keys.forEach(function (k) {
      var li = D.createElement("li"), a = D.createElement("a");
      a.href = alts[k]; a.textContent = NAMES[k] || k; a.setAttribute("hreflang", k); a.setAttribute("lang", k); a.setAttribute("data-so-lang", k);
      if (k === here) a.setAttribute("aria-current", "true");
      li.appendChild(a); ul.appendChild(li);
    });
    box.appendChild(ul); (foot.querySelector(".wrap") || foot).appendChild(box);

    // 5. One-time suggestion when the browser prefers another language this page has.
    if (chosen || getC("so_lang_ask") === "no") return;
    var want = pick(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    if (!want || want === here) return;
    var t = ASK[want] || ASK.en, bar = D.createElement("div");
    bar.className = "so-lang-ask"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Language"); bar.lang = want;
    var p = D.createElement("span"); p.textContent = t[0];
    var go = D.createElement("a"); go.href = alts[want]; go.textContent = t[1]; go.setAttribute("data-so-lang", want);
    var x = D.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.textContent = "×";
    x.onclick = function () { setC("so_lang_ask", "no"); setC("so_lang", here); bar.remove(); };
    bar.appendChild(p); bar.appendChild(go); bar.appendChild(x); D.body.appendChild(bar);
  });
})();
