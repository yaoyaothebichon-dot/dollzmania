import { icon } from './icons.js';
import { canvasWidth, canvasHeight, drawPortrait, getDressingLayers, getDropOffset } from './stage.js';

const id = name => document.getElementById(name);
const canvas = id('portrait');
const stage = id('stage');
const context = canvas.getContext('2d');
const audio = id('audio');
const dialog = id('save-dialog');
const music = document.querySelector('.music-window');
const pageSize = 6;
const categories = {
  heads: { title: 'Hair', icon: 'hair' }, tops: { title: 'Tops', icon: 'top' }, bottoms: { title: 'Bottoms', icon: 'bottom' },
  shoes: { title: 'Shoes', icon: 'shoes' }, hats: { title: 'Hats', icon: 'hats' }, jackets: { title: 'Jackets', icon: 'jacket' },
  pets: { title: 'Pets', icon: 'pets' }, sailor: { title: 'Sailor Moon', icon: 'locket' }, costume: { title: 'Costumes', icon: 'costume' },
};
const state = { doll: 0, garments: {}, category: 'heads', selected: null, pages: {}, track: 0 };
const history = [];
const images = new Map();
const sample = document.createElement('canvas');
sample.width = sample.height = 1;
const pixel = sample.getContext('2d', { willReadFrequently: true });
let catalog;
let drawPending = false;
let wardrobeDrag;
let portraitDrag;

for (const element of document.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon);

function status(message, error = false) {
  id('stage-message').textContent = message;
  id('stage-status').classList.toggle('error', error);
}

function loadImage(item) {
  if (!images.has(item.file)) {
    const image = new Image();
    const entry = { image, ready: false };
    entry.promise = new Promise((resolve, reject) => {
      image.onload = () => { entry.ready = true; resolve(image); queueDraw(); };
      image.onerror = () => { reject(new Error('Artwork did not load')); };
    });
    entry.promise.catch(() => status('A piece of artwork could not load.', true));
    images.set(item.file, entry);
    image.src = item.file;
  }
  return images.get(item.file);
}

function layers() {
  return getDressingLayers(catalog?.dolls[state.doll], state.garments);
}

function queueDraw() {
  if (drawPending) return;
  drawPending = true;
  requestAnimationFrame(() => {
    drawPending = false;
    if (!context) return;
    drawPortrait(context, layers(), item => {
      const entry = loadImage(item);
      return entry.ready ? entry.image : null;
    });
  });
}

function button(label, className, listener) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.setAttribute('aria-label', label);
  element.addEventListener('click', listener);
  return element;
}

function sprite(item) {
  const image = document.createElement('img');
  image.src = item.file;
  image.alt = '';
  image.draggable = false;
  image.decoding = 'async';
  return image;
}

function drawCategories() {
  id('categories').replaceChildren(...Object.entries(categories).map(([key, category]) => {
    const tab = button(category.title, 'category', () => {
      state.category = key;
      renderWardrobe();
    });
    tab.dataset.category = key;
    tab.innerHTML = `<span data-icon="${category.icon}" aria-hidden="true">${icon(category.icon)}</span>${category.title}`;
    return tab;
  }));
}

function drawDolls() {
  id('doll-options').replaceChildren(...catalog.dolls.map((item, index) => {
    const choice = button(`Doll ${index + 1}`, 'doll-option', () => {
      if (state.doll === index) return;
      remember();
      state.doll = index;
      updateStage(`Doll ${index + 1} selected.`);
    });
    choice.append(sprite(item));
    return choice;
  }));
}

function itemName(category, index) {
  const singular = { heads: 'Hairstyle', tops: 'Top', bottoms: 'Bottom', shoes: 'Shoes', hats: 'Hat', jackets: 'Jacket', pets: 'Pet', sailor: 'Sailor Moon piece', costume: 'Costume' };
  return `${singular[category]} ${index + 1}`;
}

