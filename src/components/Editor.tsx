import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Color from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import { 
  Bold, Italic, Strikethrough, Underline as UnderlineIcon,
  Heading1, Heading2, Heading3, 
  List, ListOrdered, Quote,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Undo, Redo, Highlighter, Link as LinkIcon
} from 'lucide-react';

export default function Editor({ content, onChange, readOnly = false }: { content: string; onChange?: (html: string) => void; readOnly?: boolean }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Underline,
      Highlight.configure({ multicolor: true }),
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: content,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      if (onChange) {
        onChange(editor.getHTML());
      }
    },
  });

  if (!editor) {
    return null;
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL eingeben', previousUrl);

    // cancelled
    if (url === null) {
      return;
    }

    // empty
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    // update link
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <div className={`border-2 ${readOnly ? 'border-transparent' : 'border-black'} min-h-[400px] flex flex-col bg-white h-full transition-all`}>
      {!readOnly && (
        <div className="border-b-2 border-black p-2 flex flex-wrap gap-1 bg-gray-50 items-center sticky top-0 z-10 shadow-sm">
          {/* History */}
          <button onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} className="p-2 hover:bg-gray-200 transition-colors disabled:opacity-30" title="Rückgängig (Cmd+Z)">
            <Undo size={18} />
          </button>
          <button onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} className="p-2 hover:bg-gray-200 transition-colors disabled:opacity-30" title="Wiederholen (Cmd+Shift+Z)">
            <Redo size={18} />
          </button>
          
          <div className="w-px bg-gray-300 h-6 mx-1"></div>
          
          {/* Formatting */}
          <button onClick={() => editor.chain().focus().toggleBold().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('bold') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Fett (Cmd+B)">
            <Bold size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('italic') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Kursiv (Cmd+I)">
            <Italic size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('underline') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Unterstrichen (Cmd+U)">
            <UnderlineIcon size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleStrike().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('strike') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Durchgestrichen">
            <Strikethrough size={18} />
          </button>

          <div className="w-px bg-gray-300 h-6 mx-1"></div>

          {/* Colors */}
          <input type="color" onInput={(event) => editor.chain().focus().setColor((event.target as HTMLInputElement).value).run()} value={editor.getAttributes('textStyle').color || '#000000'} className="w-8 h-8 border-0 p-0 cursor-pointer rounded-full overflow-hidden" title="Textfarbe" />
          <button onClick={() => editor.chain().focus().toggleHighlight().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('highlight') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Hervorheben">
            <Highlighter size={18} />
          </button>

          <div className="w-px bg-gray-300 h-6 mx-1"></div>

          {/* Headings */}
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`p-2 hover:bg-gray-200 transition-colors font-bold ${editor.isActive('heading', { level: 1 }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Überschrift 1">
            <Heading1 size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`p-2 hover:bg-gray-200 transition-colors font-bold ${editor.isActive('heading', { level: 2 }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Überschrift 2">
            <Heading2 size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={`p-2 hover:bg-gray-200 transition-colors font-bold ${editor.isActive('heading', { level: 3 }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Überschrift 3">
            <Heading3 size={18} />
          </button>

          <div className="w-px bg-gray-300 h-6 mx-1"></div>

          {/* Alignment */}
          <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Linksbündig">
            <AlignLeft size={18} />
          </button>
          <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive({ textAlign: 'center' }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Zentriert">
            <AlignCenter size={18} />
          </button>
          <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive({ textAlign: 'right' }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Rechtsbündig">
            <AlignRight size={18} />
          </button>
          <button onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive({ textAlign: 'justify' }) ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Blocksatz">
            <AlignJustify size={18} />
          </button>

          <div className="w-px bg-gray-300 h-6 mx-1"></div>

          {/* Lists & Extras */}
          <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('bulletList') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Aufzählungsliste">
            <List size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('orderedList') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Nummerierte Liste">
            <ListOrdered size={18} />
          </button>
          <button onClick={() => editor.chain().focus().toggleBlockquote().run()} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('blockquote') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Zitat">
            <Quote size={18} />
          </button>
          <button onClick={setLink} className={`p-2 hover:bg-gray-200 transition-colors ${editor.isActive('link') ? 'bg-black text-white hover:bg-gray-800' : ''}`} title="Link einfügen">
            <LinkIcon size={18} />
          </button>
        </div>
      )}
      <EditorContent 
        editor={editor} 
        className={`flex-1 p-6 prose prose-lg sm:prose-base max-w-none focus:outline-none ${readOnly ? 'prose-p:my-4' : 'bg-white'}`} 
      />
    </div>
  );
}