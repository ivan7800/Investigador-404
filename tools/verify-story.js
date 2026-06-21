const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "data/story.js",
  "assets/icon.svg",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "manifest.webmanifest",
  "service-worker.js",
  "README.md",
  "LICENSE"
];

const errors = [];
const missingFiles = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));
if (missingFiles.length) errors.push(`Archivos faltantes: ${missingFiles.join(", ")}`);

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

function parseStory() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read("data/story.js"), sandbox);
  return sandbox.window.STORY_DATA;
}

let data = null;
try {
  data = parseStory();
} catch (error) {
  errors.push(`No se pudo cargar data/story.js: ${error.message}`);
}

if (data) {
  const nodes = data.nodes || {};
  const nodeIds = new Set(Object.keys(nodes));
  const locationIds = new Set((data.locations || []).map((location) => location.id));
  const endings = [];
  const reachable = new Set(["inicio"]);
  const effects = new Set();
  const gainedItems = new Set(Object.values(data.archetypes || {}).flatMap((arch) => arch.items || []));
  const gainedClues = new Set();
  const setFlags = new Set();
  const reqItems = new Set();
  const reqClues = new Set();
  const reqFlags = new Set();

  if (!data.meta || !data.meta.title || !data.meta.version || !data.meta.saveKey) {
    errors.push("STORY_DATA.meta está incompleto.");
  }
  if (!nodeIds.has("inicio")) errors.push("Falta el nodo inicio.");
  if (Object.keys(data.archetypes || {}).length < 4) errors.push("Se esperaban al menos 4 arquetipos.");

  for (const [archId, arch] of Object.entries(data.archetypes || {})) {
    const stats = arch.stats || {};
    for (const stat of ["investigacion", "ocultismo", "presencia", "suerte"]) {
      if (!Number.isFinite(stats[stat]) || stats[stat] < 1 || stats[stat] > 10) {
        errors.push(`${archId}: estadística inválida ${stat}`);
      }
    }
    if (!Array.isArray(arch.items) || arch.items.length < 1) errors.push(`${archId}: falta inventario inicial.`);
    if (!Number.isFinite(arch.maxHealth) || !Number.isFinite(arch.maxSanity)) errors.push(`${archId}: salud/cordura máximas inválidas.`);
  }

  for (const [id, node] of Object.entries(nodes)) {
    if (!/^[a-z0-9_]+$/i.test(id)) errors.push(`${id}: id de nodo no seguro.`);
    if (!node.title || !Array.isArray(node.text) || !Array.isArray(node.choices)) {
      errors.push(`${id}: falta title/text/choices.`);
    }
    if (node.map && !locationIds.has(node.map)) errors.push(`${id}: ubicación de mapa inexistente ${node.map}.`);
    if (node.ending) endings.push(id);
    if (!node.ending && (!node.choices || node.choices.length === 0)) errors.push(`${id}: nodo no final sin elecciones.`);

    for (const [index, choice] of (node.choices || []).entries()) {
      if (!choice.text) errors.push(`${id}: elección ${index + 1} sin texto.`);
      const targets = [choice.target, choice.successTarget, choice.failTarget].filter(Boolean);
      for (const target of targets) {
        if (!nodeIds.has(target)) errors.push(`${id}: enlace roto hacia ${target}.`);
      }
      if (!choice.action && targets.length === 0) errors.push(`${id}: elección sin destino ni acción: ${choice.text}`);
      if (choice.check) {
        if (!choice.successTarget || !choice.failTarget) errors.push(`${id}: tirada sin successTarget/failTarget.`);
        if (!Object.keys((data.archetypes || {}).periodista?.stats || {}).includes(choice.check.stat)) {
          errors.push(`${id}: tirada con estadística desconocida ${choice.check.stat}.`);
        }
      }

      const allEffects = [...(choice.effects || []), ...(choice.successEffects || []), ...(choice.failEffects || [])];
      for (const effect of allEffects) {
        effects.add(effect.type);
        if (effect.type === "addItem") gainedItems.add(effect.item);
        if (effect.type === "addClue") gainedClues.add(effect.clue);
        if (effect.type === "setFlag") setFlags.add(effect.flag);
        if (!["stat", "addItem", "removeItem", "addClue", "journal", "setFlag"].includes(effect.type)) {
          errors.push(`${id}: efecto desconocido ${effect.type}.`);
        }
        if (effect.type === "stat" && !["health", "sanity"].includes(effect.key)) errors.push(`${id}: stat inválida ${effect.key}.`);
      }

      const req = choice.requires || {};
      for (const item of [...(req.items || []), ...(req.itemsAny || [])]) reqItems.add(item);
      for (const clue of [...(req.clues || []), ...(req.cluesAny || [])]) reqClues.add(clue);
      for (const flag of [...(req.flags || []), ...(req.flagsAny || [])]) reqFlags.add(flag);
    }
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const id of [...reachable]) {
      for (const choice of nodes[id]?.choices || []) {
        for (const target of [choice.target, choice.successTarget, choice.failTarget].filter(Boolean)) {
          if (!reachable.has(target)) {
            reachable.add(target);
            changed = true;
          }
        }
      }
    }
  }
  const unreachable = [...nodeIds].filter((id) => !reachable.has(id));
  if (unreachable.length) errors.push(`Nodos inalcanzables: ${unreachable.join(", ")}.`);
  if (endings.length < 6) errors.push("Hay pocos finales. Se esperaban al menos 6.");
  if ([...reqItems].some((item) => !gainedItems.has(item))) errors.push("Hay requisitos de objeto imposibles de cumplir.");
  if ([...reqClues].some((clue) => !gainedClues.has(clue))) errors.push("Hay requisitos de pista imposibles de cumplir.");
  if ([...reqFlags].some((flag) => !setFlags.has(flag))) errors.push("Hay requisitos de flag imposibles de cumplir.");
}

