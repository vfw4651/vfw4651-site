/* Shared header, footer, home-page widgets, social panels */
(function () {
  const S = window.SITE;
  const E = window.VFWEvents;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const page = (document.body.dataset.page || "home");
  // Facebook: the Page is the public face once it exists; the Group stays as the members' conversation.
  const FB = (S.links.facebookPage || S.links.facebook);
  const FB_GROUP = S.links.facebookPage ? S.links.facebook : "";

  const NAV = [
    ["home", "index.html", "Home"],
    ["mission", "our-mission.html", "Our Mission"],
    ["history", "history.html", "History"],
    ["calendar", "calendar.html", "Calendar"],
    ["community", "community.html", "Community"],
    ["auxiliary", "auxiliary.html", "Auxiliary"],
    ["spaces", "event-spaces.html", "Event Spaces"],
    ["contact", "contact.html", "Contact"],
    ["join", "join-us.html", "Join Us", "cta"]
  ];
  // Footer "Explore" list: the menu pages plus Charter Members, Post Officers, Our Campus, the Canteen, the FAQ and How the Post Works, which are not in the menu.
  const FOOT = NAV.flatMap(n => n[0] === "history" ? [n, ["charter", "charter-members.html", "Charter Members"], ["officers", "officers.html", "Post Officers"], ["campus", "campus.html", "Our Campus"]]
    : n[0] === "calendar" ? [n, ["canteen", "canteen.html", "The Canteen"]]
    : n[0] === "contact" ? [n, ["faq", "faq.html", "FAQ"], ["how", "how-we-work.html", "How the Post Works"]] : [n]);

  function header() {
    const mark = S.emblem ? `<img src="${esc(S.emblem)}" alt="">` : `<span class="mark" aria-hidden="true">4651</span>`;
    const links = NAV.map(([k, href, label, cls]) =>
      `<li><a href="${href}" ${cls ? `class="${cls}"` : ""} ${k === page ? 'aria-current="page"' : ""}>${label}</a></li>`).join("");
    return `<a class="skip" href="#main">Skip to content</a>
    <div class="topbar"><div class="wrap"><span>${esc(S.address.join(", "))}${S.meetings ? " · Meetings: " + esc(S.meetings) : ""}</span>
      <span>${S.phone ? `<a href="tel:${esc(S.phone.replace(/\D/g, ""))}">${esc(S.phone)}</a> · ` : ""}<a href="${esc(FB)}" target="_blank" rel="noopener">Facebook</a> · <a href="${esc(S.links.instagram)}" target="_blank" rel="noopener">Instagram</a></span></div></div>
    <header class="site-header"><div class="wrap">
      <a class="brand" href="index.html">${mark}<span><span class="t1">${esc(S.short)}</span><span class="t2">${esc(S.tagline)}</span></span></a>
      <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav id="nav" aria-label="Main"><ul>${links}</ul></nav>
    </div></header>`;
  }

  function footer() {
    return `<footer><div class="wrap">
      <div class="cols">
        <div><h3>${esc(S.name)}</h3><p>Veterans of Foreign Wars of the United States, Post 4651.<br>An active social and mutual-aid club for veteran fellowship and citizenship.</p></div>
        <div><h3>Visit</h3><p>${S.address.map(esc).join("<br>")}<br>${S.phone ? `<a href="tel:${esc(S.phone.replace(/\D/g, ""))}">${esc(S.phone)}</a><br>` : ""}${S.email ? `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a><br>` : ""}${S.meetings ? "Meetings: " + esc(S.meetings) : ""}</p></div>
        <div><h3>Explore</h3><ul>${FOOT.map(([k, h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
        <div><h3>Follow</h3><ul><li><a href="${esc(FB)}" target="_blank" rel="noopener">Facebook</a></li>${FB_GROUP ? `<li><a href="${esc(FB_GROUP)}" target="_blank" rel="noopener">Members' Facebook group</a></li>` : ""}<li><a href="${esc(S.links.instagram)}" target="_blank" rel="noopener">Instagram @${esc(S.links.instagramHandle)}</a></li><li><a href="${esc(S.links.deptCalendar)}" target="_blank" rel="noopener">VFW Dept. of RI calendar</a></li></ul></div>
      </div>
      <div class="legal">© <span id="yr"></span> ${esc(S.name)}. VFW and Veterans of Foreign Wars are marks of the Veterans of Foreign Wars of the U.S. This site is maintained by post volunteers.</div>
    </div></footer>`;
  }

  document.body.insertAdjacentHTML("afterbegin", header());
  document.body.insertAdjacentHTML("beforeend", footer());
  const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
  const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  btn.addEventListener("click", () => { const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });

  // ----- placeholders: [data-site="phone"] etc. -----
  document.querySelectorAll("[data-site]").forEach(el => {
    const k = el.dataset.site;
    const map = { phone: S.phone, email: S.email, address: S.address.join(", "), meetings: S.meetings, name: S.name, joinForm: S.links.joinForm, eligibility: S.links.eligibility, facebook: FB, facebookGroup: FB_GROUP, instagram: S.links.instagram };
    const v = map[k] || "";
    if (el.tagName === "A") { el.href = k === "phone" ? "tel:" + v.replace(/\D/g, "") : k === "email" ? "mailto:" + v : v; if (!el.textContent.trim()) el.textContent = v; if (!v) el.hidden = true; }
    else el.textContent = v;
  });

  // Contact page: the Facebook row names whichever account FB points at; the group row appears once a Page exists.
  document.querySelectorAll('a[data-site="facebook"]').forEach(a => { if (a.textContent.trim() === "Facebook") a.textContent = S.links.facebookPage ? "Our Facebook page" : "Our Facebook group"; });
  document.querySelectorAll("[data-fb-group]").forEach(li => { li.hidden = !FB_GROUP; });

  // ----- next meeting: [data-next-meeting], from data/events-post.json (fallback: the "last Wednesday" rule) -----
  // S.meetingChanges maps a usual date to a moved date ("" = not set yet).
  (function () {
    const els = document.querySelectorAll("[data-next-meeting]");
    if (!els.length) return;
    const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const changes = S.meetingChanges || {}, now = new Date();
    let text = "";
    for (let i = 0; i < 12 && !text; i++) {
      const last = new Date(now.getFullYear(), now.getMonth() + i + 1, 0);        // last day of that month
      last.setDate(last.getDate() - ((last.getDay() - 3 + 7) % 7));                // back up to Wednesday
      const moved = changes[iso(last)];
      const month = last.toLocaleDateString("en-US", { month: "long" });
      if (moved === "") {                                                          // moved, new date not set
        if (new Date(last.getFullYear(), last.getMonth() + 1, 1) > now) text = month + " date to be announced";
        continue;
      }
      const day = moved ? new Date(moved + "T12:00") : last;
      if (new Date(day.getFullYear(), day.getMonth(), day.getDate(), 20) < now) continue;   // already over
      text = day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + (S.meetingTime ? ", " + S.meetingTime : "");
    }
    els.forEach(el => { el.textContent = text || S.meetings; });

    // The Post's calendar file (data/events-post.json) is the source of truth.
    const C = S.calendar || {};
    if (!S.meetingTitle || !E) return;
    const want = S.meetingTitle.toLowerCase(), tz = C.timezone;
    E.loadEvents(now, new Date(now.getTime() + 100 * 86400000)).then(({ events }) => {
      const m = events.find(e => !e.external && !e.allDay && e.end >= now && e.title.toLowerCase().includes(want));
      if (!m) return;
      const day = m.start.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: tz });
      const time = m.start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).replace(/\s?AM$/, " a.m.").replace(/\s?PM$/, " p.m.");
      els.forEach(el => { el.textContent = day + ", " + time; });
    }).catch(() => {});
  })();
  document.querySelectorAll("[data-greeters]").forEach(el => {
    const g = S.greeters || [];
    el.textContent = !g.length ? "a Post officer" : g.length < 3 ? g.join(" or ") : g.slice(0, -1).join(", ") + ", or " + g[g.length - 1];
  });

  // ----- room for rent: homepage banner + status on housing.html -----
  const H = S.housing;
  if (H) {
    const st = document.getElementById("housing-status");
    if (st && !H.available) st.removeAttribute("data-open");
    const hero = document.querySelector(".hero");
    if (H.available && hero) hero.insertAdjacentHTML("afterend",
      `<div class="housing-banner"><div class="wrap"><span><b>Room for rent</b> upstairs at the Post, 5 Haven Ave. Utilities &amp; WiFi included.</span><a class="btn sm" href="${esc(H.page)}">Details</a></div></div>`);
  }

  // ----- home: next events -----
  const up = document.getElementById("upcoming");
  if (up) {
    const now = new Date(), to = new Date(now.getTime() + 120 * 86400000);
    E.loadEvents(new Date(now.getFullYear(), now.getMonth(), now.getDate()), to).then(({ events }) => {
      const next = events.filter(e => e.end >= now).slice(0, 4);
      up.innerHTML = "";
      if (!next.length) { up.innerHTML = `<li class="empty">No upcoming events posted yet — check the <a href="calendar.html">full calendar</a>.</li>`; return; }
      next.forEach(e => up.appendChild(E.eventCard(e, { compact: true })));
    });
  }

  // ----- social panels -----
  // Add id="social" to any page's markup to render Facebook + Instagram panels there.
  // Add data-only="instagram" (or "facebook") on that element to show just one platform.
  document.querySelectorAll("#social, [data-social]").forEach(soc => {
    const L = S.links;
    const only = soc.dataset.only || "";
    const ig = S.instagramFeedId
      ? `<behold-widget feed-id="${esc(S.instagramFeedId)}"></behold-widget>`
      : `<div class="follow"><p>See photos and updates from the post on Instagram.</p><a class="btn navy" target="_blank" rel="noopener" href="${esc(L.instagram)}">Follow @${esc(L.instagramHandle)}</a></div>`;
    let fb;
    if (L.facebookPage) {
      // Live timeline from Facebook's Page Plugin. It went blank for a while in Nov 2026 and was working again,
      // signed in or out, on Dec 22, 2026. The Follow button and group link stay below it, so the panel is
      // still useful if the feed fails again. To go back to the plain card, delete the fb-feed div.
      fb = `<div class="fb-feed" data-page="${esc(L.facebookPage)}"></div>
        <div class="follow"><a class="btn navy" target="_blank" rel="noopener" href="${esc(L.facebookPage)}">Follow our Facebook Page</a></div>` +
        (FB_GROUP ? `<p class="note" style="margin:.75rem 0 0">Members and friends: join the conversation in our <a target="_blank" rel="noopener" href="${esc(FB_GROUP)}">Facebook group</a>.</p>` : "");
    } else {
      fb = `<div class="follow"><p>Join the conversation, RSVP and see announcements in our Facebook group.</p><a class="btn navy" target="_blank" rel="noopener" href="${esc(L.facebook)}">Open our Facebook group</a></div>`;
    }
    const panels = { facebook: `<div class="panel"><header>Facebook</header><div class="body">${fb}</div></div>`,
                      instagram: `<div class="panel"><header>Instagram</header><div class="body">${ig}</div></div>` };
    soc.innerHTML = only ? (panels[only] || "") : panels.facebook + panels.instagram;
    // The plugin draws at a fixed pixel width (180 to 500), so size it to the panel, and again if the panel changes.
    const feed = soc.querySelector(".fb-feed");
    if (feed) {
      let drawn = 0, timer;
      const draw = () => {
        const w = Math.max(180, Math.min(500, Math.floor(feed.clientWidth)));
        if (w === drawn) return;
        drawn = w;
        feed.innerHTML = `<iframe title="Latest posts from our Facebook Page" loading="lazy" width="${w}" height="560" style="width:${w}px" src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(feed.dataset.page)}&amp;tabs=timeline&amp;width=${w}&amp;height=560"></iframe>`;
      };
      draw();
      window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(draw, 300); });
    }
    if (S.instagramFeedId && (!only || only === "instagram")) { const s = document.createElement("script"); s.type = "module"; s.src = "https://w.behold.so/widget.js"; document.head.appendChild(s); }
  });
})();

