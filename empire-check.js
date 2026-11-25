
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"
  }
}


const debugBox = document.getElementById("debug");
window.addEventListener("error", e => {
  debugBox.textContent += "ERROR: " + e.message + "\\n";
});
window.addEventListener("unhandledrejection", e => {
  debugBox.textContent += "PROMISE: " + e.reason + "\\n";
});


import * as EmpireSystems from "./systems/index.js";
window.EmpireSystems = EmpireSystems;

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
import { createBuilding } from "./scripts/buildings.js";
import { createTestCar } from "./scripts/test-car.js";
import { EmpireMultiplayer } from "./scripts/multiplayer.js";
import { addIranLand } from "../iran/scripts/map/iran-land.js";
import { addProvinceBorders } from "../iran/scripts/map/province-borders.js";
import { addIranCityCenters } from "../iran/scripts/map/city-centers.js";
import { addOfficialCities } from "../iran/scripts/map/official-cities.js";
import { addCityWorld } from "../iran/scripts/map/city-world.js";
import { addIranRoads } from "../iran/scripts/map/roads.js";

const scene=new THREE.Scene();
const testCar = createTestCar(THREE, scene);

let isDriving = false;

document.getElementById("enterCar").addEventListener("click", () => {
  if (!isDriving) {
    if (player.position.distanceTo(testCar.position) > 6) {
      alert("به خودرو نزدیک شو.");
      return;
    }
    isDriving = true;
    player.visible = false;
    document.getElementById("enterCar").textContent = "پیاده شدن";
  } else {
    isDriving = false;
    player.visible = true;
    player.position.set(testCar.position.x + 2.5, 0, testCar.position.z);
    document.getElementById("enterCar").textContent = "سوار خودرو";
  }
});

Promise.all([
  addIranLand(scene),
  addProvinceBorders(scene),
  addIranCityCenters(scene),
  addOfficialCities(scene),
  addCityWorld(scene),
  addIranRoads(scene)
]).catch(error => console.error("خطای بارگذاری نقشه ایران:", error));
scene.background=new THREE.Color(0x9fc9e8);

const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,1000);
camera.position.set(0,8,35);
camera.lookAt(0,4,-25);

const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x777777,2));

const sun=new THREE.DirectionalLight(0xffffff,2);
sun.position.set(10,30,10);
scene.add(sun);

const ground=new THREE.Mesh(
new THREE.PlaneGeometry(300,300),
new THREE.MeshStandardMaterial({color:0x777d72})
);
ground.rotation.x=-Math.PI/2;
scene.add(ground);

const road=new THREE.Mesh(
new THREE.PlaneGeometry(18,300),
new THREE.MeshStandardMaterial({color:0x30343a})
);
road.rotation.x=-Math.PI/2;
road.position.y=.03;

scene.add(road);

// خیابان عرضی
const crossRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 18),
  new THREE.MeshStandardMaterial({color:0x30343a})
);
crossRoad.rotation.x = -Math.PI / 2;
crossRoad.position.set(0, 0.035, 35);


scene.add(crossRoad);



// خط‌کشی خیابان‌های فرعی
for (const x of [-65, 65]) {
  for (let z = -135; z < 80; z += 12) {
    const mark = new THREE.Mesh(
      new THREE.PlaneGeometry(0.25, 5),
      new THREE.MeshBasicMaterial({color: 0xffffff})
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(x, 0.07, z);
    scene.add(mark);
  }
}
for (let x = -80; x < 90; x += 12) {
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 0.25),
    new THREE.MeshBasicMaterial({color: 0xffffff})
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(x, 0.07, -95);
  scene.add(mark);
}

// خیابان فرعی سوم
const sideRoad3 = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 220),
  new THREE.MeshStandardMaterial({color:0x30343a})
);
sideRoad3.rotation.x = -Math.PI / 2;
sideRoad3.position.set(-65, 0.04, -35);
scene.add(sideRoad3);

// خیابان فرعی چهارم
const sideRoad4 = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 18),
  new THREE.MeshStandardMaterial({color:0x30343a})
);
sideRoad4.rotation.x = -Math.PI / 2;
sideRoad4.position.set(0, 0.04, -95);
scene.add(sideRoad4);

