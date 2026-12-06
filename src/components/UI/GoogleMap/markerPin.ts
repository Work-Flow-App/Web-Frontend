import { PIN_PATH, type MarkerPin } from './GoogleMapConst';

const SVG_NS = 'http://www.w3.org/2000/svg';
// Crops the 24×24 pin so its tip (12, 22) sits at the bottom centre, which is
// where an advanced marker is anchored to its position.
const PIN_VIEWBOX = { x: 4, y: 1, width: 16, height: 21.75 };

/** The pin as an SVG element, drawn like the old google.maps.Symbol icons. */
export function createPinElement({ color, scale }: MarkerPin, label?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const { x, y, width, height } = PIN_VIEWBOX;
  svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
  svg.setAttribute('width', String(width * scale));
  svg.setAttribute('height', String(height * scale));
  svg.style.overflow = 'visible';
  svg.style.display = 'block';

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', PIN_PATH);
  path.setAttribute('fill', color);
  path.setAttribute('stroke', '#ffffff');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.appendChild(path);

  if (label) {
    const text = document.createElementNS(SVG_NS, 'text');
    text.setAttribute('x', '12');
    text.setAttribute('y', '11.6');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '7');
    text.setAttribute('font-weight', '700');
    text.setAttribute('font-family', 'Arial, sans-serif');
    text.setAttribute('fill', '#ffffff');
    text.textContent = label;
    svg.appendChild(text);
  }
  return svg;
}
