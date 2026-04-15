/**
 * 温度场着色工具
 * 将温度值映射为颜色（红→黄→绿→蓝渐变）
 */
import * as THREE from 'three'
import { FURNACE_PROFILE } from './mockData.js'

// 温度范围
const TEMP_MIN = 200
const TEMP_MAX = 1600

// 色标节点（从低温到高温）
const COLOR_STOPS = [
  { t: 0.0,  color: new THREE.Color(0x0066FF) },  // 蓝
  { t: 0.25, color: new THREE.Color(0x00CC66) },  // 绿
  { t: 0.5,  color: new THREE.Color(0xFFD700) },  // 黄
  { t: 0.75, color: new THREE.Color(0xFF6B00) },  // 橙
  { t: 1.0,  color: new THREE.Color(0xFF2D00) }   // 红
]

// 高炉区域高度映射（从上到下每个区域对应的归一化高度范围）
const ZONE_HEIGHT_RANGES = [
  { id: 'throat',  start: 0.00, end: 0.08 },  // 炉喉
  { id: 'shaft1',  start: 0.08, end: 0.15 },  // 炉身上部
  { id: 'shaft2',  start: 0.15, end: 0.30 },  // 炉身中部
  { id: 'shaft3',  start: 0.30, end: 0.45 },  // 炉身下部
  { id: 'belly',   start: 0.45, end: 0.52 },  // 炉腰
  { id: 'bosh',    start: 0.52, end: 0.72 },  // 炉腹
  { id: 'hearth1', start: 0.72, end: 0.78 },  // 炉缸上部
  { id: 'hearth2', start: 0.78, end: 1.00 }   // 炉缸下部
]

/**
 * 根据归一化值(0-1)获取插值颜色
 * @param {number} t - 归一化温度值 0(冷)~1(热)
 * @returns {THREE.Color}
 */
export function getTemperatureColor(t) {
  t = Math.max(0, Math.min(1, t))

  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const curr = COLOR_STOPS[i]
    const next = COLOR_STOPS[i + 1]
    if (t >= curr.t && t <= next.t) {
      const localT = (t - curr.t) / (next.t - curr.t)
      const color = new THREE.Color()
      color.lerpColors(curr.color, next.color, localT)
      return color
    }
  }
  return COLOR_STOPS[COLOR_STOPS.length - 1].color.clone()
}

/**
 * 根据实际温度值获取颜色
 * @param {number} temp - 温度(°C)
 * @returns {THREE.Color}
 */
export function tempToColor(temp) {
  const t = (temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)
  return getTemperatureColor(t)
}

/**
 * 根据高度比例获取模拟温度
 * 高炉从上(冷)到下(热)
 * @param {number} heightRatio - 0(顶部)~1(底部)
 * @param {number} noise - 噪声幅度
 * @returns {number} 温度值
 */
export function getTemperatureAtHeight(heightRatio, noise = 0.05) {
  const baseTemp = TEMP_MIN + (TEMP_MAX - TEMP_MIN) * heightRatio
  const n = (Math.random() - 0.5) * 2 * noise * (TEMP_MAX - TEMP_MIN)
  return Math.max(TEMP_MIN, Math.min(TEMP_MAX, baseTemp + n))
}

/**
 * 为高炉几何体的顶点着色
 * @param {THREE.BufferGeometry} geometry
 * @param {Array} temperatureData - generateTemperatureData返回的温度数组，按从炉喉到炉缸顺序排列
 */
export function applyTemperatureColors(geometry, temperatureData = null) {
  const positions = geometry.attributes.position
  const count = positions.count
  const colors = new Float32Array(count * 3)

  // 计算Y轴范围
  let minY = Infinity, maxY = -Infinity
  for (let i = 0; i < count; i++) {
    const y = positions.getY(i)
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }

  const rangeY = maxY - minY || 1

  for (let i = 0; i < count; i++) {
    const y = positions.getY(i)
    // 从顶部(冷)到底部(热)：顶部heightRatio=0，底部heightRatio=1
    const heightRatio = 1 - (y - minY) / rangeY
    
    let temp
    if (temperatureData && temperatureData.length === 8) {
      // 根据高度找到对应的区域温度
      const zone = ZONE_HEIGHT_RANGES.find(z => heightRatio >= z.start && heightRatio <= z.end)
      const zoneIndex = ZONE_HEIGHT_RANGES.findIndex(z => z.id === zone?.id)
      temp = temperatureData[zoneIndex]?.temperature || getTemperatureAtHeight(heightRatio, 0.03)
    } else {
      // 没有传入温度数据时使用模拟温度
      temp = getTemperatureAtHeight(heightRatio, 0.03)
    }
    
    const color = tempToColor(temp)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

/**
 * 生成色标数据（用于图例显示）
 */
export function getColorLegendStops() {
  return [
    { temp: '1600°C', color: '#FF2D00', label: '极高温' },
    { temp: '1400°C', color: '#FF6B00', label: '高温' },
    { temp: '1100°C', color: '#FFD700', label: '中高温' },
    { temp: '700°C',  color: '#00CC66', label: '中温' },
    { temp: '400°C',  color: '#0088CC', label: '低温' },
    { temp: '200°C',  color: '#0066FF', label: '极低温' }
  ]
}
