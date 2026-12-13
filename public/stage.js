export const canvasWidth = 560;
export const canvasHeight = 620;

const bodyHeight = 526;
const bodyWidth = bodyHeight * 200 / 380;
const bodyTop = 30;
const center = canvasWidth / 2;
const placements = {
  shoes: [50, 84, 46], bottoms: [50, 57, 50], tops: [50, 37, 56],
  sailor: [50, 50, 100], costume: [50, 50, 100], jackets: [50, 37, 56],
  heads: [50, 11, 58], hats: [50, 10, 58], pets: [78, 88, 40],
};

export function getBodyBounds(doll) {
  const width = bodyHeight * doll.width / doll.height;
  return { left: center - width / 2, top: bodyTop, width, height: bodyHeight };
}

export function getLayerBounds(category, layer) {
  const { item, scale, dx, dy } = layer;
  const [anchorX, anchorY, size] = placements[category];
  const ratio = item.height / item.width;
  const width = Math.min(bodyWidth * size / 100, size === 100 ? bodyHeight / ratio : Infinity) * scale * (item.fit ?? 1);
  const height = width * ratio;
  return { left: center + dx + bodyWidth * (anchorX / 100 - .5) - width / 2, top: bodyTop + dy + bodyHeight * (anchorY / 100) - height * (category === 'heads' ? .38 : .5), width, height };
}

export function getDressingLayers(doll, garments) {
  const layers = doll ? [{ item: doll, bounds: getBodyBounds(doll) }] : [];
  for (const category of Object.keys(placements)) {
    const layer = garments[category];
    if (layer) layers.push({ category, item: layer.item, bounds: getLayerBounds(category, layer) });
  }
  return layers;
}

export function getDropOffset(category, left, top) {
  const [anchorX, anchorY] = placements[category];
  return { dx: left - (center + bodyWidth * (anchorX / 100 - .5)), dy: top - (bodyTop + bodyHeight * anchorY / 100) };
}

export function drawPortrait(context, layers, findImage) {
  context.fillStyle = '#ffc4e0';
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.imageSmoothingEnabled = false;
  for (const { item, bounds } of layers) {
    const image = findImage(item);
    if (image) context.drawImage(image, bounds.left, bounds.top, bounds.width, bounds.height);
  }
}
