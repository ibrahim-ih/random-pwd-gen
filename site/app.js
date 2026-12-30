import {
  generatePasswordWithMetadata,
  generatePin,
  generatePassphrase,
} from "../src/index.ts";
const $ = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll("nav button")];
let en = false,
  mode = 0;
const keys = ["lowercase", "uppercase", "numbers", "symbols", "excludeSimilar"];
const boxes = keys.map((key, i) => {
  const label = document.createElement("label"),
    input = document.createElement("input"),
    span = document.createElement("span");
  input.type = "checkbox";
  input.checked = i !== 4;
  span.dataset.t = [
    "Minuscules|Lowercase",
    "Majuscules|Uppercase",
    "Chiffres|Numbers",
    "Symboles|Symbols",
    "Sans ambiguïté|Skip similar",
  ][i];
  label.append(input, span);
  $("checks").append(label);
  return input;
});
let bits = null,
  revision = 0;
function describe() {
  $("estimate").textContent =
    mode === 2
      ? en
        ? "A PIN needs rate limits and expiry."
        : "Un PIN nécessite une limite d’essais et une expiration."
      : bits === null
        ? en
          ? "Entropy unavailable with category requirements."
          : "Entropie non calculée avec les catégories obligatoires."
        : (en ? "Estimated entropy" : "Entropie estimée") +
          " · " +
          bits.toFixed(1) +
          " bits";
  if ($("copy").disabled) {
    $("estimate").textContent = "";
    $("status").textContent = en
      ? "Check the selected categories and Web Crypto availability."
      : "Vérifiez les catégories et la disponibilité de Web Crypto.";
  }
}
function syncTheme() {
  const dark = document.body.classList.contains("dark");
  $("theme").setAttribute("aria-pressed", String(dark));
  $("theme").setAttribute("aria-label", en ? "Dark mode" : "Mode sombre");
}
function translate() {
  document.documentElement.lang = en ? "en" : "fr";
  $("lang").textContent = en ? "FR" : "EN";
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = el.dataset.t.split("|")[+en]));
  $("label").textContent =
    mode === 1 ? (en ? "Words" : "Nombre de mots") : en ? "Length" : "Longueur";
  syncTheme();
}
let example;
function renderCode(name, opts) {
  example = { name, opts };
  $("codeStatus").textContent = "";
  $("codeCopy").disabled = false;
  const path =
    name === "generatePassphrase" ? "random-pwd-gen" : "random-pwd-gen/core";
  const statement =
    $("format").value === "ESM"
      ? "import { " + name + " } from '" + path + "'"
      : "const { " + name + " } = require('" + path + "')";
  $("snippet").textContent =
    statement +
    ";\n\nconst secret = " +
    name +
    "(" +
    JSON.stringify(opts, null, 2) +
    ");";
}
$("format").onchange = () => {
  if (example) renderCode(example.name, example.opts);
};
$("codeCopy").onclick = async () => {
  const previous = example;
  try {
    await navigator.clipboard.writeText($("snippet").textContent);
    if (previous === example)
      $("codeStatus").textContent = en ? "Copied" : "Copié";
  } catch {
    if (previous === example)
      $("codeStatus").textContent = en
        ? "Select code manually"
        : "Sélectionnez le code";
  }
};
function generate() {
  revision++;
  $("status").textContent = "";
  const n = Number($("size").value);
  $("num").textContent = n;
  const opts =
    mode === 0
      ? {
          length: n,
          ...Object.fromEntries(keys.map((k, i) => [k, boxes[i].checked])),
        }
      : mode === 1
        ? { words: n, language: $("language").value }
        : { length: n };
  if (mode === 0 && $("strict").checked)
    opts.rules = Object.fromEntries(
      keys
        .slice(0, 4)
        .filter((k) => opts[k])
        .map((k) => [k, { min: 1 }]),
    );
  const fn = [generatePasswordWithMetadata, generatePassphrase, generatePin][
    mode
  ];
  const name = ["generatePassword", "generatePassphrase", "generatePin"][mode];
  renderCode(name, opts);
  $("copy").disabled = true;
  try {
    const value = fn(opts);
    $("result").textContent = mode === 0 ? value.password : value;
    bits = mode === 0 ? value.entropyBits : mode === 1 ? n * 11 : null;
    $("copy").disabled = false;
  } catch {
    $("result").textContent = "";
    $("snippet").textContent = "";
    example = null;
    $("codeCopy").disabled = true;
  }
  describe();
}
function select(i, length) {
  mode = i;
  tabs.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  $("strictRow").hidden = i !== 0;
  $("checks").hidden = i !== 0;
  $("dict").hidden = i !== 1;
  Object.assign($("size"), {
    min: [8, 4, 4][i],
    max: [64, 16, 12][i],
    value: length ?? [20, 8, 6][i],
  });
  translate();
  generate();
}
tabs.forEach((b, i) => (b.onclick = () => select(i)));
$("theme").onclick = () => {
  document.body.classList.toggle("dark");
  syncTheme();
};
$("lang").onclick = () => {
  en = !en;
  $("codeStatus").textContent = "";
  translate();
  $("status").textContent = "";
  describe();
};
$("refresh").onclick = generate;
$("copy").onclick = async () => {
  const id = revision;
  try {
    await navigator.clipboard.writeText($("result").textContent);
    if (id !== revision) return;
    $("status").textContent = en ? "Copied" : "Copié";
  } catch {
    if (id !== revision) return;
    $("status").textContent = en
      ? "Select and copy manually"
      : "Sélectionnez et copiez manuellement";
  }
};
document.querySelector("article").oninput = generate;
document.body.classList.toggle(
  "dark",
  matchMedia("(prefers-color-scheme: dark)").matches,
);
$("account").onclick = () => {
  boxes.forEach((b, i) => (b.checked = i !== 4));
  $("strict").checked = true;
  select(0, 24);
};
$("phrase").onclick = () => {
  $("language").value = en ? "en" : "fr";
  select(1);
};
$("numeric").onclick = () => select(2);
select(0);
