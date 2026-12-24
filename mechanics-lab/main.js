import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { resolveMelee, resolveAuraActivation, resolveEnemyStrike, resolveBurnTick } from './combat-rules.mjs';

const $ = id => document.getElementById(id);
const ASSET = 'https://cdn.jsdelivr.net/gh/kikoncuo/jevfire@bcfc8567b94e25f5c8f7bff4f30e5259ad7174f7/web/public/assets/';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x78836c);
scene.fog = new THREE.Fog(0x78836c, 28, 72);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 140);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
$('stage').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe2e8d6, 0x33392c, 1.9));
const sun = new THREE.DirectionalLight(0xffdfaa, 2.6);
sun.position.set(-10, 19, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -25; sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25; sun.shadow.camera.bottom = -25;
scene.add(sun);

function material(color, roughness = .9, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({ color, roughness, emissive, emissiveIntensity: emissive ? .35 : 0 });
}
function makeGroundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#59634a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = i % 3 ? 'rgba(183,165,112,.13)' : 'rgba(22,39,27,.18)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 3);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(72, 72), new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 38), material(0x796448));
path.rotation.x = -Math.PI / 2; path.position.set(0, .015, -3); path.receiveShadow = true; scene.add(path);

function addTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 1.8, 7), material(0x594331));
  trunk.position.y = .9; trunk.castShadow = true; tree.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 7), material(0x43553d));
  crown.position.y = 2.8; crown.castShadow = true; tree.add(crown);
  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(.82, 2.1, 7), material(0x536447));
  crown2.position.y = 3.8; crown2.castShadow = true; tree.add(crown2);
  tree.position.set(x, 0, z); tree.scale.setScalar(scale); scene.add(tree);
}
for (const p of [[-12,-10,1.1],[-16,1,.9],[13,-13,1.2],[16,4,1],[-13,13,1.1],[12,14,.9],[-7,-17,.8],[8,-19,.9]]) addTree(...p);
for (let i = 0; i < 34; i++) {
  const x = (Math.random() - .5) * 48, z = (Math.random() - .5) * 44;
  if (Math.abs(x) < 5 && Math.abs(z) < 7) continue;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.25 + Math.random() * .55, 0), material(0x686c5d));
  rock.position.set(x, .2, z); rock.rotation.set(Math.random(), Math.random(), Math.random()); rock.castShadow = true; scene.add(rock);
}

function makeFallbackActor(kind) {
  const group = new THREE.Group();
  const bodyMat = material(kind === 'hero' ? 0x52647a : 0x687c70);
  const skinMat = material(kind === 'hero' ? 0xb98260 : 0x9ab49d);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.38, .75, 4, 8), bodyMat);
  body.position.y = .95; body.castShadow = true; group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 10), skinMat);
  head.position.y = 1.72; head.castShadow = true; group.add(head);
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(.95, .22, .42), material(kind === 'hero' ? 0x9b865b : 0x50665c));
  shoulder.position.y = 1.38; shoulder.castShadow = true; group.add(shoulder);
  if (kind === 'hero') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(.09, .95, .1), material(0xc7cbd0, .4));
    blade.position.set(.55, 1.15, .05); blade.rotation.z = -.35; blade.castShadow = true; group.add(blade);
  } else {
    const hornMat = material(0xd3c5a1);
    for (const x of [-.22, .22]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(.1, .45, 6), hornMat); horn.position.set(x, 2.02, 0); horn.rotation.z = x < 0 ? .3 : -.3; group.add(horn); }
  }
  return group;
}
let hero = makeFallbackActor('hero');
let enemy = makeFallbackActor('enemy');
hero.position.set(0, 0, 3); enemy.position.set(2.8, 0, -2.2);
scene.add(hero, enemy);
const heroShadow = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshBasicMaterial({ color: 0x10150f, transparent: true, opacity: .35 }));
heroShadow.rotation.x = -Math.PI / 2; heroShadow.position.y = .025; scene.add(heroShadow);