function renderWardrobe() {
  const category = state.category;
  const items = catalog?.[category];
  id('category-title').textContent = categories[category].title;
  for (const tab of id('categories').children) tab.setAttribute('aria-pressed', String(tab.dataset.category === category));
  if (!items) return;

  const total = Math.max(1, Math.ceil(items.length / pageSize));
  const page = state.pages[category] ?? 0;
  const start = page * pageSize;
  id('item-count').textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
  id('page-number').textContent = `${page + 1} / ${total}`;
  id('page-prev').disabled = page === 0;
  id('page-next').disabled = page + 1 >= total;
  id('item-grid').setAttribute('aria-busy', 'false');

  const choices = items.slice(start, start + pageSize).map((item, index) => {
    const name = itemName(category, start + index);
    let suppressClick = false;
    const choice = button(name, 'item', event => {
      if (!suppressClick || event.detail === 0) equip(category, item, name);
      suppressClick = false;
    });
    choice.dataset.file = item.file;
    const number = document.createElement('span');
    number.className = 'item-index';
    number.textContent = String(start + index + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    choice.append(sprite(item), number);
    choice.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      suppressClick = false;
      choice.setPointerCapture(event.pointerId);
      wardrobeDrag = { choice, item, name, category, pointer: event.pointerId, startX: event.clientX, startY: event.clientY };
    });
    choice.addEventListener('pointermove', event => {
      if (wardrobeDrag?.choice !== choice || wardrobeDrag.pointer !== event.pointerId) return;
      if (!wardrobeDrag.ghost && Math.hypot(event.clientX - wardrobeDrag.startX, event.clientY - wardrobeDrag.startY) > 7) {
        suppressClick = true;
        wardrobeDrag.ghost = sprite(item);
        wardrobeDrag.ghost.className = 'drag-ghost';
        document.body.append(wardrobeDrag.ghost);
      }
      if (wardrobeDrag.ghost) {
        wardrobeDrag.ghost.style.left = `${event.clientX}px`;
        wardrobeDrag.ghost.style.top = `${event.clientY}px`;
        stage.classList.toggle('is-target', inStage(event));
      }
    });
    choice.addEventListener('pointerup', event => {
      if (wardrobeDrag?.choice !== choice || wardrobeDrag.pointer !== event.pointerId) return;
      if (wardrobeDrag.ghost && inStage(event)) {
        const point = portraitPoint(event);
        equip(category, item, name, getDropOffset(category, point.x, point.y));
      }
      endWardrobeDrag();
    });
    choice.addEventListener('pointercancel', endWardrobeDrag);
    choice.addEventListener('lostpointercapture', endWardrobeDrag);
    return choice;
  });
  if (!choices.length) {
    const empty = document.createElement('span');
    empty.className = 'empty-wardrobe';
    empty.textContent = 'Nothing in this folder yet.';
    choices.push(empty);
  } else {
    while (choices.length < pageSize) {
      const filler = document.createElement('span');
      filler.className = 'item-placeholder';
      filler.setAttribute('aria-hidden', 'true');
      choices.push(filler);
    }
  }
  id('item-grid').replaceChildren(...choices);
  highlightPieces();
}

function endWardrobeDrag() {
  wardrobeDrag?.ghost?.remove();
  wardrobeDrag = undefined;
  stage.classList.remove('is-target');
}

function highlightPieces() {
  const item = state.garments[state.category]?.item;
  for (const choice of id('item-grid').querySelectorAll('button')) choice.setAttribute('aria-pressed', String(choice.dataset.file === item?.file));
}

function snapshot() {
  return { doll: state.doll, garments: { ...state.garments }, selected: state.selected };
}

function remember(previous = snapshot()) {
  history.push(previous);
  if (history.length > 40) history.shift();
}

function updateStage(message) {
  for (const [index, choice] of [...id('doll-options').children].entries()) {
    if (choice instanceof HTMLButtonElement) choice.setAttribute('aria-pressed', String(state.doll === index));
  }
  id('undo').disabled = history.length === 0;
  id('clear').disabled = !Object.keys(state.garments).length;
  id('save').disabled = !catalog?.dolls[state.doll] || !context;
  const selected = state.garments[state.selected];
  id('adjust').hidden = !selected;
  if (selected) id('adjust-name').textContent = selected.name;
  if (message) status(message);
  highlightPieces();
  queueDraw();
}

function undo() {
  const previous = history.pop();
  if (!previous) return;
  Object.assign(state, previous);
  updateStage('Last change undone.');
}

function fitPiece(category, item) {
  if (category === 'heads') return { dy: -16 };
  if (category === 'tops' || category === 'jackets') return { dy: -12, scale: .86 };
  if (category === 'bottoms') return (item.fit ?? 1) > 1.55 ? { dy: 80, scale: .9 } : { dy: -10 };
  return {};
}

