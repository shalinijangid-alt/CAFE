import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#scene");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const keyLight = new THREE.PointLight(0xb8ff78, 35, 20);
keyLight.position.set(3, 3, 4);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0x6d9cff, 22, 20);
rimLight.position.set(-4, -2, 1);
scene.add(rimLight);

const group = new THREE.Group();
scene.add(group);

const coreGeometry = new THREE.IcosahedronGeometry(1.55, 5);
const coreMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x9be85f,
  metalness: 0.72,
  roughness: 0.19,
  clearcoat: 1,
  clearcoatRoughness: 0.12,
  wireframe: false
});
const core = new THREE.Mesh(coreGeometry, coreMaterial);
group.add(core);

const wire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.72, 2),
  new THREE.MeshBasicMaterial({ color: 0xc9ff9c, wireframe: true, transparent: true, opacity: 0.22 })
);
group.add(wire);

const ringMaterial = new THREE.MeshStandardMaterial({
  color: 0xc5ff9b, metalness: 0.85, roughness: 0.22,
  emissive: 0x29451b, emissiveIntensity: 0.7
});
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15 + i * 0.12, 0.012, 12, 180), ringMaterial);
  ring.rotation.x = Math.PI * (0.28 + i * 0.16);
  ring.rotation.y = Math.PI * (0.12 + i * 0.22);
  group.add(ring);
}

const particlesGeometry = new THREE.BufferGeometry();
const particleCount = 500;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const radius = 2.5 + Math.random() * 3.5;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radius * Math.cos(phi);
}
particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({
  color: 0xb8ff78, size: 0.018, transparent: true, opacity: 0.75
}));
scene.add(particles);

let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
window.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 0.8;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 0.5;
});

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  targetX += (pointerY - targetX) * 0.035;
  targetY += (pointerX - targetY) * 0.035;
  group.rotation.x = targetX + Math.sin(t * 0.25) * 0.08;
  group.rotation.y = targetY + t * 0.12;
  core.rotation.y = t * 0.08;
  wire.rotation.x = -t * 0.06;
  wire.rotation.y = t * 0.09;
  particles.rotation.y = t * 0.018;
  particles.rotation.x = Math.sin(t * 0.12) * 0.08;
  renderer.render(scene, camera);
}
animate();

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));
