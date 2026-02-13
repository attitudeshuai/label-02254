/**
 * 高炉几何体生成器
 * 使用 LatheGeometry 生成旋转体高炉模型
 */
import * as THREE from 'three'
import { FURNACE_PROFILE } from './mockData.js'

/**
 * 生成高炉旋转体几何
 * @param {number} scale - 缩放系数
 * @param {number} segments - 旋转分段数（越大越圆滑）
 * @returns {THREE.LatheGeometry}
 */
export function createFurnaceGeometry(scale = 5, segments = 64) {
  const { sections, totalHeight } = FURNACE_PROFILE
  const points = []

  // 生成轮廓点（从底部到顶部，Three.js LatheGeometry 要求）
  const reversed = [...sections].reverse()
  for (const sec of reversed) {
    const x = sec.radius * scale
    const y = (1 - sec.height) * totalHeight * 0.5  // 居中
    points.push(new THREE.Vector2(x, y))
  }

  const geometry = new THREE.LatheGeometry(points, segments)
  geometry.computeVertexNormals()
  return geometry
}

/**
 * 创建高炉底座（角度刻度盘）
 * @param {number} radius - 底座半径
 * @returns {THREE.Group}
 */
export function createBaseplate(radius = 5) {
  const group = new THREE.Group()

  // 底盘圆环
  const ringGeo = new THREE.RingGeometry(radius * 0.6, radius * 1.3, 72)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x1a2a3a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.6
  })
  const ring = new THREE.Mesh(ringGeo, ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.position.y = -FURNACE_PROFILE.totalHeight * 0.25 - 0.1
  group.add(ring)

  // 角度刻度线
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180
    const isMajor = deg % 30 === 0
    const innerR = radius * (isMajor ? 0.6 : 0.75)
    const outerR = radius * 1.3

    const points = [
      new THREE.Vector3(Math.cos(rad) * innerR, 0, Math.sin(rad) * innerR),
      new THREE.Vector3(Math.cos(rad) * outerR, 0, Math.sin(rad) * outerR)
    ]
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
    const lineMat = new THREE.LineBasicMaterial({
      color: isMajor ? 0x4488aa : 0x2a3a4a,
      transparent: true,
      opacity: isMajor ? 0.8 : 0.4
    })
    const line = new THREE.Line(lineGeo, lineMat)
    line.position.y = -FURNACE_PROFILE.totalHeight * 0.25 - 0.05
    group.add(line)
  }

  // 外圈
  const outerCirclePoints = []
  for (let i = 0; i <= 72; i++) {
    const angle = (i / 72) * Math.PI * 2
    outerCirclePoints.push(
      new THREE.Vector3(Math.cos(angle) * radius * 1.3, 0, Math.sin(angle) * radius * 1.3)
    )
  }
  const outerGeo = new THREE.BufferGeometry().setFromPoints(outerCirclePoints)
  const outerMat = new THREE.LineBasicMaterial({ color: 0x4488aa, transparent: true, opacity: 0.6 })
  const outerCircle = new THREE.Line(outerGeo, outerMat)
  outerCircle.position.y = -FURNACE_PROFILE.totalHeight * 0.25 - 0.05
  group.add(outerCircle)

  // 内圈
  const innerCirclePoints = []
  for (let i = 0; i <= 72; i++) {
    const angle = (i / 72) * Math.PI * 2
    innerCirclePoints.push(
      new THREE.Vector3(Math.cos(angle) * radius * 0.6, 0, Math.sin(angle) * radius * 0.6)
    )
  }
  const innerGeo = new THREE.BufferGeometry().setFromPoints(innerCirclePoints)
  const innerMat = new THREE.LineBasicMaterial({ color: 0x4488aa, transparent: true, opacity: 0.4 })
  const innerCircle = new THREE.Line(innerGeo, innerMat)
  innerCircle.position.y = -FURNACE_PROFILE.totalHeight * 0.25 - 0.05
  group.add(innerCircle)

  return group
}

/**
 * 创建高炉层高标注线（左右两侧）
 * @param {number} scale
 * @returns {THREE.Group}
 */
export function createHeightMarkers(scale = 5) {
  const group = new THREE.Group()
  const { sections, totalHeight } = FURNACE_PROFILE
  const halfH = totalHeight * 0.5

  // 层分界高度比例
  const layerBounds = [0, 0.08, 0.15, 0.30, 0.45, 0.52, 0.72, 0.78, 1.0]

  for (let i = 0; i < layerBounds.length; i++) {
    const y = (1 - layerBounds[i]) * halfH - halfH + halfH
    const yPos = y - halfH * 0.5

    // 左侧标注线
    const leftPoints = [
      new THREE.Vector3(-scale * 0.85, yPos, 0),
      new THREE.Vector3(-scale * 1.2, yPos, 0)
    ]
    const leftGeo = new THREE.BufferGeometry().setFromPoints(leftPoints)
    const leftMat = new THREE.LineBasicMaterial({
      color: 0x4488aa,
      transparent: true,
      opacity: 0.5
    })
    group.add(new THREE.Line(leftGeo, leftMat))

    // 右侧标注线
    const rightPoints = [
      new THREE.Vector3(scale * 0.85, yPos, 0),
      new THREE.Vector3(scale * 1.2, yPos, 0)
    ]
    const rightGeo = new THREE.BufferGeometry().setFromPoints(rightPoints)
    group.add(new THREE.Line(rightGeo, leftMat.clone()))
  }

  return group
}