function equip(category, item, name, offset) {
  if (state.garments[category]?.item === item && !offset) {
    state.selected = category;
    updateStage(`${name} selected. Drag it to reposition.`);
    return;
  }
  remember();
  state.garments[category] = { item, name, dx: 0, dy: 0, scale: 1, ...fitPiece(category, item), ...offset };
  state.selected = category;
  updateStage(`${name} added.`);
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function transformPiece(category, change) {
  const piece = state.garments[category];
  if (!piece) return;
  state.garments[category] = {
    ...piece,
    dx: clamp(change.dx ?? piece.dx, -260, 245),
    dy: clamp(change.dy ?? piece.dy, -490, 490),
    scale: clamp(change.scale ?? piece.scale, .25, 4),
  };
  queueDraw();
}

function resize(factor) {
  const piece = state.garments[state.selected];
  if (!piece) return;
  const scale = clamp(piece.scale * factor, .25, 4);
  if (scale === piece.scale) return;
  remember();
  transformPiece(state.selected, { scale });
  updateStage(`${piece.name} resized.`);
}

function removePiece() {
  const piece = state.garments[state.selected];
  if (!piece) return;
  remember();
  delete state.garments[state.selected];
  state.selected = null;
  updateStage(`${piece.name} removed.`);
}

function changePage(offset) {
  const category = state.category;
  if (!catalog?.[category]?.length) return;
  state.pages[category] = clamp((state.pages[category] ?? 0) + offset, 0, Math.ceil(catalog[category].length / pageSize) - 1);
  renderWardrobe();
}

function inStage(event) {
  const rect = canvas.getBoundingClientRect();
  return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
}

function portraitPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * canvasWidth / rect.width, y: (event.clientY - rect.top) * canvasHeight / rect.height };
}

function pieceAt(point) {
  for (const { item, category, bounds } of layers().reverse()) {
    if (!category) continue;
    const offsetX = (point.x - bounds.left) / bounds.width;
    const offsetY = (point.y - bounds.top) / bounds.height;
    const entry = images.get(item.file);
    if (!entry?.ready || offsetX < 0 || offsetX >= 1 || offsetY < 0 || offsetY >= 1) continue;
    if (!pixel) return category;
    pixel.clearRect(0, 0, 1, 1);
    pixel.drawImage(entry.image, Math.floor(offsetX * item.width), Math.floor(offsetY * item.height), 1, 1, 0, 0, 1, 1);
    if (pixel.getImageData(0, 0, 1, 1).data[3] > 35) return category;
  }
  return null;
}

function dragReference() {
  const [first, second] = portraitDrag.points.values();
  const piece = state.garments[portraitDrag.category];
  portraitDrag.reference = { location: second ? { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 } : first, distance: second ? Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)) : null, piece };
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  const point = portraitPoint(event);
  if (!portraitDrag) {
    const category = pieceAt(point);
    if (!category) {
      state.selected = null;
      updateStage('Click or drag pieces onto your doll.');
      return;
    }
    const original = snapshot();
    state.selected = category;
    portraitDrag = { category, original, points: new Map(), moving: false };
    updateStage(`${state.garments[category].name} selected.`);
  } else if (portraitDrag.points.size >= 2) return;
  canvas.setPointerCapture(event.pointerId);
  portraitDrag.points.set(event.pointerId, point);
  dragReference();
});

canvas.addEventListener('pointermove', event => {
  const point = portraitPoint(event);
  if (!portraitDrag) {
    canvas.classList.toggle('has-piece', Boolean(pieceAt(point)));
    return;
  }
  if (!portraitDrag.points.has(event.pointerId)) return;
  portraitDrag.points.set(event.pointerId, point);
  const [first, second] = portraitDrag.points.values();
  const { location, distance, piece } = portraitDrag.reference;
  const center = second ? { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 } : first;
  const dx = center.x - location.x;
  const dy = center.y - location.y;
  if (!portraitDrag.moving && !second && Math.hypot(dx, dy) < 3) return;
  portraitDrag.moving = true;
  canvas.classList.add('is-moving');
  const scale = second && distance ? piece.scale * Math.hypot(second.x - first.x, second.y - first.y) / distance : piece.scale;
  transformPiece(portraitDrag.category, { dx: piece.dx + dx, dy: piece.dy + dy, scale });
});

function endPortraitDrag(event) {
  if (!portraitDrag?.points.has(event.pointerId)) return;
  portraitDrag.points.delete(event.pointerId);
  if (portraitDrag.points.size) {
    dragReference();
    return;
  }
  if (portraitDrag.moving) {
    const category = portraitDrag.category;
    const piece = state.garments[category];
    if (piece) {
      remember(portraitDrag.original);
      const point = portraitPoint(event);
      if (event.type === 'pointerup' && (point.x < -30 || point.x > canvasWidth + 30)) {
        delete state.garments[category];
        state.selected = null;
        updateStage(`${piece.name} removed.`);
      } else updateStage(`${piece.name} adjusted.`);
    }
  }
  portraitDrag = undefined;
  canvas.classList.remove('is-moving');
}

