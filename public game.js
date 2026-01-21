// public/game.js
const socket = io();

// THREE.JS SETUP
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("game"),
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);

// LIGHT
const light = new THREE.PointLight(0x00ffff, 1.5);
light.position.set(5, 5, 5);
scene.add(light);

// FLOOR
const floorGeo = new THREE.PlaneGeometry(50, 50);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// PLAYER CAR
const carGeo = new THREE.BoxGeometry(1, 0.5, 2);
const carMat = new THREE.MeshStandardMaterial({ color: 0x00ffea });
const car = new THREE.Mesh(carGeo, carMat);
scene.add(car);

camera.position.set(0, 3, 6);
camera.lookAt(car.position);

let speed = 0;

// CONTROLS
window.addEventListener("keydown", (e) => {
  if (e.key === "w") speed = 0.15;
  if (e.key === "s") speed = -0.15;
});
window.addEventListener("keyup", () => speed = 0);

// MULTIPLAYER
let otherPlayers = {};

socket.on("newPlayer", (data) => {
  const otherCar = new THREE.Mesh(carGeo, carMat.clone());
  otherCar.material.color.set(0xff00ff);
  scene.add(otherCar);
  otherPlayers[data.id] = otherCar;
  });

socket.on("playerMoved", (data) => {
  if (otherPlayers[data.id]) {
    otherPlayers[data.id].position.x = data.x;
    otherPlayers[data.id].position.z = data.z;
  }
});

socket.on("playerDisconnected", (id) => {
  if (otherPlayers[id]) {
    scene.remove(otherPlayers[id]);
    delete otherPlayers[id];
  }
});

// CHAT
function sendMsg() {
  const input = document.getElementById("msg");
  if (input.value.trim() !== "") {
    socket.emit("chat", input.value);
    input.value = "";
  }
}

socket.on("chat", (msg) => {
  const div = document.createElement("div");
  div.innerText = msg;
  const div = document.createElement("div");
  div.innerText = msg;
  document.getElementById("messages").appendChild(div);
});

// GAME LOOP
function animate() {
  requestAnimationFrame(animate);

  car.position.z -= speed;

  socket.emit("move", {
    x: car.position.x,
    z: car.position.z
  });

  renderer.render(scene, camera);
}

animate();
  
  
  