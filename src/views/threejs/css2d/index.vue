<template>
  <div class="three-container">
    <div id="info">
      <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> css2d - label
    </div>
    <div ref="containerRef" class="canvas-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'

const containerRef = ref(null)
let camera, scene, renderer, labelRenderer, controls
let moon
let animationId
const clock = new THREE.Clock()

onMounted(() => {
  init()
  animate()
})

onBeforeUnmount(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
  if (labelRenderer) {
    labelRenderer.domElement.remove()
  }
  if (controls) {
    controls.dispose()
  }
  window.removeEventListener('resize', onWindowResize)
})

function init() {
  const EARTH_RADIUS = 1
  const MOON_RADIUS = 0.27

  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200)
  camera.position.set(10, 5, 20)
  camera.layers.enableAll()

  scene = new THREE.Scene()

  const dirLight = new THREE.DirectionalLight(0xffffff, 3)
  dirLight.position.set(0, 0, 1)
  dirLight.layers.enableAll()
  scene.add(dirLight)

  const axesHelper = new THREE.AxesHelper(5)
  axesHelper.layers.enableAll()
  scene.add(axesHelper)

  // 地球
  const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS, 16, 16)
  
  // 使用简单的颜色材质，避免纹理加载问题
  const earthMaterial = new THREE.MeshPhongMaterial({
    specular: 0x333333,
    shininess: 5,
    color: 0x2233ff,
    emissive: 0x112244
  })

  const earth = new THREE.Mesh(earthGeometry, earthMaterial)
  scene.add(earth)

  // 月亮
  const moonGeometry = new THREE.SphereGeometry(MOON_RADIUS, 16, 16)
  const moonMaterial = new THREE.MeshPhongMaterial({
    shininess: 5,
    color: 0x888888
  })

  moon = new THREE.Mesh(moonGeometry, moonMaterial)
  scene.add(moon)

  earth.layers.enableAll()
  moon.layers.enableAll()

  // 地球标签
  const earthDiv = document.createElement('div')
  earthDiv.className = 'label'
  earthDiv.textContent = 'Earth'
  earthDiv.style.backgroundColor = 'transparent'
  const earthLabel = new CSS2DObject(earthDiv)
  earthLabel.position.set(1.5 * EARTH_RADIUS, 0, 0)
  earthLabel.center.set(0, 1)
  earth.add(earthLabel)
  earthLabel.layers.set(0)

  // 地球质量标签
  const earthMassDiv = document.createElement('div')
  earthMassDiv.className = 'label'
  earthMassDiv.textContent = '5.97237e24 kg'
  earthMassDiv.style.backgroundColor = 'transparent'
  const earthMassLabel = new CSS2DObject(earthMassDiv)
  earthMassLabel.position.set(1.5 * EARTH_RADIUS, 0, 0)
  earthMassLabel.center.set(0, 0)
  earth.add(earthMassLabel)
  earthMassLabel.layers.set(1)

  // 月亮标签
  const moonDiv = document.createElement('div')
  moonDiv.className = 'label'
  moonDiv.textContent = 'Moon'
  moonDiv.style.backgroundColor = 'transparent'
  const moonLabel = new CSS2DObject(moonDiv)
  moonLabel.position.set(1.5 * MOON_RADIUS, 0, 0)
  moonLabel.center.set(0, 1)
  moon.add(moonLabel)
  moonLabel.layers.set(0)

  // 月亮质量标签
  const moonMassDiv = document.createElement('div')
  moonMassDiv.className = 'label'
  moonMassDiv.textContent = '7.342e22 kg'
  moonMassDiv.style.backgroundColor = 'transparent'
  const moonMassLabel = new CSS2DObject(moonMassDiv)
  moonMassLabel.position.set(1.5 * MOON_RADIUS, 0, 0)
  moonMassLabel.center.set(0, 0)
  moon.add(moonMassLabel)
  moonMassLabel.layers.set(1)

  // WebGL渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setSize(width, height)
  containerRef.value.appendChild(renderer.domElement)

  // CSS2D渲染器
  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(width, height)
  labelRenderer.domElement.style.position = 'absolute'
  labelRenderer.domElement.style.top = '0px'
  labelRenderer.domElement.style.left = '0px'
  labelRenderer.domElement.style.pointerEvents = 'none'
  containerRef.value.appendChild(labelRenderer.domElement)

  // 轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.minDistance = 5
  controls.maxDistance = 100
  controls.enableDamping = true

  window.addEventListener('resize', onWindowResize)
}

function onWindowResize() {
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  labelRenderer.setSize(width, height)
}

function animate() {
  animationId = requestAnimationFrame(animate)

  const elapsed = clock.getElapsedTime()
  moon.position.set(Math.sin(elapsed) * 5, 0, Math.cos(elapsed) * 5)

  controls.update()
  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}
</script>

<style scoped>
.three-container {
  width: 100%;
  height: calc(100vh - 50px);
  position: relative;
  overflow: hidden;
  background: #000;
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

:deep(.label) {
  color: #fff;
  font-family: sans-serif;
  padding: 2px;
  background: rgba(0, 0, 0, 0.6);
  white-space: nowrap;
  pointer-events: none;
}
</style>

