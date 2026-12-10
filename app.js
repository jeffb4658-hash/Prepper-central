/* Prepper Central — vanilla JS, no build step.
   All user data saves in localStorage under one key. */
(function () {
  "use strict";

  var STORAGE_KEY = "prepperCentral.v1";

  /* ---------- Score sections: name, points, checklist items ---------- */
  var SCORE_SECTIONS = [
    { id: "water", name: "Water", points: 20, items: [
      "Water stored for at least 3 days",
      "Water stored for your full target days",
      "A way to get more water (filter, tablets, or a known source)"
    ]},
    { id: "food", name: "Food", points: 20, items: [
      "Food stored for at least 3 days",
      "Food stored for your full target days",
      "Food your household will actually eat",
      "A way to cook with no power (or food that needs no cooking)"
    ]},
    { id: "power", name: "Power, Light & Radio", points: 15, items: [
      "Flashlight or lantern for each person",
      "Spare batteries or a way to recharge",
      "A battery or hand-crank radio for news and weather"
    ]},
    { id: "shelter", name: "Shelter, Warmth & Clothes", points: 10, items: [
      "Blankets or sleeping bags for everyone",
      "A warm layer and spare clothes for each person",
      "A way to stay warm with no heat"
    ]},
    { id: "medical", name: "First Aid & Medication Buffer", points: 15, items: [
      "A first aid kit in the house",
      "At least a 7-day buffer of daily medicines",
      "Basic supplies: bandages, pain relief, any must-have items"
    ]},
    { id: "hygiene", name: "Hygiene & Sanitation", points: 5, items: [
      "Soap, wipes, and hand cleaner",
      "A toilet plan if the water stops (bucket, bags, kitty litter)"
    ]},
    { id: "tools", name: "Tools, Contacts & Meeting Point", points: 5, items: [
      "Basic tools: knife, tape, rope, multi-tool",
      "Emergency contacts written on paper",
      "A meeting point your household all knows"
    ]},
    { id: "documents", name: "Documents & Cash", points: 5, items: [
      "Copies of ID and important papers in one place",
      "Some cash in small bills at home"
    ]},
    { id: "gobags", name: "Go-Bags", points: 5, items: [
      "A packed go-bag for each person",
      "Go-bags somewhere you can grab them fast"
    ]}
  ];

  /* ---------- Starter supplies: name, default target ---------- */
  var STARTER_SUPPLIES = [
    { name: "Water (gallons)", target: 14 },
    { name: "Canned meals / ready meals", target: 42 },
    { name: "Rice, pasta or oats (lbs)", target: 10 },
    { name: "Flashlights or lanterns", target: 2 },
    { name: "Batteries (packs)", target: 2 },
    { name: "Battery or hand-crank radio", target: 1 },
    { name: "Blankets or sleeping bags", target: 2 },
    { name: "First aid kit", target: 1 },
    { name: "Medicine buffer (days)", target: 7 },
    { name: "Soap / wipes (packs)", target: 2 },
    { name: "Toilet paper (rolls)", target: 12 },
    { name: "Trash bags (rolls)", target: 1 },
    { name: "Matches or lighters", target: 3 },
    { name: "Duct tape (rolls)", target: 1 },
    { name: "Cash in small bills ($)", target: 100 },
    { name: "Go-bags packed", target: 2 }
  ];

  /* ---------- State ---------- */
  function defaultState() {
    var checks = {};
    SCORE_SECTIONS.forEach(function (s) {
      checks[s.id] = s.items.map(function () { return false; });
    });
    return {
      people: 2,
      days: 7,
      pets: "",
      waterStored: 0,
      foodStored: 0,
      checks: checks,
      supplies: STARTER_SUPPLIES.map(function (s) {
        return { name: s.name, have: 0, target: s.target };
      }),
      rotation: [] // {name, date} date = "YYYY-MM-DD"
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var saved = JSON.parse(raw);
      var state = defaultState();
      // Merge shallowly, keeping defaults for anything missing.
      ["people", "days", "pets", "waterStored", "foodStored"].forEach(function (k) {
        if (saved[k] !== undefined) state[k] = saved[k];
      });
      if (saved.checks) {
        SCORE_SECTIONS.forEach(function (s) {
          if (Array.isArray(saved.checks[s.id])) {
            state.checks[s.id] = s.items.map(function (_, i) {
              return !!saved.checks[s.id][i];
            });
          }
        });
      }
      if (Array.isArray(saved.supplies) && saved.supplies.length) {
        state.supplies = saved.supplies.map(function (s) {
          return {
            name: String(s.name || ""),
            have: Number(s.have) || 0,
            target: Number(s.target) || 0
          };
        });
      }
      if (Array.isArray(saved.rotation)) {
        state.rotation = saved.rotation.filter(function (r) {
          return r && r.name && r.date;
        });
      }
      return state;
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function num(v, fallback) {
    var n = parseFloat(v);
    return isNaN(n) || n < 0 ? fallback : n;
  }
  function fmtDays(d) {
    if (!isFinite(d)) return "0";
    return (Math.round(d * 10) / 10).toString();
  }

  /* ---------- Build score sections ---------- */
  var scoreWrap = $("scoreSections");
  SCORE_SECTIONS.forEach(function (section) {
    var div = document.createElement("div");
    div.className = "score-section";

    var head = document.createElement("div");
    head.className = "score-section-head";
    var h3 = document.createElement("h3");
    h3.textContent = section.name;
    var pts = document.createElement("span");
    pts.className = "section-points";
    pts.id = "pts-" + section.id;
    pts.textContent = "0 / " + section.points + " pts";
    head.appendChild(h3);
    head.appendChild(pts);
    div.appendChild(head);

    var ul = document.createElement("ul");
    ul.className = "check-list";
    section.items.forEach(function (item, i) {
      var li = document.createElement("li");
      var label = document.createElement("label");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!state.checks[section.id][i];
      box.setAttribute("data-section", section.id);
      box.setAttribute("data-index", i);
      box.addEventListener("change", function () {
        state.checks[section.id][i] = box.checked;
        save();
        renderScore();
      });
      var span = document.createElement("span");
      span.textContent = item;
      label.appendChild(box);
      label.appendChild(span);
      li.appendChild(label);
      ul.appendChild(li);
    });
    div.appendChild(ul);
    scoreWrap.appendChild(div);
  });

  /* ---------- Build supplies table ---------- */
  var supplyBody = $("supplyBody");
  function renderSupplies() {
    supplyBody.innerHTML = "";
    state.supplies.forEach(function (s, idx) {
      var tr = document.createElement("tr");

      var tdName = document.createElement("td");
      tdName.textContent = s.name;
      tr.appendChild(tdName);

      ["have", "target"].forEach(function (key) {
        var td = document.createElement("td");
        var input = document.createElement("input");
        input.type = "number";
        input.min = "0";
        input.step = "1";
        input.value = s[key];
        input.setAttribute("aria-label", s.name + " " + key);
        input.addEventListener("change", function () {
          s[key] = num(input.value, 0);
          input.value = s[key];
          save();
          renderSupplies();
        });
        td.appendChild(input);
        tr.appendChild(td);
      });

      var tdStatus = document.createElement("td");
      if (s.target > 0 && s.have >= s.target) {
        tdStatus.textContent = "✔ Got it";
        tdStatus.className = "status-ok";
      } else {
        tdStatus.textContent = "Need " + Math.max(0, s.target - s.have) + " more";
        tdStatus.className = "status-low";
      }
      tr.appendChild(tdStatus);
      supplyBody.appendChild(tr);
    });
  }

  /* ---------- Rotation ---------- */
  function renderRotation() {
    var list = $("rotationList");
    list.innerHTML = "";
    var sorted = state.rotation.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });
    $("rotationEmpty").style.display = sorted.length ? "none" : "block";

    var now = new Date();
    now.setHours(0, 0, 0, 0);
    var soonCutoff = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    sorted.forEach(function (item) {
      var li = document.createElement("li");
      var expiry = new Date(item.date + "T00:00:00");
      var isSoon = expiry <= soonCutoff;
      if (isSoon) li.className = "soon";

      var text = document.createElement("span");
      var niceDate = expiry.toLocaleDateString(undefined, {
        year: "numeric", month: "short", day: "numeric"
      });
      text.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = item.name;
      text.appendChild(strong);
      text.appendChild(document.createTextNode(" — expires " + niceDate));
      if (expiry < now) {
        var tag1 = document.createElement("span");
        tag1.className = "soon-tag";
        tag1.textContent = " — EXPIRED, use or toss first";
        text.appendChild(tag1);
      } else if (isSoon) {
        var tag2 = document.createElement("span");
        tag2.className = "soon-tag";
        tag2.textContent = " — use soon (within 30 days)";
        text.appendChild(tag2);
      }
      li.appendChild(text);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "remove-btn";
      btn.textContent = "Used / replaced";
      btn.addEventListener("click", function () {
        state.rotation = state.rotation.filter(function (r) {
          return !(r.name === item.name && r.date === item.date);
        });
        save();
        renderRotation();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  $("rotationForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = $("rotName").value.trim();
    var date = $("rotDate").value;
    if (!name || !date) return;
    state.rotation.push({ name: name, date: date });
    save();
    $("rotName").value = "";
    $("rotDate").value = "";
    renderRotation();
  });

  /* ---------- Score ---------- */
  function renderScore() {
    var total = 0;
    SCORE_SECTIONS.forEach(function (section) {
      var ticked = state.checks[section.id].filter(Boolean).length;
      var earned = section.items.length
        ? Math.round((ticked / section.items.length) * section.points)
        : 0;
      total += earned;
      var el = $("pts-" + section.id);
      if (el) el.textContent = earned + " / " + section.points + " pts";
    });
    $("scoreTotal").textContent = total;
    $("scoreBarFill").style.width = total + "%";
    $("scoreBarAria").setAttribute("aria-valuenow", total);
    var note;
    if (total === 0) note = "Tick items in the Score section below and watch this grow.";
    else if (total < 40) note = "Good start. Water and food are worth 40 points together — build those first.";
    else if (total < 75) note = "Solid progress. Fill the gaps section by section.";
    else if (total < 100) note = "Nearly there. A few ticks left to a full 100.";
    else note = "100 out of 100. Now keep it there — rotate supplies and re-check each season.";
    $("scoreNote").textContent = note;
  }

  /* ---------- Water / food / coverage ---------- */
  function renderMath() {
    var people = Math.max(1, Math.round(num(state.people, 1)));
    var days = Math.max(1, Math.round(num(state.days, 1)));

    var waterNeeded = people * days * 1;
    var foodNeeded = people * days * 3;

    $("waterNeeded").textContent = waterNeeded + (waterNeeded === 1 ? " gallon" : " gallons");
    $("waterNeedDetail").textContent = people + (people === 1 ? " person" : " people") + " × " + days + " days";
    $("foodNeeded").textContent = foodNeeded + " meals";
    $("foodNeedDetail").textContent = people + (people === 1 ? " person" : " people") + " × " + days + " days × 3 meals";

    var waterDays = people > 0 ? num(state.waterStored, 0) / people : 0;
    var foodDays = people > 0 ? num(state.foodStored, 0) / (people * 3) : 0;

    $("waterCoverage").innerHTML = "";
    var wStrong = document.createElement("strong");
    wStrong.textContent = "That covers " + fmtDays(waterDays) + (fmtDays(waterDays) === "1" ? " day" : " days") + ".";
    $("waterCoverage").appendChild(wStrong);

    $("foodCoverage").innerHTML = "";
    var fStrong = document.createElement("strong");
    fStrong.textContent = "That covers " + fmtDays(foodDays) + (fmtDays(foodDays) === "1" ? " day" : " days") + ".";
    $("foodCoverage").appendChild(fStrong);

    $("waterBar").style.width = Math.min(100, days > 0 ? (waterDays / days) * 100 : 0) + "%";
    $("foodBar").style.width = Math.min(100, days > 0 ? (foodDays / days) * 100 : 0) + "%";

    $("covWaterDays").textContent = fmtDays(waterDays);
    $("covFoodDays").textContent = fmtDays(foodDays);
    $("covTarget").textContent = days;
  }

  /* ---------- Inputs ---------- */
  function bindNumber(id, key, after) {
    var el = $(id);
    el.value = state[key];
    el.addEventListener("change", function () {
      state[key] = num(el.value, 0);
      el.value = state[key];
      save();
      if (after) after();
    });
    el.addEventListener("input", function () {
      state[key] = num(el.value, 0);
      save();
      if (after) after();
    });
  }

  bindNumber("hhPeople", "people", renderMath);
  bindNumber("hhDays", "days", renderMath);
  bindNumber("waterStored", "waterStored", renderMath);
  bindNumber("foodStored", "foodStored", renderMath);

  var petsEl = $("hhPets");
  petsEl.value = state.pets || "";
  petsEl.addEventListener("input", function () {
    state.pets = petsEl.value;
    save();
  });

  /* ---------- First render ---------- */
  renderMath();
  renderScore();
  renderSupplies();
  renderRotation();
})();
