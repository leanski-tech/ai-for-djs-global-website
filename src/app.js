(function () {
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 32);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Segmented filter tabs (Home tools & Prompts/Directory)
  var filterButtons = document.querySelectorAll(".segmented-item[data-filter]");
  var filterTargets = document.querySelectorAll("[data-category]");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      filterTargets.forEach(function (row) {
        var match = filter === "all" || row.getAttribute("data-category") === filter;
        row.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Free tools email unlock
  var unlockForm = document.getElementById("tools-unlock");
  if (unlockForm) {
    unlockForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = unlockForm.querySelector('input[name="email"]');
      var email = input ? input.value.trim() : "";
      if (!email) return;
      try {
        sessionStorage.setItem("afdj-signup-started", "1");
        sessionStorage.setItem("afdj-tools-next", "/#tools");
      } catch (_) {}
      document.cookie = "afdj_signup_started=1; Path=/; Max-Age=1800; SameSite=Lax; Secure";
      location.href = "https://40y1ji.share-na2.hsforms.com/2KEjJVjRCRdC3O2sBQ5Rxdg?email=" + encodeURIComponent(email);
    });
  }

  // Copy buttons
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!target) return;
      var text = target.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () {});
      }
      var old = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(function () {
        btn.textContent = old;
      }, 1600);
    });
  });

  // AI Track Analyzer
  var analyzerForm = document.getElementById("analyzer-form");
  if (analyzerForm) {
    var camelotMatches = function (key) {
      var m = (key || "").trim().match(/^(\d{1,2})\s*([ABab])$/);
      if (!m) {
        return ["Same key (perfect match)", "+1 on the Camelot wheel (energy lift)", "-1 on the Camelot wheel (smooth cooldown)", "Relative major/minor switch"];
      }
      var n = parseInt(m[1], 10);
      if (n < 1 || n > 12) n = ((n - 1) % 12) + 1;
      var l = m[2].toUpperCase();
      var up = (n % 12) + 1;
      var down = ((n + 10) % 12) + 1;
      var rel = l === "A" ? "B" : "A";
      return [
        n + l + " (same key, seamless blend)",
        up + l + " (+1 wheel step, natural energy lift)",
        down + l + " (-1 wheel step, smooth reset)",
        n + rel + " (relative major/minor mood shift)"
      ];
    };

    analyzerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var track = document.getElementById("an-track").value.trim() || "Selected Track";
      var artist = document.getElementById("an-artist").value.trim() || "Artist";
      var bpmRaw = parseFloat(document.getElementById("an-bpm").value.trim());
      var bpm = isNaN(bpmRaw) ? 122 : bpmRaw;
      var key = document.getElementById("an-key").value.trim() || "8A";

      var matches = camelotMatches(key);
      var lowBpm = Math.round(bpm * 0.96);
      var highBpm = Math.round(bpm * 1.04);

      var arc = bpm < 100
        ? "Warm-up or open-format hip hop / R&B pocket. Hold groove and let vocals breathe before pushing tempo."
        : bpm < 118
          ? "Mid-tempo builder. Ideal for cocktail-to-dancefloor transitions or late-night groove resets."
          : bpm < 130
            ? "Peak-room house and club drive. Strong for sustained floor momentum or double-drop layering."
            : "High-energy peak or closing territory. Use breakdowns deliberately so the floor catches its breath.";

      var out = document.getElementById("analyzer-output");
      out.innerHTML =
        '<div class="analysis-blocks">' +
        '<div class="analysis-block"><h3>Harmonic matches for ' + track + ' (' + artist + ')</h3><p>' + matches.join(" · ") + '</p></div>' +
        '<div class="analysis-block"><h3>BPM transition range</h3><p>' + bpm + ' BPM native. Clean pitch-fader window: ' + lowBpm + ' to ' + highBpm + ' BPM (±4%). Half-time / double-time bridge: ' + Math.round(bpm / 2) + ' or ' + Math.round(bpm * 2) + ' BPM.</p></div>' +
        '<div class="analysis-block"><h3>Energy arc</h3><p>' + arc + '</p></div>' +
        '<div class="analysis-block"><h3>Five ways in and out</h3><p>1. 16-bar percussion loop intro blend with low-EQ swap at bar 9.<br>2. Echo-out on beat 4 into a clean acapella or vocal hook.<br>3. Filter sweep (HPF) across the final 8 bars to clear bassline weight.<br>4. Hot-cue jump from breakdown straight to the first chorus.<br>5. Quick-cut on the snare or baby-scratch drop for open-format energy.</p></div>' +
        '<div class="analysis-block"><h3>Next-track direction</h3><p>Look for crates tagged ' + matches[1].split(" ")[0] + ' between ' + bpm + ' and ' + (bpm + 3) + ' BPM to lift the room, or ' + matches[2].split(" ")[0] + ' at ' + (bpm - 2) + ' BPM to deepen the groove.</p></div>' +
        '</div>';
    });
  }

  // AI Chat for DJs
  var chatForm = document.getElementById("chat-form");
  if (chatForm) {
    var chatLog = document.getElementById("chat-log");
    var chatInput = document.getElementById("chat-input");
    var history = [];

    var appendMsg = function (role, text) {
      var wrap = document.createElement("div");
      wrap.className = "chat-msg " + (role === "user" ? "is-user" : "is-ai");
      var p = document.createElement("p");
      p.textContent = text;
      wrap.appendChild(p);
      chatLog.appendChild(wrap);
      chatLog.scrollTop = chatLog.scrollHeight;
    };

    var localReply = function (q) {
      var low = q.toLowerCase();
      if (low.indexOf("wedding") !== -1 || low.indexOf("charge") !== -1 || low.indexOf("price") !== -1) {
        return "For a 5-hour wedding, most working mobile DJs price between $1,200 and $2,800+ depending on market, sound/lighting package, and ceremony audio. Lead with your reliability, MC flow, and timeline prep rather than hours alone, and always lock a 50% non-refundable retainer in your contract.";
      }
      if (low.indexOf("controller") !== -1 || low.indexOf("cdj") !== -1) {
        return "For club residencies, learn Pioneer CDJs + Rekordbox USBs so you can walk into any booth with zero setup stress. For weddings, private events, and mobile gigs, a pro controller gives you faster search, stems, and backup flexibility.";
      }
      if (low.indexOf("contract") !== -1) {
        return "Every DJ contract should cover: event date, load-in and performance hours, total fee and deposit schedule, overtime rate, cancellation/reschedule terms, power and shelter requirements, and liability limits. You can generate a ready-to-send draft in the DJ Contract Generator.";
      }
      return "Good question. For live set reading, watch the perimeter of the room (shoulders, head nods, bar traffic) before making a big genre jump, and keep 2-3 high-trust pivot records ready. For business admin, check our Contract Generator, Event Brief Builder, or Prompt Library.";
    };

    var sendChat = function (q) {
      if (!q) return;
      appendMsg("user", q);
      history.push({ role: "user", content: q });
      fetch("https://www.aifordjsglobal.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, history: history.slice(-8) })
      })
        .then(function (res) {
          if (!res.ok) throw new Error("API unavailable");
          return res.json();
        })
        .then(function (data) {
          var reply = data.reply || data.answer || data.response || data.text || localReply(q);
          history.push({ role: "assistant", content: reply });
          appendMsg("ai", reply);
        })
        .catch(function () {
          var fallback = localReply(q);
          history.push({ role: "assistant", content: fallback });
          appendMsg("ai", fallback);
        });
    };

    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = chatInput.value.trim();
      if (!q) return;
      chatInput.value = "";
      sendChat(q);
    });

    document.querySelectorAll("[data-chat-starter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendChat(btn.textContent.trim());
      });
    });
  }

  // DJ Contract Generator
  var contractForm = document.getElementById("contract-form");
  if (contractForm) {
    contractForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id, fb) {
        var el = document.getElementById(id);
        return el && el.value.trim() ? el.value.trim() : fb;
      };
      var dj = v("ct-dj", "[DJ / Business Name]");
      var client = v("ct-client", "[Client Name]");
      var eventType = v("ct-type", "Private Event");
      var venue = v("ct-venue", "[Venue Name & Address]");
      var date = v("ct-date", "[Event Date]");
      var hours = v("ct-hours", "4 hours");
      var fee = v("ct-fee", "$1,500");
      var deposit = v("ct-deposit", "$750");

      var text = [
        "DJ PERFORMANCE AGREEMENT",
        "",
        "This Performance Agreement is entered into between " + dj + " (\"DJ\") and " + client + " (\"Client\") for the " + eventType + " at " + venue + " on " + date + ".",
        "",
        "1. PERFORMANCE HOURS",
        "DJ agrees to provide live DJ services for " + hours + ", including standard setup and breakdown.",
        "",
        "2. COMPENSATION & DEPOSIT",
        "Total Performance Fee: " + fee + ".",
        "Non-refundable Retainer / Deposit: " + deposit + " due upon signing to reserve the date.",
        "Remaining Balance: Due prior to the start of the event.",
        "Overtime: Any additional hours requested and agreed to on-site will be billed at a pro-rated hourly rate.",
        "",
        "3. VENUE, POWER & EQUIPMENT",
        "Client will ensure safe load-in access, a flat covered performance area (if outdoors), and a dedicated grounded AC power circuit within 15 feet of the DJ booth.",
        "",
        "4. CANCELLATION & RESCHEDULING",
        "The deposit is non-refundable. If Client reschedules with at least 30 days' written notice, DJ will apply the deposit toward a mutually available new date within 12 months.",
        "",
        "5. LIABILITY",
        "DJ is not liable for delays or inability to perform caused by venue restrictions, power failure, severe weather, or force majeure.",
        "",
        "AGREED AND ACCEPTED:",
        "Client: __________________________   Date: ____________",
        "DJ:     " + dj + "   Date: ____________"
      ].join("\n");

      document.getElementById("contract-output").textContent = text;
    });
  }

  // Event Brief Generator
  var briefForm = document.getElementById("brief-form");
  if (briefForm) {
    briefForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id, fb) {
        var el = document.getElementById(id);
        return el && el.value.trim() ? el.value.trim() : fb;
      };
      var name = v("eb-name", "Evening Reception");
      var venue = v("eb-venue", "[Venue]");
      var date = v("eb-date", "[Date]");
      var start = v("eb-start", "6:00 PM");
      var guests = v("eb-guests", "120");
      var vibe = v("eb-vibe", "Throwbacks, hip hop, R&B, house, open-format");
      var dnp = v("eb-dnp", "None listed");

      var text = [
        "EVENT BRIEF & RUN OF SHOW: " + name.toUpperCase(),
        "Venue: " + venue + " | Date: " + date + " | Start: " + start + " | Guests: " + guests,
        "",
        "MUSIC DIRECTION",
        "Core Vibe / Genres: " + vibe,
        "Do Not Play: " + dnp,
        "",
        "RUN OF SHOW",
        "- Load-in & Soundcheck: 90 minutes prior to " + start,
        "- Doors / Cocktail Hour (" + start + "): Warm groove, mid-tempo classics, conversation-friendly volume",
        "- Announcements / Mic Cues: Coordinate with host/planner 10 minutes before each cue",
        "- Peak Open Dancing: Build energy across eras, keep transitions tight",
        "- Last Call & Final Song: Confirm hard stop with venue 15 minutes prior",
        "",
        "GEAR CHECKLIST",
        "- Primary controller / turntables + laptop + backup USBs",
        "- Headphones, wireless mic (fresh batteries), XLR & RCA spares",
        "- Power strip, surge protector, gaffer tape",
        "",
        "CONFIRM BEFORE EVENT DAY",
        "- Exact load-in dock / elevator access and parking",
        "- Dedicated power outlet location",
        "- Pronunciation of all VIP names for mic announcements"
      ].join("\n");

      document.getElementById("brief-output").textContent = text;
    });
  }
})();

// Floating AI Chat button: visible on every page except the chat page itself
(function () {
  var path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === '/chat') return;
  var fab = document.createElement('a');
  fab.href = '/chat/';
  fab.setAttribute('aria-label', 'Open AI Chat for DJs');
  fab.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:8px;background:#00D8FF;color:#05060A;font-weight:700;font-size:15px;line-height:1;padding:13px 18px;border-radius:999px;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.45);font-family:inherit;';
  fab.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Chat</span>';
  document.body.appendChild(fab);
})();
