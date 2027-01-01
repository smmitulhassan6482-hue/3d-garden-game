// ১. সিন, ক্যামেরা ও রেন্ডারার (বাস্তব নীল আকাশ)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x4da6ff); // উজ্জ্বল বাস্তব আকাশী নীল
scene.fog = new THREE.FogExp2(0x87cefa, 0.0045); // দূরের দিগন্তের হালকা কুয়াশা

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ২. বাস্তব সূর্য, সূর্যের আভা ও সোনালি আলো
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x88cc88, 1.1);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.1); // উষ্ণ সূর্যের আলো
sunLight.position.set(45, 65, -40);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
scene.add(sunLight);

// আকাশে দৃশ্যমান সূর্য ও সূর্যের আভা (Sun & Glow)
const sunGroup = new THREE.Group();
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(5, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfff9c4 })
);
const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(7.5, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: 0.35 })
);
sunGroup.add(sunMesh, sunGlow);
sunGroup.position.set(45, 65, -40);
scene.add(sunGroup);

// আকাশে ভেসে বেড়ানো সাদা মেঘ (3D White Clouds)
const clouds = [];
const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });

function createCloud(x, y, z) {
  const cloud = new THREE.Group();
  const puff1 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 12), cloudMat);
  const puff2 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 12), cloudMat);
  puff2.position.set(2.8, -0.4, 0.5);
  const puff3 = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 12), cloudMat);
  puff3.position.set(-2.7, -0.3, -0.4);
  const puff4 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), cloudMat);
  puff4.position.set(0.5, 0.8, -1.2);

  cloud.add(puff1, puff2, puff3, puff4);
  cloud.position.set(x, y, z);
  scene.add(cloud);
  clouds.push(cloud);
}

// আকাশের বিভিন্ন জায়গায় ১৮টি সাদা মেঘ বসানো
for (let i = 0; i < 18; i++) {
  const cx = (Math.random() - 0.5) * 180;
  const cy = 28 + Math.random() * 14;
  const cz = (Math.random() - 0.5) * 180;
  createCloud(cx, cy, cz);
}

// ৩. সবুজ মাঠ
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(260,260),
  new THREE.MeshLambertMaterial({ color: 0x3b8c3e })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ৪ ও ৫. ১০টি আলাদা বাগান তৈরি (বামপাশে ৫টি, ডানপাশে ৫টি — প্রতিটিতে ৬টি করে প্লট)
const plots = [];
const fenceMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
const plotMat = new THREE.MeshLambertMaterial({ color: 0x6e472b });

function createSingleGarden(gardenIndex, centerX, centerZ) {
  const gardenGroup = new THREE.Group();
  gardenGroup.position.set(centerX, 0, centerZ);
  scene.add(gardenGroup);

  const addFence = (x, z, w, d) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, 1.3, d), fenceMat);
    f.position.set(x, 0.65, z);
    f.castShadow = true;
    gardenGroup.add(f);
  };

  addFence(0, -13, 22, 0.4);
  addFence(0, 13, 22, 0.4);

  if (centerX < 0) {
    addFence(-11, 0, 0.4, 26);
    addFence(11, -8, 0.4, 10);
    addFence(11, 8, 0.4, 10);
  } else {
    addFence(11, 0, 0.4, 26);
    addFence(-11, -8, 0.4, 10);
    addFence(-11, 8, 0.4, 10);
  }

  const house = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 3.8), new THREE.MeshLambertMaterial({ color: 0xd9cbb8 }));
  wall.position.y = 1.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2, 4), new THREE.MeshLambertMaterial({ color: 0x8b261d }));
  roof.position.y = 4.1;
  roof.rotation.y = Math.PI / 4;
  house.add(wall, roof);
  house.position.set(0, 0, -9.8);
  gardenGroup.add(house);

  for (let i = 0; i < 6; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const localX = col === 0 ? -5 : 5;
    const localZ = -3.5 + row * 6;

    const soil = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 4.5), plotMat);
    soil.position.set(localX, 0.12, localZ);
    soil.receiveShadow = true;
    gardenGroup.add(soil);

    plots.push({
      id: `${gardenIndex}-${i}`,
      x: centerX + localX,
      z: centerZ + localZ,
      hasPlant: false,
      type: 'coconut',
      growth: 0,
      treeMesh: null,
      labelSprite: null
    });
  }
}

