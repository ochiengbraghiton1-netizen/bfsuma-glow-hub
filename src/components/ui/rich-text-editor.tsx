import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import FontSize from '@/lib/tiptap-font-size';
import LineHeight from '@/lib/tiptap-line-height';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Link as LinkIcon,
  Image as ImageIcon,
  Youtube as YoutubeIcon,
  Undo,
  Redo,
  Quote,
  Code,
  Strikethrough,
  Upload,
  Loader2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  FileCode,
  AlertTriangle,
  Indent,
  Outdent,
  Grid3X3,
  Rows3,
  Columns3,
  Table2,
  Plus,
  Minus,
  Trash2,
  FileInput,
  Eye,
} from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: string;
}

const MenuButton = ({
  onClick,
  isActive,
  children,
  title,
  disabled,
}: {
  onClick: () => void;
  isActive?: boolean;
  children: React.ReactNode;
  title: string;
  disabled?: boolean;
}) => (
  <Button
    type="button"
    variant="ghost"
    size="sm"
    onClick={onClick}
    disabled={disabled}
    className={cn(
      'h-8 w-8 p-0 shrink-0',
      isActive && 'bg-primary/15 text-primary ring-1 ring-primary/30'
    )}
    title={title}
  >
    {children}
  </Button>
);

const Divider = () => <div className="w-px h-6 bg-border mx-0.5 shrink-0" />;

const AlignedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      alignment: {
        default: 'center',
        parseHTML: (element: HTMLElement) => element.getAttribute('data-alignment') || 'center',
        renderHTML: (attributes: { alignment?: string }) => {
          const alignment = attributes.alignment === 'left' || attributes.alignment === 'right' ? attributes.alignment : 'center';
          return {
            'data-alignment': alignment,
            style: `display:block;margin-left:${alignment === 'right' ? 'auto' : alignment === 'center' ? 'auto' : '0'};margin-right:${alignment === 'left' ? 'auto' : '0'}`,
          };
        },
      },
    };
  },
});

const sanitizeImportedContent = async (source: string): Promise<string> => {
  const parsed = /<\s*[a-z][\s\S]*>/i.test(source)
    ? source
    : await marked.parse(source, { gfm: true, breaks: false });
  const document = new DOMParser().parseFromString(parsed, 'text/html');

  document.querySelectorAll('iframe').forEach((frame) => {
    const src = frame.getAttribute('src');
    let approved = false;
    try {
      const url = new URL(src || '', window.location.origin);
      approved = ['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)
        && url.pathname.startsWith('/embed/');
    } catch {
      approved = false;
    }
    if (!approved) frame.remove();
  });

  return DOMPurify.sanitize(document.body.innerHTML, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'referrerpolicy', 'title', 'width', 'height'],
  });
};

