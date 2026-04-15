import { onMounted, onBeforeUnmount, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createFurnaceGeometry, createBaseplate, createHeightMarkers } from '../utils/furnaceGeometry.js'
import { applyTemperatureColors, tempToColor } from '../utils/temperatureField.js'

export function useFurnace3D(containerRef, temperatureData = null) {
  let scene, camera, renderer, controls, furnaceMesh, wireMesh, animationId
  let autoRotate = true

  function initScene() {
    const container = containerRef.value
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0d1117, 0.012)

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(14, 6, 14)
    camera.lookAt(0, 2, 0)

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.autoRotate = true
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 8
    controls.maxDistance = 35
    controls.maxPolarAngle = Math.PI * 0.85

    const ambientLight = new THREE.AmbientLight(0x334466, 0.8)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0)
    dirLight.position.set(10, 15, 10)
    scene.add(dirLight)

    const dirLight2 = new THREE.DirectionalLight(0x4488aa, 0.4)
    dirLight2.position.set(-10, 5, -10)
    scene.add(dirLight2)

    const pointLight = new THREE.PointLight(0xff6600, 0.5, 30)
    pointLight.position.set(0, -5, 0)
    scene.add(pointLight)

    createFurnaceModel()

    const baseplate = createBaseplate(5)
    scene.add(baseplate)

    const markers = createHeightMarkers(5)
    scene.add(markers)

    const gridHelper = new THREE.GridHelper(30, 30, 0x1a2a3a, 0x111a22)
    gridHelper.position.y = -7.6
    scene.add(gridHelper)

    window.addEventListener('resize', onResize)
  }

  function createFurnaceModel() {
    const geometry = createFurnaceGeometry(5, 72)
    applyTemperatureColors(geometry)

    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 60,
      specular: new THREE.Color(0x222222),
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    })

    furnaceMesh = new THREE.Mesh(geometry, material)
    furnaceMesh.position.y = 0
    scene.add(furnaceMesh)

    const wireGeo = geometry.clone()
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.04
    })
    wireMesh = new THREE.Mesh(wireGeo, wireMat)
    wireMesh.position.copy(furnaceMesh.position)
    scene.add(wireMesh)
  }

  function onResize() {
    const container = containerRef.value
    if (!container) return
    const width = container.clientWidth
    const height = container.clientHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  }

  function animate() {
    animationId = requestAnimationFrame(animate)
    controls.update()
    renderer.render(scene, camera)
  }

  function setAutoRotate(val) {
    autoRotate = val
    if (controls) controls.autoRotate = val
  }

  function resetCamera() {
    if (!camera || !controls) return
    camera.position.set(14, 6, 14)
    controls.target.set(0, 2, 0)
    controls.update()
  }

  function updateTemperature(temperatureData) {
    if (!furnaceMesh || !furnaceMesh.geometry) return

    const geometry = furnaceMesh.geometry
    const positions = geometry.attributes.position
    const colors = geometry.attributes.color
    const count = positions.count

    let minY = Infinity, maxY = -Infinity
    for (let i = 0; i < count; i++) {
      const y = positions.getY(i)
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }

    const rangeY = maxY - minY || 1

    for (let i = 0; i < count; i++) {
      const y = positions.getY(i)
      const heightRatio = 1 - (y - minY) / rangeY

      let temp
      if (temperatureData && Array.isArray(temperatureData) && temperatureData.length > 0) {
        const index = Math.min(Math.floor(heightRatio * temperatureData.length), temperatureData.length - 1)
        const item = temperatureData[index]
        temp = typeof item === 'object' ? item.temperature : item
      } else {
        const TEMP_MIN = 200
        const TEMP_MAX = 1600
        temp = TEMP_MIN + (TEMP_MAX - TEMP_MIN) * heightRatio
      }

      const color = tempToColor(temp)
      colors.setXYZ(i, color.r, color.g, color.b)
    }

    colors.needsUpdate = true

    if (wireMesh && wireMesh.geometry) {
      wireMesh.geometry.attributes.color.needsUpdate = true
    }
  }

  function dispose() {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', onResize)
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }

  onMounted(() => {
    initScene()
    animate()
  })

  onBeforeUnmount(() => {
    dispose()
  })

  if (temperatureData != null) {
    watch(temperatureData, (newData) => {
      updateTemperature(newData)
    }, { deep: true })
  }

  return {
    setAutoRotate,
    resetCamera,
    updateTemperature
  }
}