// خیابان فرعی دوم
const sideRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 220),
  new THREE.MeshStandardMaterial({color: 0x30343a})
);
sideRoad.rotation.x = -Math.PI / 2;
sideRoad.position.set(65, 0.04, -35);
scene.add(sideRoad);



// پیاده‌روهای خیابان اصلی
for (const x of [-11, 11]) {
  const sidewalk = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 300),
    new THREE.MeshStandardMaterial({color: 0x999999})
  );
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(x, 0.045, 0);
  scene.add(sidewalk);
}


// پیاده‌روهای خیابان عرضی
for (const z of [24, 46]) {
  const sidewalk = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 4),
    new THREE.MeshStandardMaterial({color: 0x999999})
  );
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(0, 0.05, z);
  scene.add(sidewalk);
}

// خط‌کشی خیابان عرضی
for (let x = -80; x < 90; x += 12) {
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 0.25),
    new THREE.MeshBasicMaterial({color: 0xffffff})
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(x, 0.065, 35);
  scene.add(mark);
}



for(let z=-140;z<150;z+=12){
const line=new THREE.Mesh(
new THREE.PlaneGeometry(.25,5),
new THREE.MeshBasicMaterial({color:0xffffff})
);
line.rotation.x=-Math.PI/2;
line.position.set(0,.06,z);
scene.add(line);
}

for (const x of [-24, 24, -42, 42]) {
  for (let z = -120; z < 140; z += 18) {
    if (Math.abs(z + 45) < 25 || Math.abs(z - 35) < 16) continue;
    const floors = 3 + Math.floor(Math.random() * 6);
    createBuilding(scene, x, z, 12, 12, floors);
  }
}

// میدان آزادی
const square=new THREE.Mesh(
new THREE.CylinderGeometry(18,18,.5,64),
new THREE.MeshStandardMaterial({color:0xb9b2a5})
);
square.position.set(0,.1,-45);
scene.add(square);


// چراغ‌های خیابانی تهران
for (const z of [-125, -85, -5, 75, 115]) {
  for (const x of [-13, 13]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 6, 8),
      new THREE.MeshStandardMaterial({color: 0x444444})
    );
    pole.position.set(x, 3, z);
    scene.add(pole);

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfff0bb,
        emissive: 0xffd477,
        emissiveIntensity: 0.7
      })
    );
    lamp.position.set(x, 6.1, z);
    scene.add(lamp);
  }
}



// نوارهای چمن کنار خیابان
for (const x of [-18, 18]) {
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 220),
    new THREE.MeshStandardMaterial({color: 0x397b35})
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(x, 0.055, -35);
  scene.add(grass);
}


// نیمکت‌های کنار فضای سبز
for (const z of [-90, -20, 55, 110]) {
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.25, 0.8),
    new THREE.MeshStandardMaterial({color: 0x8b542e})
  );
  seat.position.set(20, 0.8, z);
  scene.add(seat);

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(3, 1, 0.2),
    new THREE.MeshStandardMaterial({color: 0x8b542e})
  );
  back.position.set(20, 1.3, z - 0.3);
  scene.add(back);
}


// سطل‌های زباله شهری
for (const z of [-90, -20, 55, 110]) {
  const bin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.5, 1.2, 12),
    new THREE.MeshStandardMaterial({color: 0x28734a})
  );
  bin.position.set(23, 0.6, z);
  scene.add(bin);
}



// نوشته روی تابلوی خیابان آزادی
const signCanvas = document.createElement("canvas");
signCanvas.width = 512;
signCanvas.height = 128;
const ctx = signCanvas.getContext("2d");
ctx.fillStyle = "#087c55";
ctx.fillRect(0, 0, 512, 128);
ctx.fillStyle = "white";
ctx.font = "bold 58px sans-serif";
ctx.textAlign = "center";
ctx.fillText("خیابان آزادی", 256, 82);
const signTexture = new THREE.CanvasTexture(signCanvas);
const signText = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 0.95),
  new THREE.MeshBasicMaterial({map: signTexture})
);
signText.position.set(-14, 5, -59.9);
scene.add(signText);

