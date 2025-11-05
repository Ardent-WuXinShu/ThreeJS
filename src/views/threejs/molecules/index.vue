<template>
  <div class="three-container">
    <div id="info">
      <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> css3d - molecules
    </div>
    <div ref="containerRef" class="canvas-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { TrackballControls } from 'three/addons/controls/TrackballControls.js'
import { PDBLoader } from 'three/addons/loaders/PDBLoader.js'
import { CSS3DRenderer, CSS3DObject, CSS3DSprite } from 'three/addons/renderers/CSS3DRenderer.js'
import ballSprite from '@/assets/sprites/ball.png'

const containerRef = ref(null)
let camera, scene, renderer, controls, root
let animationId
const objects = []
const tmpVec1 = new THREE.Vector3()
const tmpVec2 = new THREE.Vector3()
const tmpVec3 = new THREE.Vector3()
const tmpVec4 = new THREE.Vector3()
const offset = new THREE.Vector3()

const VIZ_TYPE = {
  'Atoms': 0,
  'Bonds': 1,
  'Atoms + Bonds': 2
}

const MOLECULES = {
  'Ethanol': '/models/pdb/ethanol.pdb',
  'Aspirin': '/models/pdb/aspirin.pdb',
  'Caffeine': '/models/pdb/caffeine.pdb',
  'Nicotine': '/models/pdb/nicotine.pdb',
  'LSD': '/models/pdb/lsd.pdb',
  'Cocaine': '/models/pdb/cocaine.pdb',
  'Cholesterol': '/models/pdb/cholesterol.pdb',
  'Lycopene': '/models/pdb/lycopene.pdb',
  'Glucose': '/models/pdb/glucose.pdb',
  'Aluminium oxide': '/models/pdb/Al2O3.pdb',
  'Cubane': '/models/pdb/cubane.pdb',
  'Copper': '/models/pdb/cu.pdb',
  'Fluorite': '/models/pdb/caf2.pdb',
  'Salt': '/models/pdb/nacl.pdb',
  'YBCO superconductor': '/models/pdb/ybco.pdb',
  'Buckyball': '/models/pdb/buckyball.pdb',
  'Graphite': '/models/pdb/graphite.pdb'
}

const params = ref({
  vizType: 2,
  molecule: 'Caffeine'
})

const loader = new PDBLoader()
const colorSpriteMap = {}
const baseSprite = new Image()

onMounted(() => {
  init()
  animate()
})

onBeforeUnmount(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.domElement.remove()
  }
  if (controls) {
    controls.dispose()
  }
  window.removeEventListener('resize', onWindowResize)
})

function init() {
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  camera = new THREE.PerspectiveCamera(70, width / height, 1, 5000)
  camera.position.z = 1000

  scene = new THREE.Scene()

  root = new THREE.Object3D()
  scene.add(root)

  // CSS3D 渲染器
  renderer = new CSS3DRenderer()
  renderer.setSize(width, height)
  containerRef.value.appendChild(renderer.domElement)

  // Trackball 控制器
  controls = new TrackballControls(camera, renderer.domElement)
  controls.rotateSpeed = 0.5

  // 加载基础精灵图
  baseSprite.onload = function () {
    loadMolecule(MOLECULES[params.value.molecule])
  }
  baseSprite.src = ballSprite

  window.addEventListener('resize', onWindowResize)

  // 创建简单的控制面板
  createControlPanel()
}

