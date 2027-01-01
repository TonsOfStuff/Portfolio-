const objectDesc = {
  "0.33": "This is the Orion Nebula. A diffuse nebula part of the Orion Constellation. It's located just south of the Orion Belt and is actually visible to the naked eye under the right lighting conditions. Stellar winds from large, young, bright stars shape the nebula's structure and trigger plenty of star formation within the nebula",
  "0.66": "These pillars of gas are known as the Mistic Mountains of the Carina Nebula. Despite the image, these pillars are actually 3 light years in height. Newborn stars within the wider Nebula are influencing its shape, simultaneously triggering star formation.",
  "1": "This particular nebula isn't even inside of the Milky Way galaxy but within a dwarf-galaxy called the Large Magellanic Clouds which orbits our Milky Way. This particular emission nebula is an HII region with intense star formation called the Tarantula Nebula for its resemblance with a tarantula, although I personally can't see it."
}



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
  new THREE.Vector3(10, 0, -100),
  new THREE.Vector3(-30, -50, -200),
  new THREE.Vector3(-10, 80, -400),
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

const spaceLabels = [];
function addObject(file, u, x, y, size, text, additiveBlending = true){
  const map = loader.load(file)
  map.colorSpace = THREE.SRGBColorSpace
  let obj = null
  if (additiveBlending == true) {
    obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: map, alphaMap: softEdge, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1.0 }))
  }else{
    obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: map, alphaMap: softEdge, depthWrite: false, opacity: 1.0 }))
  }
  

  path.getPointAt(u, flyCam.position)
  flyCam.lookAt(path.getTangentAt(u).add(flyCam.position))
  flyCam.updateMatrixWorld()
  obj.position.copy(flyCam.localToWorld(new THREE.Vector3(x, y, -15)))

  const label = addLabel(text)
  label.center.set(0.5, 1);
  label.position.copy(flyCam.localToWorld(new THREE.Vector3(x, y - size * 0.5, -15)))
  space.add(label)
  spaceLabels.push(label)

  obj.scale.set(size, size, 1)
  space.add(obj)
}

function addLabel(text){
  const c = document.createElement("canvas")
  c.width = 512, c.height = 128
  const ctx = c.getContext('2d')
  ctx.font = '48px Lekton'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'black'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#ffffff'
  ctx.fillText(text, 256, 64)

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, depthTest: false, sizeAttenuation: false }))
  label.scale.set(0.4, 0.1, 1)
  label.renderOrder = 1
  return label
}


//OBJECTS
addObject('img/blank.jpg', 0, 12, 0, 20, "")
addObject('img/orion.jpg', 1/3, 12.5, 3, 20, "Projects")
addObject('img/carina.jpg', 2/3, 13, 3, 20, "Connect")
addObject('img/tarantula.jpg', 1, 11, 3, 17, "Blog")

let progress = 0;
renderer.autoClear = false;
//Different pages
const aboutMe = document.getElementById("aboutMe");
const projects = document.getElementById("projects");
const connect = document.getElementById("connect");
const blog = document.getElementById("blog");
const stellarInfo = document.getElementById("stellarInfo");

const stops = [0, 0.33, 0.66, 1]
const snap = 0.09

function animate() {
  requestAnimationFrame(animate)
  const maxHeight = document.documentElement.scrollHeight - innerHeight
  const scrolled = maxHeight > 0 ? window.scrollY / maxHeight : 0
  const near = stops.find(s => Math.abs(scrolled - s) < snap)
  const target = near !== undefined ? near : scrolled
  progress += (target - progress) * 0.05
  moveCam(THREE.MathUtils.clamp(progress, 0, 1));

  spaceLabels.forEach(label => {
    const d = flyCam.position.distanceTo(label.position)
    label.material.opacity = THREE.MathUtils.smoothstep(d, 24, 35)
  })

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

  if (Math.abs(progress - projects.dataset.u) < 0.02){
    stellarInfo.style.opacity = 1;
    stellarInfo.innerText = objectDesc[projects.dataset.u]
  } else if (Math.abs(progress - connect.dataset.u) < 0.02){
    stellarInfo.style.opacity = 1;
    stellarInfo.innerText = objectDesc[connect.dataset.u]
  } else if (Math.abs(progress - blog.dataset.u) < 0.02){
    stellarInfo.style.opacity = 1;
    stellarInfo.innerText = objectDesc[blog.dataset.u]
  } else{
    stellarInfo.style.opacity = 0;
  }
  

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



//Links for projects
const allProj = document.querySelectorAll(".projectItem");
allProj.forEach(proj => {
  proj.addEventListener("click", ()=>{
    window.location.href = proj.dataset.link;
  })
});