for (let g = 0; g < 5; g++) {
  const zPos = (g - 2) * 32;
  createSingleGarden(g, -22, zPos);
  createSingleGarden(g + 5, 22, zPos);
}
// ৬. দুই সারির মাঝখানের রাস্তার এক মাথায় ৩টি দোকান (Seed, Tool, Sell Shop)
function createStall(x, z, color) {
  const stall = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(5, 1.3, 2.5),
    new THREE.MeshLambertMaterial({ color: 0x475569 })
  );
  base.position.y = 0.65;
  base.castShadow = true;

  const poleMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2), poleMat);
  p1.position.set(-2.2, 1.6, -1);
  const p2 = p1.clone(); p2.position.set(2.2, 1.6, -1);
  const p3 = p1.clone(); p3.position.set(-2.2, 1.6, 1);
  const p4 = p1.clone(); p4.position.set(2.2, 1.6, 1);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.45, 3.2),
    new THREE.MeshLambertMaterial({ color: color })
  );
  top.position.y = 3.3;
  top.castShadow = true;

  stall.add(base, p1, p2, p3, p4, top);
  stall.position.set(x, 0, z);
  scene.add(stall);
}

createStall(-6.5, -85, 0x0ea5e9); // ১. Seed Shop (নীল)
createStall(0, -85, 0x22c55e);    // ২. Water & Tool Shop (সবুজ)
createStall(6.5, -85, 0xeab308);  // ৩. Sell Shop (হলুদ)

// ৭. আসল ছেলে ও মেয়ে থ্রিডি ক্যারেক্টার (boy.glb ও girl.glb) লোড করা
const player = new THREE.Group();
player.position.set(0, 0, -76);
scene.add(player);

let mixer = null;
let actions = {};
let activeAction = null;
let humanModel = null;
let currentGender = 'boy';
const clock = new THREE.Clock();

// Draco কমপ্রেস করা .glb ফাইল লোড করার সেটআপ
const dracoLoader = new THREE.DRACOLoader();
dracoLoader.setDecoderPath('./');
const gltfLoader = new THREE.GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

