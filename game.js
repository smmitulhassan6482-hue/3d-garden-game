// ১. সিন, ক্যামেরা ও রেন্ডারার
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6bb5ff);
scene.fog = new THREE.Fog(0x6bb5ff, 35, 110);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ২. আলো
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
sunLight.position.set(25, 40, 20);
sunLight.castShadow = true;
scene.add(sunLight);

// ৩. সবুজ মাঠ
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(140, 140),
  new THREE.MeshLambertMaterial({ color: 0x3b8c3e })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ৪. বাগানের কাঠের বেড়া (Wooden Fence) ও বাগানবাড়ি (Garden House)
const fenceMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
function createFence(x, z, w, d) {
  const f = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), fenceMat);
  f.position.set(x, 0.7, z);
  f.castShadow = true;
  scene.add(f);
}
// বাগানের চারপাশের সীমানা বেড়া (সামনে গেট খোলা)
createFence(0, -14, 24, 0.4);   // পেছনের বেড়া
createFence(-12, 0, 0.4, 28);   // বাম পাশের বেড়া
createFence(12, 0, 0.4, 28);    // ডান পাশের বেড়া
createFence(-7.5, 14, 9, 0.4);  // সামনের বাম অংশ
createFence(7.5, 14, 9, 0.4);   // সামনের ডান অংশ

// বাগানবাড়ি (Garden House)
const house = new THREE.Group();
const wall = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 4), new THREE.MeshLambertMaterial({ color: 0xd9cbb8 }));
wall.position.y = 1.75;
const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.2, 4), new THREE.MeshLambertMaterial({ color: 0x8b261d }));
roof.position.y = 4.5;
roof.rotation.y = Math.PI / 4;
house.add(wall, roof);
house.position.set(0, 0, -10.5);
scene.add(house);

// ৫. বাগানের ভেতরে ৬টি বড় মাটির প্লট (ভিডিওর মতো ২ সারিতে ৩টি করে)
const plots = [];
const plotMat = new THREE.MeshLambertMaterial({ color: 0x6e472b });
const borderMat = new THREE.MeshLambertMaterial({ color: 0x3e2716 });

for (let i = 0; i < 6; i++) {
  const col = i % 2;       // ২ কলাম (বাম ও ডান)
  const row = Math.floor(i / 2); // ৩ সারি
  const px = col === 0 ? -5.5 : 5.5;
  const pz = -4 + row * 6.5;

  const plotGroup = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.25, 4.8), plotMat);
  soil.position.y = 0.12;
  soil.receiveShadow = true;
  plotGroup.add(soil);

  plotGroup.position.set(px, 0, pz);
  scene.add(plotGroup);

  plots.push({
    id: i,
    x: px,
    z: pz,
    hasPlant: false,
    type: 'coconut',
    growth: 0,      // 0 থেকে 100%
    watered: false,
    treeMesh: null,
    labelSprite: null
  });
}

// ৬. বাগানের বাইরে সারিবদ্ধ ৩টি বাজারের দোকান (Seed, Tool, Sell Shop)
function createStall(x, z, color) {
  const stall = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.3, 2.5), new THREE.MeshLambertMaterial({ color: 0x475569 }));
  base.position.y = 0.65;
  const top = new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 3), new THREE.MeshLambertMaterial({ color: color }));
  top.position.y = 3.2;
  stall.add(base, top);
  stall.position.set(x, 0, z);
  scene.add(stall);
}
createStall(-18, -8, 0x0ea5e9);  // Seed Shop
createStall(-18, 0, 0x22c55e);   // Tool Shop
createStall(-18, 8, 0xeab308);   // Sell Shop

// ৭. প্লেয়ার ক্যারেক্টার (হাত, পা, জামা ও চুলসহ)
const player = new THREE.Group();
const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.45), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
torso.position.y = 1.25;
const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshLambertMaterial({ color: 0xfdba74 }));
head.position.y = 2.15;
const hair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.6), new THREE.MeshLambertMaterial({ color: 0x3b82f6 }));
hair.position.y = 2.45;
const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), new THREE.MeshLambertMaterial({ color: 0x334155 }));
leftLeg.position.set(-0.22, 0.35, 0);
const rightLeg = leftLeg.clone();
rightLeg.position.x = 0.22;

player.add(torso, head, hair, leftLeg, rightLeg);
player.position.set(0, 0, 12);
scene.add(player);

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

