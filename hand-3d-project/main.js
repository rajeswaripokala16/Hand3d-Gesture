import * as THREE from 'three';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

const status = document.getElementById('status');
const videoElement = document.getElementById('webcam');

// 1. THREE.JS SCENE SETUP
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.IcosahedronGeometry(1, 4);
const material = new THREE.MeshPhongMaterial({ color: 0x00f2ff, wireframe: true });
const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

const light = new THREE.PointLight(0xffffff, 2, 100);
light.position.set(5, 5, 5);
scene.add(light);
camera.position.z = 5;

// 2. HAND TRACKING LOGIC
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults((results) => {
  status.innerText = "System: Active";
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    
    // Landmark 8 (Index Tip) and 4 (Thumb Tip)
    const index = landmarks[8];
    const thumb = landmarks[4];

    // Position mapping
    const targetX = (0.5 - index.x) * 10;
    const targetY = (0.5 - index.y) * 8;

    // PINCH GESTURE: Detect if distance is < 0.05
    const distance = Math.hypot(index.x - thumb.x, index.y - thumb.y);
    
    if (distance < 0.05) {
      sphere.position.x = targetX;
      sphere.position.y = targetY;
      sphere.material.color.setHex(0xff0088); // Pink when grabbed
    } else {
      sphere.material.color.setHex(0x00f2ff); // Blue when released
    }
  }
});

const cam = new Camera(videoElement, {
  onFrame: async () => { await hands.send({ image: videoElement }); },
  width: 640, height: 480
});
cam.start();

// 3. ANIMATION LOOP
function animate() {
  requestAnimationFrame(animate);
  sphere.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();