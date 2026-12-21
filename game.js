
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const container = document.getElementById('game-container');

// =====================================
// AUDIO SYSTEM
// =====================================

let audioContext = null;

function initAudio() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function playSound(type) {
  try {
    initAudio();

    if (!audioContext) return;

    const sounds = {
      jump: {
        start: 280,
        end: 700,
        duration: 0.18,
        wave: 'sine',
        volume: 0.16
      },

      slide: {
        start: 500,
        end: 100,
        duration: 0.22,
        wave: 'sawtooth',
        volume: 0.07
      },

      left: {
        start: 480,
        end: 260,
        duration: 0.10,
        wave: 'sine',
        volume: 0.10
      },

      right: {
        start: 260,
        end: 480,
        duration: 0.10,
        wave: 'sine',
        volume: 0.10
      },

      coin: {
        start: 650,
        end: 1200,
        duration: 0.16,
        wave: 'sine',
        volume: 0.15
      },

      gameover: {
        start: 300,
        end: 65,
        duration: 0.65,
        wave: 'triangle',
        volume: 0.16
      }
    };

    const sound = sounds[type];
    if (!sound) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const now = audioContext.currentTime;

    oscillator.type = sound.wave;

    oscillator.frequency.setValueAtTime(
      sound.start,
      now
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      sound.end,
      now + sound.duration
    );

    gain.gain.setValueAtTime(0.001, now);

    gain.gain.exponentialRampToValueAtTime(
      sound.volume,
      now + 0.02
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      now + sound.duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + sound.duration);

  } catch (error) {
    console.log('Audio error:', error);
  }
}

// =====================================
// THREE.JS SCENE
// =====================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x83c9ed);
scene.fog = new THREE.Fog(0x83c9ed, 25, 100);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 5, 9);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.prepend(renderer.domElement);

// =====================================
// LIGHTING
// =====================================

scene.add(
  new THREE.HemisphereLight(0xffffff, 0x65734a, 2)
);

const sunlight = new THREE.DirectionalLight(
  0xffffff,
  2.5
);

sunlight.position.set(-5, 12, 8);
sunlight.castShadow = true;

scene.add(sunlight);

// =====================================
// MATERIALS
// =====================================

const materials = {
  road: new THREE.MeshStandardMaterial({
    color: 0x343b46
  }),

  grass: new THREE.MeshStandardMaterial({
    color: 0x55a85b
  }),

  white: new THREE.MeshStandardMaterial({
    color: 0xf4f1e9
  }),

  black: new THREE.MeshStandardMaterial({
    color: 0x222633
  }),

  skin: new THREE.MeshStandardMaterial({
    color: 0xd99b70
  }),

  hair: new THREE.MeshStandardMaterial({
    color: 0x302019
  }),

  red: new THREE.MeshStandardMaterial({
    color: 0xe84d43
  }),

  gold: new THREE.MeshStandardMaterial({
    color: 0xffd43b,
    metalness: 0.55,
    roughness: 0.25
  }),

  wood: new THREE.MeshStandardMaterial({
    color: 0x98613a
  })
};

// =====================================
// GROUND
// =====================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  materials.grass
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.position.z = -70;
ground.receiveShadow = true;

scene.add(ground);

// =====================================
// ROAD
// =====================================

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 200),
  materials.road
);

road.rotation.x = -Math.PI / 2;
road.position.y = -0.08;
road.position.z = -70;
road.receiveShadow = true;

scene.add(road);

// =====================================
// LANE MARKINGS
// =====================================

const laneMarks = [];

for (let z = 8; z > -120; z -= 8) {
  for (const x of [-1.5, 1.5]) {
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.025, 3),
      new THREE.MeshStandardMaterial({
        color: 0xffffff
      })
    );

    mark.position.set(x, 0, z);

    scene.add(mark);
    laneMarks.push(mark);
  }
}

// =====================================
// CITY BUILDINGS
// =====================================

for (let i = 0; i < 30; i++) {
  for (const side of [-1, 1]) {
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(
        3 + Math.random() * 3,
        3 + Math.random() * 9,
        4
      ),

      new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(
          Math.random(),
          0.4,
          0.55
        )
      })
    );

    building.position.set(
      side * (8 + Math.random() * 5),
      building.geometry.parameters.height / 2 - 0.1,
      -i * 9
    );

    scene.add(building);
  }
}

// =====================================
// CHARACTER
// =====================================

const player = new THREE.Group();

scene.add(player);

function makeBox(
  parent,
  x,
  y,
  z,
  sx,
  sy,
  sz,
  material
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

// BODY

makeBox(
  player,
  0,
  1.05,
  0,
  0.8,
  0.95,
  0.42,
  materials.white
);

// HEAD

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.29, 16, 16),
  materials.skin
);

head.position.y = 1.85;
head.castShadow = true;

player.add(head);

// HAIR

const hair = new THREE.Mesh(
  new THREE.SphereGeometry(
    0.3,
    16,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  ),
  materials.hair
);

hair.position.y = 2;

player.add(hair);

// TIE

makeBox(
  player,
  0,
  1.2,
  0.22,
  0.12,
  0.42,
  0.04,
  materials.red
);