const loader = new GLTFLoader();
const mixers = [];
const impactEffects = [];
function spawnImpact(position, color = 0xffc06b) {
  for (let i = 0; i < 9; i++) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(.055 + Math.random() * .045, 6, 5), new THREE.MeshBasicMaterial({ color, transparent: true }));
    mesh.position.copy(position); scene.add(mesh);
    const angle = Math.random() * Math.PI * 2, speed = 1.2 + Math.random() * 2.2;
    impactEffects.push({ mesh, velocity: new THREE.Vector3(Math.cos(angle) * speed, .8 + Math.random() * 2, Math.sin(angle) * speed), life: .38 });
  }
}
function updateEffects(dt) {
  for (let i = impactEffects.length - 1; i >= 0; i--) {
    const p = impactEffects[i]; p.life -= dt; p.mesh.position.addScaledVector(p.velocity, dt); p.mesh.material.opacity = Math.max(0, p.life / .38);
    if (p.life <= 0) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); impactEffects.splice(i, 1); }
  }
}
function replaceWithModel(kind, file, height) {
  loader.load(ASSET + file, gltf => {
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    root.scale.setScalar(height / Math.max(size.y, .01));
    const scaled = new THREE.Box3().setFromObject(root);
    root.position.y = -scaled.min.y;
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) o.material.roughness = Math.max(.55, o.material.roughness ?? .7); } });
    const old = kind === 'hero' ? hero : enemy;
    root.position.x = old.position.x; root.position.z = old.position.z; root.rotation.y = old.rotation.y;
    scene.remove(old); scene.add(root);
    if (kind === 'hero') hero = root; else enemy = root;
    if (gltf.animations.length) { const mixer = new THREE.AnimationMixer(root); mixers.push(mixer); }
  }, undefined, error => console.warn('Modelo opcional não carregado; usando personagem provisório.', error));
}
replaceWithModel('hero', 'knight.glb', 2.25);
replaceWithModel('enemy', 'orc.glb', 2.35);

const state = {
  started: false, paused: false, time: 0,
  hp: 100, maxHp: 100, energy: 100, maxEnergy: 100,
  attackCooldown: 0, dodgeTime: 0, dodgeCooldown: 0, auraCooldown: 0,
  invulnerable: 0, facing: new THREE.Vector3(0, 0, -1),
  enemyHp: 180, enemyMaxHp: 180, enemyMode: 'idle', enemyTimer: 0,
  enemyAttackCooldown: 1.1, enemyBurn: 0, enemyBurnTick: 0,
  enemyHitFlash: 0, respawnTimer: 0
};
const keys = Object.create(null);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  if (k === ' ' && state.started) basicAttack();
  if (k === 'shift' && state.started) dodge();
  if (k === 'q' && state.started) activateAura();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

let stick = { x: 0, y: 0 }, stickPointer = null, stickCenter = { x: 0, y: 0 };
const joy = $('joystick'), knob = $('knob');
joy.addEventListener('pointerdown', e => {
  e.preventDefault(); stickPointer = e.pointerId;
  const r = joy.getBoundingClientRect(); stickCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  joy.setPointerCapture(e.pointerId); updateStick(e);
});
function updateStick(e) {
  if (stickPointer !== e.pointerId) return;
  const r = joy.getBoundingClientRect(), limit = r.width * .32;
  let x = (e.clientX - stickCenter.x) / limit, y = (e.clientY - stickCenter.y) / limit;
  const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
  stick = { x, y }; knob.style.transform = `translate(${x * limit}px,${y * limit}px)`;
}
function stopStick(e) {
  if (stickPointer !== e.pointerId) return;
  stickPointer = null; stick = { x: 0, y: 0 }; knob.style.transform = 'translate(0,0)';
}
joy.addEventListener('pointermove', updateStick); joy.addEventListener('pointerup', stopStick);
joy.addEventListener('pointercancel', stopStick); joy.addEventListener('lostpointercapture', stopStick);
$('attackBtn').addEventListener('pointerdown', e => { e.preventDefault(); if (state.started) basicAttack(); });
$('dodgeBtn').addEventListener('pointerdown', e => { e.preventDefault(); if (state.started) dodge(); });
$('auraBtn').addEventListener('pointerdown', e => { e.preventDefault(); if (state.started) activateAura(); });

function log(message) {
  const list = $('logEntries'), item = document.createElement('li');
  item.textContent = message; list.prepend(item);
  while (list.children.length > 4) list.removeChild(list.lastElementChild);
}
function updateHud() {
  $('hpFill').style.width = `${Math.max(0, state.hp / state.maxHp * 100)}%`;
  $('energyFill').style.width = `${Math.max(0, state.energy / state.maxEnergy * 100)}%`;
  $('enemyFill').style.width = `${Math.max(0, state.enemyHp / state.enemyMaxHp * 100)}%`;
  $('hpText').textContent = `${Math.ceil(state.hp)} / ${state.maxHp}`;
  $('energyText').textContent = `${Math.floor(state.energy)} / ${state.maxEnergy}`;
  $('enemyState').textContent = state.enemyMode === 'telegraph' ? 'PREPARANDO GOLPE' : state.enemyMode === 'attack' ? 'ATACANDO' : state.enemyMode === 'recover' ? 'RECUPERANDO' : state.enemyMode === 'stunned' ? 'ATORDOADO' : state.enemyMode === 'dead' ? 'DERROTADO' : 'EM COMBATE';
}
function directionVector() {
  let x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x;
  let z = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y;
  const len = Math.hypot(x, z); if (len > 1) { x /= len; z /= len; }
  return new THREE.Vector3(x, 0, z);
}
function faceDirection(v) { if (v.lengthSq() > .001) { state.facing.copy(v).normalize(); hero.rotation.y = Math.atan2(v.x, v.z); } }
function closestEnemy() { return enemy && state.enemyMode !== 'dead' ? enemy : null; }

