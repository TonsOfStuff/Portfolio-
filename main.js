import * as THREE from 'three'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
const renderer = new THREE.WebGLRenderer()
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
renderer.setSize(window.innerWidth, window.innerHeight)
document.getElementById('threeJSScene').appendChild(renderer.domElement)

const galaxy = new THREE.Mesh(
  new THREE.PlaneGeometry(window.innerWidth, window.innerHeight),
  new THREE.ShaderMaterial({
    vertexShader: document.getElementById('vertexShader').textContent,
    fragmentShader: document.getElementById('fragmentShader').textContent,
    uniforms: {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uOffset: { value: new THREE.Vector2() }
    }
  })
)
scene.add(galaxy)
camera.position.z = 1

//3D Stars
const space = new THREE.Scene()
const flyCam = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000)

const starPos = []
for (let i = 0; i < 1000; i++) {
  starPos.push(THREE.MathUtils.randFloat(-500, 500), THREE.MathUtils.randFloat(-450, 400), THREE.MathUtils.randFloat(-550, 600));
}
const starGeo = new THREE.BufferGeometry()
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3))
space.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
  color: 0xcfd8ff, size: 1.5, sizeAttenuation: false
})))

//Camera path and movements
const path = new THREE.CatmullRomCurve3([ //The individual points and locations you can navigate to in the website
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(60, -50, -110),
  new THREE.Vector3(-50, -120, -240),
  new THREE.Vector3(40, -200, -400),
]);

function moveCam(u){
  path.getPointAt(u, flyCam.position)
  flyCam.lookAt(path.getTangentAt(u).add(flyCam.position))
  flyCam.updateMatrixWorld()
}

//Object adding
const c = document.createElement('canvas')
c.width = c.height = 256
const ctx = c.getContext('2d')
const fade = ctx.createRadialGradient(128, 128, 40, 128, 128, 128)
fade.addColorStop(0, 'white')
fade.addColorStop(1, 'black')
ctx.fillStyle = fade
ctx.fillRect(0, 0, 256, 256)
const softEdge = new THREE.CanvasTexture(c)

const loader = new THREE.TextureLoader()
function addObject(file, u, x, y, size){
  const map = loader.load(file)
  map.colorSpace = THREE.SRGBColorSpace
  const obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: map, alphaMap: softEdge, blending: THREE.AdditiveBlending, depthWrite: false }))

  path.getPointAt(u, flyCam.position)
  flyCam.lookAt(path.getTangentAt(u).add(flyCam.position))
  flyCam.updateMatrixWorld()
  obj.position.copy(flyCam.localToWorld(new THREE.Vector3(x, y, -15)))

  obj.scale.set(size, size, 1)
  space.add(obj)
}
addObject('img/orion.jpg', 0.0, 5, 0, 9)
addObject('img/orion.jpg', 0.33, 5, 0, 9)
addObject('img/orion.jpg', 0.66, 5, 0, 9)
addObject('img/orion.jpg', 1, 5, 0, 9)

let progress = 0;
renderer.autoClear = false;
//Different pages
const aboutMe = document.getElementById("aboutMe");
const projects = document.getElementById("projects");
const connect = document.getElementById("connect");
const blog = document.getElementById("blog");

function animate() {
  requestAnimationFrame(animate)
  const maxHeight = document.documentElement.scrollHeight - innerHeight
  const target = maxHeight > 0 ? window.scrollY / maxHeight : 0
  progress += (target - progress) * 0.05
  moveCam(THREE.MathUtils.clamp(progress, 0, 1));

  //Parallax effect for background galaxy
  const now = path.getTangentAt(THREE.MathUtils.clamp(progress, 0, 1))
  const start = path.getTangentAt(0)
  galaxy.material.uniforms.uOffset.value.set(
    Math.atan2(now.x, -now.z) - Math.atan2(start.x, -start.z),
    Math.asin(now.y) - Math.asin(start.y)
  )

  //Toggle labels
  aboutMe.classList.toggle("show", Math.abs(progress - aboutMe.dataset.u) < 0.02);
  projects.classList.toggle("show", Math.abs(progress - projects.dataset.u) < 0.02);
  connect.classList.toggle("show", Math.abs(progress - connect.dataset.u) < 0.02);
  blog.classList.toggle("show", Math.abs(progress - blog.dataset.u) < 0.02);
  

  renderer.clear()
  renderer.render(scene, camera)
  renderer.clearDepth()
  renderer.render(space, flyCam)
}
animate()

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.getDrawingBufferSize(galaxy.material.uniforms.uRes.value) // real pixel size
}
window.addEventListener('resize', resize)
resize()