// تابلوهای راهنمای خیابان
const sign = new THREE.Mesh(
  new THREE.BoxGeometry(4, 1.2, 0.15),
  new THREE.MeshStandardMaterial({color: 0x087c55})
);
sign.position.set(-14, 5, -60);
scene.add(sign);

const signPole = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.08, 5, 8),
  new THREE.MeshStandardMaterial({color: 0x555555})
);
signPole.position.set(-14, 2.5, -60);
scene.add(signPole);

// درخت‌های کنار خیابان
for (const z of [-115, -75, -15, 65, 105]) {
  for (const x of [-16, 16]) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 2.5, 8),
      new THREE.MeshStandardMaterial({color: 0x79502b})
    );
    trunk.position.set(x, 1.25, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 12, 10),
      new THREE.MeshStandardMaterial({color: 0x286b38})
    );
    leaves.position.set(x, 3.3, z);
    scene.add(leaves);
  }
}


// محوطه میدان آزادی
const azadiSquare = new THREE.Mesh(
  new THREE.CircleGeometry(32, 48),
  new THREE.MeshStandardMaterial({color: 0xb7b2a5})
);
azadiSquare.rotation.x = -Math.PI / 2;
azadiSquare.position.set(0, 0.025, -45);
scene.add(azadiSquare);

// فضای سبز اطراف میدان
for (const x of [-24, 24]) {
  const park = new THREE.Mesh(
    new THREE.CircleGeometry(9, 24),
    new THREE.MeshStandardMaterial({color: 0x397b35})
  );
  park.rotation.x = -Math.PI / 2;
  park.position.set(x, 0.04, -45);
  scene.add(park);
}


// مسیرهای اتصال میدان آزادی
for (const x of [-22, 22]) {
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 65),
    new THREE.MeshStandardMaterial({color: 0x55585b})
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(x, 0.035, -90);
  scene.add(path);
}

// مسیر ورودی جنوبی میدان
const southPath = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 12),
  new THREE.MeshStandardMaterial({color: 0x55585b})
);
southPath.rotation.x = -Math.PI / 2;
southPath.position.set(0, 0.035, 0);
scene.add(southPath);


// درخت‌کاری اطراف میدان آزادی
for (let i = 0; i < 16; i++) {
  const angle = (i / 16) * Math.PI * 2;
  const x = Math.cos(angle) * 27;
  const z = -45 + Math.sin(angle) * 27;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.35, 2, 8),
    new THREE.MeshStandardMaterial({color: 0x79502b})
  );
  trunk.position.set(x, 1, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 10, 8),
    new THREE.MeshStandardMaterial({color: 0x286b38})
  );
  leaves.position.set(x, 2.8, z);
  scene.add(leaves);
}


// چراغ‌های تزئینی میدان آزادی
for (let i = 0; i < 12; i++) {
  const angle = (i / 12) * Math.PI * 2;
  const x = Math.cos(angle) * 34;
  const z = -45 + Math.sin(angle) * 34;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 5, 8),
    new THREE.MeshStandardMaterial({color: 0x444444})
  );
  pole.position.set(x, 2.5, z);
  scene.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfff0bb,
      emissive: 0xffd477,
      emissiveIntensity: 0.8
    })
  );
  lamp.position.set(x, 5.1, z);
  scene.add(lamp);
}


// جدول سنگی اطراف میدان آزادی
const borderRing = new THREE.Mesh(
  new THREE.RingGeometry(31, 32, 64),
  new THREE.MeshStandardMaterial({color: 0x777777, side: THREE.DoubleSide})
);
borderRing.rotation.x = -Math.PI / 2;
borderRing.position.set(0, 0.06, -45);
scene.add(borderRing);


// خط‌کشی عابر پیاده میدان آزادی
for (let i = 0; i < 8; i++) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 7),
    new THREE.MeshBasicMaterial({color: 0xffffff})
  );
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(-6 + i * 1.8, 0.075, -7);
  scene.add(stripe);
}


// ایستگاه اتوبوس تهران
const busStop = new THREE.Group();

const shelter = new THREE.Mesh(
  new THREE.BoxGeometry(5, 2.5, 1.8),
  new THREE.MeshStandardMaterial({color: 0x6b8790, transparent: true, opacity: 0.65})
);
shelter.position.y = 1.5;
busStop.add(shelter);