function basicAttack() {
  if (!state.started || state.paused || state.attackCooldown > 0 || state.dodgeTime > 0) return;
  state.attackCooldown = .48;
  const target = closestEnemy();
  if (!target) { log('Não há alvo ativo.'); return; }
  const delta = new THREE.Vector3().subVectors(target.position, hero.position); delta.y = 0;
  const distance = delta.length();
  const facingDot = distance > .001 ? state.facing.dot(delta.clone().normalize()) : 1;
  if (!resolveMelee({ distance, facingDot }).hit) { log('Golpe fora de alcance ou direção.'); return; }
  applyEnemyDamage(27, 'Golpe de espada');
}
function applyEnemyDamage(amount, source) {
  if (state.enemyMode === 'dead') return;
  state.enemyHp = Math.max(0, state.enemyHp - amount);
  state.enemyHitFlash = .22;
  spawnImpact(enemy.position.clone().add(new THREE.Vector3(0, 1.1, 0)));
  const push = new THREE.Vector3().subVectors(enemy.position, hero.position).setY(0).normalize();
  enemy.position.addScaledVector(push, .45);
  state.enemyMode = 'stunned'; state.enemyTimer = .48;
  log(`${source}: -${amount} vida no guardião.`);
  if (state.enemyHp <= 0) {
    state.enemyMode = 'dead'; state.enemyTimer = 0; state.respawnTimer = 4; enemy.visible = false;
    log('Guardião derrotado. Novo encontro em alguns segundos.');
  }
  updateHud();
}
function dodge() {
  if (!state.started || state.paused || state.dodgeCooldown > 0) return;
  state.dodgeTime = .28; state.dodgeCooldown = 1.05; state.invulnerable = .34;
  log('Esquiva executada.');
}
function activateAura() {
  if (!state.started || state.paused) return;
  const target = closestEnemy();
  const distance = target ? hero.position.distanceTo(target.position) : Infinity;
  const result = resolveAuraActivation({ energy: state.energy, cooldown: state.auraCooldown, distance });
  if (!result.ok) { log(result.reason === 'cooldown' ? 'Aura em recarga.' : 'Energia insuficiente para a Aura Ígnea.'); return; }
  state.energy = result.energyAfter; state.auraCooldown = 6.5;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, .09, 8, 48), new THREE.MeshBasicMaterial({ color: 0xff8b45, transparent: true, opacity: .95 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(hero.position.x, .18, hero.position.z); scene.add(ring);
  const startedAt = performance.now();
  function animateRing(now) {
    const t = Math.min(1, (now - startedAt) / 520);
    ring.scale.setScalar(1 + t * 3.3); ring.material.opacity = 1 - t;
    if (t < 1) requestAnimationFrame(animateRing);
    else { scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); }
  }
  requestAnimationFrame(animateRing);
  if (result.hit) {
    applyEnemyDamage(result.initialDamage, 'Aura Ígnea');
    if (state.enemyMode !== 'dead') { state.enemyBurn = result.burnDuration; state.enemyBurnTick = 0; log('Guardião em chamas por 3 segundos.'); }
  } else log('Aura ativada, mas nenhum inimigo foi alcançado.');
  updateHud();
}