try {
  const html = read("index.html");
  for (const id of ["creator", "sceneCard", "sceneTitle", "sceneText", "choiceList", "investigatorCard", "meters", "inventoryList", "clueList", "journalList", "rollLog", "saveStatus", "caseMap", "soundToggle", "exportBtn", "importFile", "resetBtn", "clearLogBtn", "meterTemplate"]) {
    if (!html.includes(`id="${id}"`)) errors.push(`index.html no contiene #${id}.`);
  }
  if (!html.includes("Content-Security-Policy")) errors.push("Falta CSP en index.html.");
  if (!html.includes("viewport-fit=cover")) errors.push("Viewport móvil incompleto.");
} catch (error) {
  errors.push(`No se pudo verificar index.html: ${error.message}`);
}

try {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  const iconSizes = new Set((manifest.icons || []).map((icon) => icon.sizes));
  if (!iconSizes.has("192x192") || !iconSizes.has("512x512")) errors.push("Manifest sin iconos PNG 192/512.");
  if (manifest.display !== "standalone") errors.push("Manifest sin display standalone.");
} catch (error) {
  errors.push(`manifest.webmanifest inválido: ${error.message}`);
}

try {
  const sw = read("service-worker.js");
  for (const file of ["index.html", "styles.css", "app.js", "data/story.js", "assets/icon-192.png", "assets/icon-512.png"]) {
    if (!sw.includes(file)) errors.push(`service-worker no precachea ${file}.`);
  }
} catch (error) {
  errors.push(`No se pudo verificar service-worker.js: ${error.message}`);
}

if (errors.length) {
  console.error("Verificación fallida:");
  for (const error of errors) console.error("-", error);
  process.exit(1);
}

const dataSummary = data ? `${Object.keys(data.nodes).length} nodos · ${Object.values(data.nodes).filter((node) => node.ending).length} finales · ${Object.keys(data.archetypes).length} arquetipos` : "sin historia";
console.log(`OK · ${dataSummary} · PWA, HTML, seguridad básica y requisitos narrativos verificados.`);
