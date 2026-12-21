import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// =====================================
// TAKBO, KAP! - 3D ENDLESS RUNNER
// =====================================

const container = document.getElementById('game-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x83c9ed);
scene.fog = new THREE.Fog(0x83c9ed, 35, 115);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 6, 10);
camera.lookAt(0, 1, -8);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// =====================================
// LIGHTING
// =====================================

scene.add(new THREE.HemisphereLight(0xffffff, 0x71834c, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2.1);
sunlight.position.set(-10, 20, 10);
sunlight.castShadow = true;
scene.add(sunlight);

// =====================================
// MATERIALS
// =====================================

const mat = (color, roughness = 0.8) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x63a94f);
const roadMat = mat(0x343b46);
const lineMat = mat(0xffffff);
const skinMat = mat(0xe6a16c);
const shirtMat = mat(0xffb52e);
const pantsMat = mat(0x243d68);
const shoeMat = mat(0x20232b);
const blackMat = mat(0x151a20);
const glassMat = new THREE.MeshStandardMaterial({
  color: 0x9bd8ed,
  roughness: 0.25,
  metalness: 0.15
});

// =====================================
// BASIC OBJECT HELPERS
// =====================================

function box(parent, x, y, z, w, h, d, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, x, y, z, radius, material) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, x, y, z, radius, height, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// =====================================
// WORLD
// =====================================

const ground = box(scene, 0, -0.25, -40, 120, 0.5, 150, grassMat);
const road = box(scene, 0, 0, -40, 10, 0.12, 150, roadMat);

const laneMarkers = [];

for (const x of [-1.67, 1.67]) {
  for (let i = 0; i < 18; i++) {
    const marker = box(
      scene, x, 0.08, -105 + i * 7,
      0.09, 0.025, 3.2, lineMat
    );
    laneMarkers.push(marker);
  }
}

// Roadside scenery
const scenery = [];

for (let i = 0; i < 24; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const group = new THREE.Group();
  const height = 3 + Math.random() * 6;
  const color = [0xe8a34e, 0xe66c5b, 0xf0d17b, 0x5d9ca1][i % 4];

  box(group, 0, height / 2, 0, 3, height, 3, mat(color));
  box(group, 0, height / 2, 1.53, 2.2, 0.5, 0.08, glassMat);

  group.position.set(side * (9 + Math.random() * 4), 0, -110 + i * 8);
  scene.add(group);
  scenery.push(group);
}

// =====================================
// PLAYER CHARACTER
// =====================================

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 3);

const character = new THREE.Group();
player.add(character);

// Body
const torso = box(character, 0, 1.05, 0, 0.65, 0.85, 0.38, shirtMat);

// Head
sphere(character, 0, 1.72, 0, 0.32, skinMat);

// Hair
sphere(character, 0, 1.91, 0, 0.31, blackMat);

// Face
sphere(character, 0, 1.73, 0.28, 0.025, blackMat);
sphere(character, 0.13, 1.73, 0.28, 0.025, blackMat);

// Arms
const leftArm = box(character, -0.43, 1.05, 0, 0.18, 0.62, 0.2, skinMat);
const rightArm = box(character, 0.43, 1.05, 0, 0.18, 0.62, 0.2, skinMat);

// Legs
const leftLeg = new THREE.Group();
const rightLeg = new THREE.Group();
character.add(leftLeg, rightLeg);

box(leftLeg, 0, -0.27, 0, 0.23, 0.58, 0.25, pantsMat);
box(leftLeg, 0, -0.55, 0.12, 0.3, 0.16, 0.4, shoeMat);

box(rightLeg, 0, -0.27, 0, 0.23, 0.58, 0.25, pantsMat);
box(rightLeg, 0, -0.55, 0.12, 0.3, 0.16, 0.4, shoeMat);

leftLeg.position.set(-0.19, 0.63, 0);
rightLeg.position.set(0.19, 0.63, 0);

// =====================================
// JEEPNEY OBSTACLE
// =====================================

