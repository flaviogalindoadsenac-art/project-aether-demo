import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { resolveMelee, resolveAuraActivation, resolveEnemyStrike, resolveBurnTick, resolveExperienceGain, resolveMonsterReward } from './combat-rules.mjs';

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

const swayObjects = [];
const fireflies = [];
function addTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 1.8, 7), material(0x594331));
  trunk.position.y = .9; trunk.castShadow = true; tree.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 7), material(0x43553d));
  crown.position.y = 2.8; crown.castShadow = true; tree.add(crown);
  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(.82, 2.1, 7), material(0x536447));
  crown2.position.y = 3.8; crown2.castShadow = true; tree.add(crown2);
  tree.position.set(x, 0, z); tree.scale.setScalar(scale); scene.add(tree); swayObjects.push({ object: tree, phase: Math.random() * 6.28, amount: .018 });
}
for (const p of [[-12,-10,1.1],[-16,1,.9],[13,-13,1.2],[16,4,1],[-13,13,1.1],[12,14,.9],[-7,-17,.8],[8,-19,.9]]) addTree(...p);

function addBush(x, z, scale = 1, tint = 0x536b45) {
  const group = new THREE.Group();
  for (let i=0;i<4;i++) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(.42 + (i%2)*.12, 1), material(tint + i*0x020301));
    leaf.position.set((i%2-.5)*.48, .38 + (i%3)*.12, (Math.floor(i/2)-.5)*.42);
    leaf.scale.set(1.15,.8,1); leaf.castShadow=true; group.add(leaf);
  }
  group.position.set(x,0,z); group.scale.setScalar(scale); scene.add(group);
  swayObjects.push({object:group,phase:Math.random()*6.28,amount:.035});
}
function addFlower(x,z,color) {
  const group=new THREE.Group();
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.42,5),material(0x496a3d));stem.position.y=.21;group.add(stem);
  const center=new THREE.Mesh(new THREE.SphereGeometry(.075,7,6),material(0xe4bd65));center.position.y=.45;group.add(center);
  for(let i=0;i<5;i++){const petal=new THREE.Mesh(new THREE.SphereGeometry(.085,7,6),material(color));petal.position.set(Math.cos(i*1.256)*.12,.46,Math.sin(i*1.256)*.12);petal.scale.set(1,.7,1);group.add(petal);}
  group.position.set(x,0,z);scene.add(group);swayObjects.push({object:group,phase:Math.random()*6.28,amount:.07});
}
function addMushroom(x,z,color) {
  const group=new THREE.Group();
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.25,7),material(0xd6cbb0));stem.position.y=.125;group.add(stem);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.2,9,7),material(color));cap.position.y=.28;cap.scale.y=.55;group.add(cap);
  group.position.set(x,0,z);scene.add(group);
}
for(let i=0;i<24;i++){const x=(Math.random()-.5)*42,z=(Math.random()-.5)*38;if(Math.abs(x)<5&&Math.abs(z)<6)continue;addBush(x,z,.65+Math.random()*.6,i%3===0?0x68744a:0x4c6945);}
for(let i=0;i<28;i++){const x=(Math.random()-.5)*36,z=(Math.random()-.5)*34;if(Math.abs(x)<4&&Math.abs(z)<5)continue;addFlower(x,z,[0xd6a36e,0xb9a4c8,0xe1c77c][i%3]);}
for(let i=0;i<13;i++){const x=(Math.random()-.5)*34,z=(Math.random()-.5)*32;if(Math.abs(x)<4&&Math.abs(z)<5)continue;addMushroom(x,z,i%2?0x8c594a:0x7c8660);}
for(let i=0;i<12;i++){const glow=new THREE.Mesh(new THREE.SphereGeometry(.055,6,5),new THREE.MeshBasicMaterial({color:0xd7eaa0,transparent:true,opacity:.7}));glow.position.set((Math.random()-.5)*30,.7+Math.random()*2,(Math.random()-.5)*28);scene.add(glow);fireflies.push({mesh:glow,phase:Math.random()*6.28,origin:glow.position.clone()});}
function updateAmbientLife(dt){
  for(const item of swayObjects){item.phase+=dt;item.object.rotation.z=Math.sin(item.phase*1.25)*item.amount;item.object.rotation.x=Math.cos(item.phase)*item.amount*.45;}
  for(const item of fireflies){item.phase+=dt;item.mesh.position.x=item.origin.x+Math.sin(item.phase*.8)*.5;item.mesh.position.y=item.origin.y+Math.sin(item.phase*1.7)*.28;item.mesh.position.z=item.origin.z+Math.cos(item.phase)*.35;item.mesh.material.opacity=.35+(.5+.5*Math.sin(item.phase*2))*.5;}
}
for (let i = 0; i < 34; i++) {
  const x = (Math.random() - .5) * 48, z = (Math.random() - .5) * 44;
  if (Math.abs(x) < 5 && Math.abs(z) < 7) continue;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.25 + Math.random() * .55, 0), material(0x686c5d));
  rock.position.set(x, .2, z); rock.rotation.set(Math.random(), Math.random(), Math.random()); rock.castShadow = true; scene.add(rock);
}

