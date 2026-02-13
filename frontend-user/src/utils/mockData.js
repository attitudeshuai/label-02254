/**
 * 高炉模拟数据生成器
 * 生成各层温度、层高、结构参数等模拟数据
 */

// 高炉结构层定义（从上到下）
export const FURNACE_ZONES = [
  { id: 'throat',  name: '炉喉', nameEn: 'Throat' },
  { id: 'shaft1',  name: '炉身上部', nameEn: 'Upper Shaft' },
  { id: 'shaft2',  name: '炉身中部', nameEn: 'Middle Shaft' },
  { id: 'shaft3',  name: '炉身下部', nameEn: 'Lower Shaft' },
  { id: 'belly',   name: '炉腰', nameEn: 'Belly' },
  { id: 'bosh',    name: '炉腹', nameEn: 'Bosh' },
  { id: 'hearth1', name: '炉缸上部', nameEn: 'Upper Hearth' },
  { id: 'hearth2', name: '炉缸下部', nameEn: 'Lower Hearth' }
]

// 高炉轮廓参数（归一化半径和高度）
export const FURNACE_PROFILE = {
  totalHeight: 30,  // 总高度(米)
  sections: [
    { height: 0.00, radius: 0.35 },  // 炉喉顶部
    { height: 0.08, radius: 0.38 },  // 炉喉底部
    { height: 0.15, radius: 0.42 },  // 炉身上部
    { height: 0.30, radius: 0.55 },  // 炉身中部
    { height: 0.45, radius: 0.68 },  // 炉身下部
    { height: 0.52, radius: 0.72 },  // 炉腰
    { height: 0.60, radius: 0.70 },  // 炉腹上
    { height: 0.72, radius: 0.60 },  // 炉腹下
    { height: 0.78, radius: 0.55 },  // 炉缸上
    { height: 1.00, radius: 0.55 }   // 炉缸底
  ]
}

/**
 * 生成层高数据
 */
export function generateLayerHeights() {
  const totalHeight = FURNACE_PROFILE.totalHeight
  return [
    { zone: '炉喉', height: `${(totalHeight * 0.08).toFixed(1)}m`, range: '0.0 - 2.4m', temp: null },
    { zone: '炉身上部', height: `${(totalHeight * 0.07).toFixed(1)}m`, range: '2.4 - 4.5m', temp: null },
    { zone: '炉身中部', height: `${(totalHeight * 0.15).toFixed(1)}m`, range: '4.5 - 9.0m', temp: null },
    { zone: '炉身下部', height: `${(totalHeight * 0.15).toFixed(1)}m`, range: '9.0 - 13.5m', temp: null },
    { zone: '炉腰', height: `${(totalHeight * 0.07).toFixed(1)}m`, range: '13.5 - 15.6m', temp: null },
    { zone: '炉腹', height: `${(totalHeight * 0.12).toFixed(1)}m`, range: '15.6 - 19.2m', temp: null },
    { zone: '炉缸上部', height: `${(totalHeight * 0.06).toFixed(1)}m`, range: '19.2 - 21.0m', temp: null },
    { zone: '炉缸下部', height: `${(totalHeight * 0.22).toFixed(1)}m`, range: '21.0 - 30.0m', temp: null }
  ]
}

/**
 * 生成温度数据（从上到下温度递增）
 * @param {number} fluctuation - 波动幅度
 */
export function generateTemperatureData(fluctuation = 30) {
  const baseTemps = [250, 450, 680, 920, 1100, 1350, 1480, 1520]
  const rand = () => (Math.random() - 0.5) * 2 * fluctuation

  return FURNACE_ZONES.map((zone, i) => ({
    id: zone.id,
    zone: zone.name,
    zoneEn: zone.nameEn,
    temperature: Math.round(baseTemps[i] + rand()),
    pressure: +(1.5 + Math.random() * 2.5).toFixed(2),
    gasFlow: Math.round(800 + Math.random() * 1200)
  }))
}

/**
 * 生成右侧结构参数数据
 */
export function generateStructureData() {
  return [
    { label: '炉喉直径', value: '4.2m' },
    { label: '炉腰直径', value: '8.6m' },
    { label: '炉缸直径', value: '6.6m' },
    { label: '有效容积', value: '1080m³' },
    { label: '炉顶压力', value: '1.8atm' },
    { label: '送风温度', value: '1150°C' },
    { label: '送风量', value: '3200m³/min' },
    { label: '焦比', value: '380kg/t' }
  ]
}