function createJeepney() {
  const group = new THREE.Group();

  const bodyMat = mat(0xf2a900);
  const roofMat = mat(0xe5e5e5);
  const wheelMat = mat(0x171717);

  // Main body
  box(group, 0, 0.95, 0, 2.15, 1.15, 3.1, bodyMat);

  // Roof
  box(group, 0, 1.65, -0.15, 2.05, 0.18, 2.8, roofMat);

  // Windshield and windows
  box(group, 0, 1.25, 1.57, 1.55, 0.55, 0.05, glassMat);
  box(group, -1.08, 1.25, 0, 0.06, 0.55, 2.2, blackMat);
  box(group, 1.08, 1.25, 0, 0.06, 0.55, 2.2, blackMat);

  // Bumper and lights
  box(group, 0, 0.42, 1.62, 2.1, 0.18, 0.15, blackMat);
  box(group, -0.72, 0.95, 1.65, 0.25, 0.2, 0.08, mat(0xfff1a0));
  box(group, 0.72, 0.95, 1.65, 0.25, 0.2, 0.08, mat(0xfff1a0));

  // Wheels
  for (const x of [-1.05, 1.05]) {
    for (const z of [-1, 1]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.18, 16),
        wheelMat
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.4, z);
      wheel.castShadow = true;
      group.add(wheel);
    }
  }

  return group;
}

// =====================================
// TRICYCLE OBSTACLE
// =====================================

function createTricycle() {
  const group = new THREE.Group();

  const red = mat(0xe44732);
  const silver = mat(0xc6cbd1);
  const rubber = mat(0x151515);

  // Motorcycle body
  box(group, 0, 0.75, 0, 0.65, 0.65, 1.55, red);

  // Front and handlebars
  box(group, 0, 1.12, 0.62, 0.16, 0.65, 0.18, silver);
  box(group, 0, 1.43, 0.62, 0.75, 0.09, 0.12, blackMat);

  // Sidecar
  box(group, -0.78, 0.72, -0.05, 0.95, 0.85, 1.35, red);
  box(group, -0.78, 1.2, 0.1, 0.9, 0.12, 1.2, silver);

  // Sidecar window
  box(group, -0.78, 1.05, 0.64, 0.65, 0.3, 0.04, glassMat);

  // Wheels
  for (const x of [-0.85, 0, 0.45]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14),
      rubber
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.3, -0.25);
    group.add(wheel);
  }

  return group;
}

// =====================================
// COINS
// =====================================

const coinMat = new THREE.MeshStandardMaterial({
  color: 0xffd12f,
  metalness: 0.65,
  roughness: 0.25
});

function createCoin() {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.11, 8, 20),
    coinMat
  );

  coin.rotation.y = Math.PI / 2;
  coin.position.y = 1.3;
  coin.castShadow = true;
  return coin;
}

// =====================================
// GAME STATE
// =====================================

let running = false;
let paused = false;
let gameOver = false;

let lane = 1;
const lanePositions = [-3.1, 0, 3.1];

let score = 0;
let coins = 0;
let best = Number(localStorage.getItem('takboKapBest') || 0);

let speed = 19;
let spawnTimer = 0;
let coinTimer = 0;
let distance = 0;

let jumpVelocity = 0;
let isJumping = false;
let isSliding = false;
let slideTimer = 0;

let obstacles = [];
let coinObjects = [];

const clock = new THREE.Clock();

const scoreElement = document.getElementById('score');
const coinsElement = document.getElementById('coins');
const bestElement = document.getElementById('best');

bestElement.textContent = best;

// =====================================
// SOUND EFFECTS
// =====================================

let audioContext = null;

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function sound(frequency, duration, type = 'sine', volume = 0.08) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(40, frequency * 0.55),
    audioContext.currentTime + duration
  );

  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function playSound(type) {
  if (type === 'jump') sound(420, 0.22);
  if (type === 'slide') sound(250, 0.2, 'sawtooth');
  if (type === 'move') sound(360, 0.1);
  if (type === 'coin') sound(900, 0.18);
  if (type === 'hit') sound(130, 0.45, 'triangle');
}

// =====================================
// SPAWNING
// =====================================