function loadCharacterModel(gender) {
  if (humanModel) {
    player.remove(humanModel);
    humanModel = null;
  }
  mixer = null;
  actions = {};
  activeAction = null;

  const prefix = gender === 'girl' ? 'girl' : 'boy';
  const baseFile = `${prefix}_idle.glb?v=2500`;

  gltfLoader.load(baseFile, function (gltf) {
    humanModel = gltf.scene;

        // মডেলের উচ্চতা স্বাভাবিক মানুষের সমান (২.২ ইউনিট) করা
    humanModel.scale.set(1, 1, 1);
    humanModel.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(humanModel);
    const height = (box.max.y - box.min.y) || 1;
    const s = 2.2 / height;
    humanModel.scale.set(s, s, s);
    humanModel.position.set(0, -box.min.y * s, 0);
    humanModel.rotation.y = 0;

        const baseY = -box.min.y * s;
    humanModel.userData.baseY = baseY;
    humanModel.position.set(0, baseY, 0);
    humanModel.rotation.y = 0;

    // চেহারা ও পোশাকের আসল রঙ উজ্জ্বল রাখা
    humanModel.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          obj.material.metalness = 0.0;
          obj.material.roughness = 0.9;
          if (obj.material.map) obj.material.map.encoding = THREE.sRGBEncoding;
          obj.material.needsUpdate = true;
        }
      }
    });
           humanModel.userData.bones = {};
    humanModel.traverse((obj) => {
      if (obj.isBone) {
        const n = obj.name.toLowerCase();
        const isLeft = n.includes('left') || n.includes('_l') || n.includes('.l') || n.startsWith('l_');
        if (n.includes('upleg') || n.includes('thigh')) humanModel.userData.bones[isLeft ? 'lThigh' : 'rThigh'] = obj;
        else if (n.includes('leg') || n.includes('calf') || n.includes('shin')) humanModel.userData.bones[isLeft ? 'lCalf' : 'rCalf'] = obj;
        else if (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore'))) humanModel.userData.bones[isLeft ? 'lArm' : 'rArm'] = obj;
        else if (n.includes('forearm') || n.includes('elbow')) humanModel.userData.bones[isLeft ? 'lForeArm' : 'rForeArm'] = obj;
        else if (n.includes('spine')) humanModel.userData.bones.spine = obj;
        else if (n.includes('neck') || n.includes('head')) humanModel.userData.bones.head = obj;
      }
    });  

    player.add(humanModel);
    mixer = new THREE.AnimationMixer(humanModel);

    // দাঁড়ানো (Idle) অ্যানিমেশন সেট করা
          if (gender === 'boy') {
      const anims = gltf.animations || [];

      // সাধারণত Meshy-তে সিলেক্ট করা অর্ডারে ক্লিপগুলো থাকে (0=Idle, 1=Run, 2=Walk অথবা 0=Walk, 1=Idle, 2=Run)
      const byName = (keys) => anims.find(a => keys.some(k => a.name.toLowerCase().includes(k)));
      const idleClip = byName(['idle', 'stand', 'breath']) || anims[0];
      const walkClip = byName(['walk']) || anims[2] || anims[1] || anims[0];
      const runClip = byName(['run', 'sprint', 'jog']) || anims[1] || anims[2] || walkClip;

      if (idleClip) {
        actions.idle = mixer.clipAction(idleClip);
        actions.idle.play();
        activeAction = actions.idle;
      }
      if (walkClip) actions.walk = mixer.clipAction(walkClip);
      if (runClip) {
        actions.run = mixer.clipAction(runClip);
        actions.jump = actions.run;
      }
    
    } else {
      if (gltf.animations && gltf.animations.length > 0) {
        actions.idle = mixer.clipAction(gltf.animations[0]);
        actions.idle.play();
        activeAction = actions.idle;
      }
      const animFiles = {
        walk: 'girl_walk.glb?v=1400',
        run: 'girl_run.glb?v=1400',
        jump: 'girl_jump.glb?v=1400',
        crouch: 'girl_crouch.glb?v=1400',
        prone: 'girl_prone.glb?v=1400'
      };
      Object.keys(animFiles).forEach((key) => {
        gltfLoader.load(animFiles[key], (animGltf) => {
          if (animGltf.animations && animGltf.animations.length > 0) {
            actions[key] = mixer.clipAction(animGltf.animations[0]);
            }
        });
      });
    }
  });
}

function playAnim(name) {
  const next = actions[name] || actions.walk || actions.idle;
  if (!next || activeAction === next) return;
  if (activeAction) activeAction.fadeOut(0.15);
  next.reset().fadeIn(0.15).play();
  activeAction = next;
}

function setGender(gender) {
  currentGender = gender;
  loadCharacterModel(gender);
  document.getElementById('btn-boy').classList.toggle('active', gender === 'boy');
  document.getElementById('btn-girl').classList.toggle('active', gender === 'girl');
  showMsg(gender === 'boy' ? '👦 ছেলে ক্যারেক্টার!' : '👧 মেয়ে ক্যারেক্টার!');
}

loadCharacterModel('boy');

// ৮. গেম স্টেট ও ইনভেন্টরি
let coins = 500;
let seeds = 3;
let water = 5;
let fruits = 0;
let velocityY = 0;
let isGrounded = true;

function updateUI() {
  document.getElementById('coin-count').innerText = coins;
  document.getElementById('seed-count').innerText = seeds;
  document.getElementById('water-count').innerText = water;
  document.getElementById('fruit-count').innerText = fruits;
  document.getElementById('hb-seed').innerText = seeds;
  document.getElementById('hb-water').innerText = water;
}

function showMsg(txt) {
  document.getElementById('toast-msg').innerText = txt;
}

function toggleShop() {
  document.getElementById('shop-modal').classList.toggle('hidden');
}

