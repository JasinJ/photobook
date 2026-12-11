(function () {
  const bookEl = document.getElementById("book");
  const statusEl = document.getElementById("status");
  const counterEl = document.getElementById("counter");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const heartsEl = document.getElementById("hearts");

  const HEART = "\u2665";
  const DOODLES = ["\u2665", "\u2740", "\u2726", "\u2661", "\u273F"];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function corners(parent) {
    ["tl", "tr", "bl", "br"].forEach(function (pos) {
      parent.appendChild(el("span", "corner corner-" + pos));
    });
  }

  function lily(side) {
    const img = document.createElement("img");
    img.src = "images/lily.svg";
    img.alt = "";
    img.className = "lily lily-" + side;
    return img;
  }

  function redHearts(parent, count) {
    for (let i = 1; i <= count; i++) {
      parent.appendChild(el("span", "red-heart rh-" + i, HEART));
    }
  }

  function divider() {
    const d = el("div", "divider");
    d.appendChild(el("span", "divider-line"));
    d.appendChild(el("span", "divider-heart", HEART));
    d.appendChild(el("span", "divider-line"));
    return d;
  }

  function coverPage(data) {
    const page = el("div", "page page-cover");
    page.dataset.density = "hard";
    const inner = el("div", "cover-inner");
    corners(inner);

    if (data.coverTag) inner.appendChild(el("p", "cover-tag", data.coverTag));

    if (data.coverPhoto) {
      const wrap = el("div", "cover-photo");
      const img = document.createElement("img");
      img.src = data.coverPhoto;
      img.alt = "";
      img.draggable = false;
      wrap.appendChild(img);
      wrap.appendChild(el("span", "cover-photo-heart", HEART));
      inner.appendChild(wrap);
    }

    inner.appendChild(el("h1", "cover-title", data.title || "Photo Book"));
    inner.appendChild(divider());
    if (data.subtitle) inner.appendChild(el("p", "cover-subtitle", data.subtitle));
    inner.appendChild(el("p", "cover-hint", "Swipe to open"));
    page.appendChild(inner);
    return page;
  }

  function letterPage(letter) {
    const page = el("div", "page page-letter");
    const inner = el("div", "page-inner letter-inner");
    inner.appendChild(el("span", "letter-stamp", HEART));
    if (letter.greeting) inner.appendChild(el("p", "letter-greeting", letter.greeting));
    if (letter.body) inner.appendChild(el("p", "letter-body", letter.body));
    if (letter.signoff) inner.appendChild(el("p", "letter-signoff", letter.signoff));
    inner.appendChild(divider());
    inner.appendChild(lily("left"));
    redHearts(inner, 3);
    page.appendChild(inner);
    return page;
  }

  function closingLetterPages(letter) {
    const groups = letter.pages || [];
    return groups.map(function (paragraphs, i) {
      const first = i === 0;
      const last = i === groups.length - 1;
      const page = el("div", "page page-letter page-closing");
      const inner = el("div", "page-inner letter-inner closing-inner");
      const text = el("div", "letter-text");

      if (first && letter.greeting) text.appendChild(el("p", "letter-greeting", letter.greeting));
      paragraphs.forEach(function (p) { text.appendChild(el("p", "letter-para", p)); });
      if (last) {
        if (letter.signoff) text.appendChild(el("p", "letter-signoff", letter.signoff));
        if (letter.signature) text.appendChild(el("p", "letter-signature", letter.signature));
        if (letter.dedication) text.appendChild(el("p", "letter-dedication", letter.dedication));
      } else {
        text.appendChild(el("p", "letter-more", "turn the page \u2665"));
      }

      inner.appendChild(text);
      inner.appendChild(lily(i % 2 ? "left" : "right"));
      redHearts(inner, 2);
      page.appendChild(inner);
      return page;
    });
  }

  function fitLetters() {
    bookEl.querySelectorAll(".letter-text").forEach(function (text) {
      text.style.fontSize = "";
      if (!text.clientHeight) return;
      let size = parseFloat(getComputedStyle(text).fontSize);
      while (text.scrollHeight > text.clientHeight && size > 10) {
        size -= 0.5;
        text.style.fontSize = size + "px";
      }
    });
  }

  function polaroid(src, alt, tapeIndex) {
    const card = el("div", "polaroid");
    card.appendChild(el("span", "tape tape-" + (tapeIndex % 4)));
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    card.appendChild(img);
    return card;
  }

  function photoPage(item, number) {
    const page = el("div", "page page-photo");
    const inner = el("div", "page-inner");

    const frame = el("figure", "photo-frame");
    const photos = item.photos || [item.photo];
    const alt = item.caption || "Photo " + number;

    if (photos.length > 1) {
      const collage = el("div", "collage collage-" + Math.min(photos.length, 4));
      photos.slice(0, 4).forEach(function (src, i) {
        collage.appendChild(polaroid(src, alt, number + i));
      });
      frame.appendChild(collage);
    } else {
      frame.appendChild(polaroid(photos[0], alt, number));
    }

    if (item.caption) frame.appendChild(el("figcaption", "caption", item.caption));

    inner.appendChild(frame);
    inner.appendChild(el("span", "doodle doodle-a", DOODLES[number % DOODLES.length]));
    inner.appendChild(el("span", "doodle doodle-b", DOODLES[(number + 2) % DOODLES.length]));
    inner.appendChild(lily(number % 2 ? "right" : "left"));
    redHearts(inner, 4);
    inner.appendChild(el("span", "page-number", String(number)));
    page.appendChild(inner);
    return page;
  }

  function blankPage() {
    const page = el("div", "page page-blank");
    const inner = el("div", "page-inner");
    inner.appendChild(el("p", "blank-mark", HEART));
    page.appendChild(inner);
    return page;
  }

  function backCover(note) {
    const page = el("div", "page page-cover page-back");
    page.dataset.density = "hard";
    const inner = el("div", "cover-inner");
    corners(inner);
    inner.appendChild(el("span", "back-heart", HEART));
    inner.appendChild(el("p", "back-note", note || "The End"));
    page.appendChild(inner);
    return page;
  }

  function buildPages(data) {
    const pages = [coverPage(data)];
    if (data.letter) pages.push(letterPage(data.letter));
    (data.pages || []).forEach(function (item, i) {
      pages.push(photoPage(item, i + 1));
    });
    if (data.closingLetter) pages.push.apply(pages, closingLetterPages(data.closingLetter));
    // Two-page spreads need an even total so the back cover lands on its own side.
    if ((pages.length + 1) % 2 !== 0) pages.push(blankPage());
    pages.push(backCover(data.endNote));
    return pages;
  }

  function floatingHearts() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#ff8fab", "#e63946", "#f9c74f", "#ff5d8f", "#d00000", "#ffe5ec"];
    for (let i = 0; i < 16; i++) {
      const h = el("span", "float-heart", Math.random() < 0.75 ? HEART : "\u2726");
      h.style.left = Math.random() * 100 + "%";
      h.style.fontSize = 10 + Math.random() * 18 + "px";
      h.style.color = colors[i % colors.length];
      h.style.animationDuration = 9 + Math.random() * 10 + "s";
      h.style.animationDelay = -Math.random() * 18 + "s";
      heartsEl.appendChild(h);
    }
  }

  function updateCounter(flip) {
    const index = flip.getCurrentPageIndex();
    const total = flip.getPageCount();
    if (index === 0) counterEl.textContent = "Cover";
    else if (index >= total - 1) counterEl.textContent = "The End";
    else counterEl.textContent = index + " / " + (total - 2);
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= total - 1;
  }

  function init(data) {
    if (data.coverTag) document.title = data.coverTag + (data.title ? ", " + data.title : "");
    buildPages(data).forEach(function (p) { bookEl.appendChild(p); });

    const flip = new St.PageFlip(bookEl, {
      width: 550,
      height: 733,
      size: "stretch",
      minWidth: 260,
      maxWidth: 1000,
      minHeight: 350,
      maxHeight: 1350,
      showCover: true,
      usePortrait: true,
      mobileScrollSupport: false,
      maxShadowOpacity: 0.5,
      flippingTime: 800
    });

    flip.loadFromHTML(bookEl.querySelectorAll(".page"));
    statusEl.hidden = true;

    flip.on("flip", function () { updateCounter(flip); fitLetters(); });
    flip.on("changeOrientation", function () { updateCounter(flip); fitLetters(); });
    flip.on("changeState", function (e) { if (e.data === "read") fitLetters(); });
    window.addEventListener("resize", fitLetters);
    prevBtn.addEventListener("click", function () { flip.flipPrev(); });
    nextBtn.addEventListener("click", function () { flip.flipNext(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") flip.flipPrev();
      if (e.key === "ArrowRight") flip.flipNext();
    });

    updateCounter(flip);
    fitLetters();
  }

  /* ---------- Unlocking ---------- */

  const lockForm = document.getElementById("lock");
  const passwordEl = document.getElementById("password");
  const hintEl = document.getElementById("lock-hint");
  const errorEl = document.getElementById("lock-error");
  const unlockBtn = document.getElementById("unlock");
  let meta = null;
  let busy = false;

  function b64ToBytes(s) {
    return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); });
  }

  async function deriveKey(password) {
    const base = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b64ToBytes(meta.salt), iterations: meta.iterations, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
  }

  async function openSealed(key, url) {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error("Missing " + url);
    const buf = new Uint8Array(await res.arrayBuffer());
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
  }

  async function unlockPhotos(key, data) {
    const paths = new Set();
    if (data.coverPhoto) paths.add(data.coverPhoto);
    (data.pages || []).forEach(function (p) {
      if (p.photo) paths.add(p.photo);
      (p.photos || []).forEach(function (src) { paths.add(src); });
    });

    const urls = {};
    let done = 0;
    await Promise.all([...paths].map(async function (path) {
      const bytes = await openSealed(key, path);
      urls[path] = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
      unlockBtn.textContent = "Opening " + (++done) + " / " + paths.size;
    }));

    const swap = function (src) { return urls[src] || src; };
    if (data.coverPhoto) data.coverPhoto = swap(data.coverPhoto);
    (data.pages || []).forEach(function (p) {
      if (p.photo) p.photo = swap(p.photo);
      if (p.photos) p.photos = p.photos.map(swap);
    });
    return data;
  }

  function showBook(data) {
    lockForm.hidden = true;
    document.querySelector(".stage").hidden = false;
    document.querySelector(".controls").hidden = false;
    init(data);
  }

  lockForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!meta || busy) return;
    busy = true;
    errorEl.textContent = "";
    unlockBtn.disabled = true;
    unlockBtn.textContent = "Checking...";
    try {
      const key = await deriveKey(passwordEl.value);
      let data;
      try {
        data = JSON.parse(new TextDecoder().decode(await openSealed(key, "data/book.enc")));
      } catch (err) {
        if (err.name === "OperationError") throw new Error("wrong");
        throw err;
      }
      showBook(await unlockPhotos(key, data));
    } catch (err) {
      console.error(err);
      errorEl.textContent = err.message === "wrong"
        ? "That's not it, try again \u2665"
        : "Something went wrong: " + err.message;
      passwordEl.select();
      busy = false;
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Open";
    }
  });

  document.addEventListener("contextmenu", function (e) {
    if (e.target.closest(".book")) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  floatingHearts();

  if (typeof St === "undefined" || !St.PageFlip) {
    errorEl.textContent = "Could not load the page-flip library. Check your internet connection.";
    unlockBtn.disabled = true;
  } else if (!window.crypto || !crypto.subtle) {
    errorEl.textContent = "This page must be opened over https (or localhost) to unlock.";
    unlockBtn.disabled = true;
  } else {
    fetch("data/meta.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (m) {
        meta = m;
        if (m.hint) {
          hintEl.textContent = "Hint: " + m.hint;
          hintEl.hidden = false;
        }
      })
      .catch(function (err) {
        console.error(err);
        unlockBtn.disabled = true;
        errorEl.textContent = location.protocol === "file:"
          ? "Open this site through a web server (see README), not by double-clicking index.html."
          : "The book hasn't been locked yet. Run: python encrypt.py";
      });
  }
})();