function spawnObstacle() {
  const laneIndex = Math.floor(Math.random() * 3);
  const isJeep = Math.random() > 0.45;

  const object = isJeep ? createJeepney() : createTricycle();

  object.position.set(lanePositions[laneIndex], 0, -75);
  object.userData = {
    lane: laneIndex,
    type: isJeep ? 'jeep' : 'tricycle',
    passed: false
  };

  scene.add(object);
  obstacles.push(object);
}

function spawnCoinLine() {
  const laneIndex = Math.floor(Math.random() * 3);

  for (let i = 0; i < 5; i++) {
    const coin = createCoin();
    coin.position.set(lanePositions[laneIndex], 1.3, -70 - i * 2.2);
    scene.add(coin);
    coinObjects.push(coin);
  }
}

// =====================================
// MOVEMENT
// =====================================

function moveLeft() {
  if (!running || paused || gameOver) return;
  lane = Math.max(0, lane - 1);
  playSound('move');
}

function moveRight() {
  if (!running || paused || gameOver) return;
  lane = Math.min(2, lane + 1);
  playSound('move');
}

function jump() {
  if (!running || paused || gameOver || isJumping || isSliding) return;

  isJumping = true;
  jumpVelocity = 10.5;
  playSound('jump');
}

function slide() {
  if (!running || paused || gameOver || isSliding || isJumping) return;

  isSliding = true;
  slideTimer = 0.75;
  playSound('slide');
}

// =====================================
// COLLISIONS
// =====================================

function checkCollision() {
  for (const obstacle of obstacles) {
    if (
      obstacle.userData.lane === lane &&
      Math.abs(obstacle.position.z - player.position.z) < 1.65
    ) {
      // Jump over or slide under obstacles
      if (isJumping && player.position.y > 1.4) continue;
      if (isSliding && obstacle.userData.type === 'tricycle') continue;

      endGame();
      return;
    }
  }

  for (let i = coinObjects.length - 1; i >= 0; i--) {
    const coin = coinObjects[i];

    if (
      Math.abs(coin.position.z - player.position.z) < 1.5 &&
      Math.abs(coin.position.x - player.position.x) < 1.1
    ) {
      scene.remove(coin);
      coinObjects.splice(i, 1);
      coins++;
      playSound('coin');
      coinsElement.textContent = coins;
      score += 10;
    }
  }
}

// =====================================
// CLEANUP
// =====================================

function clearObjects() {
  for (const object of obstacles) scene.remove(object);
  for (const coin of coinObjects) scene.remove(coin);

  obstacles = [];
  coinObjects = [];
}

// =====================================
// START / RESET
// =====================================

function resetGame() {
  initAudio();
  clearObjects();

  score = 0;
  coins = 0;
  speed = 19;
  spawnTimer = 0;
  coinTimer = 0;
  distance = 0;

  lane = 1;
  player.position.set(0, 0, 3);
  character.scale.set(1, 1, 1);

  isJumping = false;
  isSliding = false;
  jumpVelocity = 0;
  slideTimer = 0;

  scoreElement.textContent = '0';
  coinsElement.textContent = '0';

  running = true;
  paused = false;
  gameOver = false;

  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('pause-screen').classList.add('hidden');
  document.getElementById('game-over-screen').classList.add('hidden');

  clock.getDelta();
}

function endGame() {
  if (gameOver) return;

  running = false;
  gameOver = true;
  playSound('hit');

  const finalScore = Math.floor(score + distance);

  if (finalScore > best) {
    best = finalScore;
    localStorage.setItem('takboKapBest', best);
  }

  bestElement.textContent = best;
  document.getElementById('final-score').textContent = finalScore;
  document.getElementById('final-coins').textContent =
    'Coins collected: ' + coins;

  document.getElementById('game-over-screen').classList.remove('hidden');
}

function pauseGame() {
  if (!running || gameOver) return;

  paused = true;
  running = false;
  document.getElementById('pause-screen').classList.remove('hidden');
}

function resumeGame() {
  if (!paused) return;

  paused = false;
  running = true;
  clock.getDelta();
  document.getElementById('pause-screen').classList.add('hidden');
}

// =====================================
// BUTTONS
// =====================================