// LEGS

const leftLeg = makeBox(
  player,
  -0.2,
  0.38,
  0,
  0.23,
  0.75,
  0.25,
  materials.black
);

const rightLeg = makeBox(
  player,
  0.2,
  0.38,
  0,
  0.23,
  0.75,
  0.25,
  materials.black
);

// ARMS

const leftArm = makeBox(
  player,
  -0.5,
  1.1,
  0,
  0.2,
  0.7,
  0.22,
  materials.white
);

const rightArm = makeBox(
  player,
  0.5,
  1.1,
  0,
  0.2,
  0.7,
  0.22,
  materials.white
);

player.position.z = 0;

camera.lookAt(0, 1, -4);

// =====================================
// GAME STATE
// =====================================

let running = false;
let gameOver = false;

let lane = 1;
let score = 0;
let coins = 0;

let speed = 0.32;

let jumpVelocity = 0;
let jumping = false;

let sliding = false;
let slideTimer = 0;

let obstacles = [];
let collectibles = [];

let best = Number(
  localStorage.getItem('takboKapBest') || 0
);

// =====================================
// HTML ELEMENTS
// =====================================

const scoreElement = document.getElementById('score');
const coinsElement = document.getElementById('coins');
const bestElement = document.getElementById('best');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');

bestElement.textContent = best;

// =====================================
// CREATE OBSTACLES
// =====================================

function createObstacle() {
  const type = Math.random() < 0.5
    ? 'crate'
    : 'bar';

  const group = new THREE.Group();

  const obstacleMaterial = type === 'crate'
    ? materials.wood
    : materials.red;

  const width = type === 'crate'
    ? 1.25
    : 1.7;

  const height = type === 'crate'
    ? 1.2
    : 0.35;

  const obstacle = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.8),
    obstacleMaterial
  );

  obstacle.position.y = type === 'crate'
    ? 0.6
    : 1.8;

  obstacle.castShadow = true;

  group.add(obstacle);

  group.userData.type = type;
  group.userData.hit = false;

  const obstacleLane =
    Math.floor(Math.random() * 3) - 1;

  group.position.set(
    obstacleLane * 3,
    0,
    -65
  );

  scene.add(group);
  obstacles.push(group);
}

// =====================================
// CREATE COINS
// =====================================

function createCoin() {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.1, 8, 16),
    materials.gold
  );

  const coinLane =
    Math.floor(Math.random() * 3) - 1;

  coin.position.set(
    coinLane * 3,
    1.4,
    -65
  );

  coin.rotation.y = Math.PI / 2;

  coin.userData.collected = false;

  scene.add(coin);
  collectibles.push(coin);
}

// =====================================
// RESET GAME
// =====================================

function resetGame() {
  initAudio();

  for (const item of obstacles) {
    scene.remove(item);
  }

  for (const item of collectibles) {
    scene.remove(item);
  }

  obstacles = [];
  collectibles = [];

  lane = 1;
  score = 0;
  coins = 0;

  speed = 0.32;

  jumpVelocity = 0;
  jumping = false;

  sliding = false;
  slideTimer = 0;

  obstacleTimer = 0;
  coinTimer = 0;

  player.position.set(0, 0, 0);
  player.scale.set(1, 1, 1);

  scoreElement.textContent = '0';
  coinsElement.textContent = '0';

  running = true;
  gameOver = false;

  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
}

// =====================================
// MOVEMENT
// =====================================

function moveLeft() {
  if (running && lane > 0) {
    lane--;
    playSound('left');
  }
}

function moveRight() {
  if (running && lane < 2) {
    lane++;
    playSound('right');
  }
}

// =====================================
// JUMP
// =====================================

function jump() {
  if (running && !jumping && !sliding) {
    jumping = true;
    jumpVelocity = 0.23;

    playSound('jump');
  }
}

// =====================================
// SLIDE
// =====================================

function slide() {
  if (running && !jumping && !sliding) {
    sliding = true;
    slideTimer = 35;

    player.scale.y = 0.55;

    playSound('slide');
  }
}

// =====================================
// BUTTON CONTROLS
// =====================================

document
  .getElementById('left-button')
  .addEventListener('click', moveLeft);

document
  .getElementById('right-button')
  .addEventListener('click', moveRight);

document
  .getElementById('jump-button')
  .addEventListener('click', jump);

document
  .getElementById('slide-button')
  .addEventListener('click', slide);

document
  .getElementById('start-button')
  .addEventListener('click', resetGame);

document
  .getElementById('restart-button')
  .addEventListener('click', resetGame);

// =====================================
// KEYBOARD CONTROLS
// =====================================

window.addEventListener('keydown', (event) => {
  if (
    event.key === 'ArrowLeft' ||
    event.key === 'a'
  ) {
    moveLeft();
  }

  if (
    event.key === 'ArrowRight' ||
    event.key === 'd'
  ) {
    moveRight();
  }

  if (
    event.key === 'ArrowUp' ||
    event.key === ' '
  ) {
    jump();
  }

  if (
    event.key === 'ArrowDown' ||
    event.key === 's'
  ) {
    slide();
  }
});

