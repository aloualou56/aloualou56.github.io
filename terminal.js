/* ============================================================================
   The drop-down terminal. It opens with ~ or ` (not while typing in a field), the >_ button in
   the header, or a link to …/#terminal. Esc, `exit`, × or a click outside close it.
   It reads PROJECTS, AWARDS, STACK and KINDS from the main script in index.html, so new projects
   and awards show up here by themselves.
   To add a command, add an entry to COMMANDS below:
     name: { help: L("English", "Ελληνικά"), run: (args) => "html" }
   run() returns HTML, so pass every piece of text through esc(). Add hidden: true to keep a
   command out of `help`, and args: () => [...] to give Tab something to complete.
   ========================================================================== */
(() => {
  "use strict";
  const t = (en, el) => (lang === "el" ? el : en);
  const btn = document.getElementById("term-btn");
  if (!btn) return;

  /* ---------- the panel ---------- */
  const root = document.createElement("div");
  root.className = "term-root";
  root.hidden = true;
  root.innerHTML = `
    <div class="term-backdrop" data-close></div>
    <div class="term" id="term" role="dialog" aria-modal="true" aria-labelledby="term-title">
      <div class="term-top">
        <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span id="term-title" class="term-title">aloualou56@site: ~</span>
        <button class="term-x" type="button" data-close>×</button>
      </div>
      <div class="term-scroll" id="term-scroll">
        <div class="term-out" id="term-out" aria-live="polite"></div>
        <form class="term-line" id="term-form" autocomplete="off">
          <label class="term-ps" for="term-in"><b>aloualou56@site</b>:<i>~</i><em>$</em></label>
          <input id="term-in" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="send">
        </form>
      </div>
    </div>`;
  document.body.appendChild(root);
  const panel = root.querySelector("#term");
  const outEl = root.querySelector("#term-out");
  const scroller = root.querySelector("#term-scroll");
  const input = root.querySelector("#term-in");
  const closeBtn = root.querySelector(".term-x");

  let returnFocus = null, greeted = false, closeTimer = 0;
  const hist = [];
  let hIdx = 0;

  const print = (html, cls = "") => {
    const div = document.createElement("div");
    div.className = "term-o" + (cls ? " " + cls : "");
    div.innerHTML = html;
    outEl.appendChild(div);
    scroller.scrollTop = scroller.scrollHeight;
  };
  const PS = '<span class="term-ps"><b>aloualou56@site</b>:<i>~</i><em>$</em></span>';

  function open() {
    if (!root.hidden) { input.focus(); return; }
    clearTimeout(closeTimer);
    returnFocus = document.activeElement;
    root.hidden = false;
    closeBtn.setAttribute("aria-label", t("Close the terminal", "Κλείσιμο του τερματικού"));
    requestAnimationFrame(() => root.classList.add("is-open"));
    if (!greeted) {
      greeted = true;
      print(t(`<span class="c-muted"># aloualou56 terminal · type</span> <b class="c-acc">help</b> <span class="c-muted">to see the commands · Tab completes · ↑ ↓ history · Esc closes</span>`,
              `<span class="c-muted"># τερματικό aloualou56 · γράψτε</span> <b class="c-acc">help</b> <span class="c-muted">για τις εντολές · Tab συμπληρώνει · ↑ ↓ ιστορικό · Esc κλείνει</span>`));
    }
    input.focus({ preventScroll: true });
    btn.setAttribute("aria-expanded", "true");
  }
  function close({ restore = true } = {}) {
    if (root.hidden) return;
    root.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    closeTimer = setTimeout(() => { root.hidden = true; }, reducedMotion ? 0 : 200);
    if (location.hash === "#terminal") { try { window.history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    if (restore && returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
  }

  /* ---------- small helpers for output ---------- */
  const SECTIONS = { top: "top", projects: "projects", awards: "awards", about: "about", timeline: "timeline", tools: "stack", work: "work", contact: "contact" };
  const pad = (s, n) => s + " ".repeat(Math.max(1, n - s.length));
  const kindTag = (k) => `<span style="color:var(--c-${k})">${esc(T(KINDS[k]))}</span>`;
  const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const findProject = (q) => {
    q = (q || "").toLowerCase();
    if (!q) return null;
    const exact = PROJECTS.find((p) => p.id === q);
    if (exact) return exact;
    const byPrefix = PROJECTS.filter((p) => p.id.startsWith(q));
    if (byPrefix.length === 1) return byPrefix[0];
    return PROJECTS.find((p) => T(p.title).toLowerCase() === q) || null;
  };
  const sinceYear = () => Math.min(...PROJECTS.map((p) => Number(String(p.started).slice(0, 4))));
  const publicCount = () => PROJECTS.filter((p) => p.visibility === "public").length;
  const goto = (id) => {
    close({ restore: false });
    const el = document.getElementById(id);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }), reducedMotion ? 0 : 120);
  };

  /* ---------- the commands ---------- */
  const COMMANDS = {
    help: {
      help: L("show this list", "αυτή η λίστα"),
      run: () => {
        const rows = Object.entries(COMMANDS).filter(([, c]) => !c.hidden)
          .map(([n, c]) => `<b class="c-acc">${esc(pad(n + (c.usage ? " " + c.usage : ""), 26))}</b><span class="c-fg2">${esc(T(c.help))}</span>`);
        return rows.join("\n") + `\n\n<span class="c-muted">${t("# Tab completes commands and project names. There are a few hidden ones too.", "# Το Tab συμπληρώνει εντολές και ονόματα projects. Υπάρχουν και μερικές κρυφές.")}</span>`;
      }
    },
    whoami: {
      help: L("who made this site", "ποιος έφτιαξε αυτή τη σελίδα"),
      run: () => [
        `<b class="c-fg">Elias Akritidis</b> <span class="c-muted">· Ηλίας Ακριτίδης · aloualou56</span>`,
        `<span class="c-cyan">${pad(t("role", "ρόλος"), 10)}</span>${t("student developer · robotics teacher", "φοιτητής-developer · εκπαιδευτικός ρομποτικής")}`,
        `<span class="c-cyan">${pad(t("studies", "σπουδές"), 10)}</span>${t("2nd year, Computer, Informatics and Telecommunications Engineering, IHU Serres", "2ο έτος, Μηχανικών Πληροφορικής, Υπολογιστών και Τηλεπικοινωνιών, ΔΙΠΑΕ Σερρών")}`,
        `<span class="c-cyan">${pad(t("teaches", "διδάσκει"), 10)}</span>${ext(TEAM_URL, t("Robotic Sports, M.G.S. Panserraikos", "Αθλητική Ρομποτική, Μ.Γ.Σ. Πανσερραϊκός"))}`,
        `<span class="c-cyan">${pad(t("builds", "φτιάχνει"), 10)}</span>${esc(HEADLINE[lang].words.join(", "))}`,
        `<span class="c-cyan">${pad(t("based", "βάση"), 10)}</span>${t("Serres, Greece", "Σέρρες")}`
      ].join("\n")
    },
    ls: {
      usage: "[projects] [kind]",
      help: L("list projects, or only one kind (games, web, hardware…)", "λίστα projects, ή μόνο ενός είδους (games, web, hardware…)"),
      args: () => ["projects", ...Object.keys(KINDS)],
      run: (args) => {
        let a = args.filter((x) => x !== "-la" && x !== "-l" && x !== "-a");
        if (!a.length) {
          return `<b class="c-cyan">projects/</b>  <span class="c-fg">awards.log</span>  <span class="c-fg">about.md</span>  <span class="c-fg">tools.txt</span>\n<span class="c-muted">${t("# try: ls projects · cat awards · open nebula", "# δοκιμάστε: ls projects · cat awards · open nebula")}</span>`;
        }
        if (a[0].replace(/\/$/, "") === "projects") a = a.slice(1);
        else if (!KINDS[a[0]]) return t(`ls: cannot access '${esc(a[0])}': No such file or directory`, `ls: δεν υπάρχει '${esc(a[0])}'`);
        const kind = a[0];
        if (kind && !KINDS[kind]) return t(`ls: unknown kind '${esc(kind)}'. Kinds: `, `ls: άγνωστο είδος '${esc(kind)}'. Είδη: `) + Object.keys(KINDS).map(kindTag).join(" ");
        const list = PROJECTS.filter((p) => !kind || p.kinds.includes(kind));
        const w = Math.max(...list.map((p) => p.id.length)) + 2;
        const rows = list.map((p) => {
          const lock = p.visibility === "private" ? '<span class="c-muted">○</span>' : '<span class="c-green">●</span>';
          return `${lock} <a href="#${esc(p.id)}" data-open="${esc(p.id)}" class="c-acc">${esc(pad(p.id, w))}</a><span class="c-fg">${esc(T(p.title))}</span> <span class="c-muted">·</span> ${p.kinds.map(kindTag).join(" ")}`;
        });
        return rows.join("\n") + `\n<span class="c-muted">${t(`# ${list.length} projects · ● public · ○ private · open &lt;name&gt; for details`, `# ${list.length} projects · ● δημόσιο · ○ ιδιωτικό · open &lt;όνομα&gt; για λεπτομέρειες`)}</span>`;
      }
    },
    open: {
      usage: "<project>",
      help: L("details and links of one project", "λεπτομέρειες και σύνδεσμοι ενός project"),
      args: () => PROJECTS.map((p) => p.id),
      run: ([q]) => {
        if (!q) return t("usage: open &lt;project&gt; · see ls projects", "χρήση: open &lt;project&gt; · δείτε ls projects");
        const p = findProject(q);
        if (!p) return t(`open: no project called '${esc(q)}'. Try ls projects`, `open: δεν υπάρχει project '${esc(q)}'. Δοκιμάστε ls projects`);
        const w = W[lang];
        const period = p.updated && p.updated !== p.started ? `${p.started} → ${p.updated}` : p.started;
        const links = [];
        if (p.play) links.push(ext(p.play, w.play));
        if (p.shots) links.push(`<a href="${esc(p.shots)}">${esc(w.shotsLink)}</a>`);
        if (p.download) links.push(ext(p.download, w.apk));
        if (p.repo) links.push(ext(p.repo, w.source));
        if (p.demo) links.push(ext(p.demo, w.demo));
        links.push(`<a href="#${esc(p.id)}" data-goto="${esc(p.id)}">${t("show the card ↓", "δείτε την κάρτα ↓")}</a>`);
        return [
          `<b class="c-fg">${esc(T(p.title))}</b>  ${p.kinds.map(kindTag).join(" ")}  <span class="c-muted">${p.visibility === "private" ? "○ " + w.priv : "● " + w.pub}</span>`,
          p.award ? `<span class="c-amber">★ ${esc(T(p.award))}</span>` : "",
          `<span class="c-fg2">${esc(T(p.tagline))}</span>`,
          `<span class="c-cyan">${pad(w.stack, 12)}</span>${esc(p.stack)}`,
          `<span class="c-cyan">${pad(w.runs, 12)}</span>${esc(T(p.runsOn))}`,
          `<span class="c-cyan">${pad(w.period, 12)}</span>${esc(period)}`,
          links.join('<span class="c-muted">  ·  </span>')
        ].filter(Boolean).join("\n");
      }
    },
    cat: {
      usage: "<awards|tools|about>",
      help: L("print a file: awards, tools or about", "εμφάνιση αρχείου: awards, tools ή about"),
      args: () => ["awards", "tools", "about"],
      run: ([f]) => {
        const name = (f || "").replace(/\.(log|txt|md)$/, "");
        if (name === "awards") {
          return AWARDS.map((a) => `<span class="c-amber">★ ${esc(a.date)}</span>  <b class="c-fg">${esc(T(a.title))}</b>\n   <span class="c-fg2">${esc(T(a.log))}</span>`).join("\n");
        }
        if (name === "tools") {
          return STACK.map(([g, items]) => `<span class="c-cyan">${esc(pad(T(g), 24))}</span>${esc(items.join(" · "))}`).join("\n");
        }
        if (name === "about") {
          return $$("#about .prose p").map((p) => esc(p.textContent.trim())).join("\n\n");
        }
        return f ? t(`cat: ${esc(f)}: No such file. Files: awards, tools, about`, `cat: ${esc(f)}: δεν υπάρχει. Αρχεία: awards, tools, about`)
                 : t("usage: cat &lt;awards|tools|about&gt;", "χρήση: cat &lt;awards|tools|about&gt;");
      }
    },
    goto: {
      usage: "<section>",
      help: L("close the terminal and scroll to a section", "κλείνει το τερματικό και πάει σε μια ενότητα"),
      args: () => Object.keys(SECTIONS),
      run: ([s]) => {
        const id = SECTIONS[(s || "").toLowerCase()];
        if (!id) return t("sections: ", "ενότητες: ") + Object.keys(SECTIONS).join(", ");
        goto(id);
        return "";
      }
    },
    play: {
      usage: "<project>",
      help: L("play a game in the browser (nebula, aegis)", "παίξτε ένα παιχνίδι στον browser (nebula, aegis)"),
      args: () => PROJECTS.filter((p) => p.play).map((p) => p.id),
      run: ([q]) => {
        const games = PROJECTS.filter((p) => p.play);
        let p = q === "nebula" ? PROJECTS.find((x) => x.id === "nebula-web") : findProject(q);
        if (!p || !p.play) return t("playable here: ", "παίζονται εδώ: ") + games.map((g) => `<b class="c-acc">${esc(g.id === "nebula-web" ? "nebula" : g.id)}</b>`).join(", ");
        window.open(p.play, "_blank", "noopener");
        return `<span class="c-green">${t("launching", "εκκίνηση")} ${esc(T(p.title))}…</span> ${ext(p.play, t("(if it didn't open, click here)", "(αν δεν άνοιξε, πατήστε εδώ)"))}`;
      }
    },
    neofetch: {
      help: L("system info, terminal style", "πληροφορίες συστήματος, σε στυλ τερματικού"),
      run: () => {
        const art = ["  ▄▄▄▄▄▄▄  ", "  █ ΕΛ  █  ", "  █ >_  █  ", "  ▀▀▀▀▀▀▀  "];
        const langs = STACK[0][1].slice(0, 6).join(", ");
        const info = [
          `<b class="c-acc">aloualou56</b>@<b class="c-acc">site</b>`,
          `<span class="c-muted">-------------------</span>`,
          `<span class="c-cyan">${t("projects", "projects")}</span>: ${PROJECTS.length} (${publicCount()} ${t("public", "δημόσια")})`,
          `<span class="c-cyan">${t("awards", "διακρίσεις")}</span>: ${AWARDS.length}`,
          `<span class="c-cyan">${t("uptime", "uptime")}</span>: ${t("coding since", "γράφει κώδικα από το")} ${sinceYear()}`,
          `<span class="c-cyan">${t("languages", "γλώσσες")}</span>: ${esc(langs)}`,
          `<span class="c-cyan">shell</span>: ${t("plain HTML, CSS and JS", "απλό HTML, CSS και JS")}`,
          `<span class="c-cyan">${t("location", "τοποθεσία")}</span>: ${t("Serres, GR", "Σέρρες")}`
        ];
        return info.map((l, i) => `<span class="c-acc">${art[i] || " ".repeat(11)}</span>  ${l}`).join("\n");
      }
    },
    lang: {
      usage: "<en|el>",
      help: L("switch language (English / Ελληνικά)", "αλλαγή γλώσσας (English / Ελληνικά)"),
      args: () => ["en", "el"],
      run: ([l]) => {
        l = l === "gr" ? "el" : l || (lang === "el" ? "en" : "el");
        if (l !== "en" && l !== "el") return "lang: en | el";
        applyLang(l, { fromUser: true });
        return t("language: English", "γλώσσα: Ελληνικά");
      }
    },
    theme: {
      usage: "<light|dark>",
      help: L("switch the colour theme", "αλλαγή χρωμάτων"),
      args: () => ["light", "dark"],
      run: ([v]) => {
        const r = document.documentElement;
        const now = r.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
        const next = v === "light" || v === "dark" ? v : now === "dark" ? "light" : "dark";
        r.dataset.theme = next;
        try { localStorage.setItem("theme", next); } catch (e) {}
        return t(`theme: ${next}`, `θέμα: ${next === "dark" ? "σκούρο" : "φωτεινό"}`);
      }
    },
    contact: {
      help: L("email, GitHub and Instagram", "email, GitHub και Instagram"),
      run: () => [
        `<span class="c-cyan">${pad(t("work", "δουλειά"), 11)}</span><a href="mailto:akritidis@roboticsports.org?subject=Project%20inquiry">akritidis@roboticsports.org</a>`,
        `<span class="c-cyan">${pad(t("personal", "προσωπικό"), 11)}</span><a href="mailto:hakriti3@gmail.com?subject=Project%20inquiry">hakriti3@gmail.com</a>`,
        `<span class="c-cyan">${pad("github", 11)}</span>${ext("https://github.com/aloualou56", "github.com/aloualou56")}`,
        `<span class="c-cyan">${pad("instagram", 11)}</span>${ext("https://www.instagram.com/akritidis_hlias/", "@akritidis_hlias")}`
      ].join("\n")
    },
    github: {
      help: L("open my GitHub profile", "άνοιγμα του προφίλ μου στο GitHub"),
      run: () => {
        window.open("https://github.com/aloualou56", "_blank", "noopener");
        return `${t("opening", "άνοιγμα")} ${ext("https://github.com/aloualou56", "github.com/aloualou56")}…`;
      }
    },
    clear: { help: L("clear the screen (Ctrl+L)", "καθαρισμός οθόνης (Ctrl+L)"), run: () => { outEl.innerHTML = ""; return null; } },
    exit: { help: L("close the terminal (Esc)", "κλείσιμο τερματικού (Esc)"), run: () => { close(); return null; } },

    /* hidden */
    quit: { hidden: true, run: () => COMMANDS.exit.run() },
    cd: { hidden: true, args: () => Object.keys(SECTIONS), run: (a) => (a[0] ? COMMANDS.goto.run(a) : "") },
    echo: { hidden: true, run: (a) => esc(a.join(" ")) },
    pwd: { hidden: true, run: () => "/home/aloualou56" },
    date: { hidden: true, run: () => esc(new Date().toLocaleString(lang === "el" ? "el-GR" : "en-GB")) },
    history: { hidden: true, run: () => hist.map((h, i) => `<span class="c-muted">${String(i + 1).padStart(3)}</span>  ${esc(h)}`).join("\n") },
    hello: { hidden: true, run: () => t("hello! 👋 type contact to say hi for real", "γεια! 👋 γράψτε contact για να μιλήσουμε") },
    sudo: {
      hidden: true,
      run: () => `<span class="c-red">${t("aloualou56 is not in the sudoers file. This incident will be reported.", "Ο χρήστης aloualou56 δεν είναι στο αρχείο sudoers. Το περιστατικό θα αναφερθεί.")}</span>\n<span class="c-muted">${t("# nice try 😄", "# καλή προσπάθεια 😄")}</span>`
    },
    rm: {
      hidden: true,
      run: (a) => a.some((x) => x.startsWith("-") && x.includes("r")) && a.includes("/")
        ? `<span class="c-red">rm: ${t("it is dangerous to operate recursively on '/'", "είναι επικίνδυνο να διαγραφεί αναδρομικά το '/'")}</span>\n<span class="c-muted">${t("# this site is read-only anyway. All 0 files survived.", "# η σελίδα είναι μόνο για ανάγνωση. Δεν χάθηκε τίποτα.")}</span>`
        : t("rm: permission denied", "rm: δεν επιτρέπεται")
    },
    vim: { hidden: true, run: () => t("you can never leave. (just kidding: Esc closes)", "δεν θα βγείτε ποτέ. (πλάκα κάνω: το Esc κλείνει)") },
    coffee: { hidden: true, run: () => "☕  418 I'm a teapot" }
  };

  /* ---------- running a line ---------- */
  function run(line) {
    const raw = line.trim();
    print(`${PS} ${esc(line)}`, "term-echo");
    if (!raw) return;
    if (hist[hist.length - 1] !== raw) hist.push(raw);
    hIdx = hist.length;
    const [name0, ...args] = raw.split(/\s+/);
    const name = name0.toLowerCase();
    const cmd = Object.prototype.hasOwnProperty.call(COMMANDS, name) ? COMMANDS[name] : null;
    if (!cmd) {
      print(t(`command not found: ${esc(name0)} <span class="c-muted">· type help</span>`, `εντολή δεν βρέθηκε: ${esc(name0)} <span class="c-muted">· γράψτε help</span>`), "c-red");
      return;
    }
    let html;
    try { html = cmd.run(args); }
    catch (e) { html = `<span class="c-red">${esc(name)}: ${esc(e.message)}</span>`; }
    if (html) print(html);
  }

  /* ---------- Tab completion ---------- */
  function complete() {
    const v = input.value;
    const parts = v.replace(/^\s+/, "").split(/\s+/);
    let options, prefix = parts[parts.length - 1].toLowerCase();
    if (parts.length === 1) options = Object.keys(COMMANDS).filter((n) => !COMMANDS[n].hidden);
    else {
      const c = COMMANDS[parts[0].toLowerCase()];
      if (!c || !c.args) return;
      options = parts[0].toLowerCase() === "ls" && parts.length === 3 && parts[1] === "projects" ? Object.keys(KINDS) : c.args();
    }
    const hits = options.filter((o) => o.toLowerCase().startsWith(prefix));
    if (!hits.length) return;
    const head = v.slice(0, v.length - parts[parts.length - 1].length);
    if (hits.length === 1) { input.value = head + hits[0] + " "; return; }
    let common = hits[0];
    for (const h of hits) while (!h.toLowerCase().startsWith(common.toLowerCase())) common = common.slice(0, -1);
    if (common.length > prefix.length) { input.value = head + common; return; }
    print(`${PS} ${esc(v)}`, "term-echo");
    print(hits.map((h) => `<span class="c-acc">${esc(h)}</span>`).join("   "));
  }

  /* ---------- events ---------- */
  root.querySelector("#term-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    run(v);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); if (!e.shiftKey) complete(); }
    else if (e.key === "ArrowUp") { if (hIdx > 0) { hIdx--; input.value = hist[hIdx]; } e.preventDefault(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); if (hIdx < hist.length - 1) { hIdx++; input.value = hist[hIdx]; } else { hIdx = hist.length; input.value = ""; } }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); outEl.innerHTML = ""; }
  });
  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) { close(); return; }
    const op = e.target.closest("[data-open]");
    if (op) { e.preventDefault(); run("open " + op.dataset.open); input.focus(); return; }
    const go = e.target.closest("[data-goto]");
    if (go) { e.preventDefault(); goto(go.dataset.goto); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a) { close({ restore: false }); return; }
    // clicking empty space in the panel focuses the prompt, unless text is being selected
    if (!e.target.closest("a, button, input") && !String(getSelection())) input.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !root.hidden) { e.preventDefault(); close(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key === "`" || e.key === "~" || (e.code === "Backquote" && !/^[a-zA-Z0-9]$/.test(e.key));
    if (!k) return;
    const el = e.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    e.preventDefault();
    root.hidden ? open() : close();
  });
  btn.addEventListener("click", () => (root.hidden ? open() : close()));
  window.addEventListener("hashchange", () => { if (location.hash === "#terminal") open(); });

  btn.hidden = false;
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "term");
  if (location.hash === "#terminal") open();

  window.term = { open, close, run };
})();
