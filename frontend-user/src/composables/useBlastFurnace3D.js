
import { watchEffect, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createFurnaceGeometry, createBaseplate, createHeightMarkers } from '../utils/furnaceGeometry.js'
import { applyTemperatureColors } from '../utils/temperatureField.js'

export function useBlastFurnace3D(containerRef) {
  let scene, camera, renderer, controls, furnaceMesh, animationId, wireMesh
  let autoRotate = true

  function initScene() {
    const container = containerRef.value
    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0d1117, 0.012)

    // Camera
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(14, 6, 14)
    camera.lookAt(0, 2, 0)

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    // Controls
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.autoRotate = true
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 8
    controls.maxDistance = 35
    controls.maxPolarAngle = Math.PI * 0.85

    // Lights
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

    // 高炉模型
    createFurnaceModel()

    // 底座
    const baseplate = createBaseplate(5)
    scene.add(baseplate)

    // 层高标注线
    const markers = createHeightMarkers(5)
    scene.add(markers)

    // 网格辅助
    const gridHelper = new THREE.GridHelper(30, 30, 0x1a2a3a, 0x111a22)
    gridHelper.position.y = -7.6
    scene.add(gridHelper)

    // Resize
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

    // 线框叠加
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

  function updateTemperature(temperatureData) {
    if (!furnaceMesh) return
    
    // 更新主模型温度颜色
    applyTemperatureColors(furnaceMesh.geometry, temperatureData)
    furnaceMesh.geometry.colorsNeedUpdate = true
    
    // 更新线框模型（如果需要同步温度颜色的话可开启，默认线框是白色不需要）
    // applyTemperatureColors(wireMesh.geometry, temperatureData)
    // wireMesh.geometry.colorsNeedUpdate = true
  }

  function dispose() {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', onResize)
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
    }
    if (furnaceMesh) {
      furnaceMesh.geometry.dispose()
      furnaceMesh.material.dispose()
    }
    if (wireMesh) {
      wireMesh.geometry.dispose()
      wireMesh.material.dispose()
    }
  }

  // 自动监听容器挂载，初始化场景和动画
  watchEffect((onCleanup) => {
    if (containerRef.value) {
      initScene()
      animate()
      
      onCleanup(() => {
        dispose()
      })
    }
  })

  // 组件卸载时自动销毁
  onBeforeUnmount(() => {
    dispose()
  })

  return {
    setAutoRotate,
    resetCamera,
    updateTemperature
  }
}