document.getElementById('btn-plant').addEventListener('click', () => {
  const p = getNearestPlot();
  if (!p) {
    showMsg('⚠️ যেকোনো একটি মাটির প্লটের কাছে যান!');
    return;
  }
  if (!p.hasPlant) {
    if (seeds <= 0) {
      showMsg('❌ বীজ শেষ! Store থেকে বীজ কিনুন।');
      return;
    }
    seeds--;
    p.hasPlant = true;
    p.growth = 10;

    // থ্রিডি গাছ তৈরি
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
  } else if (p.growth < 100) {
    if (water <= 0) {
      showMsg('❌ পানি শেষ! Store থেকে পানি কিনুন।');
      return;
    }
    water--;
    p.growth = Math.min(100, p.growth + 30);
    updateTreeVisual(p);
    updateUI();
    showMsg(`💧 পানি দেওয়া হয়েছে! গাছ ${p.growth}% বড় হয়েছে।`);
  } else {
    showMsg('🍎 গাছ ১০০% বড় হয়েছে! Harvest বাটনে চাপুন।');
  }
});

document.getElementById('btn-harvest').addEventListener('click', () => {
  const p = getNearestPlot();
  if (!p || !p.hasPlant) {
    showMsg('⚠️ এই প্লটে কোনো গাছ নেই!');
    return;
  }
  if (p.growth < 100) {
    showMsg(`⏳ গাছ এখনো ${p.growth}% হয়েছে, ১০০% হলে ফল তুলতে পারবেন!`);
    return;
  }
  fruits += 2;
  p.growth = 40; // ফল তোলার পর গাছ আবার বাড়বে
  updateTreeVisual(p);
  updateUI();
  showMsg('🧺 ২টি ফল তুলেছেন! Store-এ গিয়ে বিক্রি করুন।');
});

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

// ১১. জাম্প বাটন
document.getElementById('btn-jump').addEventListener('click', () => {
  if (isGrounded) {
    velocityY = 0.25;
    isGrounded = false;
  }
});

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
  const deltaX = t.clientX - lastTouchX;
  const deltaY = t.clientY - lastTouchY;
  lastTouchX = t.clientX;
  lastTouchY = t.clientY;

  camYaw -= deltaX * 0.008;
  camPitch = Math.max(0.15, Math.min(1.2, camPitch + deltaY * 0.006));
});
// ক্যারেক্টারের হাত যোগ করা (হাত নাড়ানোর জন্য)
const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.85, 0.25), new THREE.MeshLambertMaterial({ color: 0xfdba74 }));
leftArm.position.set(-0.55, 1.35, 0);
const rightArm = leftArm.clone();
rightArm.position.x = 0.55;
player.add(leftArm, rightArm);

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

    // বসা ও শোয়ার উচ্চতা ও ভঙ্গি পরিবর্তন
  if (stance === 'crouch') {
    torso.position.y = 0.85;
    head.position.y = 1.65;
    hair.position.y = 1.95;
    player.rotation.x = 0;
  } else if (stance === 'prone') {
    player.rotation.x = -Math.PI / 2;
    player.position.y = 0.35;
  } else {
    torso.position.y = 1.25;
    head.position.y = 2.15;
    hair.position.y = 2.45;
    player.rotation.x = 0;
  }

  // হাত নাড়ানোর অ্যানিমেশন (৫ নম্বর বাটন চাপলে)
  if (armWaveTimer > 0) {
    armWaveTimer--;
    rightArm.rotation.x = Math.sin(armWaveTimer * 0.6) * 1.8 - 1.5;
  } else {
    rightArm.rotation.x = 0;
  }

  // ক্যামেরার দিক অনুযায়ী ক্যারেক্টার নড়াচড়া ও অটো-দৌড়ানো
  const moveX = isSprinting ? 0 : joyX;
  const moveZ = isSprinting ? -1 : joyZ;

  if (moveX !== 0 || moveZ !== 0) {
    const angle = Math.atan2(moveX, moveZ) + camYaw;
    const speed = isSprinting ? 0.28 : (stance === 'stand' ? 0.16 : 0.08);
    player.position.x += Math.sin(angle) * speed;
    player.position.z += Math.cos(angle) * speed;
    player.rotation.y = angle;

    walkCycle += isSprinting ? 0.4 : 0.25;
    leftLeg.rotation.x = Math.sin(walkCycle) * 0.6;
    rightLeg.rotation.x = -Math.sin(walkCycle) * 0.6;
  } else {
    leftLeg.rotation.x = 0;
    rightLeg.rotation.x = 0;
  }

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
  const camDist = 10;
  camera.position.x = player.position.x + Math.sin(camYaw) * camDist * Math.cos(camPitch);
  camera.position.z = player.position.z + Math.cos(camYaw) * camDist * Math.cos(camPitch);
  camera.position.y = player.position.y + 2 + Math.sin(camPitch) * camDist;
  camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z);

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