function buySeed(type, price) {
  if (coins >= price) {
    coins -= price;
    seeds += 1;
    updateUI();
    showMsg('✅ ১টি বীজ কেনা হয়েছে!');
  } else {
    showMsg('❌ পর্যাপ্ত কয়েন নেই!');
  }
}

function buyWater() {
  if (coins >= 20) {
    coins -= 20;
    water += 3;
    updateUI();
    showMsg('💧 ৩টি পানির ক্যান কেনা হয়েছে!');
  } else {
    showMsg('❌ পর্যাপ্ত কয়েন নেই!');
  }
}

function sellAllFruits() {
  if (fruits > 0) {
    const earned = fruits * 100;
    coins += earned;
    fruits = 0;
    updateUI();
    showMsg(`💰 সব ফল বিক্রি করে +${earned} কয়েন পেয়েছেন!`);
  } else {
    showMsg('❌ বিক্রি করার মতো কোনো ফল নেই!');
  }
}

// ৯. টেক্সট স্প্রাইট (গাছের ওপর % দেখানোর জন্য)
function makeTextSprite(message) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(20, 10, 216, 44);
  ctx.font = 'Bold 26px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(message, 128, 42);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sprite.scale.set(3.5, 0.9, 1);
  return sprite;
}

// ১০. কাছের প্লট খোঁজা ও গাছ লাগানো / পানি দেওয়া / ফল তোলা
function getNearestPlot() {
  let nearest = null;
  let minDist = 4.8;
  plots.forEach(p => {
    const d = Math.hypot(player.position.x - p.x, player.position.z - p.z);
    if (d < minDist) {
      minDist = d;
      nearest = p;
    }
  });
  return nearest;
}

function updateTreeVisual(p) {
  const s = 0.2 + (p.growth / 100) * 0.9;
  p.treeMesh.scale.set(s, s, s);
  const ready = p.growth >= 100;
  p.fruitsMeshes.forEach(f => f.visible = ready);
  scene.remove(p.labelSprite);
  p.labelSprite = makeTextSprite(ready ? 'Ready 100% 🍎' : `Growing ${p.growth}%`);
  p.labelSprite.position.set(p.x, 1.5 + s * 3.5, p.z);
  scene.add(p.labelSprite);
}

// প্রতি ২ সেকেন্ডে গাছ নিজে থেকেও একটু করে বাড়বে
setInterval(() => {
  plots.forEach(p => {
    if (p.hasPlant && p.growth < 100) {
      p.growth = Math.min(100, p.growth + 5);
      updateTreeVisual(p);
    }
  });
}, 2500);

// ১২. বামপাশের জয়স্টিক ও ডানপাশের ৩৬০° ক্যামেরা ঘোরানো
let joyX = 0, joyZ = 0, joyActive = false;
const joyZone = document.getElementById('joystick-zone');
const joyStick = document.getElementById('joystick-stick');

joyZone.addEventListener('touchstart', () => joyActive = true);
joyZone.addEventListener('touchmove', (e) => {
  if (!joyActive) return;
  const t = e.touches[0];
  const r = joyZone.getBoundingClientRect();
    const isPort = window.innerHeight > window.innerWidth;
  let rawX = t.clientX - (r.left + r.width / 2);
  let rawY = t.clientY - (r.top + r.height / 2);
  let dx = isPort ? rawY : rawX;
  let dy = isPort ? -rawX : rawY;
  const dist = Math.hypot(dx, dy);
  if (dist > 35) { dx = (dx / dist) * 35; dy = (dy / dist) * 35; }
  joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
  joyX = dx / 35;
  joyZ = dy / 35;
});
joyZone.addEventListener('touchend', () => {
  joyActive = false;
  joyStick.style.transform = 'translate(0,0)';
  joyX = 0; joyZ = 0;
});

// ৩৬০° ক্যামেরা রোটেট (স্ক্রিনের ডানপাশে আঙুল ঘষলে ম্যাপ ঘুরবে)
let camYaw = 0;
let camPitch = 0.45;
let lastTouchX = 0, lastTouchY = 0;
const camZone = document.getElementById('camera-zone');

camZone.addEventListener('touchstart', (e) => {
  lastTouchX = e.touches[0].clientX;
  lastTouchY = e.touches[0].clientY;
});