function makeSmallMonster(kind = 'goblin') {
  const group = new THREE.Group();
  const kobold = kind === 'kobold';
  const skin = material(kobold ? 0x9a5940 : 0x718d4c);
  const dark = material(kobold ? 0x553a31 : 0x35412b);
  const leather = material(kobold ? 0x8b6847 : 0x6a4930);
  const bone = material(0xd6c49a);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(kobold?.23:.29,kobold?.43:.55,4,7),dark);torso.position.y=.67;group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(kobold?.28:.32,10,8),skin);head.position.set(0,1.28,.04);group.add(head);
  const earGeo = new THREE.ConeGeometry(.13,.38,5);
  for(const side of [-1,1]){const ear=new THREE.Mesh(earGeo,skin);ear.position.set(side*(kobold?.25:.36),1.39,0);ear.rotation.z=side*(kobold?-.65:-.95);group.add(ear);}
  const eyeMat = new THREE.MeshBasicMaterial({color:kobold?0xffc76b:0xe5d77a});
  for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),eyeMat);eye.position.set(side*.115,1.32,.29);group.add(eye);}
  const muzzle = new THREE.Mesh(new THREE.ConeGeometry(kobold?.13:.09,kobold?.32:.18,6),skin);muzzle.position.set(0,1.19,.31);muzzle.rotation.x=Math.PI/2;group.add(muzzle);
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,3,6),skin);arm.position.set(side*.34,.76,.02);arm.rotation.z=side*.22;group.add(arm);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.34,3,6),leather);leg.position.set(side*.15,.22,0);group.add(leg);
  }
  if(kobold){
    const crest=new THREE.Mesh(new THREE.ConeGeometry(.16,.42,5),material(0x9c4935));crest.position.set(0,1.58,-.04);group.add(crest);
    const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.82,6),skin);tail.position.set(0,.38,-.48);tail.rotation.x=-1.0;group.add(tail);
  } else {
    const cap=new THREE.Mesh(new THREE.ConeGeometry(.2,.32,5),leather);cap.position.set(0,1.58,-.02);group.add(cap);
  }
  const weapon=new THREE.Mesh(new THREE.BoxGeometry(.07,.58,.07),bone);weapon.position.set(.46,.65,.14);weapon.rotation.z=-.42;group.add(weapon);
  group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  group.userData.monsterKind=kind;
  return group;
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
let enemy = makeSmallMonster('goblin');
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