canvas.addEventListener('pointerup', endPortraitDrag);
canvas.addEventListener('pointercancel', endPortraitDrag);
canvas.addEventListener('lostpointercapture', endPortraitDrag);
canvas.addEventListener('keydown', event => {
  const piece = state.garments[state.selected];
  if (!piece) return;
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (directions[event.key]) {
    event.preventDefault();
    if (!event.repeat) remember();
    const [horizontal, vertical] = directions[event.key];
    const step = event.shiftKey ? 14 : 4;
    transformPiece(state.selected, { dx: piece.dx + step * horizontal, dy: piece.dy + step * vertical });
    updateStage();
  } else if (['+', '=', '-', 'Delete', 'Backspace'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Delete' || event.key === 'Backspace') removePiece();
    else resize(event.key === '-' ? 1 / 1.12 : 1.12);
  }
});

function refreshPlayer() {
  const playing = !audio.paused;
  const play = id('track-play');
  play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  play.innerHTML = icon(playing ? 'pause' : 'play');
  music.classList.toggle('is-playing', playing);
}

async function playTrack() {
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') status('That track could not play. Try another track.', true);
  }
}

function chooseTrack(index, play = false) {
  if (!catalog?.tracks.length) return;
  state.track = (index + catalog.tracks.length) % catalog.tracks.length;
  const track = catalog.tracks[state.track];
  id('track-list').value = String(state.track);
  id('song-name').textContent = track.title;
  id('song-name').title = track.title;
  if (audio.getAttribute('src') !== track.file) audio.src = track.file;
  if (play) playTrack();
  else refreshPlayer();
}

async function savePicture() {
  const currentLayers = layers();
  id('save').disabled = true;
  status('Preparing your picture…');
  try {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvasWidth * 2;
    exportCanvas.height = canvasHeight * 2;
    const drawing = exportCanvas.getContext('2d');
    drawing.scale(2, 2);
    await Promise.all(currentLayers.map(({ item }) => loadImage(item).promise));
    drawPortrait(drawing, currentLayers, item => images.get(item.file).image);
    const source = exportCanvas.toDataURL('image/png');
    id('saved-picture').src = source;
    id('download').href = source;
    dialog.showModal();
    status('Picture ready to download.');
  } catch {
    status('The picture could not be saved. Please try again.', true);
  } finally {
    id('save').disabled = false;
  }
}

id('page-prev').addEventListener('click', () => changePage(-1));
id('page-next').addEventListener('click', () => changePage(1));
id('undo').addEventListener('click', undo);
id('clear').addEventListener('click', () => {
  remember();
  state.garments = {};
  state.selected = null;
  updateStage('Outfit cleared.');
});
id('save').addEventListener('click', savePicture);
id('remove').addEventListener('click', removePiece);
id('smaller').addEventListener('click', () => resize(1 / 1.12));
id('larger').addEventListener('click', () => resize(1.12));
id('track-prev').addEventListener('click', () => chooseTrack(state.track - 1, !audio.paused));
id('track-next').addEventListener('click', () => chooseTrack(state.track + 1, !audio.paused));
id('track-play').addEventListener('click', () => audio.paused ? playTrack() : audio.pause());
id('track-list').addEventListener('change', event => chooseTrack(Number(event.target.value), true));
id('volume').addEventListener('input', event => { audio.volume = Number(event.target.value) / 100; });
audio.volume = .35;
audio.addEventListener('play', refreshPlayer);
audio.addEventListener('pause', refreshPlayer);
audio.addEventListener('error', () => { refreshPlayer(); status('That track could not play. Try another track.', true); });
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
window.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && !dialog.open && !event.target.matches('input, select, textarea, [contenteditable]')) {
    event.preventDefault();
    undo();
  }
});

drawCategories();
renderWardrobe();
queueDraw();

try {
  const response = await fetch('/assets/catalog.json');
  if (!response.ok) throw new Error('Wardrobe not found');
  catalog = await response.json();
  drawDolls();
  const starters = { heads: 0, tops: 7, bottoms: 3, shoes: 1 };
  for (const [category, index] of Object.entries(starters)) {
    const item = catalog[category][index];
    if (item) state.garments[category] = { item, name: itemName(category, index), dx: 0, dy: 0, scale: 1, ...fitPiece(category, item) };
  }
  renderWardrobe();
  updateStage();
  const tracks = catalog.tracks;
  if (tracks.length) {
    id('track-list').replaceChildren(...tracks.map((track, index) => new Option(track.title, String(index))));
    for (const control of ['track-prev', 'track-play', 'track-next', 'track-list']) id(control).disabled = false;
    chooseTrack(0);
  } else id('song-name').textContent = 'No tracks available';
} catch {
  id('item-grid').setAttribute('aria-busy', 'false');
  const error = document.createElement('div');
  error.className = 'empty-wardrobe';
  error.textContent = 'The wardrobe could not load. Reload the page to try again.';
  id('item-grid').replaceChildren(error);
  id('item-count').textContent = 'Unavailable';
  id('song-name').textContent = 'Tracks unavailable';
  status('The doll and wardrobe could not load.', true);
}