camZone.addEventListener('touchmove', (e) => {
  const t = e.touches[0];
  const isPort = window.innerHeight > window.innerWidth;
  const rawDX = t.clientX - lastTouchX;
  const rawDY = t.clientY - lastTouchY;
  lastTouchX = t.clientX;
  lastTouchY = t.clientY;

  const swipeX = isPort ? rawDY : rawDX;
  const swipeY = isPort ? -rawDX : rawDY;

  camYaw -= swipeX * 0.008;
  camPitch = Math.max(-0.35, Math.min(1.1, camPitch + swipeY * 0.006));
});

// ৫টি বাটনের স্টেট ভেরিয়েবল
let isSprinting = false;
let stance = 'stand'; // 'stand', 'crouch', 'prone'
let armWaveTimer = 0;
let selectedTool = 'seed';

function selectTool(tool) {
  selectedTool = tool;
  document.querySelectorAll('.slot').forEach(s => s.classList.remove('active'));
  document.getElementById('slot-' + tool).classList.add('active');
}

// ১ নম্বর বাটন: দৌড়ানো (Auto Sprint)
function toggleSprint() {
  isSprinting = !isSprinting;
  stance = 'stand';
  document.getElementById('btn-sprint').classList.toggle('active', isSprinting);
  showMsg(isSprinting ? '🏃 জোরে দৌড়ানো চালু!' : '🚶 সাধারণ হাঁটা');
}

// ২ নম্বর বাটন: লাফানো (Jump)
function doJump() {
  if (stance !== 'stand') {
    stance = 'stand';
    return;
  }
  if (isGrounded) {
    velocityY = 0.26;
    isGrounded = false;
  }
}

// ৩ নম্বর বাটন: বসা (Crouch)
function toggleCrouch() {
  isSprinting = false;
  document.getElementById('btn-sprint').classList.remove('active');
  stance = (stance === 'crouch') ? 'stand' : 'crouch';
  showMsg(stance === 'crouch' ? '🧎 বসে পড়েছেন' : '🧍 দাঁড়িয়েছেন');
}

// ৪ নম্বর বাটন: শোয়া (Prone)
function toggleProne() {
  isSprinting = false;
  document.getElementById('btn-sprint').classList.remove('active');
  stance = (stance === 'prone') ? 'stand' : 'prone';
  showMsg(stance === 'prone' ? '🛌 মাটিতে শুয়ে পড়েছেন' : '🧍 উঠে দাঁড়িয়েছেন');
}

// ৫ নম্বর বাটন: হাত নাড়ানো ও কাজ করা (Seed, Water, Harvest)
function doInteract() {
  armWaveTimer = 25;
  const p = getNearestPlot();
  if (!p) {
    showMsg('✋ হাত নাড়ছেন! কাজ করতে প্লটের কাছে যান।');
    return;
  }

  if (selectedTool === 'seed') {
    if (!p.hasPlant) {
      if (seeds <= 0) {
        showMsg('❌ বীজ শেষ! Store থেকে বীজ কিনুন।');
        return;
      }
      seeds--;
      p.hasPlant = true;
      p.growth = 10;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 3.5, 8), new THREE.MeshLambertMaterial({ color: 0x78350f }));
      trunk.position.y = 1.75;
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.2, 7), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
      leaves.position.y = 3.8;
      const fruit1 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
      fruit1.position.set(0.6, 3.1, 0.4);
      const fruit2 = fruit1.clone();
      fruit2.position.set(-0.6, 3.1, -0.3);
      fruit1.visible = false;
      fruit2.visible = false;

      tree.add(trunk, leaves, fruit1, fruit2);
      tree.position.set(p.x, 0.2, p.z);
      tree.scale.set(0.2, 0.2, 0.2);
      scene.add(tree);

      p.treeMesh = tree;
      p.fruitsMeshes = [fruit1, fruit2];
      p.labelSprite = makeTextSprite('Tree 10%');
      p.labelSprite.position.set(p.x, 2.5, p.z);
      scene.add(p.labelSprite);

      updateUI();
      showMsg('🌱 বীজ বোনা হয়েছে! এবার পানি দিন।');
    } else {
      showMsg('⚠️ এই প্লটে ইতিমধ্যে গাছ আছে!');
    }
  } else if (selectedTool === 'water') {
    if (p.hasPlant && p.growth < 100 && water > 0) {
      water--;
      p.growth = Math.min(100, p.growth + 35);
      updateTreeVisual(p);
      updateUI();
      showMsg(`💧 পানি দিয়েছেন! গাছ ${p.growth}% হয়েছে।`);
    } else {
      showMsg('⚠️ গাছে পানি দেওয়ার প্রয়োজন নেই বা পানি শেষ!');
    }
  } else if (selectedTool === 'harvest') {
    if (p.hasPlant && p.growth >= 100) {
      fruits += 2;
      p.growth = 40;
      updateTreeVisual(p);
      updateUI();
      showMsg('🧺 ২টি ফল তুলেছেন! Store-এ বিক্রি করুন।');
    } else {
      showMsg('⏳ গাছ এখনো ১০০% বড় হয়নি!');
    }
  }
}