function resetEnemy() {
  enemy.visible = true; enemy.position.set(2.8, 0, -2.2); state.enemyHp = state.enemyMaxHp;
  state.enemyMode = 'approach'; state.enemyTimer = 0; state.enemyAttackCooldown = 1;
  state.enemyBurn = 0; state.enemyBurnTick = 0; state.respawnTimer = 0;
  log('Um novo guardião entrou no vale.'); updateHud();
}
function updateEnemy(dt) {
  if (state.enemyMode === 'dead') {
    state.respawnTimer -= dt; if (state.respawnTimer <= 0) resetEnemy(); return;
  }
  if (state.enemyHitFlash > 0) state.enemyHitFlash -= dt;
  if (state.enemyBurn > 0) {
    state.enemyBurn -= dt; state.enemyBurnTick += dt;
    const burn = resolveBurnTick({ elapsed: state.enemyBurnTick }); state.enemyBurnTick = burn.remainder;
    if (burn.damage > 0) applyEnemyDamage(burn.damage, 'Queimadura');
    if (state.enemyMode === 'dead') return;
  }
  const delta = new THREE.Vector3().subVectors(hero.position, enemy.position); delta.y = 0;
  const distance = delta.length();
  if (distance > .001) enemy.rotation.y = Math.atan2(delta.x, delta.z);
  if (state.enemyMode === 'stunned') {
    state.enemyTimer -= dt; if (state.enemyTimer <= 0) state.enemyMode = 'approach';
    return;
  }
  if (state.enemyMode === 'telegraph') {
    state.enemyTimer -= dt;
    if (state.enemyTimer <= 0) { state.enemyMode = 'attack'; state.enemyTimer = .22; }
    return;
  }
  if (state.enemyMode === 'attack') {
    state.enemyTimer -= dt;
    if (state.enemyTimer <= 0) {
      const nowDistance = enemy.position.distanceTo(hero.position);
      const strike = resolveEnemyStrike({ distance: nowDistance, invulnerable: state.invulnerable > 0 });
      if (strike.result === 'hit') { state.hp = Math.max(0, state.hp - strike.damage); log(`O guardião acertou você: -${strike.damage} vida.`); }
      else if (strike.result === 'dodged') log('Esquiva perfeita: o golpe passou.');
      else log('Você saiu do alcance do golpe.');
      state.enemyMode = 'recover'; state.enemyTimer = .95; state.enemyAttackCooldown = 1.0;
      updateHud();
    }
    return;
  }
  if (state.enemyMode === 'recover') {
    state.enemyTimer -= dt; if (state.enemyTimer <= 0) state.enemyMode = 'approach';
    return;
  }
  if (distance > 2.05) {
    if (distance < 17) enemy.position.addScaledVector(delta.normalize(), 1.45 * dt);
    state.enemyMode = 'approach';
  } else if (state.enemyAttackCooldown <= 0) {
    state.enemyMode = 'telegraph'; state.enemyTimer = .78;
    log('Atenção: o guardião está preparando um golpe!');
  }
  state.enemyAttackCooldown -= dt;
  if (state.hp <= 0) {
    state.hp = state.maxHp; hero.position.set(0, 0, 3); state.energy = state.maxEnergy;
    log('Você foi derrotado e retornou ao início do vale.');
    updateHud();
  }
}
function updatePlayer(dt) {
  const v = directionVector();
  if (state.dodgeTime > 0) {
    state.dodgeTime -= dt; hero.position.addScaledVector(state.facing, 7.5 * dt);
  } else if (v.lengthSq() > .015) {
    faceDirection(v); hero.position.addScaledVector(v, 4.6 * dt);
  }
  hero.position.x = THREE.MathUtils.clamp(hero.position.x, -29, 29);
  hero.position.z = THREE.MathUtils.clamp(hero.position.z, -29, 29);
  state.energy = Math.min(state.maxEnergy, state.energy + 5.5 * dt);
  state.attackCooldown = Math.max(0, state.attackCooldown - dt);
  state.dodgeCooldown = Math.max(0, state.dodgeCooldown - dt);
  state.auraCooldown = Math.max(0, state.auraCooldown - dt);
  state.invulnerable = Math.max(0, state.invulnerable - dt);
  heroShadow.position.x = hero.position.x; heroShadow.position.z = hero.position.z;
  if (state.invulnerable > 0) hero.visible = Math.floor(state.time * 18) % 2 === 0; else hero.visible = true;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - frame.last) / 1000, .04); frame.last = now;
  if (state.started && !state.paused) {
    state.time += dt; updatePlayer(dt); updateEnemy(dt); updateEffects(dt);
    camera.position.lerp(new THREE.Vector3(hero.position.x, hero.position.y + 16.5, hero.position.z + 18), 1 - Math.pow(.002, dt));
    camera.lookAt(hero.position.x, 0, hero.position.z);
    updateHud();
  }
  mixers.forEach(m => m.update(dt));
  renderer.render(scene, camera);
}
frame.last = performance.now(); requestAnimationFrame(frame);
camera.position.set(0, 17, 21); camera.lookAt(0, 0, 0);

$('enterBtn').addEventListener('click', () => {
  state.started = true; $('startScreen').classList.add('hidden');
  log('Você entrou no Vale das Cinzas. O guardião despertou.');
  updateHud();
});
$('pauseBtn').addEventListener('click', () => {
  if (!state.started) return; state.paused = true; $('pauseScreen').classList.remove('hidden');
});
$('resumeBtn').addEventListener('click', () => {
  state.paused = false; $('pauseScreen').classList.add('hidden');
});
updateHud();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
});
$('loadingNote').textContent = 'Modelos 3D opcionais; o protótipo mantém personagens provisórios se a rede falhar.';
