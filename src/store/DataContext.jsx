import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { seedArticles, seedSettings, seedVehicles } from '../data/seed'
import { uid } from '../utils/format'
import { useToast } from './ToastContext'

// 資料結構變更時遞增版本，讓舊的 localStorage 自動換成新示範資料
const STORAGE_KEY = 'motorbase:data:v2'
const AUTH_KEY = 'motorbase:auth'

const freshData = () => ({
  vehicles: structuredClone(seedVehicles),
  articles: structuredClone(seedArticles),
  settings: structuredClone(seedSettings),
})

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.vehicles && parsed?.articles && parsed?.settings) return parsed
    }
  } catch {
    /* 讀取失敗就使用示範資料 */
  }
  return freshData()
}

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const toast = useToast()
  const [data, setData] = useState(load)
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY))
    } catch {
      return null
    }
  })
  const quotaWarned = useRef(false)

  // 任何資料變動都同步到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      quotaWarned.current = false
    } catch {
      if (!quotaWarned.current) {
        toast('瀏覽器儲存空間不足，部分照片可能無法保留，請刪除一些上傳的照片', 'error')
        quotaWarned.current = true
      }
    }
  }, [data, toast])

  const now = () => new Date().toISOString()

  /* ---------- 車輛 ---------- */
  /** 新增或更新車輛，回傳車輛 id */
  const saveVehicle = useCallback((vehicle) => {
    const id = vehicle.id || uid('v')
    setData((d) => {
      if (d.vehicles.some((x) => x.id === id)) {
        return { ...d, vehicles: d.vehicles.map((x) => (x.id === id ? { ...vehicle, updatedAt: now() } : x)) }
      }
      // 新車輛排在前台最前面
      const created = { views: 0, ...vehicle, id, createdAt: now(), updatedAt: now() }
      const vehicles = [created, ...[...d.vehicles].sort((a, b) => a.order - b.order)].map((x, i) => ({ ...x, order: i }))
      return { ...d, vehicles }
    })
    return id
  }, [])

  const deleteVehicle = useCallback((id) => {
    setData((d) => ({
      ...d,
      vehicles: d.vehicles.filter((x) => x.id !== id).sort((a, b) => a.order - b.order).map((x, i) => ({ ...x, order: i })),
    }))
  }, [])

  const setVehiclesStatus = useCallback((ids, status) => {
    const set = new Set(ids)
    setData((d) => ({
      ...d,
      vehicles: d.vehicles.map((x) => (set.has(x.id) ? { ...x, status, updatedAt: now() } : x)),
    }))
  }, [])

  const reorderVehicles = useCallback((orderedIds) => {
    const pos = new Map(orderedIds.map((id, i) => [id, i]))
    setData((d) => ({ ...d, vehicles: d.vehicles.map((x) => ({ ...x, order: pos.get(x.id) ?? x.order })) }))
  }, [])

  /* ---------- 文章 ---------- */
  /** 新增或更新文章，回傳文章 id */
  const saveArticle = useCallback((article) => {
    const id = article.id || uid('a')
    setData((d) => {
      const prev = d.articles.find((x) => x.id === id)
      const publishedAt = article.status === 'published' ? article.publishedAt || prev?.publishedAt || now() : null
      if (prev) {
        return { ...d, articles: d.articles.map((x) => (x.id === id ? { ...article, publishedAt, updatedAt: now() } : x)) }
      }
      const created = { views: 0, ...article, id, publishedAt, createdAt: now(), updatedAt: now() }
      return { ...d, articles: [created, ...d.articles] }
    })
    return id
  }, [])

  const deleteArticle = useCallback((id) => {
    setData((d) => ({ ...d, articles: d.articles.filter((x) => x.id !== id) }))
  }, [])

  /* ---------- 設定 ---------- */
  const saveSettings = useCallback((settings) => setData((d) => ({ ...d, settings })), [])

  const resetDemo = useCallback(() => setData(freshData()), [])

  /* ---------- 登入（示範用） ---------- */
  const login = useCallback((email, remember) => {
    const u = { email, name: email.split('@')[0] || 'Admin' }
    setUser(u)
    const store = remember ? localStorage : sessionStorage
    try {
      store.setItem(AUTH_KEY, JSON.stringify(u))
    } catch {
      /* ignore */
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(AUTH_KEY)
      sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo(
    () => ({
      ...data,
      user,
      saveVehicle,
      deleteVehicle,
      setVehiclesStatus,
      reorderVehicles,
      saveArticle,
      deleteArticle,
      saveSettings,
      resetDemo,
      login,
      logout,
    }),
    [data, user, saveVehicle, deleteVehicle, setVehiclesStatus, reorderVehicles, saveArticle, deleteArticle, saveSettings, resetDemo, login, logout],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
