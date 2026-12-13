const filled = {
  spark: 'M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2z',
  heart: 'M1 4h2V2h4v2h2V2h4v2h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z',
  disc: 'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zm2 4v1H5v4h2v1h2v-1h2V6H9V5zm0 2h2v2H7z',
  play: 'M5 2h2v2h3v2h3v4h-3v2H7v2H5z',
  pause: 'M4 3h3v10H4zm5 0h3v10H9z',
  previous: 'M2 3h2v10H2zm2 5 9-5v10z',
  next: 'M12 3h2v10h-2zm0 5-9 5V3z',
};

const outlined = {
  music: 'M7 12V4l7-2v8M7 12c0 1-1 2-3 2s-2-1-2-2 1-2 3-2c1 0 2 1 2 2Zm7-2c0 1-1 2-3 2s-2-1-2-2 1-2 3-2c1 0 2 1 2 2Z',
  volume: 'M2 6h3l4-3v10l-4-3H2zm10 0c2 1 2 3 0 4',
  hanger: 'M6 3a2 2 0 1 1 3 2L8 6v1m0 0 6 4v2H2v-2z',
  cursor: 'm4 2 8 7-4 1-2 4z',
  undo: 'M6 3 2 7l4 4M3 7h7a4 4 0 0 1 0 8',
  trash: 'M2 4h12M6 4V2h4v2m3 0-1 10H4L3 4m3 3v4m4-4v4',
  download: 'M8 2v8M5 7l3 3 3-3M2 11v3h12v-3',
  left: 'm10 3-5 5 5 5',
  right: 'm6 3 5 5-5 5',
  down: 'm3 6 5 5 5-5',
  close: 'm4 4 8 8m0-8-8 8',
  hair: 'M3 13c0-4-1-10 5-10s5 6 5 10h-3m-7 0h3M4 8c4 0 5-1 6-3l2 3',
  top: 'M5 3c0 2 6 2 6 0l4 3-2 3-2-1v5H5V8L3 9 1 6z',
  bottom: 'M4 2h8l1 12H9L8 6l-1 8H3z',
  shoes: 'M3 3h4v5l6 2 1 3H2V8zm5 6-1 2',
  hats: 'M3 10V6l2-2h5l2 2v4m-11 0h14v2H1z',
  pets: 'M3 4h2v2H3zm7-1h2v2h-2zM1 8h2v2H1zm12-1h2v2h-2zm-9 6v-2l4-4 4 4v2l-4-1z',
  costume: 'M5 2h2v2h2V2h2v4l-1 2 4 6H2l4-6-1-2z',
  jacket: 'm6 2-3 2-2 9h3l1-5v6h6V8l1 5h3l-2-9-3-2m-4 0 2 4 2-4m-2 4v8',
};

export function icon(name) {
  if (name === 'locket') return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
    <path fill="#671f4c" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/>
    <path fill="#ffd269" d="M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2z"/>
    <path fill="#ed71a6" d="M6 2h4v1h2v2h2v6h-2v2h-2v1H6v-1H4v-2H2V5h2V3h2z"/>
    <path fill="#ffefa7" d="M7 3h2v2h1v1h3v2h-1v1h-1v3h-1v1H9v-1H7v1H6v-1H5V9H4V8H3V6h3V5h1z"/>
    <path fill="#d7518d" d="M7 6h2v1h1v2H9v1H7V9H6V7h1z"/>
    <path fill="#fff4ef" d="M7 7h2v1H7z"/>
    <path fill="#86caf4" d="M3 6h2v2H3z"/><path fill="#c79afa" d="M11 6h2v2h-2z"/>
    <path fill="#fcac70" d="M7 3h2v2H7z"/><path fill="#a8e0b5" d="M5 11h2v2H5z"/><path fill="#f88b98" d="M9 11h2v2H9z"/>
  </svg>`;
  const shape = filled[name]
    ? `<path fill="currentColor" fill-rule="evenodd" d="${filled[name]}"/>`
    : `<path fill="none" stroke="currentColor" stroke-linecap="square" stroke-linejoin="round" stroke-width="1.45" d="${outlined[name] ?? outlined.hanger}"/>`;
  return `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">${shape}</svg>`;
}