const state = {
  started: false, paused: false, time: 0,
  hp: 100, maxHp: 100, energy: 100, maxEnergy: 100,
  attackCooldown: 0, dodgeTime: 0, dodgeCooldown: 0, auraCooldown: 0,
  invulnerable: 0, facing: new THREE.Vector3(0, 0, -1),
  enemyHp: 48, enemyMaxHp: 48, enemyMode: 'idle', enemyTimer: 0,
  enemyType: 'goblin', goblinScrap: 0, koboldScales: 0, goblinFangs: 0, koboldOre: 0,
  enemyAttackCooldown: 1.1, enemyBurn: 0, enemyBurnTick: 0,
  enemyHitFlash: 0, respawnTimer: 0,
  level: 1, xp: 0, xpToNext: 100,
    drops: [], velocity: new THREE.Vector3(),
  attackAnim: 0, dodgeVector: new THREE.Vector3()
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
  $('levelText').textContent = `NÍVEL ${state.level}`;
  $('xpText').textContent = `${state.xp} / ${state.xpToNext} XP`;
  $('xpFill').style.width = `${Math.max(0, state.xp / state.xpToNext * 100)}%`;
  $('lootText').textContent = `SUC ${state.goblinScrap} · ESC ${state.koboldScales} · PRS ${state.goblinFangs} · MIN ${state.koboldOre}`;
  $('hpFill').style.width = `${Math.max(0, state.hp / state.maxHp * 100)}%`;
  $('energyFill').style.width = `${Math.max(0, state.energy / state.maxEnergy * 100)}%`;
  $('enemyFill').style.width = `${Math.max(0, state.enemyHp / state.enemyMaxHp * 100)}%`;
  $('hpText').textContent = `${Math.ceil(state.hp)} / ${state.maxHp}`;
  $('energyText').textContent = `${Math.floor(state.energy)} / ${state.maxEnergy}`;
  $('enemyState').textContent = state.enemyMode === 'telegraph' ? 'PREPARANDO GOLPE' : state.enemyMode === 'attack' ? 'ATACANDO' : state.enemyMode === 'recover' ? 'RECUPERANDO' : state.enemyMode === 'stunned' ? 'ATORDOADO' : state.enemyMode === 'dead' ? 'DERROTADO' : 'EM COMBATE';
  $('targetName').textContent = state.enemyType === 'goblin' ? 'GOBLIN' : 'KOBOLD';
}
function directionVector() {
  let x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x;
  let z = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y;
  const len = Math.hypot(x, z); if (len > 1) { x /= len; z /= len; }
  return new THREE.Vector3(x, 0, z);
}
function faceDirection(v) { if (v.lengthSq() > .001) { state.facing.copy(v).normalize(); hero.rotation.y = Math.atan2(v.x, v.z); } }
function closestEnemy() { return enemy && state.enemyMode !== 'dead' ? enemy : null; }