document.getElementById('start-button').addEventListener('click', resetGame);
document.getElementById('restart-button').addEventListener('click', resetGame);
document.getElementById('pause-restart-button').addEventListener('click', resetGame);
document.getElementById('resume-button').addEventListener('click', resumeGame);
document.getElementById('pause-button').addEventListener('click', pauseGame);

document.getElementById('left-button').addEventListener('pointerdown', moveLeft);
document.getElementById('right-button').addEventListener('pointerdown', moveRight);
document.getElementById('jump-button').addEventListener('pointerdown', jump);
document.getElementById('slide-button').addEventListener('pointerdown', slide);

// Keyboard
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') moveLeft();
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') moveRight();
  if (event.key === 'ArrowUp' || event.key === ' ') jump();
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') slide();
  if (event.key.toLowerCase() === 'p' || event.key === 'Escape') {
    if (running) pauseGame();
    else if (paused) resumeGame();
  }
});

// Swipe controls
let touchStartX = 0;
let touchStartY = 0;

renderer.domElement.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

renderer.domElement.addEventListener('touchend', (event) => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 35) {
    dx > 0 ? moveRight() : moveLeft();
  } else if (Math.abs(dy) > 35) {
    dy < 0 ? jump() : slide();
  }
}, { passive: true });

// =====================================
// ANIMATION LOOP
// =====================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const time = clock.elapsedTime;

  if (running && !paused && !gameOver) {
    distance += delta * speed * 0.5;
    speed = Math.min(34, 19 + distance * 0.012);

    score = Math.floor(distance);
    scoreElement.textContent = score;

    // Lane movement
    const targetX = lanePositions[lane];
    player.position.x = THREE.MathUtils.lerp(
      player.position.x,
      targetX,
      Math.min(1, delta * 12)
    );

    // Running animation
    if (isJumping) {
      player.position.y += jumpVelocity * delta;
      jumpVelocity -= 25 * delta;

      if (player.position.y <= 0) {
        player.position.y = 0;
        isJumping = false;
        jumpVelocity = 0;
      }
    }

    if (isSliding) {
      slideTimer -= delta;
      character.scale.y = 0.48;

      if (slideTimer <= 0) {
        isSliding = false;
        character.scale.y = 1;
      }
    }

    if (!isSliding) {
      leftLeg.rotation.x = Math.sin(time * 13) * 0.65;
      rightLeg.rotation.x = -Math.sin(time * 13) * 0.65;
      leftArm.rotation.x = -Math.sin(time * 13) * 0.4;
      rightArm.rotation.x = Math.sin(time * 13) * 0.4;
    }

    character.position.y = isSliding ? 0.25 : 0;
    character.rotation.z = (targetX - player.position.x) * -0.08;

    // Move road markings
    for (const marker of laneMarkers) {
      marker.position.z += speed * delta;

      if (marker.position.z > 15) {
        marker.position.z = -105;
      }
    }

    // Move scenery
    for (const item of scenery) {
      item.position.z += speed * delta * 0.8;

      if (item.position.z > 18) {
        item.position.z = -110;
      }
    }

    // Spawn obstacles
    spawnTimer -= delta;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = Math.max(0.72, 1.35 - distance * 0.0008);
    }

    // Spawn coins
    coinTimer -= delta;
    if (coinTimer <= 0) {
      spawnCoinLine();
      coinTimer = 2.5 + Math.random() * 1.4;
    }

    // Move obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];
      obstacle.position.z += speed * delta;

      if (obstacle.position.z > 15) {
        scene.remove(obstacle);
        obstacles.splice(i, 1);
      }
    }

    // Move coins
    for (let i = coinObjects.length - 1; i >= 0; i--) {
      const coin = coinObjects[i];
      coin.position.z += speed * delta;
      coin.rotation.y += delta * 5;

      if (coin.position.z > 15) {
        scene.remove(coin);
        coinObjects.splice(i, 1);
      }
    }

    checkCollision();
  }

  // Camera follows player
  camera.position.x = THREE.MathUtils.lerp(
    camera.position.x,
    player.position.x * 0.3,
    0.04
  );

  camera.lookAt(player.position.x * 0.25, 1.2, -8);

  renderer.render(scene, camera);
}

animate();

// =====================================
// RESPONSIVE
// =====================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});
