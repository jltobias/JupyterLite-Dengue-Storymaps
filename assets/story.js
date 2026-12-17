"use strict";

const get = id => document.getElementById(id);
const tabs = Array.from(document.querySelectorAll("[role=tab]"));
const mapViews = ["map", "relief", "globe"];
let outbreaks = [];
let current = { index: 0, tab: "maps", view: "map" };

function readRoute() {
  const params = new URLSearchParams(location.hash.slice(1));
  const index = outbreaks.findIndex(stop => stop.id === params.get("stop"));
  const tab = tabs.some(button => button.dataset.tab === params.get("tab")) ? params.get("tab") : "maps";
  const view = mapViews.includes(params.get("view")) ? params.get("view") : "map";
  return { index: Math.max(0, index), tab, view };
}

function route(state) {
  const params = new URLSearchParams({ stop: outbreaks[state.index].id });
  if (state.tab !== "maps") params.set("tab", state.tab);
  if (state.view !== "map") params.set("view", state.view);
  return "#" + params;
}

function select(changes, sender = null) {
  current = { ...current, ...changes };
  const hash = route(current);
  if (location.hash !== hash) history.pushState(null, "", hash);
  render(sender);
}

function makeRail() {
  const selectBox = get("stops");
  selectBox.replaceChildren();
  const rail = get("rail");
  outbreaks.forEach((stop, index) => {
    selectBox.add(new Option(stop.period + " · " + stop.location, String(index)));
    const anchor = document.createElement("a");
    anchor.href = route({ index, tab: "maps", view: "map" });
    anchor.title = stop.title;
    const date = document.createElement("strong");
    date.textContent = stop.period;
    const place = document.createElement("span");
    place.textContent = stop.location;
    anchor.append(date, place);
    anchor.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select({ index });
    });
    rail.append(anchor);
  });
  selectBox.disabled = false;
}

function render(sender = null) {
  const { index, tab, view } = current;
  const stop = outbreaks[index];
  get("stops").value = String(index);
  get("prev").disabled = index === 0;
  get("next").disabled = index === outbreaks.length - 1;
  get("entry-year").textContent = stop.period;
  get("position").textContent = "Stop " + (index + 1) + " of " + outbreaks.length;
  get("entry-title").textContent = stop.title;
  get("entry-place").textContent = stop.location;
  get("summary").textContent = stop.summary;
  get("evidence").textContent = stop.evidence;
  get("sources").replaceChildren(...stop.sources.map(source => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = source.url;
    link.textContent = source.label;
    item.append(link);
    return item;
  }));
  get("permalink").href = route(current);
  const rail = get("rail");
  Array.from(rail.children).forEach((anchor, i) => {
    anchor.setAttribute("aria-current", String(i === index));
    anchor.href = route({ ...current, index: i });
  });
  const target = rail.children[index];
  const start = target.getBoundingClientRect().left - rail.getBoundingClientRect().left;
  if (start < 0 || start + target.offsetWidth > rail.clientWidth) rail.scrollLeft += start - rail.clientWidth / 2 + target.offsetWidth / 2;

  for (const button of tabs) {
    const active = button.dataset.tab === tab;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
    get(button.getAttribute("aria-controls")).hidden = !active;
  }
  if (tab !== "videos") document.querySelector("video").pause();
  const mapUrl = "explorer/?" + new URLSearchParams({ view, stop: stop.id });
  get("open-map").href = mapUrl;
  if (tab === "maps" || tab === "charts") {
    const frame = get(tab === "maps" ? "map" : "charts");
    const url = (tab === "maps" ? mapUrl : "explorer/?" + new URLSearchParams({ view: "charts", stop: stop.id })) + "&embed=1";
    if (frame !== sender && frame.dataset.route !== url) {
      frame.style.height = "";
      frame.contentWindow.location.replace(new URL(url, document.baseURI).href);
    }
    frame.dataset.route = url;
  }
}

window.addEventListener("message", event => {
  if (event.origin !== location.origin || !event.data || !outbreaks.length) return;
  const frame = [get("map"), get("charts")].find(el => el.contentWindow === event.source);
  if (!frame || frame.parentElement.hidden) return;
  const { type, id, view, height } = event.data;
  if (type === "dengue:height" && Number.isFinite(height)) {
    frame.style.height = Math.max(240, Math.min(1800, Math.ceil(height))) + "px";
  }
  if (type === "dengue:stop") {
    const index = outbreaks.findIndex(row => row.id === id);
    if (index >= 0 && index !== current.index) select({ index }, frame);
  }
  if (type === "dengue:view" && mapViews.includes(view) && (view !== current.view || current.tab !== "maps")) {
    if (frame !== get("map")) delete frame.dataset.route;
    select({ view, tab: "maps" }, frame);
  }
  if (type === "dengue:view" && view === "charts" && current.tab !== "charts") {
    delete frame.dataset.route;
    select({ tab: "charts" });
  }
});

function restoreRoute() {
  if (!outbreaks.length || location.hash === "#timeline") return;
  current = readRoute();
  render();
}

async function init() {
  const response = await fetch("data/outbreaks.json");
  if (!response.ok) throw new Error("Timeline unavailable");
  outbreaks = await response.json();
  if (!outbreaks.length) throw new Error("Timeline empty");
  get("timeline-meta").textContent = outbreaks[0].year + "–" + outbreaks.at(-1).endYear + " · " + outbreaks.length + " selected stops";
  makeRail();
  current = readRoute();
  render();
  get("stops").addEventListener("change", e => select({ index: Number(e.target.value) }));
  get("prev").addEventListener("click", () => select({ index: current.index - 1 }));
  get("next").addEventListener("click", () => select({ index: current.index + 1 }));
  for (const [index, button] of tabs.entries()) {
    button.addEventListener("click", () => select({ tab: button.dataset.tab }));
    button.addEventListener("keydown", event => {
      const keys = { ArrowLeft: (index - 1 + tabs.length) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      tabs[keys[event.key]].focus();
      tabs[keys[event.key]].click();
    });
  }
  window.addEventListener("hashchange", restoreRoute);
  if (new URLSearchParams(location.hash.slice(1)).has("stop") || new URLSearchParams(location.hash.slice(1)).has("tab")) {
    get("timeline").scrollIntoView();
  }
}

init().catch(() => {
  get("entry-title").textContent = "The interactive timeline could not load";
  get("status").innerHTML = 'Try reloading the page, or <a href="book/historical-record.html">read the dated accounts in the Jupyter Book</a>.';
});
