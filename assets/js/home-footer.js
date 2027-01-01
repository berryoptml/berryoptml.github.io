(() => {
  const year = document.querySelector('[data-current-year]');
  if (year) year.textContent = new Date().getFullYear();

  const artwork = document.querySelector('.footer-contours');
  if (!artwork) return;

  const width = 930;
  const namespace = 'http://www.w3.org/2000/svg';
  const fragment = document.createDocumentFragment();

  // Level sets of (y - ridge(x)) / spread(x), drawn as quiet linework.
  for (let level = -4; level <= 4; level++) {
    const points = [];
    for (let x = 0; x <= width; x += 6) {
      const t = x / width;
      const ridge = 42 + 14 * Math.sin(2 * Math.PI * t - .8)
        + 8 * Math.sin(5 * Math.PI * t + .6);
      const spread = 3.5 + 2 * Math.sin(Math.PI * t) ** 2;
      const y = ridge + level * spread;
      points.push(`${x},${y.toFixed(2)}`);
    }

    const contour = document.createElementNS(namespace, 'polyline');
    contour.setAttribute('points', points.join(' '));
    contour.setAttribute('fill', 'none');
    contour.setAttribute('stroke', 'currentColor');
    contour.setAttribute('stroke-width', level === 0 ? '.9' : '.6');
    contour.setAttribute('opacity', level === 0 ? '1' : '.65');
    fragment.append(contour);
  }
  artwork.append(fragment);
})();
