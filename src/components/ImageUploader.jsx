import { useRef, useState } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, DragOverlay } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, ImagePlus, Loader2, Star, Trash2, UploadCloud, ZoomIn } from 'lucide-react'
import { compressImage } from '../utils/image'
import { useToast } from '../store/ToastContext'
import { Modal } from './ui'

/** 讀取多個檔案並壓縮 */
async function processFiles(files, toast) {
  const out = []
  for (const f of files) {
    try {
      out.push(await compressImage(f))
    } catch (e) {
      toast(`${f.name}：${e.message}`, 'error')
    }
  }
  return out
}

function useDropzone(onFiles) {
  const [over, setOver] = useState(false)
  return {
    over,
    bind: {
      onDragOver: (e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        setOver(true)
      },
      onDragLeave: () => setOver(false),
      onDrop: (e) => {
        if (!e.dataTransfer.files.length) return
        e.preventDefault()
        setOver(false)
        onFiles([...e.dataTransfer.files])
      },
    },
  }
}

/* ---------------- 單張照片（可拖曳） ---------------- */
function Thumb({ id, src, index, onRemove, onPreview, onMakeCover }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style = { transform: CSS.Transform.toString(transform), transition }
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative aspect-[3/2] overflow-hidden rounded-lg bg-slate-100 ring-1 ring-line ${isDragging ? 'opacity-30' : ''}`}
    >
      <img src={src} alt={`車輛照片 ${index + 1}`} className="size-full object-cover" draggable={false} />

      {index === 0 && (
        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-md bg-accent-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
          <Star className="size-3 fill-current" />
          封面
        </span>
      )}
      {index > 0 && <span className="num absolute top-1.5 left-1.5 rounded-md bg-navy-950/60 px-1.5 py-0.5 text-[10px] font-medium text-white">{index + 1}</span>}

      {/* 拖曳把手（整張圖都可拖，這顆提供視覺提示與鍵盤操作） */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
        aria-label={`拖曳調整第 ${index + 1} 張照片順序`}
      />
      <span className="pointer-events-none absolute top-1.5 right-1.5 rounded-md bg-white/90 p-1 text-slate-600 opacity-0 shadow-sm transition group-hover:opacity-100">
        <GripVertical className="size-3.5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-navy-950/70 to-transparent p-1.5 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        {index > 0 && (
          <button type="button" onClick={onMakeCover} className="rounded-md bg-white/90 p-1 text-slate-700 hover:bg-white hover:text-accent-600" title="設為封面">
            <Star className="size-3.5" />
          </button>
        )}
        <button type="button" onClick={onPreview} className="rounded-md bg-white/90 p-1 text-slate-700 hover:bg-white" title="放大預覽">
          <ZoomIn className="size-3.5" />
        </button>
        <button type="button" onClick={onRemove} className="rounded-md bg-white/90 p-1 text-slate-700 hover:bg-white hover:text-red-600" title="移除">
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

/* ---------------- 多張照片上傳 ---------------- */
export default function ImageUploader({ value, onChange, max = 12, error }) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [activeId, setActiveId] = useState(null)

  // 以「索引:前綴」當作 dnd id（同一張照片重複上傳也不會衝突）
  const ids = value.map((src, i) => `${i}:${src.slice(-24)}`)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const addFiles = async (files) => {
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (!images.length) return toast('請選擇圖片檔案', 'error')
    const room = max - value.length
    if (room <= 0) return toast(`最多只能上傳 ${max} 張照片`, 'error')
    if (images.length > room) toast(`最多 ${max} 張，只會加入前 ${room} 張`, 'info')
    setBusy(true)
    const urls = await processFiles(images.slice(0, room), toast)
    setBusy(false)
    if (urls.length) {
      onChange([...value, ...urls])
      toast(`已上傳 ${urls.length} 張照片（已自動壓縮）`)
    }
  }

  const { over, bind } = useDropzone(addFiles)

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over || active.id === over.id) return
    onChange(arrayMove(value, ids.indexOf(active.id), ids.indexOf(over.id)))
  }

  const activeIndex = ids.indexOf(activeId)

  return (
    <div {...bind}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          addFiles([...e.target.files])
          e.target.value = ''
        }}
      />

      {value.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current.click()}
          className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
            over ? 'border-accent-500 bg-accent-50' : error ? 'border-red-300 bg-red-50/40' : 'border-slate-200 bg-slate-50/60 hover:border-accent-400 hover:bg-accent-50/40'
          }`}
        >
          {busy ? <Loader2 className="size-8 animate-spin text-accent-500" /> : <UploadCloud className="size-8 text-slate-400" />}
          <p className="mt-3 text-sm font-medium text-navy-900">{busy ? '壓縮處理中…' : '點擊或拖曳照片到這裡上傳'}</p>
          <p className="mt-1 text-xs text-slate-500">支援 JPG、PNG、WebP，可一次選多張，最多 {max} 張。上傳時自動壓縮。</p>
        </button>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => setActiveId(e.active.id)}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <div className={`grid grid-cols-2 gap-3 rounded-xl transition sm:grid-cols-3 xl:grid-cols-4 ${over ? 'bg-accent-50 ring-2 ring-accent-500 ring-offset-4' : ''}`}>
              {value.map((src, i) => (
                <Thumb
                  key={ids[i]}
                  id={ids[i]}
                  src={src}
                  index={i}
                  onPreview={() => setPreview(i)}
                  onRemove={() => onChange(value.filter((_, j) => j !== i))}
                  onMakeCover={() => onChange([src, ...value.filter((_, j) => j !== i)])}
                />
              ))}
              {value.length < max && (
                <button
                  type="button"
                  onClick={() => inputRef.current.click()}
                  disabled={busy}
                  className="flex aspect-[3/2] flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-accent-400 hover:bg-accent-50/40 hover:text-accent-600"
                >
                  {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                  <span className="mt-1 text-xs font-medium">{busy ? '處理中' : '新增照片'}</span>
                </button>
              )}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeId ? (
              <div className="aspect-[3/2] scale-105 cursor-grabbing overflow-hidden rounded-lg shadow-2xl ring-2 ring-accent-500">
                <img src={value[activeIndex]} alt="" className="size-full object-cover" />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {value.length > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <GripVertical className="size-3.5" />
          拖曳照片調整順序，第一張為封面照片。目前 {value.length} / {max} 張。
        </p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

      <Modal open={preview != null} onClose={() => setPreview(null)} size="xl">
        {preview != null && (
          <div className="relative bg-navy-950">
            <img src={value[preview]} alt="" className="mx-auto max-h-[80vh] w-auto" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
              <button className="btn-ghost bg-white/10 text-white hover:bg-white/20 hover:text-white" disabled={preview === 0} onClick={() => setPreview(preview - 1)}>
                上一張
              </button>
              <span className="num text-sm text-white/80">
                {preview + 1} / {value.length}
              </span>
              <button
                className="btn-ghost bg-white/10 text-white hover:bg-white/20 hover:text-white"
                disabled={preview === value.length - 1}
                onClick={() => setPreview(preview + 1)}
              >
                下一張
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ---------------- 單張圖片（文章封面、Logo） ---------------- */
export function SingleImageUpload({ value, onChange, aspect = 'aspect-[16/9]', label = '上傳圖片', hint, fit = 'cover', maxSize = 1280 }) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const handle = async (files) => {
    const f = files.find((x) => x.type.startsWith('image/'))
    if (!f) return toast('請選擇圖片檔案', 'error')
    setBusy(true)
    try {
      onChange(await compressImage(f, { maxSize, quality: fit === 'contain' ? 0.9 : 0.75 }))
    } catch (e) {
      toast(e.message, 'error')
    }
    setBusy(false)
  }
  const { over, bind } = useDropzone(handle)

  return (
    <div {...bind}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          handle([...e.target.files])
          e.target.value = ''
        }}
      />
      {value ? (
        <div className={`group relative overflow-hidden rounded-lg ring-1 ring-line ${aspect} ${fit === 'contain' ? 'bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]' : 'bg-slate-100'}`}>
          <img src={value} alt="" className={`size-full ${fit === 'contain' ? 'object-contain p-4' : 'object-cover'}`} />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-navy-950/50 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
            <button type="button" className="btn-outline px-3 py-1.5 text-xs" onClick={() => inputRef.current.click()}>
              更換
            </button>
            <button type="button" className="btn-outline px-3 py-1.5 text-xs text-red-600" onClick={() => onChange(null)}>
              移除
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current.click()}
          className={`flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition ${aspect} ${
            over ? 'border-accent-500 bg-accent-50' : 'border-slate-200 bg-slate-50/60 hover:border-accent-400 hover:bg-accent-50/40'
          }`}
        >
          {busy ? <Loader2 className="size-6 animate-spin text-accent-500" /> : <ImagePlus className="size-6 text-slate-400" />}
          <span className="mt-2 text-sm font-medium text-navy-900">{label}</span>
          {hint && <span className="mt-0.5 px-4 text-xs text-slate-500">{hint}</span>}
        </button>
      )}
    </div>
  )
}
