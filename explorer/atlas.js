import {OutbreakMap} from './map.js';

const element = id => document.getElementById(id);
const views = {
  map: ['Sites in the historical record', 'Markers identify places described in the selected accounts. Choose a stop to read its evidence. Zoom and drag to inspect nearby locations.'],
  relief: ['Time above the map', 'Each stem rises from a documented location. Height measures years since the first stop in the timeline. Adjust the tilt and bearing to see overlapping records.'],
  globe: ['Outbreaks on the globe', 'Drag to rotate the Earth or use the longitude and latitude controls. Choosing a historical stop turns the globe to its location.'],
  charts: ['Dengue in the record', 'Explore reported case counts in three U.S. territories and the geographic and historical coverage of this collection.']
};
const params = new URLSearchParams(location.search);
const embedded = params.get('embed') === '1';
document.body.classList.toggle('embedded', embedded);
const navigation = [...document.querySelectorAll('#views a')];
let stops, selected, map, view, selectedGroup;
const formattedCount = new Intl.NumberFormat('en-US');
let surveillance;

function notify(type, data) {
  if (embedded && parent !== window) parent.postMessage({type:'dengue:' + type, ...data}, location.origin);
}

function linkState(name = view) {
  const url = new URL(location.href);
  url.searchParams.set('view',name);
  if (selected) url.searchParams.set('stop',selected.id);
  return url;
}

function updateNavigation() {
  for (const anchor of navigation) {
    const name = anchor.dataset.view;
    anchor.href = linkState(name);
    if (name === view) anchor.setAttribute('aria-current','page');
    else anchor.removeAttribute('aria-current');
  }
}

function setView(name, push = false) {
  view = Object.hasOwn(views,name) ? name : 'map';
  const [title, description] = views[view];
  element('view-title').textContent = title;
  element('description').textContent = description;
  document.title = title + ' · Dengue outbreak atlas';
  element('map-panel').hidden = view === 'charts';
  element('chart-panel').hidden = view !== 'charts';
  if (push) {
    if (embedded) history.replaceState(null,'',linkState());
    else history.pushState(null,'',linkState());
  }
  updateNavigation();
  if (view !== 'charts') map?.update(view, stops, selected);
  else drawCharts();
}

function selectStop(id, writeUrl = true) {
  const index = stops.findIndex(stop => stop.id === id);
  selected = stops[index >= 0 ? index : 0];
  element('stops').value = selected.id;
  for (const name of ['period','summary','evidence']) element(name).textContent = selected[name];
  element('place').textContent = selected.location;
  element('stop-title').textContent = selected.title;
  const items = selected.sources.map(source => {
    const item = document.createElement('li');
    const anchor = document.createElement('a');
    anchor.href = source.url;
    anchor.textContent = source.label;
    if (embedded) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    item.append(anchor);
    return item;
  });
  element('sources').replaceChildren(...items);
  element('prev').disabled = selected === stops[0];
  element('next').disabled = selected === stops.at(-1);
  if (writeUrl) {
    history.replaceState(null,'',linkState());
    notify('stop',{id:selected.id});
  }
  const callout = element('overview-note');
  callout.hidden = Number.isFinite(selected.lat) && Number.isFinite(selected.lon);
  callout.textContent = callout.hidden ? '' : selected.period + ' · ' + selected.location + ' (overview, no single marker)';
  if (view) {
    updateNavigation();
    if (view === 'charts') drawCharts();
    else map?.update(view,stops,selected);
  }
}

function groupKey(stop) {
  if (element('group').value === 'region') return stop.region;
  const start = Math.floor(stop.year / 50)*50;
  return start + '–' + (start+49);
}

