export const BRANDS = [
  'Toyota', 'Lexus', 'Honda', 'Nissan', 'Mazda', 'Mitsubishi', 'Subaru', 'Suzuki',
  'Hyundai', 'Ford', 'Chevrolet', 'Volkswagen', 'Audi', 'BMW', 'Mercedes-Benz',
  'Porsche', 'Volvo', 'Land Rover', 'Tesla', 'Lamborghini', '其他',
]

export const TRANSMISSIONS = ['自排', '手自排', '手排', 'CVT 無段變速', '雙離合', '電動單速']

export const FUELS = ['汽油', '柴油', '油電混合', '插電式油電', '純電']

export const COLORS = [
  { name: '白色', hex: '#f8fafc' },
  { name: '黑色', hex: '#0f172a' },
  { name: '銀色', hex: '#cbd5e1' },
  { name: '灰色', hex: '#64748b' },
  { name: '藍色', hex: '#1d4ed8' },
  { name: '紅色', hex: '#dc2626' },
  { name: '橘色', hex: '#f97316' },
  { name: '黃色', hex: '#facc15' },
  { name: '綠色', hex: '#15803d' },
  { name: '棕色', hex: '#78350f' },
  { name: '其他', hex: 'conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444)' },
]

export const colorHex = (name) => COLORS.find((c) => c.name === name)?.hex ?? '#e2e8f0'

export const ARTICLE_CATEGORIES = ['購車指南', '保養知識', '車款介紹', '店家消息']

// 順序即為篩選、選單的顯示順序；visible = 是否出現在前台
export const VEHICLE_STATUS = {
  published: { label: '上架', tone: 'green', visible: true, desc: '顯示在前台，開放詢問' },
  reserved: { label: '已預訂', tone: 'amber', visible: true, desc: '前台顯示「已預訂」標籤' },
  sold: { label: '已售出', tone: 'navy', visible: true, desc: '前台標示已售出，作為成交實績' },
  unpublished: { label: '下架', tone: 'slate', visible: false, desc: '前台看不到這台車輛' },
}

export const vehicleStatus = (s) => VEHICLE_STATUS[s] ?? VEHICLE_STATUS.unpublished

export const ARTICLE_STATUS = {
  published: { label: '已發布', tone: 'green' },
  draft: { label: '草稿', tone: 'amber' },
}

export const currentYear = new Date().getFullYear()
export const YEARS = Array.from({ length: 30 }, (_, i) => currentYear - i)
