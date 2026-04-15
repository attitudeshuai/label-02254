import { onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createFurnaceGeometry, createBaseplate, createHeightMarkers } from '../utils/furnaceGeometry.js'
import { applyTemperatureColors, tempToColor } from '../utils/temperatureField.js'

export function useFurnaceScene(containerRef) {
  let scene, camera, renderer, controls, furnaceMesh, wireMesh, animationId
  let autoRotate = true
  let furnaceGeometry = null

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
    furnaceGeometry = createFurnaceGeometry(5, 72)
    applyTemperatureColors(furnaceGeometry)

    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 60,
      specular: new THREE.Color(0x222222),
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    })

    furnaceMesh = new THREE.Mesh(furnaceGeometry, material)
    furnaceMesh.position.y = 0
    scene.add(furnaceMesh)

    const wireGeo = furnaceGeometry.clone()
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
    if (!containerRef.value) return
    const width = containerRef.value.clientWidth
    const height = containerRef.value.clientHeight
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

  /**
   * 更新高炉温度
   * 
   * 数据顺序说明：
   * - 传入数组顺序：[炉喉, 炉身上部, 炉身中部, 炉身下部, 炉腰, 炉腹, 炉缸上部, 炉缸下部]
   * - 模型高度映射：heightRatio = 0(顶部炉喉) → 1(底部炉缸)
   * - 即：数组索引0 → 模型顶部，数组索引7 → 模型底部
   * 
   * @param {Array|Function|number} temperatureData - 温度数据
   * 
   * 使用示例：
   * // 1. 直接使用 generateTemperatureData() 返回的对象数组
   * const data = generateTemperatureData()
   * updateTemperature(data)
   * 
   * // 2. 使用温度值数组
   * updateTemperature([250, 450, 680, 920, 1100, 1350, 1480, 1520])
   * 
   * // 3. 使用函数回调
   * updateTemperature((heightRatio) => 250 + heightRatio * 1270)
   * 
   * // 4. 使用单一温度值
   * updateTemperature(1000)
   */
  function updateTemperature(temperatureData) {
    if (!furnaceGeometry || !furnaceMesh) return

    const colors = furnaceGeometry.attributes.color
    const positions = furnaceGeometry.attributes.position
    const count = positions.count

    for (let i = 0; i < count; i++) {
      const y = positions.getY(i)
      const heightRatio = (y + 7.6) / 15.2

      let temp
      if (typeof temperatureData === 'function') {
        temp = temperatureData(heightRatio, y, i)
      } else if (Array.isArray(temperatureData)) {
        const zoneCount = temperatureData.length
        const index = Math.floor(heightRatio * zoneCount)
        const safeIndex = Math.min(index, zoneCount - 1)
        const item = temperatureData[safeIndex]
        
        if (typeof item === 'object' && item !== null) {
          temp = item.temperature
        } else {
          temp = item
        }
      } else if (typeof temperatureData === 'number') {
        temp = temperatureData
      } else {
        continue
      }

      const color = tempToColor(temp)
      colors.setXYZ(i, color.r, color.g, color.b)
    }

    colors.needsUpdate = true
    furnaceMesh.material.needsUpdate = true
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

  onUnmounted(() => {
    dispose()
  })

  return {
    setAutoRotate,
    resetCamera,
    updateTemperature
  }
}