function spawnSlash() {
  const slash = new THREE.Mesh(new THREE.TorusGeometry(.78, .045, 6, 24, Math.PI * 1.25), new THREE.MeshBasicMaterial({ color: 0xe9d7a0, transparent: true, opacity: .9 }));
  slash.rotation.x = Math.PI / 2; slash.rotation.y = Math.atan2(state.facing.x, state.facing.z);
  slash.position.copy(hero.position).addScaledVector(state.facing, .78); slash.position.y += 1.05;
  scene.add(slash); impactEffects.push({ mesh: slash, velocity: new THREE.Vector3(), life: .22 });
}
function basicAttack() {
  if (!state.started || state.paused || state.attackCooldown > 0 || state.dodgeTime > 0) return;
  state.attackCooldown = .62; state.attackAnim = .34;
  const nearby = closestEnemy();
  if (nearby && hero.position.distanceTo(nearby.position) < 4.2) faceDirection(new THREE.Vector3().subVectors(nearby.position, hero.position).setY(0));
  spawnSlash();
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
  enemy.position.addScaledVector(push, .45); enemy.rotation.z = -.14;
  state.enemyMode = 'stunned'; state.enemyTimer = .48;
  log(`${source}: -${amount} vida no guardião.`);
  if (state.enemyHp <= 0) {
    state.enemyMode = 'dead'; state.enemyTimer = 0; state.respawnTimer = 5; enemy.visible = false;
    const reward = resolveMonsterReward({ monsterType: state.enemyType, xpRoll: Math.random(), commonRoll: Math.random(), rareRoll: Math.random() });
    awardExperience(reward.xp);
    createMonsterDrops(enemy.position.clone(), state.enemyType, reward.loot);
    log(`${state.enemyType === 'goblin' ? 'Goblin' : 'Kobold'} derrotado. Recompensas deixadas no chão.`);
  }
  updateHud();
}
function dodge() {
  if (!state.started || state.paused || state.dodgeCooldown > 0) return;
  state.dodgeTime = .32; state.dodgeCooldown = 1.05; state.invulnerable = .38;
  const dodgeDirection = directionVector();
  state.dodgeVector.copy(dodgeDirection.lengthSq() > .05 ? dodgeDirection.normalize() : state.facing);
  state.velocity.copy(state.dodgeVector).multiplyScalar(8.2);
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
  scene.remove(enemy);
  state.enemyType = Math.random() < .5 ? 'goblin' : 'kobold';
  enemy = makeSmallMonster(state.enemyType);
  enemy.position.set(2.8, 0, -2.2); scene.add(enemy);
  state.enemyMaxHp = state.enemyType === 'goblin' ? 48 : 44;
  state.enemyHp = state.enemyMaxHp;
  state.enemyMode = 'approach'; state.enemyTimer = 0; state.enemyAttackCooldown = .8;
  state.enemyBurn = 0; state.enemyBurnTick = 0; state.respawnTimer = 0;
  log(state.enemyType === 'goblin' ? 'Um Goblin farejador surgiu entre as ruínas.' : 'Um Kobold saqueador saiu de sua toca.');
  updateHud();
}
function updateEnemy(dt) {
  if (!enemy.visible && state.enemyMode !== 'dead') return;
  if (state.enemyMode === 'telegraph') {
    enemy.rotation.x = THREE.MathUtils.lerp(enemy.rotation.x, -.16, 1 - Math.exp(-8 * dt));
  } else if (state.enemyMode === 'attack') {
    enemy.rotation.x = THREE.MathUtils.lerp(enemy.rotation.x, .12, 1 - Math.exp(-12 * dt));
  } else {
    enemy.rotation.x = THREE.MathUtils.damp(enemy.rotation.x, 0, 8, dt);
    enemy.rotation.z = THREE.MathUtils.damp(enemy.rotation.z, 0, 8, dt);
  }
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
    enemy.rotation.z = THREE.MathUtils.damp(enemy.rotation.z, 0, 5, dt);
    state.enemyTimer -= dt; if (state.enemyTimer <= 0) state.enemyMode = 'approach';
    return;
  }
  if (state.enemyMode === 'telegraph') {
    state.enemyTimer -= dt;
    if (state.enemyTimer <= 0) { state.enemyMode = 'attack'; state.enemyTimer = .30; enemy.position.addScaledVector(delta.normalize(), .22); }
    return;
  }
  if (state.enemyMode === 'attack') {
    state.enemyTimer -= dt;
    if (state.enemyTimer <= 0) {
      const nowDistance = enemy.position.distanceTo(hero.position);
      const strike = resolveEnemyStrike({ distance: nowDistance, invulnerable: state.invulnerable > 0, damage: state.enemyType === 'goblin' ? 7 : 8, range: 1.85 });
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
    if (distance < 17) enemy.position.addScaledVector(delta.normalize(), 1.65 * dt);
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
    state.dodgeTime -= dt;
    state.velocity.lerp(state.dodgeVector.clone().multiplyScalar(8.2), 1 - Math.exp(-18 * dt));
  } else {
    const desired = v.clone().multiplyScalar(4.35);
    state.velocity.lerp(desired, 1 - Math.exp(-(v.lengthSq() > .015 ? 10 : 14) * dt));
    if (v.lengthSq() > .015) faceDirection(v);
  }
  hero.position.addScaledVector(state.velocity, dt);
  state.velocity.multiplyScalar(Math.exp(-2.8 * dt));
  const moving = Math.min(1, state.velocity.length() / 4.35);
  hero.position.y = Math.abs(Math.sin(state.time * 10)) * .055 * moving;
  hero.rotation.z = THREE.MathUtils.lerp(hero.rotation.z, -state.velocity.dot(new THREE.Vector3(1,0,0)) * .035, 1 - Math.exp(-9*dt));
  if (state.attackAnim > 0) {
    state.attackAnim = Math.max(0, state.attackAnim - dt);
    const phase = state.attackAnim / .34;
    hero.rotation.x = Math.sin((1-phase) * Math.PI) * -.18;
  } else hero.rotation.x = THREE.MathUtils.damp(hero.rotation.x, 0, 12, dt);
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
function awardExperience(amount) {
  const result = resolveExperienceGain({ xp: state.xp, level: state.level, amount });
  state.xp = result.xp; state.level = result.level; state.xpToNext = result.xpToNext;
  if (result.levelsGained > 0) {
    state.maxHp += result.levelsGained * 10; state.maxEnergy += result.levelsGained * 5;
    state.hp = state.maxHp; state.energy = state.maxEnergy;
    log(`NÍVEL ${state.level}! Vida e energia máximas aumentaram.`);
  }
  log(`+${amount} XP pela vitória.`); updateHud();
}
function createMonsterDrops(position, monsterType, loot) {
  const goblin = monsterType === 'goblin';
  const entries = [{ type: goblin ? 'scrap' : 'scale', amount: loot.common, color: goblin ? 0xc49a61 : 0x9a705e, geometry: new THREE.OctahedronGeometry(.20, 0) }];
  if (loot.rare > 0) entries.push({ type: goblin ? 'fang' : 'ore', amount: loot.rare, color: goblin ? 0xd9d0b5 : 0x78a9a0, geometry: new THREE.IcosahedronGeometry(.17, 1) });
  entries.forEach((entry, i) => {
    const mesh = new THREE.Mesh(entry.geometry, new THREE.MeshStandardMaterial({ color: entry.color, emissive: entry.color, emissiveIntensity: .48, roughness: .4 }));
    mesh.position.set(position.x + (i ? .48 : -.4), .4, position.z + (i ? .22 : -.18));
    mesh.castShadow = true; scene.add(mesh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.29, .022, 6, 18), new THREE.MeshBasicMaterial({ color: entry.color, transparent: true, opacity: .78 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(mesh.position.x, .035, mesh.position.z); scene.add(ring);
    state.drops.push({ ...entry, mesh, ring, amount: entry.amount, life: 40, phase: Math.random() * Math.PI * 2 });
  });
  log(goblin ? `Goblin: ${loot.common} sucata${loot.rare ? ' e presa' : ''}.` : `Kobold: ${loot.common} escama(s)${loot.rare ? ' e minério' : ''}.`);
}
function collectDrop(drop) {
  if (drop.type === 'scrap') state.goblinScrap += drop.amount;
  else if (drop.type === 'scale') state.koboldScales += drop.amount;
  else if (drop.type === 'fang') state.goblinFangs += drop.amount;
  else if (drop.type === 'ore') state.koboldOre += drop.amount;
  const names = { scrap:'Sucata Goblin', scale:'Escamas de Kobold', fang:'Presa de Goblin', ore:'Fragmento de Minério' };
  log(`Recolhido: ${drop.amount} ${names[drop.type]}.`);
  scene.remove(drop.mesh, drop.ring); drop.mesh.geometry.dispose(); drop.mesh.material.dispose(); drop.ring.geometry.dispose(); drop.ring.material.dispose();
  state.drops.splice(state.drops.indexOf(drop), 1); updateHud();
}
function updateDrops(dt) {
  for (const drop of [...state.drops]) {
    drop.life -= dt; drop.phase += dt * 2.4;
    drop.mesh.position.y = .42 + Math.sin(drop.phase) * .10;
    drop.mesh.rotation.y += dt * 1.2; drop.ring.rotation.z += dt * .7;
    if (hero.position.distanceTo(drop.mesh.position) < 1.15) collectDrop(drop);
    else if (drop.life <= 0) {
      scene.remove(drop.mesh, drop.ring); drop.mesh.geometry.dispose(); drop.mesh.material.dispose(); drop.ring.geometry.dispose(); drop.ring.material.dispose();
      state.drops.splice(state.drops.indexOf(drop), 1); log('Um recurso deixado no vale desapareceu.');
    }
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - frame.last) / 1000, .04); frame.last = now;
  if (state.started && !state.paused) {
    state.time += dt; updatePlayer(dt); updateEnemy(dt); updateDrops(dt); updateEffects(dt); updateAmbientLife(dt);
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
  log('Você entrou no Vale das Cinzas. Goblins e Kobolds rondam as ruínas.');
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
$('loadingNote').textContent = 'Criaturas iniciais: Goblins e Kobolds. A vegetação reage ao vento; vaga-lumes iluminam as ruínas.';
