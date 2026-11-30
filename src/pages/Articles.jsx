import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../store/ToastContext'
import { Badge, ConfirmDialog, EmptyState, PageHeader, Segmented, Select } from '../components/ui'
import { ARTICLE_CATEGORIES, ARTICLE_STATUS } from '../data/options'
import { PLACEHOLDER_IMG, formatDate, formatNumber } from '../utils/format'

export default function Articles() {
  const { articles, deleteArticle } = useData()
  const toast = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('newest')
  const [toDelete, setToDelete] = useState(null)

  const counts = {
    all: articles.length,
    published: articles.filter((a) => a.status === 'published').length,
    draft: articles.filter((a) => a.status === 'draft').length,
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const out = articles.filter(
      (a) =>
        (status === 'all' || a.status === status) &&
        (!category || a.category === category) &&
        (!q || a.title.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q)),
    )
    const time = (a) => new Date(a.publishedAt || a.updatedAt).getTime()
    return out.sort((a, b) => (sort === 'views' ? b.views - a.views : time(b) - time(a)))
  }, [articles, query, status, category, sort])

  const totalViews = articles.reduce((s, a) => s + a.views, 0)
  const filtered = query || status !== 'all' || category

  return (
    <>
      <PageHeader
        eyebrow="Articles"
        title="文章管理"
        subtitle={`共 ${articles.length} 篇文章，累計 ${formatNumber(totalViews)} 次瀏覽`}
        actions={
          <Link to="/articles/new" className="btn-primary">
            <Plus className="size-4" />
            撰寫文章
          </Link>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="thin-scroll -mx-1 overflow-x-auto px-1">
            <Segmented
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: '全部', count: counts.all },
                { value: 'published', label: '已發布', count: counts.published },
                { value: 'draft', label: '草稿', count: counts.draft },
              ]}
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="搜尋文章標題…" value={query} onChange={(e) => setQuery(e.target.value)} />
              {query && (
                <button onClick={() => setQuery('')} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" aria-label="清除搜尋">
                  <X className="size-3.5" />
                </button>
              )}
            </div>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:w-36" aria-label="分類">
              <option value="">全部分類</option>
              {ARTICLE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-36" aria-label="排序">
              <option value="newest">最新優先</option>
              <option value="views">瀏覽最多</option>
            </Select>
          </div>
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={filtered ? Search : FileText}
            title={filtered ? '找不到符合條件的文章' : '還沒有任何文章'}
            description={filtered ? '試試其他關鍵字或篩選條件。' : '分享購車知識與店家消息，讓更多人找到你。'}
            action={
              filtered ? (
                <button
                  className="btn-outline"
                  onClick={() => {
                    setQuery('')
                    setStatus('all')
                    setCategory('')
                  }}
                >
                  清除篩選
                </button>
              ) : (
                <Link to="/articles/new" className="btn-primary">
                  <Plus className="size-4" />
                  撰寫文章
                </Link>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((a) => {
              const st = ARTICLE_STATUS[a.status]
              return (
                <li key={a.id} className="group flex gap-4 p-4 transition hover:bg-slate-50/70 sm:items-center sm:px-5">
                  <Link to={`/articles/${a.id}`} className="shrink-0">
                    <img src={a.cover || PLACEHOLDER_IMG} alt="" className="h-16 w-24 rounded-lg bg-slate-100 object-cover sm:h-[68px] sm:w-28" loading="lazy" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {a.category && <span className="text-xs font-medium text-slate-500">{a.category}</span>}
                    </div>
                    <Link to={`/articles/${a.id}`} className="mt-1.5 line-clamp-1 font-semibold text-navy-900 group-hover:text-accent-600">
                      {a.title || '（未命名文章）'}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 hidden text-xs text-slate-500 sm:block">{a.excerpt}</p>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400 sm:hidden">
                      <span>{formatDate(a.publishedAt || a.updatedAt)}</span>
                      <span className="num inline-flex items-center gap-1">
                        <Eye className="size-3" />
                        {formatNumber(a.views)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden w-28 shrink-0 text-right sm:block">
                    <p className="num inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                      <Eye className="size-3.5 text-slate-400" />
                      {a.status === 'published' ? formatNumber(a.views) : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">瀏覽次數</p>
                  </div>
                  <div className="hidden w-28 shrink-0 text-right lg:block">
                    <p className="num text-sm text-slate-600">{formatDate(a.publishedAt || a.updatedAt)}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{a.status === 'published' ? '發布日期' : '最後編輯'}</p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <button className="icon-btn" title="編輯" onClick={() => navigate(`/articles/${a.id}`)}>
                      <Pencil className="size-4" />
                    </button>
                    <button className="icon-btn hover:bg-red-50 hover:text-red-600" title="刪除" onClick={() => setToDelete(a)}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="確定要刪除這篇文章嗎？"
        message={
          toDelete && (
            <>
              <span className="font-medium text-navy-900">「{toDelete.title || '未命名文章'}」</span>將被永久刪除，此操作無法復原。
            </>
          )
        }
        onConfirm={() => {
          deleteArticle(toDelete.id)
          toast('文章已刪除')
        }}
      />
    </>
  )
}
