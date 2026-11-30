import { lazy } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ToastProvider } from './store/ToastContext'
import { DataProvider, useData } from './store/DataContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

// 依頁面切分程式碼：圖表（recharts）與編輯器（tiptap）只在需要時載入
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Vehicles = lazy(() => import('./pages/Vehicles'))
const VehicleEdit = lazy(() => import('./pages/VehicleEdit'))
const Articles = lazy(() => import('./pages/Articles'))
const ArticleEdit = lazy(() => import('./pages/ArticleEdit'))
const Settings = lazy(() => import('./pages/Settings'))

function RequireAuth({ children }) {
  const { user } = useData()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export default function App() {
  return (
    <ToastProvider>
      <DataProvider>
        {/* GitHub Pages 不支援 SPA fallback，使用 HashRouter */}
        <HashRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="vehicles" element={<Vehicles />} />
              <Route path="vehicles/new" element={<VehicleEdit />} />
              <Route path="vehicles/:id" element={<VehicleEdit />} />
              <Route path="articles" element={<Articles />} />
              <Route path="articles/new" element={<ArticleEdit />} />
              <Route path="articles/:id" element={<ArticleEdit />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </HashRouter>
      </DataProvider>
    </ToastProvider>
  )
}
