{
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter((k) => k != null));
    return n;
  };
  const COLORS = {
    late: "#5cc8ff",
    damaged: "#ff8a3d",
    missing: "#ffd23f",
    other: "#8ee3b0",
    person: "#ff7d9c",
  };
  const clock = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Shown for the tickets that are done at the start, and whenever the AI can't be reached.
  function savedExample(e) {
    const no = findOrder(e.subject + " " + e.body),
      o = ORDERS[no],
      team = e.want;
    const ai = {
      type: team === "person" ? "other" : team,
      problems: 1,
      sure: true,
      upset: false,
      trick: false,
      summary: e.subject,
    };
    const about = o ? ` about order ${no}` : "";
    const line = {
      late: o
        ? `Our record shows: ${o.status.toLowerCase()}.${o.eta ? ` It is expected ${o.eta}.` : ""}`
        : "Please send us your order number, which starts with PC, so we can check where it is.",
      damaged: "Please reply with photos of the goods and the packaging. Our claims team will look at them.",
      missing: o
        ? "Our tracing team will check with the driver. Please look around the building once more in the meantime."
        : "We can't find that order number. Please check it and send it again, so we can trace the parcel.",
      other: "Our front desk has your message and will reply with the answer.",
    }[team];
    return {
      ai,
      team,
      why: team === "person" ? [e.hard || "Needs a person"] : [],
      draft:
        team === "person"
          ? ""
          : `Hello ${e.from},\n\nThank you for your message${about}. ${line}\n\n${TEAMS[team].name}, ${COMPANY}`,
    };
  }

  let items = [],
    sel = null,
    sorting = false,
    nextId = 1000;
  const make = (e) => ({ e, state: "waiting", log: [], saved: false });
  const say = (it, text) => it.log.push(`${clock()}  ${text}`);
  function finish(it, r, saved) {
    Object.assign(it, r, { state: "ticket", saved });
    it.no = findOrder(it.e.subject + " " + it.e.body);
    it.order = ORDERS[it.no] || null;
  }
  function reset() {
    const byId = (id) => EMAILS[id - 1];
    items = [
      ...DONE_AT_START.map((id) => {
        const it = make(byId(id));
        say(it, "Sorted before the demo (saved example)");
        finish(it, savedExample(it.e), true);
        return it;
      }),
      ...WAITING.map((id) => make(byId(id))),
    ];
    sel = items[0].e.id;
  }

  /* The AI */
  let sample = null,
    sampleReady = false;
  const sampleP = window.claude?.use ? window.claude.use("sample").catch(() => null) : Promise.resolve(null);
  sampleP.then((s) => {
    sample = s;
    sampleReady = true;
  });
  const dbP = window.claude?.use ? window.claude.use("db").catch(() => null) : Promise.resolve(null);
  async function connect() {
    if (!sampleReady) await Promise.race([sampleP, wait(20000)]);
    return sample;
  }
  async function timed(fn) {
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 60000);
    try {
      return await fn({ modelTier: "default", cache: false, signal: c.signal });
    } finally {
      clearTimeout(t);
    }
  }
  const readEmail = (e) => timed((o) => sample.json(sortPrompt(e, COMPANY), o));

  async function handle(it) {
    it.state = "reading";
    it.log = [];
    say(it, "Email arrived");
    draw();
    if (!sample) {
      await wait(500);
      finish(it, savedExample(it.e), true);
      say(it, "Saved example shown, because the AI isn't connected");
      return draw();
    }
    let ai;
    try {
      ai = await readEmail(it.e);
    } catch (err) {
      if (err?.code === "not_granted") {
        sample = null;
        return handle(it);
      }
      finish(
        it,
        { ai: null, team: "person", why: ["The AI didn't answer, so a person takes it"], draft: "" },
        false,
      );
      say(it, "AI didn't answer. Sent to a person");
      return draw();
    }
    const r = route(ai, it.e);
    finish(it, { ai, ...r, draft: "" }, false);
    say(it, "AI read the email");
    say(it, `Rules chose: ${TEAMS[r.team].name}`);
    if (it.no) say(it, it.order ? `Found order ${it.no}` : `${it.no} is not in the records`);
    if (r.team !== "person") {
      it.state = "drafting";
      draw();
      try {
        it.draft = (
          await timed((o) => sample(draftPrompt(it.e, r.team, it.no, it.order, COMPANY), o))
        ).text.trim();
        say(it, "AI drafted a reply. Waiting for a person");
      } catch {
        say(it, "No draft. The AI didn't answer");
      }
      it.state = "ticket";
    }
    draw();
  }

  async function sortAll() {
    if (sorting) return;
    if (!items.some((i) => i.state === "waiting")) {
      reset();
      draw();
    }
    sorting = true;
    draw();
    $("status").textContent = "Connecting to the AI…";
    await connect();
    const todo = items.filter((i) => i.state === "waiting"),
      total = todo.length,
      start = performance.now();
    let done = 0;
    const tell = () => ($("status").textContent = `Sorting… ${done} of ${total}`);
    tell();
    await Promise.all(
      [0, 1, 2].map(async () => {
        for (let it; (it = todo.shift());) {
          await handle(it);
          done++;
          tell();
        }
      }),
    );
    sorting = false;
    draw();
    const s = Math.round((performance.now() - start) / 1000),
      held = items.filter((i) => i.team === "person" && !i.closed).length;
    $("status").textContent = sample
      ? `${total} ${total === 1 ? "email" : "emails"} sorted in ${s} seconds. ${held} ${held === 1 ? "is" : "are"} waiting for a person first.`
      : "The AI isn't connected here, so these are saved examples. Sign in to Claude and allow the page to use AI to see it live.";
  }

  /* Drawing */
  function mail(it, note) {
    const b = el(
      "button",
      {
        className: "mail" + (it.state === "reading" ? " busy" : ""),
        type: "button",
        onclick: () => {
          sel = it.e.id;
          draw();
          if (innerWidth <= 1080) $("ticket").scrollIntoView({ block: "start" });
        },
      },
      el("b", { textContent: it.e.subject || "(no subject)" }),
      el("span", { textContent: note || it.e.from }),
    );
    b.setAttribute("aria-current", it.e.id === sel);
    return b;
  }
  function draw() {
    const waiting = items.filter((i) => ["waiting", "reading"].includes(i.state));
    $("n").textContent = waiting.length ? `${waiting.length} to sort` : "All sorted";
    $("inbox").replaceChildren(
      ...(waiting.length
        ? waiting.map((i) => mail(i, i.state === "reading" ? "AI is reading…" : ""))
        : [el("p", { className: "small", textContent: "Nothing left to sort." })]),
    );
    $("teams").replaceChildren(
      ...Object.entries(TEAMS).map(([k, t]) => {
        const list = items.filter((i) => i.team === k && ["ticket", "drafting"].includes(i.state));
        const box = el(
          "div",
          { className: "team" },
          el(
            "div",
            { className: "head", style: "margin:0" },
            el("h2", {}, el("span", { className: "chip" }), t.name),
            el("span", {
              className: "count",
              textContent: `${list.length} ${list.length === 1 ? "ticket" : "tickets"}`,
            }),
          ),
          el("p", { textContent: t.job }),
          el(
            "div",
            { className: "cards" },
            ...list.map((i) =>
              mail(
                i,
                i.closed ||
                  (i.state === "drafting"
                    ? "Writing a draft…"
                    : i.team === "person"
                      ? "Needs a person"
                      : i.draft
                        ? "Draft ready"
                        : "Needs a reply"),
              ),
            ),
          ),
        );
        box.style.setProperty("--c", COLORS[k]);
        return box;
      }),
    );
    $("sort").disabled = sorting;
    $("sort").textContent = sorting
      ? "Sorting…"
      : items.some((i) => i.state === "waiting")
        ? "Sort the inbox"
        : "Start again";
    drawTicket();
  }
  let shown = "";
  function drawTicket() {
    const it = items.find((i) => i.e.id === sel),
      box = $("ticket");
    if (!it) return box.replaceChildren();
    // Leave the open ticket alone while someone edits its reply.
    const key = [it.e.id, it.state, it.team, it.closed, it.log.length, it.draft ? 1 : 0].join("|");
    if (key === shown) return;
    shown = key;
    const kids = [
      el(
        "div",
        {},
        el("h2", { textContent: it.e.subject || "(no subject)" }),
        el("p", { className: "small", textContent: `From ${it.e.from}` }),
      ),
      el("div", { className: "box" }, el("p", { textContent: it.e.body })),
    ];
    if (it.state === "waiting")
      kids.push(el("p", { className: "small", textContent: "Not sorted yet. Press “Sort the inbox”." }));
    if (it.state === "reading")
      kids.push(el("p", { className: "small", textContent: "The AI is reading this email…" }));
    if (it.team && it.state !== "reading" && it.state !== "waiting") {
      const rows = [
        ["Team", TEAMS[it.team].name],
        ["Needs", it.ai?.summary ? String(it.ai.summary) : "Not read"],
        [
          "Order",
          it.order
            ? `${it.no}: ${it.order.status}${it.order.eta ? `. Expected ${it.order.eta}` : ""}`
            : it.no
              ? `${it.no} is not in the records`
              : "No order number",
        ],
      ];
      kids.push(
        el(
          "dl",
          {},
          ...rows.flatMap(([a, b]) => [el("dt", { textContent: a }), el("dd", { textContent: b })]),
        ),
      );
      if (it.why?.length)
        kids.push(
          el(
            "div",
            {},
            el("h3", { textContent: "Why a person takes it" }),
            el("ul", {}, ...it.why.map((w) => el("li", { textContent: w }))),
          ),
        );
      if (it.closed)
        kids.push(
          el("p", { className: "good", textContent: `${it.closed}. This is a demo, so no email was sent.` }),
          it.draft ? el("div", { className: "box" }, el("p", { textContent: it.draft })) : null,
        );
      else if (it.state === "drafting")
        kids.push(el("p", { className: "small", textContent: "The AI is writing a draft…" }));
      else kids.push(...replyBox(it));
      kids.push(
        el(
          "div",
          {},
          el("h3", { textContent: "Log" }),
          el("ul", { className: "log" }, ...it.log.map((l) => el("li", { textContent: l }))),
        ),
      );
      if (it.saved)
        kids.push(el("p", { className: "small", textContent: "Saved example, written ahead of time." }));
    }
    box.replaceChildren(...kids.filter(Boolean));
  }
  function replyBox(it) {
    const ta = el("textarea", { id: "reply", value: it.draft || "", placeholder: "Write the reply here." }),
      note = el("div", { role: "status" });
    const send = el("button", { className: "go", type: "button", textContent: "Approve and send" });
    const check = () => {
      it.draft = ta.value;
      const bad = checkReply(ta.value, it.order);
      send.disabled = !!bad.length;
      note.replaceChildren(
        bad.length && ta.value.trim()
          ? el(
              "div",
              { className: "bad" },
              "This reply can’t be sent yet:",
              el("ul", {}, ...bad.map((b) => el("li", { textContent: b }))),
            )
          : ta.value.trim()
            ? el("p", { className: "good", textContent: "Passed the reply rules" })
            : "",
      );
    };
    ta.oninput = check;
    check();
    send.onclick = () => {
      it.closed = "Approved and sent";
      say(it, "A person approved the reply");
      draw();
    };
    const move = el(
      "select",
      { id: "move" },
      ...Object.entries(TEAMS).map(([k, t]) =>
        el("option", { value: k, textContent: t.name, selected: k === it.team }),
      ),
    );
    move.onchange = () => {
      say(it, `A person moved it from ${TEAMS[it.team].name} to ${TEAMS[move.value].name}`);
      it.team = move.value;
      it.why = it.team === "person" ? ["A person moved it here"] : [];
      draw();
    };
    return [
      el(
        "div",
        {},
        el("label", {
          htmlFor: "reply",
          textContent: it.team === "person" ? "Reply, written by a person" : "Draft reply",
        }),
        ta,
      ),
      note,
      el(
        "div",
        { className: "row" },
        el("div", {}, el("label", { htmlFor: "move", textContent: "Wrong team? Move it" }), move),
        send,
      ),
    ];
  }

  /* The 50-email test */
  let testing = false;
  function showTest(t) {
    const right = t.rows.filter((r) => r.got === r.want).length,
      hard = t.rows.filter((r) => r.hard),
      hr = hard.filter((r) => r.got === r.want).length;
    $("score").textContent = `${right} of ${t.rows.length}`;
    $("bar").style.width = `${(100 * right) / t.rows.length}%`;
    $("sub").textContent =
      `went to the right place. Of the ${hard.length} hard emails, ${hr} did. Tested ${new Date(t.at).toLocaleDateString([], { dateStyle: "long" })}.`;
    const miss = t.rows.filter((r) => r.got !== r.want),
      nm = (k) => TEAMS[k]?.name || k;
    $("out").replaceChildren(
      el("h3", { textContent: miss.length ? "What it got wrong" : "It got none wrong in this test" }),
      miss.length
        ? el(
            "div",
            { className: "scroll" },
            el(
              "table",
              {},
              el(
                "thead",
                {},
                el(
                  "tr",
                  {},
                  ...["Email", "Should go to", "Went to"].map((h) => el("th", { textContent: h })),
                ),
              ),
              el(
                "tbody",
                {},
                ...miss.map((r) =>
                  el(
                    "tr",
                    {},
                    ...[
                      EMAILS[r.id - 1]?.subject,
                      nm(r.want),
                      nm(r.got) + (r.why?.length ? `: ${r.why.join(", ")}` : ""),
                    ].map((x) => el("td", { textContent: x || "" })),
                  ),
                ),
              ),
            ),
          )
        : el("p", {
            className: "small",
            textContent:
              "Real emails are messier, so test again on a client’s own old emails before going live.",
          }),
    );
  }
  async function runTest() {
    if (testing) return;
    testing = true;
    $("run").disabled = true;
    const st = $("t-status"),
      rows = [];
    let stop = "";
    st.textContent = "Connecting to the AI…";
    await connect();
    if (!sample) {
      st.textContent =
        "The AI isn't connected here, so the test can't run. No score is shown, because none was measured.";
      testing = false;
      $("run").disabled = false;
      return;
    }
    $("score").textContent = "Running…";
    $("sub").textContent = "";
    $("out").replaceChildren();
    $("bar").style.width = 0;
    const todo = [...EMAILS],
      t0 = performance.now();
    let chars = 0;
    await Promise.all(
      [0, 1, 2, 3].map(async () => {
        for (let e; !stop && (e = todo.shift());) {
          for (let n = 0; ; n++) {
            try {
              const ai = await readEmail(e),
                r = route(ai, e);
              chars += sortPrompt(e, COMPANY).length;
              rows.push({
                id: e.id,
                want: e.want,
                got: r.team,
                why: r.why,
                hard: !!e.hard,
                ai: JSON.stringify(ai).slice(0, 400),
              });
              break;
            } catch (err) {
              if (err?.code === "not_granted") {
                stop = "The page wasn't allowed to use AI, so the test stopped.";
                break;
              }
              if (n === 3) {
                stop = `The AI stopped answering (${err?.code || err?.name || "error"}).`;
                break;
              }
              st.textContent = "The AI is busy. Waiting a moment…";
              await wait(8000 * (n + 1));
            }
          }
          $("bar").style.width = `${(100 * rows.length) / EMAILS.length}%`;
          st.textContent = `${rows.length} of ${EMAILS.length} emails read`;
        }
      }),
    );
    testing = false;
    $("run").disabled = false;
    if (rows.length < EMAILS.length) {
      $("score").textContent = "Not finished";
      st.textContent = `${stop} ${rows.length} of ${EMAILS.length} emails were read, so there is no score. Try again in a few minutes.`;
      return;
    }
    rows.sort((a, b) => a.id - b.id);
    const t = {
      at: new Date().toISOString(),
      seconds: Math.round((performance.now() - t0) / 1000),
      promptChars: chars,
      rows,
    };
    showTest(t);
    st.textContent = `Finished in ${t.seconds} seconds.`;
    try {
      const db = await dbP;
      if (db) {
        await db.doc("tests/latest").set(t);
        st.textContent += " Result saved.";
      }
    } catch {
      st.textContent += " The result could not be saved.";
    }
  }
  dbP.then(async (db) => {
    try {
      const s = await db?.doc("tests/latest").get();
      if (s?.exists && !testing && $("score").textContent === "Not run yet") showTest(s.data());
    } catch {}
  });

  /* Page */
  const tabs = ["desk", "test", "rules"];
  const open = (k) =>
    tabs.forEach((t) => {
      $("p-" + t).hidden = t !== k;
      $("t-" + t).setAttribute("aria-selected", t === k);
    });
  tabs.forEach((t) => ($("t-" + t).onclick = () => open(t)));
  $("sort").onclick = () => {
    open("desk");
    sortAll();
  };
  $("run").onclick = runTest;
  $("form").onsubmit = async (ev) => {
    ev.preventDefault();
    if (!$("o-body").value.trim()) return;
    const it = make({
      id: nextId++,
      from: $("o-from").value.trim() || "Guest",
      subject: $("o-sub").value.trim(),
      body: $("o-body").value.trim(),
      want: "person",
      hard: "Your own email needs the live AI",
    });
    it.state = "reading";
    items.push(it);
    sel = it.e.id;
    $("o-sub").value = $("o-body").value = "";
    draw();
    $("status").textContent = "Reading your email…";
    await connect();
    await handle(it);
    sel = it.e.id;
    draw();
    $("status").textContent = sample
      ? `Your email went to: ${TEAMS[it.team].name}.`
      : "The AI isn't connected here, so your email went to a person.";
  };
  $("orders").replaceChildren(
    ...Object.entries(ORDERS).map(([n, o]) =>
      el("tr", {}, ...[n, o.to, o.status, o.eta || "Done"].map((x) => el("td", { textContent: x }))),
    ),
  );
  // Keep the person's work if a new version loads while the page is open.
  const start = (d) => {
    if (d?.items?.length) {
      items = d.items.map((i) => (["reading", "drafting"].includes(i.state) ? { ...make(i.e) } : i));
      sel = d.sel;
      nextId = d.nextId || 1000;
    } else reset();
    draw();
    $("status").textContent = "Nine new emails are waiting. Press “Sort the inbox”.";
    if (d?.items?.length) $("status").textContent = "";
  };
  window.claude?.hot?.snapshot?.(() => ({ items, sel, nextId }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