// =====================================
// SWIPE CONTROLS
// =====================================

let touchStartX = 0;
let touchStartY = 0;

container.addEventListener('touchstart', (event) => {
  if (!running) return;

  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;

}, { passive: true });

container.addEventListener('touchend', (event) => {
  if (!running) return;

  const dx =
    event.changedTouches[0].clientX - touchStartX;

  const dy =
    event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30) moveRight();
    if (dx < -30) moveLeft();
  } else {
    if (dy < -30) jump();
    if (dy > 30) slide();
  }

}, { passive: true });

// =====================================
// GAME OVER
// =====================================

function endGame() {
  if (!running) return;

  running = false;
  gameOver = true;

  playSound('gameover');

  document.getElementById('final-score').textContent =
    Math.floor(score);

  if (score > best) {
    best = Math.floor(score);

    localStorage.setItem(
      'takboKapBest',
      best
    );

    bestElement.textContent = best;
  }

  gameOverScreen.classList.remove('hidden');
}

// =====================================
// SPAWN TIMERS
// =====================================

let obstacleTimer = 0;
let coinTimer = 0;

// =====================================
// MAIN GAME LOOP
// =====================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(
    clock.getDelta(),
    0.05
  );

  if (running) {

    // SCORE AND SPEED

    score += delta * 10;
    speed += delta * 0.003;

    scoreElement.textContent =
      Math.floor(score);

    // PLAYER LANE MOVEMENT

    const targetX = (lane - 1) * 3;

    player.position.x +=
      (targetX - player.position.x) * 0.18;

    // RUNNING ANIMATION

    const runTime = clock.elapsedTime * 12;

    leftLeg.rotation.x =
      Math.sin(runTime) * 0.65;

    rightLeg.rotation.x =
      -Math.sin(runTime) * 0.65;

    leftArm.rotation.x =
      -Math.sin(runTime) * 0.55;

    rightArm.rotation.x =
      Math.sin(runTime) * 0.55;

    // JUMP PHYSICS

    if (jumping) {
      player.position.y += jumpVelocity;

      jumpVelocity -= 0.012;

      if (player.position.y <= 0) {
        player.position.y = 0;

        jumping = false;
        jumpVelocity = 0;
      }
    }

    // SLIDE

    if (sliding) {
      slideTimer--;

      if (slideTimer <= 0) {
        sliding = false;
        player.scale.y = 1;
      }
    }

    // SPAWN OBSTACLES

    obstacleTimer += delta;

    if (obstacleTimer > 1.4) {
      createObstacle();
      obstacleTimer = 0;
    }

    // SPAWN COINS

    coinTimer += delta;

    if (coinTimer > 0.9) {
      createCoin();
      coinTimer = 0;
    }

    // MOVE OBSTACLES

    for (
      let i = obstacles.length - 1;
      i >= 0;
      i--
    ) {
      const item = obstacles[i];

      item.position.z +=
        speed * 60 * delta;

      const sameLane =
        Math.abs(
          item.position.x - player.position.x
        ) < 1.2;

      const nearPlayer =
        Math.abs(
          item.position.z - player.position.z
        ) < 0.8;

      if (
        sameLane &&
        nearPlayer &&
        !item.userData.hit
      ) {
        item.userData.hit = true;

        const avoided =
          (
            item.userData.type === 'crate' &&
            jumping
          ) ||
          (
            item.userData.type === 'bar' &&
            sliding
          );

        if (!avoided) {
          endGame();
        }
      }

      if (item.position.z > 12) {
        scene.remove(item);
        obstacles.splice(i, 1);
      }
    }

    // MOVE AND COLLECT COINS

    for (
      let i = collectibles.length - 1;
      i >= 0;
      i--
    ) {
      const coin = collectibles[i];

      coin.position.z +=
        speed * 60 * delta;

      coin.rotation.z += delta * 4;

      const sameLane =
        Math.abs(
          coin.position.x - player.position.x
        ) < 1;

      const nearPlayer =
        Math.abs(
          coin.position.z - player.position.z
        ) < 1;

      if (
        sameLane &&
        nearPlayer &&
        !coin.userData.collected
      ) {
        coin.userData.collected = true;

        coins++;

        coinsElement.textContent = coins;

        playSound('coin');

        scene.remove(coin);

        collectibles.splice(i, 1);

        continue;
      }

      if (coin.position.z > 12) {
        scene.remove(coin);
        collectibles.splice(i, 1);
      }
    }

    // MOVING ROAD MARKINGS

    for (const mark of laneMarks) {
      mark.position.z +=
        speed * 60 * delta;

      if (mark.position.z > 12) {
        mark.position.z = -120;
      }
    }
  }

  // CAMERA FOLLOW

  camera.position.x +=
    (
      player.position.x * 0.3 -
      camera.position.x
    ) * 0.08;

  camera.lookAt(
    player.position.x * 0.25,
    1.2,
    -4
  );

  renderer.render(scene, camera);
}

animate();

// =====================================
// RESIZE
// =====================================

window.addEventListener('resize', () => {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