// ১৩. অ্যানিমেশন ও ক্যামেরা লুপ
let walkCycle = 0;
function animate() {
  requestAnimationFrame(animate);
  // আকাশে সাদা মেঘ ভেসে বেড়ানো
  clouds.forEach(c => {
    c.position.x += 0.025;
    if (c.position.x > 100) c.position.x = -100;
  });
   
      const delta = clock.getDelta();
  if (mixer) mixer.update(delta);
      if (humanModel && currentGender === 'boy' && humanModel.userData.bones) {
    const b = humanModel.userData.bones;
    const t = Date.now() * 0.01;
    const isMovingNow = (joyX !== 0 || joyZ !== 0 || isSprinting);

    if (!isGrounded) {
      // লাফানোর সময় পা পেছনের দিকে বাঁকা এবং দুই হাত কনুইসহ ওপরে উঁচু
      if (b.lThigh) b.lThigh.rotation.x = 0.65;
      if (b.rThigh) b.rThigh.rotation.x = 0.95;
      if (b.lCalf) b.lCalf.rotation.x = -1.35;
      if (b.rCalf) b.rCalf.rotation.x = -1.65;
      if (b.spine) b.spine.rotation.x = 0.2;
      if (b.lArm) { b.lArm.rotation.x = -1.85; b.lArm.rotation.z = 0.45; }
      if (b.rArm) { b.rArm.rotation.x = -1.85; b.rArm.rotation.z = -0.45; }
      if (b.lForeArm) b.lForeArm.rotation.x = -0.85;
      if (b.rForeArm) b.rForeArm.rotation.x = -0.85;
    } else if (stance === 'prone') {
      // উপুড় হয়ে শুয়ে কনুইয়ে ভর দিয়ে দুই হাত সামনের দিকে বাঁকা করা
      const crawl = isMovingNow ? Math.sin(t) * 0.2 : 0;
      if (b.head) b.head.rotation.x = -0.65;
      if (b.spine) b.spine.rotation.x = -0.25;
      if (b.lArm) { b.lArm.rotation.x = -1.35 + crawl; b.lArm.rotation.z = 0.35; }
      if (b.rArm) { b.rArm.rotation.x = -1.35 - crawl; b.rArm.rotation.z = -0.35; }
      if (b.lForeArm) { b.lForeArm.rotation.x = -1.35; b.lForeArm.rotation.z = -0.45; }
      if (b.rForeArm) { b.rForeArm.rotation.x = -1.35; b.rForeArm.rotation.z = 0.45; }
      if (b.lThigh) { b.lThigh.rotation.x = 0; b.lThigh.rotation.z = 0; }
      if (b.rThigh) { b.rThigh.rotation.x = 0; b.rThigh.rotation.z = 0; }
      if (b.lCalf) b.lCalf.rotation.x = 0;
      if (b.rCalf) b.rCalf.rotation.x = 0;
    } else if (stance === 'crouch') {
      // কোমর আরও নিচু করে ও হাঁটু ভাঁজ করে বসা
      const step = isMovingNow ? Math.sin(t) * 0.18 : 0;
      if (b.lThigh) b.lThigh.rotation.x = -1.45 + step;
      if (b.rThigh) b.rThigh.rotation.x = -1.45 - step;
      if (b.lCalf) b.lCalf.rotation.x = -1.85;
      if (b.rCalf) b.rCalf.rotation.x = -1.85;
      if (b.spine) b.spine.rotation.x = 0.42;
      if (b.lArm) { b.lArm.rotation.x = -0.65; b.lArm.rotation.z = 0.2; }
      if (b.rArm) { b.rArm.rotation.x = -0.65; b.rArm.rotation.z = -0.2; }
      if (b.lForeArm) b.lForeArm.rotation.x = -0.75;
      if (b.rForeArm) b.rForeArm.rotation.x = -0.75;
    }
  } 

  const moveX = isSprinting ? 0 : joyX;
  const moveZ = isSprinting ? -1 : joyZ;
  const isMoving = (moveX !== 0 || moveZ !== 0);

     if (humanModel) {
    const baseY = humanModel.userData.baseY || 0;
    if (mixer) mixer.timeScale = 1.0;

    if (currentGender === 'girl') {
      humanModel.position.y = baseY;
      humanModel.rotation.x = 0;
      humanModel.rotation.z = 0;
          } else {
      const s = humanModel.scale.x;
      humanModel.scale.y = s;
      if (stance === 'prone') {
        humanModel.position.y = 0.24;
        humanModel.rotation.x = Math.PI / 2;
      } else if (stance === 'crouch') {
        humanModel.position.y = baseY - 0.72; // কোমর আরও নিচু করে বসা
        humanModel.rotation.x = 0.18;
      } else {
        humanModel.position.y = baseY;
        humanModel.rotation.x = 0;
      }
      humanModel.rotation.z = 0;
      // বসা, শোয়া বা লাফানোর সময় Idle অ্যানিমেশনের বাড়তি হাত-পা নড়াচড়া বন্ধ রাখা
      if (mixer) {
        mixer.timeScale = (!isGrounded || stance === 'crouch' || stance === 'prone') ? 0 : 1.0;
      }
    }

    if (!isGrounded) {
      playAnim('jump');
    } else if (stance === 'prone') {
      playAnim('prone');
    } else if (stance === 'crouch') {
      playAnim('crouch');
    } else if (isMoving) {
      playAnim(isSprinting ? 'run' : 'walk');
    } else {
      playAnim('idle');
    }
  }   

  if (isMoving) {
    const angle = Math.atan2(moveX, moveZ) + camYaw;
    const speed = isSprinting ? 0.32 : (stance === 'stand' ? 0.16 : 0.08);
    player.position.x += Math.sin(angle) * speed;
    player.position.z += Math.cos(angle) * speed;
    player.rotation.y = angle;
  }

  // পুরো মাঠের চারপাশে অদৃশ্য বেড়া (Invisible Boundary)
  player.position.x = Math.max(-40, Math.min(40, player.position.x));
  player.position.z = Math.max(-95, Math.min(90, player.position.z));

  // জাম্প গ্র্যাভিটি
  player.position.y += velocityY;
  if (player.position.y > 0) {
    velocityY -= 0.015;
  } else {
    player.position.y = 0;
    velocityY = 0;
    isGrounded = true;
  }

  // থার্ড-পারসন অরবিট ক্যামেরা (যেকোনো দিকে ঘোরানো যাবে)
  const camDist = 3.2;
  camera.position.x = player.position.x + Math.sin(camYaw) * camDist * Math.cos(camPitch);
  camera.position.z = player.position.z + Math.cos(camYaw) * camDist * Math.cos(camPitch);
  camera.position.y = player.position.y + 2 + Math.sin(camPitch) * camDist;
  camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);

  renderer.render(scene, camera);
}

function fixLandscapeSize() {
  const isPortrait = window.innerHeight > window.innerWidth;
  const w = isPortrait ? window.innerHeight : window.innerWidth;
  const h = isPortrait ? window.innerWidth : window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener('resize', fixLandscapeSize);
fixLandscapeSize();

animate();
