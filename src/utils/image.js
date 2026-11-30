/**
 * 前端圖片壓縮：等比縮到最長邊 maxSize，輸出 JPEG dataURL。
 * 沒有後端，照片會以 base64 存在 localStorage，因此必須先壓縮以免超過容量。
 */
export function compressImage(file, { maxSize = 1280, quality = 0.72 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('檔案格式不是圖片'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('讀取檔案失敗'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('無法解析圖片'))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

/** dataURL 約略大小（KB） */
export const dataUrlSizeKB = (url) =>
  url?.startsWith('data:') ? Math.round((url.length * 3) / 4 / 1024) : 0