const roof = new THREE.Mesh(
  new THREE.BoxGeometry(5.5, 0.25, 2),
  new THREE.MeshStandardMaterial({color: 0x176b58})
);
roof.position.y = 2.9;
busStop.add(roof);

busStop.position.set(15, 0, 55);
scene.add(busStop);


// ایستگاه تاکسی تهران
const taxiStop = new THREE.Group();

const taxiSign = new THREE.Mesh(
  new THREE.BoxGeometry(3.5, 1.2, 0.2),
  new THREE.MeshStandardMaterial({color: 0xffd21f})
);
taxiSign.position.y = 3;
taxiStop.add(taxiSign);

const taxiPole = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.1, 3, 8),
  new THREE.MeshStandardMaterial({color: 0x555555})
);
taxiPole.position.y = 1.5;
taxiStop.add(taxiPole);

taxiStop.position.set(-15, 0, 55);
scene.add(taxiStop);

// برج آزادی - مدل قوسی با دهانه باز
const tower = new THREE.Group();
const stone = new THREE.MeshStandardMaterial({
  color: 0xe5dfcf,
  roughness: 0.8
});

// ساخت پایه‌های پهن و شیب‌دار
function makePillar(points) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 3,
    bevelEnabled: true,
    bevelSegments: 6,
    steps: 1,
    bevelSize: 0.22,
    bevelThickness: 0.22
  });

  const mesh = new THREE.Mesh(geometry, stone);
  mesh.position.z = -1.5;
  tower.add(mesh);
}

// پایه چپ و راست؛ وسط برج باز می‌ماند
makePillar([
  [-5, 0], [-2.8, 0], [-1.2, 8.5],
  [-2.5, 10], [-3.8, 8.5]
]);

makePillar([
  [5, 0], [2.8, 0], [1.2, 8.5],
  [2.5, 10], [3.8, 8.5]
]);

// قوس بالایی
const archCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.8, 8.5, 0),
  new THREE.Vector3(-3.2, 10.8, 0),
  new THREE.Vector3(-2.0, 12.8, 0),
  new THREE.Vector3(-0.8, 13.5, 0),
  new THREE.Vector3(0.8, 13.5, 0),
  new THREE.Vector3(2.0, 12.8, 0),
  new THREE.Vector3(3.2, 10.8, 0),
  new THREE.Vector3(3.8, 8.5, 0)
]);

const arch = new THREE.Mesh(
  new THREE.TubeGeometry(archCurve, 48, 0.9, 12, false),
  stone
);
tower.add(arch);

// سکوی زیر برج
const platform = new THREE.Mesh(
  new THREE.BoxGeometry(12, 0.8, 7),
  stone
);
platform.position.y = 0.4;
tower.add(platform);

tower.position.set(0,0,-45);
scene.add(tower);


// شخصیت انسانی امپراتوری ایران
const player = new THREE.Group();
player.position.set(0, 0, 15);
scene.add(player);

const characterLoader = new GLTFLoader();
let playerMixer = null;
const playerActions = {};
let currentPlayerAction = null;

function playPlayerAnimation(name) {
  const next = playerActions[name];
  if (!next || currentPlayerAction === next) return;
  if (currentPlayerAction) currentPlayerAction.fadeOut(0.2);
  next.reset().fadeIn(0.2).play();
  currentPlayerAction = next;
}

characterLoader.load(
  "../../assets/characters/player.glb",
  (gltf) => {
    const model = gltf.scene;
    model.scale.setScalar(3);
    player.add(model);

    playerMixer = new THREE.AnimationMixer(model);

    for (const clip of gltf.animations) {
      playerActions[clip.name] = playerMixer.clipAction(clip);
    }

    playPlayerAnimation("Idle");
    console.log("Human character loaded successfully");
  },
  undefined,
  (error) => console.error("Character loading failed:", error)
);




// جوی‌استیک آزاد و کنترل دوربین
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
let joyX = 0, joyY = 0;
let joyPointer = null;
let lookPointer = null;
let lastLookX = 0, lastLookY = 0;
let cameraYaw = 0, cameraPitch = 0.12;

