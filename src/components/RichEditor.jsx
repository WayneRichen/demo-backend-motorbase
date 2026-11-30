import { useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react'
import { compressImage } from '../utils/image'
import { useToast } from '../store/ToastContext'
import { Modal } from './ui'

function ToolButton({ onClick, active, disabled, title, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()} // 保持編輯器焦點與選取範圍
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={`flex size-8 shrink-0 items-center justify-center rounded-md transition disabled:opacity-30 ${
        active ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
      }`}
    >
      {children}
    </button>
  )
}

const Divider = () => <span className="mx-1 h-5 w-px shrink-0 bg-line" />

export default function RichEditor({ value, onChange }) {
  const toast = useToast()
  const fileRef = useRef(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Underline,
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } }),
      Placeholder.configure({ placeholder: '開始撰寫文章內容… 可使用上方工具列設定標題、清單、插入圖片。' }),
    ],
    content: value,
    editorProps: { attributes: { class: 'rich-content px-5 py-4 sm:px-8 sm:py-6' } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  })

  if (!editor) return <div className="min-h-[420px] rounded-xl border border-line bg-white" />

  const insertImage = async (file) => {
    if (!file) return
    try {
      const src = await compressImage(file, { maxSize: 1200 })
      editor.chain().focus().setImage({ src, alt: file.name.replace(/\.[^.]+$/, '') }).run()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const openLink = () => {
    setLinkUrl(editor.getAttributes('link').href || 'https://')
    setLinkOpen(true)
  }
  const applyLink = () => {
    const url = linkUrl.trim()
    if (!url || url === 'https://') editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    setLinkOpen(false)
  }

  const words = editor.getText().replace(/\s/g, '').length

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-accent-500 focus-within:ring-3 focus-within:ring-accent-500/15">
      <div className="thin-scroll sticky top-0 z-[1] flex items-center gap-0.5 overflow-x-auto border-b border-line bg-slate-50/80 px-2 py-1.5">
        <ToolButton title="內文" active={editor.isActive('paragraph')} onClick={() => editor.chain().focus().setParagraph().run()}>
          <Pilcrow className="size-4" />
        </ToolButton>
        <ToolButton title="大標題 H2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-4" />
        </ToolButton>
        <ToolButton title="小標題 H3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton title="粗體" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="size-4" />
        </ToolButton>
        <ToolButton title="斜體" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="size-4" />
        </ToolButton>
        <ToolButton title="底線" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <UnderlineIcon className="size-4" />
        </ToolButton>
        <ToolButton title="刪除線" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <Strikethrough className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton title="項目清單" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="size-4" />
        </ToolButton>
        <ToolButton title="編號清單" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="size-4" />
        </ToolButton>
        <ToolButton title="引言" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote className="size-4" />
        </ToolButton>
        <ToolButton title="分隔線" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton title="插入連結" active={editor.isActive('link')} onClick={openLink}>
          <Link2 className="size-4" />
        </ToolButton>
        {editor.isActive('link') && (
          <ToolButton title="移除連結" onClick={() => editor.chain().focus().unsetLink().run()}>
            <Unlink className="size-4" />
          </ToolButton>
        )}
        <ToolButton title="插入圖片" onClick={() => fileRef.current.click()}>
          <ImagePlus className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton title="復原" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 className="size-4" />
        </ToolButton>
        <ToolButton title="重做" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 className="size-4" />
        </ToolButton>
        <span className="num ml-auto pr-2 pl-3 text-xs whitespace-nowrap text-slate-400">{words} 字</span>
      </div>

      <EditorContent editor={editor} />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          insertImage(e.target.files[0])
          e.target.value = ''
        }}
      />

      <Modal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="插入連結"
        size="sm"
        footer={
          <>
            <button type="button" className="btn-outline" onClick={() => setLinkOpen(false)}>
              取消
            </button>
            <button type="button" className="btn-primary" onClick={applyLink}>
              套用
            </button>
          </>
        }
      >
        <div className="p-5">
          <label className="label">網址</label>
          <input
            className="input"
            value={linkUrl}
            autoFocus
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              }
            }}
          />
          <p className="mt-2 text-xs text-slate-400">請先選取文字再插入連結；清空網址即可移除連結。</p>
        </div>
      </Modal>
    </div>
  )
}