function createControlPanel() {
  const panel = document.createElement('div')
  panel.style.cssText = `
    position: absolute;
    top: 50px;
    left: 10px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 15px;
    border-radius: 5px;
    font-family: sans-serif;
    font-size: 12px;
    z-index: 100;
  `
  
  const vizLabel = document.createElement('label')
  vizLabel.textContent = '可视化类型: '
  vizLabel.style.display = 'block'
  vizLabel.style.marginBottom = '5px'
  
  const vizSelect = document.createElement('select')
  vizSelect.style.cssText = 'width: 100%; padding: 5px; margin-bottom: 10px;'
  Object.keys(VIZ_TYPE).forEach(key => {
    const option = document.createElement('option')
    option.value = VIZ_TYPE[key]
    option.textContent = key
    if (VIZ_TYPE[key] === params.value.vizType) option.selected = true
    vizSelect.appendChild(option)
  })
  vizSelect.addEventListener('change', (e) => {
    params.value.vizType = parseInt(e.target.value)
    changeVizType(params.value.vizType)
  })
  
  const molLabel = document.createElement('label')
  molLabel.textContent = '分子: '
  molLabel.style.display = 'block'
  molLabel.style.marginBottom = '5px'
  
  const molSelect = document.createElement('select')
  molSelect.style.cssText = 'width: 100%; padding: 5px;'
  Object.keys(MOLECULES).forEach(key => {
    const option = document.createElement('option')
    option.value = key
    option.textContent = key
    if (key === params.value.molecule) option.selected = true
    molSelect.appendChild(option)
  })
  molSelect.addEventListener('change', (e) => {
    params.value.molecule = e.target.value
    loadMolecule(MOLECULES[e.target.value])
  })
  
  panel.appendChild(vizLabel)
  panel.appendChild(vizSelect)
  panel.appendChild(molLabel)
  panel.appendChild(molSelect)
  
  containerRef.value.appendChild(panel)
}

function changeVizType(value) {
  if (value === 0) showAtoms()
  else if (value === 1) showBonds()
  else showAtomsBonds()
}

function showAtoms() {
  for (let i = 0; i < objects.length; i++) {
    const object = objects[i]
    if (object instanceof CSS3DSprite) {
      object.element.style.display = ''
      object.visible = true
    } else {
      object.element.style.display = 'none'
      object.visible = false
    }
  }
}

function showBonds() {
  for (let i = 0; i < objects.length; i++) {
    const object = objects[i]
    if (object instanceof CSS3DSprite) {
      object.element.style.display = 'none'
      object.visible = false
    } else {
      object.element.style.display = ''
      object.element.style.height = object.userData.bondLengthFull
      object.visible = true
    }
  }
}

function showAtomsBonds() {
  for (let i = 0; i < objects.length; i++) {
    const object = objects[i]
    object.element.style.display = ''
    object.visible = true
    if (!(object instanceof CSS3DSprite)) {
      object.element.style.height = object.userData.bondLengthShort
    }
  }
}

function colorify(ctx, width, height, color) {
  const r = color.r, g = color.g, b = color.b
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0, l = data.length; i < l; i += 4) {
    data[i + 0] *= r
    data[i + 1] *= g
    data[i + 2] *= b
  }

  ctx.putImageData(imageData, 0, 0)
}

function imageToCanvas(image) {
  const width = image.width
  const height = image.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0, width, height)
  return canvas
}