/* Charter members: each profile card shows its name, dates and the start of the story at one
   uniform size, with a button to read the rest. Without JavaScript the cards show in full. */
(function () {
  const cards = document.querySelectorAll(".cm-grid .cm");
  if (!cards.length) return;
  cards.forEach((card, i) => {
    const head = card.querySelector(".cm-years") || card.querySelector("h3");
    const body = document.createElement("div");
    body.className = "cm-body";
    body.id = (card.id || "cm" + i) + "-more";
    while (head.nextSibling) body.appendChild(head.nextSibling);
    card.appendChild(body);
    const name = card.querySelector("h3").textContent;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cm-toggle";
    btn.setAttribute("aria-controls", body.id);
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = 'Read more<span class="sr-only"> about ' + name + "</span>";
    card.appendChild(btn);
    card.classList.add("cm-fold");
    btn.addEventListener("click", e => { e.stopPropagation(); setOpen(card, !card.classList.contains("open")); });
    card.addEventListener("click", e => { if (!card.classList.contains("open") && !card.classList.contains("fits") && !e.target.closest("a")) setOpen(card, true); });
  });
  function fit() {
    cards.forEach(card => {
      if (card.classList.contains("open")) return;
      const b = card.querySelector(".cm-body");
      card.classList.remove("fits");
      card.classList.toggle("fits", b.scrollHeight <= b.clientHeight + 2);
    });
  }
  fit();
  window.addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);
  function setOpen(card, open) {
    card.classList.toggle("open", open);
    const btn = card.querySelector(".cm-toggle");
    btn.setAttribute("aria-expanded", String(open));
    btn.firstChild.textContent = open ? "Show less" : "Read more";
    if (!open && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
  }
  function fromHash() {
    const t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && t.classList.contains("cm-fold")) { setOpen(t, true); t.scrollIntoView({ block: "start" }); }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();

/* History: Mack's and Nelson's cards show the portrait, name and first three facts; the rest
   opens with a button. While both are closed they keep one height; an open card grows alone. */
(function () {
  const grid = document.querySelector(".namesakes");
  if (!grid) return;
  const cards = grid.querySelectorAll(".namesake");
  cards.forEach((card, i) => {
    const facts = card.querySelector(".facts");
    if (!facts || facts.children.length <= 3) return;
    facts.id = facts.id || "namesake-facts-" + i;
    const name = card.querySelector("h3").textContent;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cm-toggle ns-toggle";
    btn.setAttribute("aria-controls", facts.id);
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = 'Read more<span class="sr-only"> about ' + name + "</span>";
    card.appendChild(btn);
    card.classList.add("ns-fold");
    const set = open => {
      card.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.firstChild.textContent = open ? "Show less" : "Read more";
      grid.classList.toggle("ns-any-open", !!grid.querySelector(".ns-fold.open"));
    };
    btn.addEventListener("click", e => { e.stopPropagation(); set(!card.classList.contains("open")); });
    card.addEventListener("click", e => { if (!card.classList.contains("open") && !e.target.closest("a")) set(true); });
  });
})();

/* Click to expand: any element with data-fold="N" shows its first N children; the rest open
   with a button placed after it. data-fold-more sets the button text (default "Read more"). */
(function () {
  document.querySelectorAll("[data-fold]").forEach((el, i) => {
    const n = parseInt(el.dataset.fold, 10) || 1;
    const kids = Array.from(el.children);
    if (kids.length <= n + 1) return;
    kids.slice(n).forEach(k => k.classList.add("fold-extra"));
    el.id = el.id || "fold-" + i;
    const more = el.dataset.foldMore || "Read more";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cm-toggle fold-toggle";
    btn.setAttribute("aria-controls", el.id);
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = more;
    el.insertAdjacentElement("afterend", btn);
    el.classList.add("folded");
    const set = open => {
      el.classList.toggle("folded", !open);
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Show less" : more;
      if (!open && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    };
    btn.addEventListener("click", () => set(el.classList.contains("folded")));
    const fromHash = () => {
      const t = location.hash && document.getElementById(location.hash.slice(1));
      if (t && el.contains(t) && t.closest(".fold-extra")) { set(true); t.scrollIntoView({ block: "start" }); }
    };
    window.addEventListener("hashchange", fromHash);
    fromHash();
  });
})();