joystick.addEventListener("pointerdown", e => {
  e.preventDefault();
  joyPointer = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  updateJoystick(e);
});
joystick.addEventListener("pointermove", e => {
  if (e.pointerId === joyPointer) updateJoystick(e);
});
function updateJoystick(e) {
  const r = joystick.getBoundingClientRect();
  let x = e.clientX - (r.left + r.width/2);
  let y = e.clientY - (r.top + r.height/2);
  const max = 43, d = Math.hypot(x,y);
  if (d > max) { x *= max/d; y *= max/d; }
  joyX = x/max; joyY = y/max;
  stick.style.left = (r.width/2 - 29 + x) + "px";
  stick.style.top = (r.height/2 - 29 + y) + "px";
}
function stopJoystick(e) {
  if (e.pointerId !== joyPointer) return;
  joyPointer = null; joyX = 0; joyY = 0;
  stick.style.left = "41px"; stick.style.top = "41px";
}
joystick.addEventListener("pointerup", stopJoystick);
joystick.addEventListener("pointercancel", stopJoystick);

renderer.domElement.addEventListener("pointerdown", e => {
  if (e.clientX > innerWidth * 0.45) {
    lookPointer = e.pointerId;
    lastLookX = e.clientX; lastLookY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  }
});
renderer.domElement.addEventListener("pointermove", e => {
  if (e.pointerId !== lookPointer) return;
  cameraYaw -= (e.clientX-lastLookX)*0.006;
  cameraPitch += (e.clientY-lastLookY)*0.004;
  cameraPitch = Math.max(-0.35, Math.min(0.8,cameraPitch));
  lastLookX = e.clientX; lastLookY = e.clientY;
});
function stopLook(e) {
  if (e.pointerId === lookPointer) lookPointer = null;
}
renderer.domElement.addEventListener("pointerup",stopLook);
renderer.domElement.addEventListener("pointercancel",stopLook);
let carSpeed = 0;

function animate(){
requestAnimationFrame(animate);
const speed = 0.13;
if (isDriving) {
  testCar.rotation.y -= joyX * 0.035;
  if (joyY > 0.08) {
    carSpeed = Math.min(carSpeed + 0.003, 0.45);
  } else if (joyY < -0.08) {
    carSpeed = Math.max(carSpeed - 0.006, -0.18);
  } else {
    carSpeed *= 0.96;
  }
  testCar.position.x += Math.sin(testCar.rotation.y) * carSpeed;
  testCar.position.z += Math.cos(testCar.rotation.y) * carSpeed;
  player.position.copy(testCar.position);
} else {
  player.position.x += (joyX*Math.cos(cameraYaw) + joyY*Math.sin(cameraYaw))*speed;
  player.position.z += (joyY*Math.cos(cameraYaw) - joyX*Math.sin(cameraYaw))*speed;
}
const movementAmount = Math.hypot(joyX, joyY);
if (movementAmount < 0.12) {
  playPlayerAnimation("Idle");
} else if (movementAmount > 0.75) {
  playPlayerAnimation("Run");
} else {
  playPlayerAnimation("Walk");
}
if (playerMixer) playerMixer.update(1/60);

camera.position.set(
 player.position.x + Math.sin(cameraYaw)*12,
 player.position.y + 7 + cameraPitch*5,
 player.position.z + Math.cos(cameraYaw)*12
);
camera.lookAt(player.position.x, player.position.y+1.4, player.position.z);

const oldMoveSpeed = 0.16;




renderer.render(scene,camera);
}
animate();

addEventListener("resize",()=>{
camera.aspect=innerWidth/innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(innerWidth,innerHeight);
});


fetch("./menu.html").then(r => r.text()).then(html => { document.getElementById("empire-menu-container").innerHTML = html; });
function toggleEmpireMenu() {
 const menu = document.getElementById("empire-options");
 if (menu) menu.style.display = menu.style.display === "none" ? "block" : "none";
}
function showEmpireFeature(name) {
 const message = document.getElementById("empire-message");
 if (message) message.textContent = "بخش انتخاب‌شده: " + name;
}
