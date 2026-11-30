import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <div className="card">
      <EmptyState
        icon={Compass}
        title="找不到這個頁面"
        description="這個頁面可能已經被移除，或網址輸入錯誤。"
        action={
          <Link to="/" className="btn-dark">
            回到總覽
          </Link>
        }
      />
    </div>
  )
}
