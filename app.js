(() => {
  "use strict";

  const DATA = window.STORY_DATA;
  const SAVE_KEY = DATA.meta.saveKey;
  const MAX_IMPORT_BYTES = 250_000;
  const TEXT_LIMIT = 220;

  const $ = (selector) => document.querySelector(selector);
  const el = {
    creator: $("#creator"),
    sceneCard: $("#sceneCard"),
    sceneTitle: $("#sceneTitle"),
    sceneText: $("#sceneText"),
    sceneLocation: $("#sceneLocation"),
    sceneClock: $("#sceneClock"),
    choiceList: $("#choiceList"),
    investigatorCard: $("#investigatorCard"),
    meters: $("#meters"),
    inventoryList: $("#inventoryList"),
    clueList: $("#clueList"),
    journalList: $("#journalList"),
    rollLog: $("#rollLog"),
    saveStatus: $("#saveStatus"),
    caseMap: $("#caseMap"),
    soundToggle: $("#soundToggle"),
    exportBtn: $("#exportBtn"),
    importFile: $("#importFile"),
    resetBtn: $("#resetBtn"),
    clearLogBtn: $("#clearLogBtn"),
    meterTemplate: $("#meterTemplate")
  };

  const defaultState = () => ({
    createdAt: new Date().toISOString(),
    currentNode: "inicio",
    investigator: null,
    inventory: [],
    clues: [],
    journal: [],
    rollLog: [],
    flags: {},
    visitedMaps: [],
    seenNodes: [],
    settings: { ambient: false }
  });

  let state = loadState() || defaultState();
  let selectedArchetype = "periodista";
  let audioCtx = null;
  let audioNodes = null;
  let saveTimer = null;

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function uniquePush(list, item) {
    if (typeof item !== "string" || !item.trim()) return;
    if (!list.includes(item)) list.push(item);
  }

  function isPlainObject(value) {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
  }

  function asSafeText(value, fallback = "", limit = TEXT_LIMIT) {
    const text = typeof value === "string" ? value : String(value ?? fallback);
    return text.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit) || fallback;
  }

  function asNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function asStringArray(value, maxItems = 40, limit = TEXT_LIMIT) {
    if (!Array.isArray(value)) return [];
    const clean = [];
    value.forEach((entry) => {
      const text = asSafeText(entry, "", limit);
      if (text && !clean.includes(text)) clean.push(text);
    });
    return clean.slice(0, maxItems);
  }

  function normalizeTimedList(value, maxItems = 40) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, maxItems).map((entry) => {
      if (isPlainObject(entry)) {
        return {
          text: asSafeText(entry.text, "Nota sin texto"),
          at: asSafeText(entry.at, "--:--", 16)
        };
      }
      return { text: asSafeText(entry, "Nota sin texto"), at: "--:--" };
    }).filter((entry) => entry.text);
  }

  function normalizeRollLog(value, maxItems = 24) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, maxItems).map((entry) => ({
      text: asSafeText(isPlainObject(entry) ? entry.text : entry, "Tirada sin texto"),
      at: asSafeText(isPlainObject(entry) ? entry.at : "--:--", "--:--", 16),
      success: Boolean(isPlainObject(entry) && entry.success)
    })).filter((entry) => entry.text);
  }

  function normalizeFlags(value) {
    const clean = Object.create(null);
    if (!isPlainObject(value)) return clean;
    Object.entries(value).forEach(([key, flagValue]) => {
      if (["__proto__", "prototype", "constructor"].includes(key)) return;
      if (/^[a-z0-9_:-]{1,64}$/i.test(key)) clean[key] = Boolean(flagValue);
    });
    return clean;
  }

  function normalizeInvestigator(value) {
    if (!isPlainObject(value)) return null;
    const archetypeId = DATA.archetypes[value.archetypeId] ? value.archetypeId : "periodista";
    const archetype = DATA.archetypes[archetypeId];
    return {
      name: asSafeText(value.name, "Investigador sin nombre", 42),
      archetypeId,
      archetypeName: archetype.name,
      stats: { ...archetype.stats },
      health: clamp(Math.round(asNumber(value.health, archetype.maxHealth)), 0, archetype.maxHealth),
      maxHealth: archetype.maxHealth,
      sanity: clamp(Math.round(asNumber(value.sanity, archetype.maxSanity)), 0, archetype.maxSanity),
      maxSanity: archetype.maxSanity
    };
  }

  function sanitizeState(candidate, options = {}) {
    if (!isPlainObject(candidate)) return options.requireInvestigator ? null : defaultState();
    const base = defaultState();
    const investigator = normalizeInvestigator(candidate.investigator);
    if (options.requireInvestigator && !investigator) return null;

    const locationIds = new Set(DATA.locations.map((location) => location.id));
    const nodeIds = new Set(Object.keys(DATA.nodes));
    const currentNode = nodeIds.has(candidate.currentNode) ? candidate.currentNode : "inicio";

    return {
      ...base,
      createdAt: asSafeText(candidate.createdAt, base.createdAt, 40),
      currentNode,
      investigator,
      inventory: asStringArray(candidate.inventory, 40),
      clues: asStringArray(candidate.clues, 40),
      journal: normalizeTimedList(candidate.journal, 40),
      rollLog: normalizeRollLog(candidate.rollLog, 24),
      flags: normalizeFlags(candidate.flags),
      visitedMaps: asStringArray(candidate.visitedMaps, 24, 64).filter((id) => locationIds.has(id)),
      seenNodes: asStringArray(candidate.seenNodes, 120, 64).filter((id) => nodeIds.has(id)),
      settings: { ambient: false }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      if (raw.length > MAX_IMPORT_BYTES) throw new Error("Partida local demasiado grande");
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch (error) {
      console.warn("No se pudo cargar la partida", error);
      localStorage.removeItem(SAVE_KEY);
      return null;
    }
  }

  function saveState(status = "Guardado") {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      el.saveStatus.textContent = status;
      el.saveStatus.classList.add("ok");
      saveTimer = setTimeout(() => el.saveStatus.classList.remove("ok"), 1300);
    } catch (error) {
      el.saveStatus.textContent = "Error guardando";
      el.saveStatus.classList.remove("ok");
      toast("No se ha podido guardar. Puede que el navegador tenga el almacenamiento bloqueado.");
    }
  }

  function createInvestigator(name, archetypeId) {
    const archetype = DATA.archetypes[archetypeId] || DATA.archetypes.periodista;
    state = defaultState();
    state.investigator = {
      name: name.trim() || "Investigador sin nombre",
      archetypeId,
      archetypeName: archetype.name,
      stats: { ...archetype.stats },
      health: archetype.maxHealth,
      maxHealth: archetype.maxHealth,
      sanity: archetype.maxSanity,
      maxSanity: archetype.maxSanity
    };
    state.inventory = [...archetype.items];
    state.journal = [...archetype.journal];
    state.visitedMaps = ["bahia"];
    state.seenNodes = ["inicio"];
    saveState("Partida creada");
    render();
    toast("Expediente abierto. El Guardián automático ya está activo.");
  }

  function render() {
    syncSoundToggle();
    if (!state.investigator) {
      renderCreator();
      renderEmptySidebars();
      return;
    }
    el.creator.classList.add("hidden");
    el.sceneCard.classList.remove("hidden");
    const node = DATA.nodes[state.currentNode] || DATA.nodes.inicio;
    if (node.map) uniquePush(state.visitedMaps, node.map);
    uniquePush(state.seenNodes, state.currentNode);
    renderScene(node);
    renderSidebars(node);
    saveState();
  }

  function renderCreator() {
    el.creator.classList.remove("hidden");
    el.sceneCard.classList.add("hidden");
    const archetypeButtons = Object.entries(DATA.archetypes).map(([id, arch]) => `
      <button type="button" class="archetype-btn" data-archetype="${id}" aria-pressed="${selectedArchetype === id}">
        <strong>${escapeHtml(arch.name)}</strong>
        <span>${escapeHtml(arch.tagline)}</span>
      </button>
    `).join("");

    el.creator.innerHTML = `
      <h2>Abre el expediente ${escapeHtml(DATA.meta.caseTitle)}</h2>
      <p class="creator-intro">Una aventura original de horror cósmico para una sola persona. Crea tu investigador, toma decisiones, tira dados y decide qué precio estás dispuesto a pagar para cerrar el caso.</p>
      <form class="creator-form" id="creatorForm">
        <label>
          <span>Nombre del investigador</span>
          <input id="investigatorName" type="text" maxlength="42" autocomplete="off" placeholder="Ej. I. Roig, inspector Valdés, doctora Mar…">
        </label>
        <div>
          <h3>Arquetipo</h3>
          <div class="archetypes">${archetypeButtons}</div>
        </div>
        <button class="primary-btn" type="submit">Comenzar partida</button>
      </form>
    `;

    el.creator.querySelectorAll(".archetype-btn").forEach((button) => {
      button.addEventListener("click", () => {
        selectedArchetype = button.dataset.archetype;
        renderCreator();
      });
    });

    el.creator.querySelector("#creatorForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const name = el.creator.querySelector("#investigatorName").value;
      createInvestigator(name, selectedArchetype);
    });
  }

  function renderScene(node) {
    el.sceneLocation.textContent = node.location || "Expediente 404";
    el.sceneClock.textContent = node.clock || "Hora incierta";
    el.sceneTitle.textContent = node.title;

    const lowSanity = state.investigator.sanity <= Math.floor(state.investigator.maxSanity * 0.32);
    el.sceneText.innerHTML = node.text.map((paragraph, index) => {
      let safe = escapeHtml(paragraph);
      if (lowSanity && index === node.text.length - 1 && !node.ending) {
        safe = distortText(safe);
      }
      return `<p>${safe}</p>`;
    }).join("");

    el.choiceList.innerHTML = "";
    (node.choices || []).forEach((choice, index) => {
      const availability = getChoiceAvailability(choice);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-btn";
      button.disabled = !availability.available;
      button.innerHTML = `
        <span class="choice-index">${index + 1}</span>
        <span class="choice-main">
          <strong>${escapeHtml(choice.text)}</strong>
          <small>${escapeHtml(getChoiceHint(choice, availability))}</small>
        </span>
      `;
      button.addEventListener("click", () => choose(choice));
      el.choiceList.appendChild(button);
    });
  }

  function distortText(text) {
    const words = text.split(" ");
    if (words.length < 8) return text;
    const pos = Math.max(1, Math.floor(words.length * 0.62));
    words[pos] = `<span class="distorted">${words[pos]} / 404</span>`;
    return words.join(" ");
  }

  function getChoiceHint(choice, availability) {
    if (!availability.available) return availability.reason;
    if (choice.check) {
      const target = getCheckTarget(choice.check);
      return `Tirada de ${choice.check.label || choice.check.stat}: objetivo ${target}% con d100.`;
    }
    if (choice.action === "restart") return "Cierra este expediente y abre uno nuevo.";
    if (choice.requires) return "Opción desbloqueada por tus pistas u objetos.";
    return "Decisión narrativa. El expediente continuará.";
  }

  function getChoiceAvailability(choice) {
    const req = choice.requires;
    if (!req) return { available: true, reason: "" };

    if (req.items && !req.items.every((item) => state.inventory.includes(item))) {
      return { available: false, reason: `Necesitas: ${req.items.join(", ")}.` };
    }
    if (req.itemsAny && !req.itemsAny.some((item) => state.inventory.includes(item))) {
      return { available: false, reason: `Necesitas al menos uno: ${req.itemsAny.join(", ")}.` };
    }
    if (req.clues && !req.clues.every((clue) => state.clues.includes(clue))) {
      return { available: false, reason: "Te falta una pista concreta." };
    }
    if (req.cluesAny && !req.cluesAny.some((clue) => state.clues.includes(clue))) {
      return { available: false, reason: "Necesitas una pista relacionada." };
    }
    if (req.flagsAny && !req.flagsAny.some((flag) => Boolean(state.flags[flag]))) {
      return { available: false, reason: "Aún no has preparado esta posibilidad." };
    }
    if (req.flags && !req.flags.every((flag) => Boolean(state.flags[flag]))) {
      return { available: false, reason: "Aún no has activado esta condición." };
    }
    return { available: true, reason: "" };
  }

  function choose(choice) {
    if (choice.action === "restart") {
      restartGame();
      return;
    }

    if (choice.check) {
      const target = getCheckTarget(choice.check);
      const roll = rollD100();
      const success = roll <= target;
      const label = choice.check.label || choice.check.stat;
      addRoll(`${label}: ${roll} contra ${target} → ${success ? "éxito" : "fallo"}`, success);
      applyEffects(choice.effects || []);
      if (isCriticalArchived()) {
        render();
        return;
      }
      applyEffects(success ? (choice.successEffects || []) : (choice.failEffects || []));
      if (isCriticalArchived()) {
        render();
        return;
      }
      moveTo(success ? choice.successTarget : choice.failTarget);
      return;
    }

    applyEffects(choice.effects || []);
    if (isCriticalArchived()) {
      render();
      return;
    }
    moveTo(choice.target);
  }

  function getCheckTarget(check) {
    const statValue = state.investigator.stats[check.stat] || 4;
    let target = statValue * 10 - (check.difficulty || 0);
    if (state.investigator.sanity <= 20) target -= 8;
    if (state.investigator.health <= 3) target -= 5;
    if (state.flags.memoria_entregada && check.stat === "ocultismo") target += 8;
    return clamp(target, 5, 95);
  }

  function rollD100() {
    const array = new Uint32Array(1);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(array);
      return (array[0] % 100) + 1;
    }
    return Math.floor(Math.random() * 100) + 1;
  }

  function addRoll(text, success) {
    state.rollLog.unshift({ text, success, at: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) });
    state.rollLog = state.rollLog.slice(0, 18);
  }

  function applyEffects(effects) {
    effects.forEach((effect) => {
      switch (effect.type) {
        case "stat":
          applyStat(effect.key, effect.delta);
          break;
        case "addItem":
          uniquePush(state.inventory, effect.item);
          addJournal(`Objeto añadido: ${effect.item}.`);
          break;
        case "removeItem":
          state.inventory = state.inventory.filter((item) => item !== effect.item);
          break;
        case "addClue":
          uniquePush(state.clues, effect.clue);
          addJournal(`Pista registrada: ${effect.clue}.`);
          break;
        case "journal":
          addJournal(effect.text);
          break;
        case "setFlag":
          state.flags[effect.flag] = effect.value !== false;
          break;
        default:
          console.warn("Efecto desconocido", effect);
      }
    });
    checkCriticalState();
  }

  function applyStat(key, delta) {
    if (!state.investigator || !Number.isFinite(delta)) return;
    if (key === "health") {
      state.investigator.health = clamp(state.investigator.health + delta, 0, state.investigator.maxHealth);
      if (delta < 0) addJournal(`Salud ${delta}.`);
      if (delta > 0) addJournal(`Salud +${delta}.`);
    }
    if (key === "sanity") {
      state.investigator.sanity = clamp(state.investigator.sanity + delta, 0, state.investigator.maxSanity);
      if (delta < 0) addJournal(`Cordura ${delta}.`);
      if (delta > 0) addJournal(`Cordura +${delta}.`);
    }
  }

  function isCriticalArchived() {
    return Boolean(
      state.investigator &&
      state.currentNode === "final_archivado" &&
      (state.investigator.health <= 0 || state.investigator.sanity <= 0)
    );
  }

  function checkCriticalState() {
    if (!state.investigator) return;
    if (state.investigator.health <= 0) {
      moveTo("final_archivado", false);
      addJournal("El cuerpo no pudo continuar. El expediente siguió escribiéndose solo.");
      return;
    }
    if (state.investigator.sanity <= 0) {
      moveTo("final_archivado", false);
      addJournal("La mente quedó clasificada como ausencia recuperable.");
    }
  }

  function addJournal(text) {
    if (!text) return;
    state.journal.unshift({ text, at: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) });
    state.journal = state.journal.slice(0, 30);
  }

  function moveTo(target, shouldRender = true) {
    if (!target || !DATA.nodes[target]) {
      toast("Nodo narrativo no encontrado. Se mantiene la escena actual.");
      return;
    }
    state.currentNode = target;
    if (shouldRender) render();
  }

  function renderSidebars(node) {
    renderInvestigator();
    renderMeters();
    renderList(el.inventoryList, state.inventory, "Sin objetos todavía");
    renderList(el.clueList, state.clues, "Sin pistas registradas");
    renderJournal();
    renderMap(node);
  }

  function renderEmptySidebars() {
    el.investigatorCard.innerHTML = `<p class="identity-role">Crea un investigador para abrir el dossier.</p>`;
    el.meters.innerHTML = "";
    renderList(el.inventoryList, [], "Sin objetos todavía");
    renderList(el.clueList, [], "Sin pistas registradas");
    el.journalList.innerHTML = "";
    el.rollLog.innerHTML = "";
    renderMap({ map: "bahia" });
    el.saveStatus.textContent = "Sin partida";
  }

  function renderInvestigator() {
    const inv = state.investigator;
    el.investigatorCard.innerHTML = `
      <div>
        <p class="identity-name">${escapeHtml(inv.name)}</p>
        <p class="identity-role">${escapeHtml(inv.archetypeName)}</p>
      </div>
      <div class="stat-grid">
        ${statChip("Investigación", inv.stats.investigacion)}
        ${statChip("Ocultismo", inv.stats.ocultismo)}
        ${statChip("Presencia", inv.stats.presencia)}
        ${statChip("Suerte", inv.stats.suerte)}
      </div>
    `;
  }

  function statChip(label, value) {
    return `<div class="stat-chip"><strong>${value}</strong><span>${escapeHtml(label)}</span></div>`;
  }

  function renderMeters() {
    el.meters.innerHTML = "";
    const inv = state.investigator;
    const meters = [
      { name: "Salud", value: inv.health, max: inv.maxHealth, type: inv.health <= 3 ? "danger" : "ok" },
      { name: "Cordura", value: inv.sanity, max: inv.maxSanity, type: inv.sanity <= 20 ? "danger" : "" }
    ];

    meters.forEach((meter) => {
      const clone = el.meterTemplate.content.cloneNode(true);
      clone.querySelector(".meter-name").textContent = meter.name;
      clone.querySelector(".meter-value").textContent = `${meter.value}/${meter.max}`;
      const fill = clone.querySelector(".meter-fill");
      fill.style.width = `${clamp((meter.value / meter.max) * 100, 0, 100)}%`;
      if (meter.type) fill.classList.add(meter.type);
      el.meters.appendChild(clone);
    });
  }

  function renderList(container, items, emptyText) {
    container.innerHTML = "";
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = emptyText;
      container.appendChild(li);
      return;
    }
    items.slice(0, 18).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      container.appendChild(li);
    });
  }

  function renderJournal() {
    el.journalList.innerHTML = state.journal.length
      ? state.journal.map((entry) => `<li><strong>${escapeHtml(entry.at || "")}</strong> ${escapeHtml(entry.text || entry)}</li>`).join("")
      : `<li>El diario todavía está en blanco.</li>`;

    el.rollLog.innerHTML = state.rollLog.length
      ? state.rollLog.map((entry) => `<li class="${entry.success ? "success" : "fail"}"><strong>${escapeHtml(entry.at)}</strong> ${escapeHtml(entry.text)}</li>`).join("")
      : `<li>Aún no hay tiradas.</li>`;
  }

  function renderMap(node) {
    el.caseMap.innerHTML = DATA.locations.map((location) => {
      const visited = state.visitedMaps.includes(location.id);
      const current = node.map === location.id;
      return `
        <div class="map-node ${visited ? "visited" : ""} ${current ? "current" : ""}">
          <strong>${escapeHtml(location.name)}</strong>
          <span>${visited || current ? escapeHtml(location.hint) : "No investigado"}</span>
        </div>
      `;
    }).join("");
  }

  function restartGame() {
    const confirmed = window.confirm("¿Cerrar el expediente actual y empezar una nueva partida?");
    if (!confirmed) return;
    state = defaultState();
    localStorage.removeItem(SAVE_KEY);
    stopAmbient();
    render();
  }

  function exportSave() {
    const payload = {
      app: DATA.meta.title,
      version: DATA.meta.version,
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `investigador-404-partida-${date}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Partida exportada como JSON.");
  }

  function importSave(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      toast("No se pudo importar: el archivo es demasiado grande para una partida.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => toast("No se pudo leer el archivo seleccionado.");
    reader.onload = () => {
      try {
        const raw = typeof reader.result === "string" ? reader.result : "";
        if (raw.length > MAX_IMPORT_BYTES) throw new Error("Archivo demasiado grande");
        const payload = JSON.parse(raw);
        const imported = sanitizeState(payload.state || payload, { requireInvestigator: true });
        if (!imported) throw new Error("Formato inválido");
        state = imported;
        stopAmbient();
        saveState("Importado");
        render();
        toast("Partida importada correctamente.");
      } catch (error) {
        toast("No se pudo importar: el archivo no parece una partida válida.");
      }
    };
    reader.readAsText(file);
  }

  function toast(message) {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();
    const box = document.createElement("div");
    box.className = "toast";
    box.textContent = message;
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  }

  function syncSoundToggle() {
    const active = Boolean(audioNodes);
    state.settings.ambient = active;
    el.soundToggle.textContent = `Ambiente: ${active ? "ON" : "OFF"}`;
    el.soundToggle.setAttribute("aria-pressed", active ? "true" : "false");
  }

  function toggleAmbient() {
    if (audioNodes) {
      stopAmbient();
      syncSoundToggle();
      saveState();
      return;
    }
    startAmbient();
  }

  function startAmbient() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const master = audioCtx.createGain();
      master.gain.value = 0.035;
      master.connect(audioCtx.destination);

      const drone = audioCtx.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 58;
      const droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.55;
      drone.connect(droneGain).connect(master);

      const tremolo = audioCtx.createOscillator();
      tremolo.frequency.value = 0.11;
      const tremoloGain = audioCtx.createGain();
      tremoloGain.gain.value = 0.018;
      tremolo.connect(tremoloGain).connect(master.gain);

      drone.start();
      tremolo.start();
      audioNodes = { master, drone, droneGain, tremolo, tremoloGain };
      syncSoundToggle();
      saveState();
    } catch (error) {
      toast("El navegador ha bloqueado el audio ambiental.");
    }
  }

  function stopAmbient() {
    if (!audioNodes) return;
    Object.values(audioNodes).forEach((node) => {
      try {
        if (typeof node.stop === "function") node.stop();
        if (typeof node.disconnect === "function") node.disconnect();
      } catch (_) { /* noop */ }
    });
    audioNodes = null;
    syncSoundToggle();
  }

  function bindEvents() {
    el.soundToggle.addEventListener("click", toggleAmbient);
    el.exportBtn.addEventListener("click", exportSave);
    el.importFile.addEventListener("change", (event) => {
      importSave(event.target.files[0]);
      event.target.value = "";
    });
    el.resetBtn.addEventListener("click", restartGame);
    el.clearLogBtn.addEventListener("click", () => {
      state.rollLog = [];
      saveState("Tiradas limpias");
      render();
    });

    window.addEventListener("keydown", (event) => {
      if (!state.investigator) return;
      const number = Number(event.key);
      if (!Number.isInteger(number) || number < 1 || number > 9) return;
      const buttons = [...el.choiceList.querySelectorAll(".choice-btn:not(:disabled)")];
      if (buttons[number - 1]) buttons[number - 1].click();
    });

    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("service-worker.js").catch(() => {
        // La app sigue funcionando aunque el SW no se registre.
      });
    }
  }

  bindEvents();
  render();
})();
