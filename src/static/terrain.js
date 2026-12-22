// A layered point surface for the empty chat. Draw once per color scheme.
function drawTerrain() {
  const canvas = document.getElementById('ridge');
  const ctx = canvas.getContext('2d');
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 500, 140);
  ctx.fillStyle = document.documentElement.dataset.theme === 'dark' ? '#84afff' : '#184eff';
  let seed = 721;
  const noise = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  const peak = (x, width) => Math.exp(-((x / width) ** 2));

  for (let row = 0; row < 80; row++) {
    const z = row / 80;
    for (let column = 0; column < 232; column++) {
      const x = column * 2.25 + 23 * Math.sin(6 * z + column / 30) - 10;
      const envelope = Math.max(0, Math.sin(Math.PI * x / 500));
      const height =
        88 * peak(x - 214 - 102 * z, 56) * peak(z - .29, .25) +
        51 * peak(x - 381 + 84 * z, 50) * peak(z - .52, .23) +
        47 * peak(x - 106 - 84 * z, 55) * peak(z - .56, .25) +
        11 * Math.sin(x / 34 - 9 * z) + 6 * Math.cos(x / 16 + z * 9);
      const y = 88 + z * 36 - height * envelope;
      const dust = noise() < .095;
      ctx.globalAlpha = Math.min(1, (.5 + .48 * noise()) * envelope * Math.sin(Math.PI * z) ** .55) * (dust ? .55 : 1);
      const radius = .46 + .28 * noise();
      ctx.beginPath();
      ctx.arc(x + (noise() - .5) * (dust ? 14 : .38), y - (dust ? noise() ** 2 * 34 : 0), radius, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}
drawTerrain();
