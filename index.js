/*
 * Gemini Melayang - versi console
 * Tempel seluruh isi file ini ke Console DevTools, lalu Enter.
 * Aplikasi langsung muncul sebagai jendela melayang (Document Picture-in-Picture).
 * Halaman asal tidak diubah. Jika browser menolak membuka otomatis, muncul tombol
 * "Buka Gemini" di pojok kanan bawah halaman: klik untuk membukanya.
 * Tombol "Screenshot": pilih tab/jendela, lalu seret untuk memilih area (seperti Google Lens).
 * Jendela melayang bukan bagian dari tab/jendela yang ditangkap, jadi tidak ikut terpotret.
 */
(function () {
  "use strict";

  /* ---------- 1. Persiapan halaman ---------- */

  const CDN = {
    katexCss: "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css",
    scripts: [
      "https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"
    ]
  };

  const CSS = `
  :root {
    --bg: #f3f5f8;
    --panel: #ffffff;
    --ink: #1c2430;
    --muted: #5d6b7d;
    --line: #d9dfe7;
    --accent: #0f6e8c;
    --accent-ink: #ffffff;
    --user-bg: #0f6e8c;
    --user-ink: #ffffff;
    --bot-bg: #e7ecf2;
    --code-bg: rgba(110, 125, 145, .18);
    --err: #b42318;
    --font: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
    --mono: ui-monospace, "Roboto Mono", "Cascadia Mono", Consolas, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #151a21;
      --panel: #1d242d;
      --ink: #e8edf3;
      --muted: #94a3b5;
      --line: #2e3844;
      --accent: #4fb3d1;
      --accent-ink: #0c1a21;
      --user-bg: #2a7d99;
      --user-ink: #ffffff;
      --bot-bg: #28313c;
      --code-bg: rgba(0, 0, 0, .3);
      --err: #ff8a7a;
    }
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { background: var(--bg); color: var(--ink); font: 15px/1.5 var(--font); }

  .app { display: flex; flex-direction: column; height: 100vh; height: 100dvh; max-width: 760px; margin: 0 auto; background: var(--bg); position: relative; }
  header { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 10px 12px; border-bottom: 1px solid var(--line); background: var(--panel); }
  header h1 { flex: 1; margin: 0; font-size: 16px; font-weight: 650; }
  button { font: inherit; cursor: pointer; border-radius: 8px; border: 1px solid var(--line); background: var(--panel); color: var(--ink); padding: 6px 10px; }
  button:hover { border-color: var(--accent); }
  button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  button.primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); font-weight: 600; }
  button:disabled { opacity: .55; cursor: default; }

  .settings { padding: 12px; background: var(--panel); border-bottom: 1px solid var(--line); display: grid; gap: 10px; }
  .settings[hidden] { display: none; }
  .settings label { display: grid; gap: 4px; font-size: 13px; color: var(--muted); }
  .settings input { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); width: 100%; }
  .settings small { color: var(--muted); }

  .messages { flex: 1; overflow-y: auto; padding: 14px 12px; display: flex; flex-direction: column; gap: 10px; }
  .msg { max-width: 92%; padding: 9px 12px; border-radius: 12px; overflow-wrap: anywhere; }
  .msg.user { align-self: flex-end; background: var(--user-bg); color: var(--user-ink); border-bottom-right-radius: 4px; white-space: pre-wrap; }
  .msg.bot { align-self: flex-start; background: var(--bot-bg); border-bottom-left-radius: 4px; }
  .msg.err { align-self: stretch; max-width: 100%; background: transparent; border: 1px solid var(--err); color: var(--err); white-space: pre-wrap; }
  .msg.wait { color: var(--muted); font-style: italic; }
  .msg .pics { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
  .msg .pics img { max-width: 160px; max-height: 160px; border-radius: 8px; display: block; }
  .empty { margin: auto; text-align: center; color: var(--muted); max-width: 32ch; }

  .md > :first-child { margin-top: 0; }
  .md > :last-child { margin-bottom: 0; }
  .md p { margin: .55em 0; }
  .md ul, .md ol { margin: .55em 0; padding-left: 1.4em; }
  .md li { margin: .15em 0; }
  .md h1, .md h2, .md h3, .md h4 { margin: .9em 0 .4em; line-height: 1.25; }
  .md h1 { font-size: 1.25em; } .md h2 { font-size: 1.15em; } .md h3, .md h4 { font-size: 1.05em; }
  .md code { font-family: var(--mono); font-size: .9em; background: var(--code-bg); padding: .1em .35em; border-radius: 5px; }
  .md pre { overflow-x: auto; background: var(--code-bg); padding: 9px 11px; border-radius: 8px; }
  .md pre code { background: none; padding: 0; }
  .md blockquote { margin: .6em 0; padding-left: 10px; border-left: 3px solid var(--line); color: var(--muted); }
  .md a { color: var(--accent); }
  .md table { border-collapse: collapse; display: block; overflow-x: auto; margin: .6em 0; }
  .md th, .md td { border: 1px solid var(--line); padding: 4px 8px; text-align: left; }
  .md hr { border: 0; border-top: 1px solid var(--line); }
  .md .katex-display { overflow-x: auto; overflow-y: hidden; padding: 2px 0; }

  form { border-top: 1px solid var(--line); background: var(--panel); padding: 10px 12px; display: grid; gap: 8px; }
  .strip { display: flex; flex-wrap: wrap; gap: 8px; }
  .strip[hidden] { display: none; }
  .thumb { position: relative; }
  .thumb img { width: 64px; height: 64px; object-fit: cover; border-radius: 8px; display: block; border: 1px solid var(--line); }
  .thumb button { position: absolute; top: -6px; right: -6px; width: 22px; height: 22px; padding: 0; border-radius: 50%; line-height: 1; font-size: 14px; }
  .row { display: flex; gap: 8px; align-items: flex-end; }
  textarea { flex: 1; resize: none; font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); max-height: 140px; }
  .dropping::after { content: "Lepaskan gambar di sini"; position: absolute; inset: 0; display: grid; place-items: center; background: color-mix(in srgb, var(--bg) 85%, transparent); border: 2px dashed var(--accent); border-radius: 12px; color: var(--accent); font-weight: 600; pointer-events: none; }

  .parked { display: grid; place-items: center; align-content: center; gap: 10px; height: 100vh; text-align: center; padding: 20px; color: var(--muted); }
  .parked[hidden] { display: none; }
  @media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
  `;

  const HTML = `
  <div class="app" id="app">
    <header>
      <h1>Gemini</h1>
      <button type="button" id="btnSettings" aria-expanded="false">Pengaturan</button>
      <button type="button" id="btnClear">Hapus chat</button>
      <button type="button" id="btnFloat" class="primary">Melayang</button>
    </header>

    <section class="settings" id="settings" hidden>
      <label>API key Gemini
        <input id="apiKey" type="password" autocomplete="off" placeholder="Tempel API key dari aistudio.google.com/apikey">
      </label>
      <label>Model
        <input id="model" list="models" placeholder="gemini-3.5-flash-lite">
        <datalist id="models">
          <option value="gemini-3.5-flash-lite"></option>
        </datalist>
      </label>
      <small>Key disimpan hanya di browser perangkat ini dan dikirim langsung ke Google. Jangan pakai di perangkat bersama.</small>
      <div><button type="button" id="btnSave" class="primary">Simpan</button></div>
    </section>

    <main class="messages" id="messages" aria-live="polite"></main>

    <form id="form">
      <div class="strip" id="strip" hidden></div>
      <div class="row">
        <button type="button" id="btnAttach" aria-label="Lampirkan gambar">Gambar</button>
        <button type="button" id="btnShot" aria-label="Ambil screenshot layar">Screenshot</button>
      </div>
      <div class="row">
        <textarea id="input" rows="1" placeholder="Tulis pesan. Enter untuk kirim, Shift+Enter untuk baris baru."></textarea>
        <button type="submit" id="btnSend" class="primary">Kirim</button>
      </div>
      <input type="file" id="fileInput" accept="image/*" multiple hidden>
    </form>
  </div>

  <div class="parked" id="parked" hidden>
    <p>Jendela Gemini sedang melayang.</p>
    <button type="button" id="btnDock">Kembalikan ke sini</button>
  </div>
  `;

  let root; // wadah app; tidak dipasang di halaman

  function setupPage() {
    root = document.createElement("div");
    root.innerHTML = HTML;
  }

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false; // jaga urutan
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false); // jawaban tetap tampil sebagai teks biasa
      document.head.append(s);
    });
  }

  /* ---------- 2. Logika aplikasi ---------- */

  function startApp() {
    const $ = (s) => root.querySelector(s);

    // Semua elemen di dalam #app dicari SEKALI di sini, sebelum #app dipindah ke jendela melayang.
    const app = $("#app"), parked = $("#parked"), box = $("#messages");
    const input = $("#input"), btnSend = $("#btnSend");
    const settingsEl = $("#settings"), btnSettingsEl = $("#btnSettings"), btnFloatEl = $("#btnFloat"),
          formEl = $("#form"), keyEl = $("#apiKey"), modelEl = $("#model"),
          btnSaveEl = $("#btnSave"), btnClearEl = $("#btnClear"), btnDockEl = $("#btnDock"),
          btnAttachEl = $("#btnAttach"), btnShotEl = $("#btnShot"), fileEl = $("#fileInput"), stripEl = $("#strip");

    const DEFAULT_MODEL = "gemini-3.5-flash-lite";
    const MAX_IMAGES = 4;
    const MAX_SIDE = 1600;

    const store = {
      get(k) { try { return localStorage.getItem(k); } catch { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch {} }
    };

    let history = [];
    let pending = [];   // gambar yang menunggu dikirim: { data, url }
    let busy = false;
    let shooting = false;
    let pip = null;

    if ((store.get("gemini_model") || "").startsWith("gemini-2.5")) store.set("gemini_model", DEFAULT_MODEL);
    keyEl.value = store.get("gemini_key") || "";
    modelEl.value = store.get("gemini_model") || DEFAULT_MODEL;

    /* ----- Tampilan jawaban: Markdown + rumus ----- */

    function extractMath(src) {
      const items = [];
      const keep = (tex, display) => { items.push({ tex, display }); return "@@M" + (items.length - 1) + "@@"; };
      src = src.replace(/\$\$([\s\S]+?)\$\$/g, (m, t) => keep(t, true));
      src = src.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => keep(t, true));
      src = src.replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => keep(t, false));
      src = src.replace(/(^|[^\\$\w])\$(?!\s)([^\n$]*?[^\s\\$])\$(?![\d$])/g, (m, pre, t) => pre + keep(t, false));
      return { src, items };
    }

    function renderMarkdown(text) {
      if (!(window.marked && window.DOMPurify && window.katex)) return null;
      const { src, items } = extractMath(text);
      let html = DOMPurify.sanitize(marked.parse(src, { gfm: true, breaks: true }));
      html = html.replace(/@@M(\d+)@@/g, (m, i) => {
        const it = items[Number(i)];
        if (!it) return m;
        return katex.renderToString(it.tex, { displayMode: it.display, throwOnError: false, output: "htmlAndMathml" });
      });
      return html;
    }

    function setBot(el, text) {
      el.className = "msg bot";
      let html = null;
      try { html = renderMarkdown(text); } catch { html = null; }
      if (html === null) { el.textContent = text; return; }
      el.classList.add("md");
      el.innerHTML = html;
      el.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
    }

    /* ----- Daftar pesan ----- */

    function showEmpty() {
      box.innerHTML = "";
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = "Tanyakan apa saja, atau lampirkan gambar. Tekan Melayang agar jendela ini tetap di atas aplikasi lain.";
      box.append(p);
    }

    function add(text, cls, pics) {
      const empty = box.querySelector(".empty");
      if (empty) empty.remove();
      const d = document.createElement("div");
      d.className = "msg " + cls;
      if (pics && pics.length) {
        const wrap = document.createElement("div");
        wrap.className = "pics";
        pics.forEach((u) => { const im = document.createElement("img"); im.src = u; im.alt = "Gambar terlampir"; wrap.append(im); });
        d.append(wrap);
      }
      if (text) d.append(document.createTextNode(text));
      box.append(d);
      box.scrollTop = box.scrollHeight;
      return d;
    }

    function toggleSettings(force) {
      const open = force ?? settingsEl.hidden;
      settingsEl.hidden = !open;
      btnSettingsEl.setAttribute("aria-expanded", String(open));
    }

    btnSettingsEl.addEventListener("click", () => toggleSettings());
    btnSaveEl.addEventListener("click", () => {
      store.set("gemini_key", keyEl.value.trim());
      store.set("gemini_model", modelEl.value.trim() || DEFAULT_MODEL);
      toggleSettings(false);
    });
    btnClearEl.addEventListener("click", () => { history = []; pending = []; renderStrip(); showEmpty(); });

    /* ----- Gambar ----- */

    async function toImage(file) {
      if (!file.type.startsWith("image/")) throw new Error(file.name + " bukan file gambar.");
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(bmp.width * scale));
      c.height = Math.max(1, Math.round(bmp.height * scale));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.85);
      return { data: url.split(",")[1], url };
    }

    async function addFiles(files) {
      const list = [...files].filter((f) => f.type.startsWith("image/"));
      if (!list.length) return;
      for (const f of list) {
        if (pending.length >= MAX_IMAGES) {
          add("Maksimal " + MAX_IMAGES + " gambar per pesan.", "err");
          break;
        }
        try { pending.push(await toImage(f)); }
        catch (e) { add("Gambar gagal dibaca: " + e.message, "err"); }
      }
      renderStrip();
    }

    function renderStrip() {
      stripEl.innerHTML = "";
      pending.forEach((img, i) => {
        const t = document.createElement("div");
        t.className = "thumb";
        const im = document.createElement("img");
        im.src = img.url; im.alt = "Gambar " + (i + 1);
        const x = document.createElement("button");
        x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Hapus gambar " + (i + 1));
        x.addEventListener("click", () => { pending.splice(i, 1); renderStrip(); });
        t.append(im, x);
        stripEl.append(t);
      });
      stripEl.hidden = pending.length === 0;
    }

    btnAttachEl.addEventListener("click", () => fileEl.click());
    fileEl.addEventListener("change", () => { addFiles(fileEl.files); fileEl.value = ""; });
    input.addEventListener("paste", (e) => {
      const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/"));
      if (files.length) { e.preventDefault(); addFiles(files); }
    });
    app.addEventListener("dragover", (e) => { e.preventDefault(); app.classList.add("dropping"); });
    app.addEventListener("dragleave", (e) => { if (e.target === app) app.classList.remove("dropping"); });
    app.addEventListener("drop", (e) => {
      e.preventDefault(); app.classList.remove("dropping");
      addFiles(e.dataTransfer?.files || []);
    });

    /* ----- Screenshot + pilih area ----- */

    function fromCanvas(src) {
      const scale = Math.min(1, MAX_SIDE / Math.max(src.width, src.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(src.width * scale));
      c.height = Math.max(1, Math.round(src.height * scale));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(src, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.85);
      return { data: url.split(",")[1], url };
    }

    async function grabFrame() {
      const win = app.ownerDocument.defaultView || window;
      const opts = {
        video: { displaySurface: "browser" },
        audio: false,
        selfBrowserSurface: "include",   // tab ini boleh dipilih
        monitorTypeSurfaces: "exclude",  // tanpa "Seluruh layar": jendela melayang tidak ikut terekam
        surfaceSwitching: "exclude"
      };
      let stream;
      try {
        stream = await win.navigator.mediaDevices.getDisplayMedia(opts);
      } catch (e) {
        // Jika jendela melayang dilarang menangkap layar oleh kebijakan izin, coba lewat jendela utama.
        if (win !== window && /policy|disallowed/i.test(e.message || "")) {
          stream = await navigator.mediaDevices.getDisplayMedia(opts);
        } else {
          throw e;
        }
      }
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      try {
        await video.play();
        await Promise.race([
          new Promise((r) => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(() => r()) : setTimeout(r, 300))),
          new Promise((r) => setTimeout(r, 1500))
        ]);
        await new Promise((r) => setTimeout(r, 350)); // beri waktu dialog pemilih menutup
        if (!video.videoWidth) throw new Error("Tidak ada gambar yang diterima dari layar.");
        const c = document.createElement("canvas");
        c.width = video.videoWidth;
        c.height = video.videoHeight;
        c.getContext("2d").drawImage(video, 0, 0);
        return c;
      } finally {
        stream.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
      }
    }

    // Tampilkan hasil tangkapan layar penuh, lalu biarkan pengguna menyeret kotak area.
    function selectRegion(shot, doc) {
      return new Promise((resolve) => {
        const win = doc.defaultView;
        const vw = win.innerWidth, vh = win.innerHeight;
        const k = Math.min(vw / shot.width, vh / shot.height);
        const w = shot.width * k, h = shot.height * k;
        const left = (vw - w) / 2, top = (vh - h) / 2;

        const ov = doc.createElement("div");
        ov.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0b0f14;cursor:crosshair;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;font:13px system-ui,sans-serif";

        const view = doc.createElement("canvas");
        view.width = shot.width;
        view.height = shot.height;
        view.getContext("2d").drawImage(shot, 0, 0);
        view.style.cssText = "position:absolute;left:" + left + "px;top:" + top + "px;width:" + w + "px;height:" + h + "px;pointer-events:none";

        const sel = doc.createElement("div");
        sel.style.cssText = "position:absolute;display:none;border:2px solid #4fb3d1;box-shadow:0 0 0 9999px rgba(0,0,0,.55);pointer-events:none";

        const bar = doc.createElement("div");
        bar.style.cssText = "position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:94%;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:6px 10px;border-radius:14px;background:rgba(20,26,33,.94);color:#fff;cursor:default";
        const hint = doc.createElement("span");
        hint.textContent = "Seret untuk memilih area";
        bar.append(hint);
        const mkBtn = (label, fn) => {
          const b = doc.createElement("button");
          b.type = "button";
          b.textContent = label;
          b.style.cssText = "font:inherit;color:#fff;background:#2a7d99;border:0;border-radius:8px;padding:4px 10px;cursor:pointer";
          b.addEventListener("pointerdown", (e) => e.stopPropagation());
          b.addEventListener("click", fn);
          bar.append(b);
        };

        const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); done(null); } };
        const done = (result) => {
          doc.removeEventListener("keydown", onKey, true);
          ov.remove();
          resolve(result);
        };
        mkBtn("Seluruh gambar", () => done(shot));
        mkBtn("Batal", () => done(null));

        const clampX = (x) => Math.min(Math.max(x, left), left + w);
        const clampY = (y) => Math.min(Math.max(y, top), top + h);
        let start = null, cur = null;

        const paint = () => {
          const x = Math.min(start.x, cur.x), y = Math.min(start.y, cur.y);
          sel.style.left = x + "px";
          sel.style.top = y + "px";
          sel.style.width = Math.abs(cur.x - start.x) + "px";
          sel.style.height = Math.abs(cur.y - start.y) + "px";
        };

        ov.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          start = cur = { x: clampX(e.clientX), y: clampY(e.clientY) };
          ov.setPointerCapture(e.pointerId);
          sel.style.display = "block";
          paint();
        });
        ov.addEventListener("pointermove", (e) => {
          if (!start) return;
          cur = { x: clampX(e.clientX), y: clampY(e.clientY) };
          paint();
        });
        ov.addEventListener("pointerup", (e) => {
          if (!start) return;
          cur = { x: clampX(e.clientX), y: clampY(e.clientY) };
          const x0 = Math.min(start.x, cur.x), y0 = Math.min(start.y, cur.y);
          const dx = Math.abs(cur.x - start.x), dy = Math.abs(cur.y - start.y);
          start = null;
          if (dx < 8 || dy < 8) { sel.style.display = "none"; return; } // klik biasa: abaikan
          const sx = (x0 - left) / k, sy = (y0 - top) / k, sw = dx / k, sh = dy / k;
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(sw));
          c.height = Math.max(1, Math.round(sh));
          c.getContext("2d").drawImage(shot, sx, sy, sw, sh, 0, 0, c.width, c.height);
          done(c);
        });

        ov.append(view, sel, bar);
        doc.body.append(ov);
        doc.addEventListener("keydown", onKey, true);
      });
    }

    async function takeShot() {
      if (shooting || busy) return;
      shooting = true;
      btnShotEl.disabled = true;
      try {
        if (pending.length >= MAX_IMAGES) {
          add("Maksimal " + MAX_IMAGES + " gambar per pesan.", "err");
          return;
        }
        const full = await grabFrame();
        // Tampilkan pemilih area di jendela yang sedang terlihat: halaman ini, atau jendela melayang
        // jika pengguna memilih tab lain (sehingga tab ini tersembunyi).
        const doc = document.visibilityState === "visible" ? document : (pip ? pip.document : document);
        const part = await selectRegion(full, doc);
        if (part) {
          pending.push(fromCanvas(part));
          renderStrip();
          try { (pip || window).focus(); } catch {}
          input.focus();
        }
      } catch (e) {
        if (e && (e.name === "NotAllowedError" || e.name === "AbortError")) {
          add("Screenshot dibatalkan atau tidak diizinkan.", "err");
        } else {
          add("Screenshot gagal: " + (e && e.message ? e.message : e), "err");
        }
      } finally {
        shooting = false;
        btnShotEl.disabled = false;
      }
    }

    btnShotEl.addEventListener("click", takeShot);

    /* ----- Kirim ke Gemini ----- */

    async function send(text, images) {
      const key = (store.get("gemini_key") || "").trim();
      const model = (store.get("gemini_model") || DEFAULT_MODEL).trim();
      if (!key) {
        add("API key belum diisi. Buka Pengaturan, tempel key, lalu pilih Simpan.", "err");
        toggleSettings(true);
        return false;
      }

      const parts = images.map((im) => ({ inline_data: { mime_type: "image/jpeg", data: im.data } }));
      if (text) parts.push({ text });
      history.push({ role: "user", parts });
      add(text, "user", images.map((im) => im.url));
      const wait = add("Menunggu jawaban…", "bot wait");
      busy = true; btnSend.disabled = true;

      try {
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({ contents: history })
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || ("Permintaan gagal (kode " + res.status + ")."));
        const reply = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
        if (!reply) {
          const why = data.promptFeedback?.blockReason || data.candidates?.[0]?.finishReason || "tidak diketahui";
          throw new Error("Gemini tidak mengembalikan teks. Alasan: " + why + ".");
        }
        history.push({ role: "model", parts: [{ text: reply }] });
        setBot(wait, reply);
        return true;
      } catch (e) {
        history.pop();
        wait.className = "msg err";
        wait.textContent = e.message + " Periksa API key, nama model, dan koneksi internet.";
        return false;
      } finally {
        busy = false; btnSend.disabled = false;
        box.scrollTop = box.scrollHeight;
        input.focus();
      }
    }

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if ((!text && !pending.length) || busy) return;
      const images = pending;
      pending = []; renderStrip();
      input.value = ""; input.style.height = "auto";
      send(text, images);
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        formEl.requestSubmit();
      }
    });
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 140) + "px";
    });

    /* ----- Jendela melayang ----- */

    function injectStyles(doc) {
      const link = doc.createElement("link");
      link.rel = "stylesheet";
      link.href = CDN.katexCss;
      doc.head.append(link);
      const st = doc.createElement("style");
      st.textContent = CSS;
      doc.head.append(st);
    }

    function showOpenButton() {
      if (document.getElementById("gemini-open-btn")) return;
      const b = document.createElement("button");
      b.id = "gemini-open-btn";
      b.type = "button";
      b.textContent = "Buka Gemini";
      b.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647;padding:10px 14px;border-radius:999px;border:0;background:#0f6e8c;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)";
      b.addEventListener("click", async () => { if (await floatWindow()) b.remove(); });
      document.body.append(b);
    }

    async function floatWindow() {
      if (pip) { try { pip.focus(); } catch {} return true; }
      if (!("documentPictureInPicture" in window)) {
        console.error("[Gemini] Browser ini tidak mendukung jendela melayang. Pakai Chrome/Edge terbaru di halaman https.");
        return false;
      }
      try {
        pip = await documentPictureInPicture.requestWindow({ width: 380, height: 560 });
      } catch (e) {
        console.warn("[Gemini] Jendela melayang gagal dibuka:", e.message);
        return false;
      }
      pip.addEventListener("pagehide", dock);
      injectStyles(pip.document);
      pip.document.documentElement.lang = "id";
      pip.document.title = "Gemini";
      pip.document.body.append(app);
      input.focus();
      return true;
    }

    function dock() {
      if (!pip) return;
      pip = null;
      root.append(app);   // simpan kembali; riwayat chat tetap ada
      showOpenButton();   // jalan pintas untuk membukanya lagi
    }

    btnFloatEl.hidden = true; // tombol ini tidak perlu di mode console

    showEmpty();
    if (!store.get("gemini_key")) toggleSettings(true);

    floatWindow().then((ok) => { if (!ok) showOpenButton(); });
    return floatWindow;
  }

  /* ---------- 3. Jalankan ---------- */

  function boot() {
    if (window.geminiMelayang) { window.geminiMelayang(); return; } // sudah pernah dijalankan
    setupPage();
    window.geminiMelayang = startApp();
    CDN.scripts.reduce((p, src) => p.then(() => loadScript(src)), Promise.resolve());
  }

  boot();
})();