const RichTextEditor = ({
  content,
  onChange,
  placeholder = 'Start writing...',
  className,
  minHeight = '200px',
}: RichTextEditorProps) => {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageAlignment, setImageAlignment] = useState<'left' | 'center' | 'right'>('center');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadAlignment, setUploadAlignment] = useState<'left' | 'center' | 'right'>('center');
  const [youtubeDialogOpen, setYoutubeDialogOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importSource, setImportSource] = useState('');
  const [importPreview, setImportPreview] = useState('');
  const [importPreviewError, setImportPreviewError] = useState('');
  const [previewingImport, setPreviewingImport] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [h1Count, setH1Count] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedSelectionRef = useRef<{ from: number; to: number } | null>(null);
  const { toast } = useToast();

  const editor = useEditor({
    extensions: [
      (StarterKit as any).configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
          HTMLAttributes: {},
        },
        bulletList: {
          HTMLAttributes: {},
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          HTMLAttributes: {},
          keepMarks: true,
          keepAttributes: false,
        },
        listItem: {
          HTMLAttributes: {},
        },
        blockquote: {
          HTMLAttributes: {},
        },
      }),
      TextStyle,
      FontSize as any,
      LineHeight as any,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
          class: 'text-primary underline cursor-pointer',
        },
      }),
      AlignedImage.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg my-4',
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: { class: 'rich-text-table' },
      }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({
        width: 640,
        height: 360,
        HTMLAttributes: {
          class: 'rounded-lg my-4',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      isInternalUpdate.current = true;
      const html = editor.getHTML();
      onChange(html);
      const matches = html.match(/<h1[\s>]/g);
      setH1Count(matches ? matches.length : 0);
    },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm sm:prose lg:prose-lg dark:prose-invert max-w-none focus:outline-none px-6 py-4',
          'prose-headings:font-bold',
          'prose-h1:text-3xl prose-h1:mb-4 prose-h1:mt-6',
          'prose-h2:text-2xl prose-h2:mb-3 prose-h2:mt-5',
          'prose-h3:text-xl prose-h3:mb-2 prose-h3:mt-4',
          'prose-h4:text-lg prose-h4:mb-2 prose-h4:mt-3',
          'prose-h5:text-base prose-h5:font-bold prose-h5:mb-1 prose-h5:mt-3',
          'prose-h6:text-sm prose-h6:font-bold prose-h6:mb-1 prose-h6:mt-2',
          'prose-p:my-2 prose-p:leading-relaxed',
          'prose-ul:my-3 prose-ol:my-3',
          'prose-ul:list-disc prose-ol:list-decimal prose-ul:pl-6 prose-ol:pl-6',
          'prose-li:my-1 prose-li:leading-relaxed',
          'prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:my-4',
          'prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm',
          'prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg prose-pre:my-4',
        ),
      },
    },
  });

  // Only sync external content changes (e.g., when opening edit dialog with new data)
  // Use a ref to track whether this is an external update vs internal typing
  const isInternalUpdate = useRef(false);

  useEffect(() => {
    if (editor && !isInternalUpdate.current && content !== editor.getHTML()) {
      editor.commands.setContent(content || '');
    }
    isInternalUpdate.current = false;
    // Sync h1 count on external content load
    if (content) {
      const matches = content.match(/<h1[\s>]/g);
      setH1Count(matches ? matches.length : 0);
    }
  }, [content, editor]);

  const addLink = useCallback(() => {
    if (linkUrl && editor) {
      const attrs = {
        href: linkUrl,
        target: linkNewTab ? '_blank' : null,
        rel: linkNewTab ? 'noopener noreferrer' : null,
      };
      chain().focus().extendMarkRange('link').setLink(attrs).run();
      setLinkUrl('');
      setLinkNewTab(true);
      setLinkDialogOpen(false);
    }
  }, [editor, linkUrl, linkNewTab]);

  const addImageByUrl = useCallback(() => {
    if (imageUrl && imageAlt.trim() && editor) {
      let safeUrl: URL;
      try {
        safeUrl = new URL(imageUrl);
      } catch {
        toast({ title: 'Invalid image URL', description: 'Use a valid HTTPS or HTTP image link.', variant: 'destructive' });
        return;
      }
      if (!['https:', 'http:'].includes(safeUrl.protocol)) {
        toast({ title: 'Invalid image URL', description: 'Use a valid HTTPS or HTTP image link.', variant: 'destructive' });
        return;
      }
      const selection = savedSelectionRef.current;
      if (selection) {
        editor.commands.insertContentAt(selection, { type: 'image', attrs: { src: safeUrl.toString(), alt: imageAlt.trim(), alignment: imageAlignment } });
      } else {
        chain().focus().setImage({ src: safeUrl.toString(), alt: imageAlt.trim(), alignment: imageAlignment }).run();
      }
      savedSelectionRef.current = null;
      setImageUrl('');
      setImageAlt('');
      setImageDialogOpen(false);
    }
  }, [editor, imageUrl, imageAlt, imageAlignment, toast]);

  const addYoutube = useCallback(() => {
    if (youtubeUrl && editor) {
      chain().focus().setYoutubeVideo({ src: youtubeUrl }).run();
      setYoutubeUrl('');
      setYoutubeDialogOpen(false);
    }
  }, [editor, youtubeUrl]);

  const handleImageUpload = useCallback(async () => {
    if (!editor || !pendingImage || !uploadAlt.trim()) return;
    setUploading(true);
    try {
      const file = pendingImage;
      const fileExt = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
      const fileName = `blog-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `blog-images/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('products').upload(filePath, file, { contentType: file.type, cacheControl: '31536000' });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(filePath);
      const selection = savedSelectionRef.current;
      if (selection) {
        editor.commands.insertContentAt(selection, { type: 'image', attrs: { src: publicUrl, alt: uploadAlt.trim(), alignment: uploadAlignment } });
      } else {
        chain().focus().setImage({ src: publicUrl, alt: uploadAlt.trim(), alignment: uploadAlignment }).run();
      }
      savedSelectionRef.current = null;
      setPendingImage(null);
      setUploadAlt('');
      setUploadDialogOpen(false);
      toast({ title: 'Image uploaded', description: 'Image has been added to the content' });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ title: 'Upload failed', description: 'Failed to upload image. Please try again.', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  }, [editor, pendingImage, uploadAlt, uploadAlignment, toast]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const supportedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!supportedTypes.includes(file.type)) {
        toast({ title: 'Invalid file type', description: 'Upload a JPEG, PNG, WebP, or GIF image.', variant: 'destructive' });
      } else if (file.size > 5 * 1024 * 1024) {
        toast({ title: 'File too large', description: 'Please upload an image smaller than 5MB', variant: 'destructive' });
      } else {
        setPendingImage(file);
        setUploadAlt('');
        setUploadAlignment('center');
        setUploadDialogOpen(true);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [toast]);

  const previewImportedContent = useCallback(async () => {
    setPreviewingImport(true);
    setImportPreviewError('');
    try {
      const safeHtml = await sanitizeImportedContent(importSource);
      setImportPreview(safeHtml);
    } catch {
      setImportPreviewError('This content could not be previewed. Check the pasted text and try again.');
    } finally {
      setPreviewingImport(false);
    }
  }, [importSource]);

  const applyImportedContent = useCallback(async (mode: 'append' | 'replace') => {
    if (!editor || !importSource.trim()) return;
    try {
      const safeHtml = await sanitizeImportedContent(importSource);
      if (mode === 'replace') {
        editor.commands.setContent(safeHtml);
      } else {
        const selection = savedSelectionRef.current || {
          from: editor.state.selection.from,
          to: editor.state.selection.to,
        };
        editor.commands.insertContentAt(selection, safeHtml);
      }
      savedSelectionRef.current = null;
      setImportDialogOpen(false);
      setImportPreview('');
      setImportPreviewError('');
      toast({ title: mode === 'append' ? 'Content added' : 'Content replaced', description: 'Imported content was cleaned and inserted.' });
    } catch {
      setImportPreviewError('This content could not be imported. Check the pasted text and try again.');
    }
  }, [editor, importSource, toast]);

  if (!editor) return null;

  // TipTap v3 command type augmentations don't always merge across nested @tiptap/core
  // copies. Cast to any so chained extension commands (toggleBold, toggleHeading, etc.)
  // type-check while runtime behavior remains identical.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chain = () => ((editor as any).chain() as any);

  return (
    <div className={cn('border border-input rounded-lg bg-background shadow-sm', className)}>
      <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />

      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 p-2 border-b border-input bg-muted/50 backdrop-blur-sm rounded-t-lg">
        {/* Font size selector */}
        <select
          value={editor.getAttributes('textStyle').fontSize || ''}
          onChange={(e) => {
            const val = e.target.value;
            if (val) {
              chain().focus().setFontSize(val).run();
            } else {
              chain().focus().unsetFontSize().run();
            }
          }}
          className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring shrink-0"
          title="Font Size"
        >
          <option value="">Default</option>
          <option value="12px">12px</option>
          <option value="14px">14px</option>
          <option value="16px">16px</option>
          <option value="18px">18px</option>
          <option value="20px">20px</option>
          <option value="24px">24px</option>
          <option value="28px">28px</option>
          <option value="32px">32px</option>
          <option value="36px">36px</option>
          <option value="48px">48px</option>
        </select>

        {/* Line spacing selector */}
        <select
          value={editor.getAttributes('paragraph').lineHeight || editor.getAttributes('heading').lineHeight || ''}
          onChange={(e) => {
            const val = e.target.value;
            if (val) {
              chain().focus().setLineHeight(val).run();
            } else {
              chain().focus().unsetLineHeight().run();
            }
          }}
          className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring shrink-0"
          title="Line Spacing"
        >
          <option value="">Spacing</option>
          <option value="1">1.0×</option>
          <option value="1.25">1.25×</option>
          <option value="1.5">1.5×</option>
          <option value="1.75">1.75×</option>
          <option value="2">2.0×</option>
          <option value="2.5">2.5×</option>
          <option value="3">3.0×</option>
        </select>

        <Divider />

        {/* Text formatting */}
        <MenuButton onClick={() => chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold (Ctrl+B)">
          <Bold className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic (Ctrl+I)">
          <Italic className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline (Ctrl+U)">
          <UnderlineIcon className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Strikethrough">
          <Strikethrough className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleCode().run()} isActive={editor.isActive('code')} title="Inline Code">
          <Code className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* Headings */}
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })} title="Heading 1">
          <Heading1 className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })} title="Heading 2">
          <Heading2 className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive('heading', { level: 3 })} title="Heading 3">
          <Heading3 className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 4 }).run()} isActive={editor.isActive('heading', { level: 4 })} title="Heading 4">
          <Heading4 className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 5 }).run()} isActive={editor.isActive('heading', { level: 5 })} title="Heading 5">
          <Heading5 className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleHeading({ level: 6 }).run()} isActive={editor.isActive('heading', { level: 6 })} title="Heading 6">
          <Heading6 className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* Lists & blocks */}
        <MenuButton onClick={() => chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Bullet List">
          <List className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Numbered List">
          <ListOrdered className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().sinkListItem('listItem').run()} disabled={!editor.can().sinkListItem('listItem')} title="Indent (Tab)">
          <Indent className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().liftListItem('listItem').run()} disabled={!editor.can().liftListItem('listItem')} title="Outdent (Shift+Tab)">
          <Outdent className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Quote">
          <Quote className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().toggleCodeBlock().run()} isActive={editor.isActive('codeBlock')} title="Code Block">
          <FileCode className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* Alignment */}
        <MenuButton onClick={() => chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Align Left">
          <AlignLeft className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Align Center">
          <AlignCenter className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Align Right">
          <AlignRight className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* Media & links */}
        <MenuButton onClick={() => setLinkDialogOpen(true)} title="Add Link">
          <LinkIcon className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => fileInputRef.current?.click()} title="Upload Image" disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        </MenuButton>
        <MenuButton onClick={() => setImageDialogOpen(true)} title="Add Image by URL">
          <ImageIcon className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => setYoutubeDialogOpen(true)} title="Add YouTube Video">
          <YoutubeIcon className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* Undo/Redo */}
        <MenuButton onClick={() => chain().focus().undo().run()} title="Undo">
          <Undo className="h-4 w-4" />
        </MenuButton>
        <MenuButton onClick={() => chain().focus().redo().run()} title="Redo">
          <Redo className="h-4 w-4" />
        </MenuButton>

        <Divider />

        {/* HTML Debug */}
        <MenuButton onClick={() => setShowHtml(!showHtml)} isActive={showHtml} title="View HTML Source">
          <Code className="h-4 w-4" />
        </MenuButton>
      </div>

      {/* Editor content area - desktop optimized */}
      <div style={{ minHeight }} className="overflow-auto max-h-[70vh]">
        <div className="max-w-[900px] mx-auto">
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* H1 SEO Warning */}
      {h1Count > 1 && (
        <div className="flex items-center gap-2 px-3 py-2 border-t border-destructive/30 bg-destructive/10 text-destructive text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>SEO Warning: {h1Count} H1 headings detected. Use only <strong>one H1</strong> per page for best SEO. Use H2/H3 for subsections.</span>
        </div>
      )}

      {showHtml && (
        <div className="border-t border-input">
          <div className="flex items-center justify-between px-3 py-1.5 bg-muted/50">
            <span className="text-xs font-medium text-muted-foreground">HTML Source</span>
          </div>
          <pre className="p-3 text-xs font-mono overflow-auto max-h-[200px] bg-muted/20 whitespace-pre-wrap break-all">
            {editor.getHTML()}
          </pre>
        </div>
      )}

      {/* Link Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="z-50">
          <DialogHeader>
            <DialogTitle>Add Link</DialogTitle>
            <DialogDescription>Enter the URL for the link</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="link-url">URL</Label>
              <Input id="link-url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://example.com or /blog/post-slug" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={linkNewTab} onChange={(e) => setLinkNewTab(e.target.checked)} className="rounded" />
              <span className="text-sm">Open in new tab</span>
            </label>
            <p className="text-xs text-muted-foreground">
              Internal links: /blog/slug, /p/product-slug, /#products<br />
              External links: https://wa.me/254...
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>Cancel</Button>
            <Button onClick={addLink}>Add Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image URL Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="z-50">
          <DialogHeader>
            <DialogTitle>Add Image by URL</DialogTitle>
            <DialogDescription>Enter the URL of an image to embed</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="image-url">Image URL</Label>
              <Input id="image-url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/image.jpg" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImageDialogOpen(false)}>Cancel</Button>
            <Button onClick={addImageByUrl}>Add Image</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* YouTube Dialog */}
      <Dialog open={youtubeDialogOpen} onOpenChange={setYoutubeDialogOpen}>
        <DialogContent className="z-50">
          <DialogHeader>
            <DialogTitle>Add YouTube Video</DialogTitle>
            <DialogDescription>Enter the YouTube video URL</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="youtube-url">YouTube URL</Label>
              <Input id="youtube-url" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setYoutubeDialogOpen(false)}>Cancel</Button>
            <Button onClick={addYoutube}>Add Video</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RichTextEditor;
