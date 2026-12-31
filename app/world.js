// Guided Aincrad — three.js world. Reacts to document events dispatched by main.js.
(async () => {
  const fail = (reason) => document.dispatchEvent(new CustomEvent('aincrad:failed', { detail: { reason } }));
  if (!document.documentElement.classList.contains('world')) return;

  let THREE;
  try { THREE = await import('./vendor/three.module.min.js'); } catch (e) { fail('three-import'); return; }
  if (!document.documentElement.classList.contains('world')) return;

  const canvas = document.getElementById('world');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { fail('renderer'); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040914);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
  camera.position.set(0, 0, 30);

  const count = 600;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 180;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 110;
    positions[i * 3 + 2] = -20 - Math.random() * 140;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fdcff, size: 0.35, transparent: true, opacity: 0.9 })));

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('aincrad:station', (e) => {
    canvas.dataset.station = e.detail.id;
  });

  let running = true;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
    fail('context-lost');
  });

  function frame() {
    if (!running) return;
    renderer.render(scene, camera);
    window.requestAnimationFrame(frame);
  }

  renderer.render(scene, camera);
  canvas.dataset.ready = '1';
  window.requestAnimationFrame(frame);
  document.dispatchEvent(new CustomEvent('aincrad:ready'));
})().catch(() => {
  document.dispatchEvent(new CustomEvent('aincrad:failed', { detail: { reason: 'exception' } }));
});