function loadMolecule(url) {
  for (let i = 0; i < objects.length; i++) {
    const object = objects[i]
    object.parent.remove(object)
  }

  objects.length = 0

  loader.load(url, function (pdb) {
    const geometryAtoms = pdb.geometryAtoms
    const geometryBonds = pdb.geometryBonds
    const json = pdb.json

    geometryAtoms.computeBoundingBox()
    geometryAtoms.boundingBox.getCenter(offset).negate()

    geometryAtoms.translate(offset.x, offset.y, offset.z)
    geometryBonds.translate(offset.x, offset.y, offset.z)

    const positionAtoms = geometryAtoms.getAttribute('position')
    const colorAtoms = geometryAtoms.getAttribute('color')

    const position = new THREE.Vector3()
    const color = new THREE.Color()

    for (let i = 0; i < positionAtoms.count; i++) {
      position.fromBufferAttribute(positionAtoms, i)
      color.fromBufferAttribute(colorAtoms, i)

      const atomJSON = json.atoms[i]
      const element = atomJSON[4]

      if (!colorSpriteMap[element]) {
        const canvas = imageToCanvas(baseSprite)
        const context = canvas.getContext('2d')
        colorify(context, canvas.width, canvas.height, color)
        const dataUrl = canvas.toDataURL()
        colorSpriteMap[element] = dataUrl
      }

      const colorSprite = colorSpriteMap[element]
      const atom = document.createElement('img')
      atom.src = colorSprite

      const object = new CSS3DSprite(atom)
      object.position.copy(position)
      object.position.multiplyScalar(75)

      object.matrixAutoUpdate = false
      object.updateMatrix()

      root.add(object)
      objects.push(object)
    }

    const positionBonds = geometryBonds.getAttribute('position')
    const start = new THREE.Vector3()
    const end = new THREE.Vector3()

    for (let i = 0; i < positionBonds.count; i += 2) {
      start.fromBufferAttribute(positionBonds, i)
      end.fromBufferAttribute(positionBonds, i + 1)

      start.multiplyScalar(75)
      end.multiplyScalar(75)

      tmpVec1.subVectors(end, start)
      const bondLength = tmpVec1.length() - 50

      let bond = document.createElement('div')
      bond.className = 'bond'
      bond.style.height = bondLength + 'px'

      let object = new CSS3DObject(bond)
      object.position.copy(start)
      object.position.lerp(end, 0.5)

      object.userData.bondLengthShort = bondLength + 'px'
      object.userData.bondLengthFull = (bondLength + 55) + 'px'

      const axis = tmpVec2.set(0, 1, 0).cross(tmpVec1)
      const radians = Math.acos(tmpVec3.set(0, 1, 0).dot(tmpVec4.copy(tmpVec1).normalize()))

      const objMatrix = new THREE.Matrix4().makeRotationAxis(axis.normalize(), radians)
      object.matrix.copy(objMatrix)
      object.quaternion.setFromRotationMatrix(object.matrix)

      object.matrixAutoUpdate = false
      object.updateMatrix()

      root.add(object)
      objects.push(object)

      const joint = new THREE.Object3D()
      joint.position.copy(start)
      joint.position.lerp(end, 0.5)

      joint.matrix.copy(objMatrix)
      joint.quaternion.setFromRotationMatrix(joint.matrix)

      joint.matrixAutoUpdate = false
      joint.updateMatrix()

      bond = document.createElement('div')
      bond.className = 'bond'
      bond.style.height = bondLength + 'px'

      object = new CSS3DObject(bond)
      object.rotation.y = Math.PI / 2

      object.matrixAutoUpdate = false
      object.updateMatrix()

      object.userData.bondLengthShort = bondLength + 'px'
      object.userData.bondLengthFull = (bondLength + 55) + 'px'

      object.userData.joint = joint

      joint.add(object)
      root.add(joint)

      objects.push(object)
    }

    changeVizType(params.value.vizType)
  }, undefined, (error) => {
    console.error('加载分子模型失败:', error)
  })
}

function onWindowResize() {
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

function animate() {
  animationId = requestAnimationFrame(animate)
  controls.update()

  const time = Date.now() * 0.0004
  root.rotation.x = time
  root.rotation.y = time * 0.7

  renderer.render(scene, camera)
}
</script>

<style scoped>
.three-container {
  width: 100%;
  height: calc(100vh - 50px);
  position: relative;
  overflow: hidden;
  background: #050505;
  background: radial-gradient(ellipse at center, rgba(43, 45, 48, 1) 0%, rgba(0, 0, 0, 1) 100%);
  margin: -20px;
  padding: 0;
}

#info {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  color: #fff;
  font-family: sans-serif;
  font-size: 14px;
  pointer-events: none;
}

#info a {
  color: #fff;
  text-decoration: none;
  pointer-events: auto;
}

.canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
}

:deep(.bond) {
  width: 5px;
  height: 10px;
  background: #eee;
  display: block;
}
</style>

