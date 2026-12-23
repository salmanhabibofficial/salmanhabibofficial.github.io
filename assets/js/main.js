/* ==========================================================================
   Salman Habib — Portfolio scripts
   ========================================================================== */

/* -----------------------------------------------------------------------
   CONTACT FORM SETTINGS (EmailJS — free plan: 200 emails / month)
   Fill these 4 values after you set up EmailJS (see portfolio-extras/SETUP-GUIDE.md).
   Until they are filled in, the form opens the visitor's email app instead.
   ----------------------------------------------------------------------- */
const CONTACT = {
  emailjsPublicKey: "kl_yHWEvJd-4yktjT", // Account → General → Public Key
  emailjsServiceId: "service_gmail", // Email Services → your Gmail service ID
  ownerTemplateId: "template_wsr2tyd", // Template that emails YOU the message
  autoReplyTemplateId: "template_tr8r9x2", // Template that emails the VISITOR a confirmation
  myEmail: "salmanhabib3996@gmail.com",
  whatsapp: "923401819049"
};

(function () {
  "use strict";
  window.__siteReady = true;

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Load state (hero entrance) ---------- */
  const markLoaded = () => requestAnimationFrame(() => doc.classList.add("is-loaded"));
  if (document.readyState === "complete") markLoaded();
  else window.addEventListener("load", markLoaded, { once: true });
  setTimeout(markLoaded, 1200); // never wait too long for slow images

  /* ---------- Year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Header: scrolled / hide on scroll down / progress ---------- */
  const header = $("#header");
  const progress = $(".progress");
  const waFloat = $(".wa-float");
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", y > 20);
    if (!doc.classList.contains("menu-open")) {
      header.classList.toggle("is-hidden", y > lastY && y > 420);
    }
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (waFloat) waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.6);
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $(".burger");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    doc.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    if (open) header.classList.remove("is-hidden");
  };
  burger.addEventListener("click", () => setMenu(!doc.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && doc.classList.contains("menu-open")) { setMenu(false); burger.focus(); } });
  window.addEventListener("resize", () => { if (window.innerWidth >= 1024 && doc.classList.contains("menu-open")) setMenu(false); });

  /* ---------- Split headings into words (for reveal) ---------- */
  const splitWords = (root) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.textContent = p;
            inner.style.setProperty("--i", i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(root);
  };
  if (!reduceMotion) $$("[data-split]").forEach(splitWords);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$("[data-reveal], [data-split]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Counters ---------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (reduceMotion || !target) { el.textContent = target; return; }
    const dur = 1600;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(2, -10 * t);
    const tick = (now) => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * ease(t));
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    };
    el.textContent = "0";
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Active nav link ---------- */
  const navLinks = $$(".nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => nio.observe(s));
  }

  /* ---------- Live clocks ---------- */
  const clocks = $$("[data-clock]");
  const fmtCache = {};
  const updateClocks = () => {
    const now = new Date();
    clocks.forEach((el) => {
      const tz = el.dataset.clock;
      try {
        fmtCache[tz] = fmtCache[tz] || new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
        el.textContent = fmtCache[tz].format(now);
      } catch (e) { /* old browser: leave placeholder */ }
    });
  };
  updateClocks();
  setInterval(updateClocks, 15000);

  /* ---------- Project filters ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filters.forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      let n = 0;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.cat === f;
        p.classList.toggle("is-hidden", !show);
        p.classList.remove("is-entering");
        if (show) {
          p.classList.add("is-in");
          if (!reduceMotion) {
            void p.offsetWidth; // restart animation
            p.style.animationDelay = (n++ * 60) + "ms";
            p.classList.add("is-entering");
          }
        }
      });
    });
  });

  /* ---------- "More live websites" toggle (phones) ---------- */
  const sitesGrid = $(".sites-grid");
  const sitesMore = $(".sites-more");
  if (sitesGrid && sitesMore) {
    sitesMore.addEventListener("click", () => {
      const open = sitesGrid.classList.toggle("is-open");
      sitesMore.setAttribute("aria-expanded", String(open));
      sitesMore.querySelector("span").textContent = open ? "Show fewer websites" : "Show all 22 websites";
    });
  }

  /* ---------- Desktop-only interactions ---------- */
  if (finePointer && !reduceMotion) {
    // Card spotlight
    $$(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });

    // Magnetic buttons
    $$("[data-magnetic]").forEach((el) => {
      const strength = 0.22;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate3d(${x}px, ${y - 2}px, 0)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    // Cursor bubble over projects
    const bubble = document.createElement("div");
    bubble.className = "cursor-bubble";
    bubble.setAttribute("aria-hidden", "true");
    bubble.innerHTML = '<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';
    document.body.appendChild(bubble);
    const label = bubble.querySelector("span");
    let bx = 0, by = 0, tx = 0, ty = 0, active = false, raf = null;
    const loop = () => {
      bx += (tx - bx) * 0.2; by += (ty - by) * 0.2;
      bubble.style.transform = `translate3d(${bx}px, ${by}px, 0) translate(-50%, -50%) scale(${active ? 1 : 0})`;
      if (active || Math.abs(tx - bx) > 0.5 || Math.abs(ty - by) > 0.5) raf = requestAnimationFrame(loop);
      else raf = null;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    $$("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", (e) => {
        label.textContent = el.dataset.cursor;
        tx = bx = e.clientX; ty = by = e.clientY;
        active = true; bubble.classList.add("is-on"); kick();
      });
      el.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; kick(); });
      el.addEventListener("pointerleave", () => { active = false; bubble.classList.remove("is-on"); kick(); });
    });

    // Portrait tilt
    const portrait = $("[data-tilt]");
    const frame = portrait && $(".portrait__frame", portrait);
    if (portrait && frame) {
      const hero = $(".hero");
      hero.addEventListener("pointermove", (e) => {
        const r = portrait.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        frame.style.transform = `rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg)`;
      });
      hero.addEventListener("pointerleave", () => { frame.style.transform = ""; });
    }
  }

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  if (!form) return;
  const F = (n) => form.elements.namedItem(n);
  const success = $("#form-success");
  const status = $(".form__status", form);
  const submitBtn = $("button[type=submit]", form);
  const budgetField = $(".budget-field", form);
  const startedAt = Date.now();

  const syncBudget = () => {
    const val = (form.querySelector("input[name=inquiry]:checked") || {}).value;
    budgetField.hidden = val !== "Freelance project";
  };
  $$("input[name=inquiry]", form).forEach((r) => r.addEventListener("change", syncBudget));
  syncBudget();

  // Budget currency toggle (USD default, PKR approximate)
  const PKR_RATE = 280;
  const budgetSelect = F("budget");
  const fmtUSD = (n) => "$" + n.toLocaleString("en-US");
  const fmtPKR = (n) => "Rs " + (n * PKR_RATE).toLocaleString("en-US");
  const setCurrency = (cur) => {
    $$(".currency__btn", form).forEach((b) => { const on = b.dataset.currency === cur; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
    budgetField.classList.toggle("is-pkr", cur === "PKR");
    Array.from(budgetSelect.options).forEach((o) => {
      const min = +o.dataset.min, max = o.dataset.max === "" ? null : +o.dataset.max;
      if (!max && max !== null) { o.text = o.value = "Not sure yet"; return; }
      const label = (fmt) => max === null ? fmt(min) + "+" : min === 0 ? "Under " + fmt(max) : fmt(min) + " – " + fmt(max);
      o.text = cur === "PKR" ? label(fmtPKR) : label(fmtUSD);
      o.value = cur === "PKR" ? `${label(fmtPKR)} (≈ ${label(fmtUSD)})` : label(fmtUSD);
    });
  };
  $$(".currency__btn", form).forEach((b) => b.addEventListener("click", () => setCurrency(b.dataset.currency)));
  setCurrency("USD");

  // Buttons elsewhere on the page can preselect the inquiry type
  $$("[data-inquiry]").forEach((a) => {
    a.addEventListener("click", () => {
      const radio = $$("input[name=inquiry]", form).find((r) => r.value === a.dataset.inquiry);
      if (radio) { radio.checked = true; syncBudget(); }
      setTimeout(() => { const n = $("#f-name"); if (n) n.focus({ preventScroll: true }); }, 900);
    });
  });

  const setError = (input, msg) => {
    const field = input.closest(".field");
    field.classList.toggle("has-error", !!msg);
    const err = $(".field__err", field);
    if (err) err.textContent = msg || "";
  };
  const validate = () => {
    let ok = true;
    const name = F("name").value.trim();
    const email = F("email").value.trim();
    const message = F("message").value.trim();
    if (name.length < 2) { setError(F("name"), "Please enter your name."); ok = false; } else setError(F("name"), "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError(F("email"), "Please enter a valid email address."); ok = false; } else setError(F("email"), "");
    if (message.length < 10) { setError(F("message"), "Please write a short message (at least 10 characters)."); ok = false; } else setError(F("message"), "");
    return ok;
  };
  ["name", "email", "message"].forEach((n) => F(n).addEventListener("input", () => { if (F(n).closest(".field").classList.contains("has-error")) validate(); }));

  const showStatus = (type, html) => {
    status.className = "form__status " + (type ? "is-" + type : "");
    status.innerHTML = html || "";
  };
  const setLoading = (on) => { submitBtn.classList.toggle("is-loading", on); submitBtn.disabled = on; };

  const karachiTime = () => {
    try {
      return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(new Date()) + " (Karachi)";
    } catch (e) { return new Date().toString(); }
  };

  const sendEmailJS = (templateId, params) =>
    fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id: CONTACT.emailjsServiceId, template_id: templateId, user_id: CONTACT.emailjsPublicKey, template_params: params })
    }).then((r) => { if (!r.ok) return r.text().then((t) => { throw new Error(t || r.status); }); return r; });

  const fallbackLinks = () =>
    `You can also email me at <a href="mailto:${CONTACT.myEmail}">${CONTACT.myEmail}</a> or <a href="https://wa.me/${CONTACT.whatsapp}" target="_blank" rel="noopener">message me on WhatsApp</a>.`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showStatus("", "");
    if (F("website").value) return; // honeypot: bots fill hidden fields
    if (!validate()) { const bad = $(".has-error input, .has-error textarea", form); if (bad) bad.focus(); return; }
    if (Date.now() - startedAt < 2500) { showStatus("error", "That was quick! Please wait a moment and try again."); return; }
    const last = parseInt(localStorage.getItem("sh_last_send") || "0", 10);
    if (Date.now() - last < 60000) { showStatus("error", "You just sent a message. Please wait a minute before sending another. " + fallbackLinks()); return; }

    const data = {
      name: F("name").value.trim(),
      email: F("email").value.trim(),
      phone: F("phone").value.trim() || "Not provided",
      company: F("company").value.trim() || "Not provided",
      inquiry: (form.querySelector("input[name=inquiry]:checked") || {}).value || "General",
      budget: budgetField.hidden ? "N/A" : F("budget").value,
      message: F("message").value.trim(),
      time: karachiTime(),
      page: location.href.split("#")[0]
    };
    data.reply_to = data.email;
    data.first_name = data.name.split(/\s+/)[0];

    const configured = CONTACT.emailjsPublicKey && CONTACT.emailjsServiceId && CONTACT.ownerTemplateId;

    if (!configured) {
      // Fallback until EmailJS is set up: open the visitor's email app with everything filled in
      const subject = `${data.inquiry} from ${data.name} (portfolio)`;
      const body = `${data.message}\n\n—\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nCompany: ${data.company}\nBudget: ${data.budget}`;
      window.location.href = `mailto:${CONTACT.myEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showStatus("info", "Your email app should open with your message ready to send. If nothing happens, " + fallbackLinks().charAt(0).toLowerCase() + fallbackLinks().slice(1));
      return;
    }

    setLoading(true);
    try {
      await sendEmailJS(CONTACT.ownerTemplateId, data);
      if (CONTACT.autoReplyTemplateId) {
        try { await sendEmailJS(CONTACT.autoReplyTemplateId, data); } catch (err) { /* confirmation is a bonus; your copy already arrived */ }
      }
      localStorage.setItem("sh_last_send", String(Date.now()));
      form.reset();
      syncBudget();
      form.style.display = "none";
      success.classList.add("is-visible");
      success.focus({ preventScroll: true });
    } catch (err) {
      showStatus("error", "Sorry, your message couldn't be sent right now. " + fallbackLinks());
    } finally {
      setLoading(false);
    }
  });

  $("#form-reset").addEventListener("click", () => {
    success.classList.remove("is-visible");
    form.style.display = "";
    showStatus("", "");
    F("name").focus();
  });
})();
