import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host = document.querySelector('#three-scene');
if (host) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, host.clientWidth / host.clientHeight, 0.1, 100);
  camera.position.set(0, 2.8, 8.5);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffe6c7, 1.5));
  const key = new THREE.DirectionalLight(0xffd6a1, 3.2);
  key.position.set(4, 7, 5); key.castShadow = true; scene.add(key);
  const rim = new THREE.PointLight(0xd87545, 35, 12); rim.position.set(-4, 2, -2); scene.add(rim);

  const group = new THREE.Group(); scene.add(group);
  const mat = (color, roughness=.55, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
  const plateMat = mat('#eee5d2', .25);
  const bunMat = mat('#c77b35', .72);
  const bunTopMat = mat('#df9a4d', .65);
  const pattyMat = mat('#4c2920', .9);
  const cheeseMat = mat('#f4c94e', .42);
  const lettuceMat = mat('#6c8b45', .8);
  const tomatoMat = mat('#bd4935', .5);

  function cylinder(radiusTop, radiusBottom, height, material, y, segments=64) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
    mesh.position.y = y; mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); return mesh;
  }
  cylinder(2.25, 2.25, .18, plateMat, -.05);
  cylinder(1.95, 1.95, .035, mat('#d5c8ad', .3), .06);
  cylinder(1.15, 1.25, .28, bunMat, .28);
  cylinder(1.18, 1.12, .12, lettuceMat, .49);
  cylinder(1.16, 1.14, .18, pattyMat, .62);
  const cheese = cylinder(1.22, 1.2, .09, cheeseMat, .76);
  cheese.rotation.y = .18;
  cylinder(1.12, 1.13, .12, tomatoMat, .87);
  cylinder(1.13, 1.1, .16, bunTopMat, 1.02);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.11, 48, 32, 0, Math.PI*2, 0, Math.PI/2), bunTopMat);
  dome.position.y = 1.09; dome.scale.y = .55; dome.castShadow = true; group.add(dome);
  // Sesame seeds on the bun
  const seedMat = mat('#f7e4b7', .55);
  for (let i=0;i<22;i++) {
    const a = i * Math.PI * (3-Math.sqrt(5));
    const r = .25 + .72*Math.sqrt((i+.5)/22);
    const seed = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), seedMat);
    seed.position.set(Math.cos(a)*r, 1.48 - .25*(r*r), Math.sin(a)*r);
    seed.scale.set(1.7,.55,.7); seed.rotation.y=a; group.add(seed);
  }
  // A few herb leaves and decorative crumbs
  const leafMat = mat('#8da05b');
  for(let i=0;i<7;i++){
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),leafMat);
    const a=i*2.4; leaf.position.set(Math.cos(a)*1.55,.16,Math.sin(a)*1.55);
    leaf.scale.set(1.8,.22,.7); leaf.rotation.y=a; group.add(leaf);
  }
  group.rotation.x = -.08;
  let targetX=0, targetY=0;
  host.addEventListener('pointermove', e=>{
    const rect=host.getBoundingClientRect();
    targetY=((e.clientX-rect.left)/rect.width-.5)*.55;
    targetX=((e.clientY-rect.top)/rect.height-.5)*.22;
  });
  host.addEventListener('pointerleave',()=>{targetX=0;targetY=0});
  const clock = new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    group.rotation.y += (targetY + Math.sin(t*.35)*.08 - group.rotation.y)*.025;
    group.rotation.x += (targetX-.08-group.rotation.x)*.025;
    group.position.y=Math.sin(t*1.2)*.08;
    renderer.render(scene,camera);
  }
  animate();
  const resize = new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;
    camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
  });
  resize.observe(host);
}

const toggle=document.querySelector('#menuToggle');
const nav=document.querySelector('#nav');
toggle?.addEventListener('click',()=>nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

const dateInput=document.querySelector('input[name="date"]');
if(dateInput){ const today=new Date(); dateInput.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().split('T')[0]; }
document.querySelector('#bookingForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const name=data.get('name');
  document.querySelector('#formMessage').textContent=`Thanks, ${name}! Your demo reservation request is ready. Please call the restaurant to confirm.`;
  e.currentTarget.reset();
});
