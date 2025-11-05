<template>
  <div class="three-container">
    <div ref="containerRef" class="canvas-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js'

const containerRef = ref(null)
let camera, scene, rendererCSS3D, rendererWebGL, controls
let animationId

onMounted(() => {
  init()
})

onBeforeUnmount(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (rendererWebGL) {
    rendererWebGL.dispose()
  }
  if (rendererCSS3D) {
    rendererCSS3D.domElement.remove()
  }
  if (controls) {
    controls.dispose()
  }
  window.removeEventListener('resize', onWindowResize)
})

function init() {
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  const controlsDomElement = document.createElement('div')
  controlsDomElement.style.position = 'absolute'
  controlsDomElement.style.top = '0'
  controlsDomElement.style.width = '100%'
  controlsDomElement.style.height = '100%'
  controlsDomElement.style.pointerEvents = 'auto'
  containerRef.value.appendChild(controlsDomElement)

  // CSS3D 渲染器
  rendererCSS3D = new CSS3DRenderer()
  rendererCSS3D.setSize(width, height)
  containerRef.value.appendChild(rendererCSS3D.domElement)

  // WebGL 渲染器
  rendererWebGL = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  rendererWebGL.domElement.style.position = 'absolute'
  rendererWebGL.domElement.style.top = '0'
  rendererWebGL.domElement.style.left = '0'
  rendererWebGL.domElement.style.pointerEvents = 'none'
  rendererWebGL.setPixelRatio(window.devicePixelRatio)
  rendererWebGL.setSize(width, height)
  rendererWebGL.toneMapping = THREE.NeutralToneMapping
  containerRef.value.appendChild(rendererWebGL.domElement)

  camera = new THREE.PerspectiveCamera(50, width / height, 1, 10000)
  camera.position.set(-1000, 500, 1500)

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf0f0f0)

  // 添加房间
  const roomGeometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(4000, 2000, 4000, 10, 5, 10))
  const roomMaterial = new THREE.LineBasicMaterial({ color: 0x000000, opacity: 0.2, transparent: true })
  const room = new THREE.LineSegments(roomGeometry, roomMaterial)
  scene.add(room)

  // 添加光照
  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 4)
  hemisphereLight.position.set(-25, 100, 50)
  scene.add(hemisphereLight)

  // 添加遮罩网格
  const geometry = new THREE.PlaneGeometry(1024, 768)
  const material = new THREE.MeshBasicMaterial({
    color: 0xff0000,
    blending: THREE.NoBlending,
    opacity: 0,
    premultipliedAlpha: true
  })
  const mesh = new THREE.Mesh(geometry, material)
  scene.add(mesh)

  // 添加框架
  const frame = buildFrame(1024, 768, 50)
  scene.add(frame)

  // 添加 CSS3D 元素（iframe）
  const iframe = document.createElement('iframe')
  iframe.style.width = '1028px'
  iframe.style.height = '768px'
  iframe.style.border = '0px'
  iframe.style.backfaceVisibility = 'hidden'
  // 使用 data URI 创建示例内容
  iframe.src = 'data:text/html,<!DOCTYPE html><html><head><meta charset="utf-8"><title>CSS3D Object</title><style>body{margin:0;padding:20px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;font-family:sans-serif;height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;}h1{font-size:48px;margin-bottom:20px;}p{font-size:24px;opacity:0.9;}</style></head><body><h1>CSS3D Object</h1><p>这是一个在3D空间中渲染的iframe</p><p style="font-size:16px;margin-top:20px;">可以拖动和旋转查看3D效果</p></body></html>'
  
  const css3dObject = new CSS3DObject(iframe)
  scene.add(css3dObject)

  // 添加控制器
  controls = new OrbitControls(camera, controlsDomElement)
  controls.enableDamping = true
  controls.addEventListener('start', () => {
    iframe.style.pointerEvents = 'none'
  })
  controls.addEventListener('end', () => {
    iframe.style.pointerEvents = 'auto'
  })

  window.addEventListener('resize', onWindowResize)

  animate()
}

function buildFrame(width, height, thickness) {
  const group = new THREE.Group()
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x2200ff })

  // 创建框架边框
  const outerShape = new THREE.Shape()
  outerShape.moveTo(-(width / 2 + thickness), -(height / 2 + thickness))
  outerShape.lineTo(width / 2 + thickness, -(height / 2 + thickness))
  outerShape.lineTo(width / 2 + thickness, height / 2 + thickness)
  outerShape.lineTo(-(width / 2 + thickness), height / 2 + thickness)
  outerShape.lineTo(-(width / 2 + thickness), -(height / 2 + thickness))

  // 创建内部矩形（洞）
  const innerHole = new THREE.Path()
  innerHole.moveTo(-width / 2, -height / 2)
  innerHole.lineTo(width / 2, -height / 2)
  innerHole.lineTo(width / 2, height / 2)
  innerHole.lineTo(-width / 2, height / 2)
  innerHole.lineTo(-width / 2, -height / 2)

  outerShape.holes.push(innerHole)

  const frameGeometry = new THREE.ExtrudeGeometry(outerShape, {
    depth: thickness,
    bevelEnabled: false
  })

  const frameMesh = new THREE.Mesh(frameGeometry, frameMaterial)
  frameMesh.position.z = -thickness / 2
  group.add(frameMesh)

  // 添加背板
  const backGeometry = new THREE.PlaneGeometry(width + (thickness * 2), height + (thickness * 2))
  const backMesh = new THREE.Mesh(backGeometry, frameMaterial)
  backMesh.position.set(0, 0, -thickness / 2)
  backMesh.rotation.y = Math.PI
  group.add(backMesh)

  return group
}

function onWindowResize() {
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  rendererWebGL.setSize(width, height)
  rendererCSS3D.setSize(width, height)
}

function animate() {
  animationId = requestAnimationFrame(animate)

  controls.update()
  rendererWebGL.render(scene, camera)
  rendererCSS3D.render(scene, camera)
}
</script>

<style scoped>
.three-container {
  width: 100%;
  height: calc(100vh - 50px);
  position: relative;
  overflow: hidden;
  background: #f0f0f0;
  margin: -20px;
  padding: 0;
}

.canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>