function drawCoverage() {
  const byRegion = element('group').value === 'region';
  const groups = new Map();
  if (!byRegion) {
    const first = Math.floor(stops[0].year/50)*50;
    for (let year=first; year<=stops.at(-1).year; year+=50) {
      groups.set(year + '–' + (year+49), []);
    }
  }
  for (const stop of stops) {
    const key = groupKey(stop);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(stop);
  }
  if (!groups.has(selectedGroup)) selectedGroup = groupKey(selected);
  const entries = [...groups];
  if (byRegion) entries.sort((a,b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const maxCount = Math.max(...entries.map(entry => entry[1].length));
  const bars = entries.map(([key, records]) => {
    const button = document.createElement('button');
    button.className = 'bar';
    button.setAttribute('aria-pressed',key === selectedGroup);
    const label = document.createElement('span');
    label.textContent = key;
    const bar = document.createElement('strong');
    bar.style.width = 100*records.length/maxCount + '%';
    const count = document.createElement('b');
    count.textContent = records.length;
    button.append(label,bar,count);
    button.addEventListener('click', () => {selectedGroup = key;drawCoverage();});
    return button;
  });
  element('bars').replaceChildren(...bars);
  const subset = groups.get(selectedGroup);
  element('subset-title').textContent = selectedGroup + ' · ' + subset.length + (subset.length === 1 ? ' stop' : ' stops');
  const buttons = subset.map(stop => {
    const button = document.createElement('button');
    button.textContent = stop.period + ' · ' + stop.title;
    button.setAttribute('aria-pressed', stop === selected);
    button.addEventListener('click',() => selectStop(stop.id));
    return button;
  });
  element('subset').replaceChildren(...buttons);
}

function drawCases() {
  if (!surveillance) return;
  const territory = element('territory').value;
  const index = surveillance.names.indexOf(territory) + 1;
  const maxCount = Math.max(...surveillance.rows.map(row => row[index]));
  const bars = [], tableRows = [];
  for (const row of surveillance.rows) {
    const year = row[0], count = row[index];
    const line = document.createElement('div');
    line.className = 'annual-row';
    const yearLabel = document.createElement('span');
    yearLabel.textContent = year;
    const bar = document.createElement('span');
    bar.setAttribute('aria-hidden','true');
    bar.style.setProperty('--percent', (maxCount ? count/maxCount*100 : 0) + '%');
    const number = document.createElement('b');
    number.textContent = formattedCount.format(count);
    line.append(yearLabel,bar,number);
    bars.push(line);

    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = year;
    const td = document.createElement('td');
    td.textContent = number.textContent;
    tr.append(th,td);
    tableRows.push(tr);
  }
  element('annual-bars').replaceChildren(...bars);
  element('case-table').replaceChildren(...tableRows);
  element('case-scale').textContent = 'The scale for ' + territory + ' runs from 0 to ' + formattedCount.format(maxCount) + ' reported cases.';
  element('table-title').textContent = territory + ', annual reported cases';
}

function drawCharts() {
  const cases = element('chart-choice').value === 'cases';
  element('coverage').hidden = cases;
  element('case-chart').hidden = !cases;
  if (cases) drawCases();
  else drawCoverage();
}

async function loadSurveillance() {
  try {
    const response = await fetch('../data/territories.csv');
    if (!response.ok) throw Error(response.status);
    const [headers,...lines] = (await response.text()).trim().split(/\r?\n/);
    const names = headers.split(',').slice(1);
    const rows = lines.map(line => line.split(',').map(Number));
    surveillance = {names,rows};
    element('territory').replaceChildren(...names.map(name => new Option(name,name)));
    drawCases();
  } catch {
    element('annual-bars').textContent = 'The case table could not be loaded. Open the CDC source below.';
  }
}

async function loadMap() {
  const world = new Image();
  world.src = 'world.png';
  try {
    await world.decode();
    map = new OutbreakMap(element('map'),selectStop,world);
    if (view !== 'charts') map.update(view,stops,selected);
  } catch {
    const message = document.createElement('p');
    message.textContent = 'The basemap could not be drawn. Use the historical stop selector below.';
    element('map').replaceWith(message);
  }
}

async function initialize() {
  const response = await fetch('../data/outbreaks.json');
  if (!response.ok) throw Error(response.status);
  stops = (await response.json()).sort((a,b) => a.year - b.year);
  if (!stops.length) throw Error('Timeline is empty');
  element('stops').replaceChildren(...stops.map(stop => new Option(stop.period + ' · ' + stop.title, stop.id)));
  selectStop(params.get('stop'),false);
  element('loading').hidden = true;
  element('atlas').hidden = false;
  setView(params.get('view'));
  element('stops').addEventListener('change',e => {
    selectedGroup = undefined;
    selectStop(e.target.value);
  });
  element('prev').addEventListener('click',() => selectStop(stops[stops.indexOf(selected)-1].id));
  element('next').addEventListener('click',() => selectStop(stops[stops.indexOf(selected)+1].id));
  element('group').addEventListener('change',() => {selectedGroup = undefined;drawCoverage();});
  element('territory').addEventListener('change',drawCases);
  element('chart-choice').addEventListener('change',drawCharts);
  for (const anchor of navigation) anchor.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setView(anchor.dataset.view,true);
    notify('view',{view});
  });
  window.addEventListener('popstate',() => {
    const query = new URLSearchParams(location.search);
    selectStop(query.get('stop'),false);
    setView(query.get('view'));
    notify('view',{view});
    notify('stop',{id:selected.id});
  });
  if (embedded) {
    let lastHeight;
    const resize = new ResizeObserver(() => {
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (lastHeight !== height) notify('height',{height});
      lastHeight = height;
    });
    resize.observe(document.body);
  }
  await Promise.all([loadMap(),loadSurveillance()]);
}

initialize().catch(() => {
  element('loading').hidden = false;
  element('loading').textContent = 'The outbreak timeline could not be loaded. Reload the page to try again.';
});
