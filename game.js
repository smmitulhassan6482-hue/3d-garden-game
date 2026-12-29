// ১. থ্রিডি সিন, ক্যামেরা ও রেন্ডারার সেটআপ
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // আকাশের রঙ
scene.fog = new THREE.Fog(0x87ceeb, 20, 80);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ২. আলো (Lighting)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(15, 25, 15);
dirLight.castShadow = true;
scene.add(dirLight);

// ৩. সবুজ মাঠ (Ground)
const groundGeo = new THREE.PlaneGeometry(80, 80);
const groundMat = new THREE.MeshLambertMaterial({ color: 0x4caf50 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ৪. ১০টি বাগানের প্লট তৈরি (১০ জন প্লেয়ারের জন্য)
const plots = [];
const plotGeo = new THREE.BoxGeometry(5, 0.2, 5);
const plotMat = new THREE.MeshLambertMaterial({ color: 0x795548 }); // মাটির রঙ

for (let i = 0; i < 10; i++) {
  const plot = new THREE.Mesh(plotGeo, plotMat);
  const row = Math.floor(i / 5);
  const col = i % 5;
  plot.position.set((col - 2) * 8, 0.1, (row === 0 ? -6 : 6));
  plot.receiveShadow = true;
  scene.add(plot);
  plots.push(plot);
}

// ৫. সীড শপ (দোকান)
const shopGeo = new THREE.BoxGeometry(4, 3, 3);
const shopMat = new THREE.MeshLambertMaterial({ color: 0xe91e63 });
const shop = new THREE.Mesh(shopGeo, shopMat);
shop.position.set(0, 1.5, -16);
shop.castShadow = true;
scene.add(shop);

// ৬. প্লেয়ার ক্যারেক্টার তৈরি
const player = new THREE.Group();

const bodyGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 16);
const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2196f3 });
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.position.y = 0.6;
body.castShadow = true;
player.add(body);

const headGeo = new THREE.SphereGeometry(0.35, 16, 16);
const headMat = new THREE.MeshLambertMaterial({ color: 0xffcc80 });
const head = new THREE.Mesh(headGeo, headMat);
head.position.y = 1.45;
head.castShadow = true;
player.add(head);

player.position.set(0, 0, 0);
scene.add(player);

// ৭. মোবাইল জয়স্টিক কন্ট্রোল
const joystickZone = document.getElementById('joystick-zone');
const joystickStick = document.getElementById('joystick-stick');
let moveX = 0;
let moveZ = 0;
let isDragging = false;

joystickZone.addEventListener('touchstart', (e) => {
  isDragging = true;
});

joystickZone.addEventListener('touchmove', (e) => {
  if (!isDragging) return;
  const touch = e.touches[0];
  const rect = joystickZone.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = touch.clientX - centerX;
  let dy = touch.clientY - centerY;
  const maxDist = 35;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > maxDist) {
    dx = (dx / dist) * maxDist;
    dy = (dy / dist) * maxDist;
  }

  joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;
  moveX = dx / maxDist;
  moveZ = dy / maxDist;
});

joystickZone.addEventListener('touchend', () => {
  isDragging = false;
  joystickStick.style.transform = `translate(0px, 0px)`;
  moveX = 0;
  moveZ = 0;
});

// ৮. গেম লুপ (Animation & Camera Follow)
const speed = 0.12;
function animate() {
  requestAnimationFrame(animate);

  if (moveX !== 0 || moveZ !== 0) {
    player.position.x += moveX * speed;
    player.position.z += moveZ * speed;
    // যেদিকে হাঁটবে সেদিকে মুখ ঘোরানো
    player.rotation.y = Math.atan2(moveX, moveZ);
  }

  // ক্যামেরা প্লেয়ারকে অনুসরণ করবে
  camera.position.set(player.position.x, player.position.y + 7, player.position.z + 9);
  camera.lookAt(player.position.x, player.position.y + 1, player.position.z);

  renderer.render(scene, camera);
}

// স্ক্রিন রিসাইজ হ্যান্ডেল
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

