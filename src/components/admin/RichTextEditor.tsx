"use client";

import React, { useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button } from '@/components/ui/button';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Link2Off,
  Quote,
  Code,
  Minus,
  Eraser,
  Image as ImageIcon, // Import ImageIcon for the button
  Loader2, // For loading state
  XCircle, // For removing image
} from 'lucide-react';

// Tiptap extensions
import TiptapStrike from '@tiptap/extension-strike';
import TiptapSubscript from '@tiptap/extension-subscript';
import TiptapSuperscript from '@tiptap/extension-superscript';
import TiptapTextAlign from '@tiptap/extension-text-align';
import TiptapLink from '@tiptap/extension-link'; // Import Tiptap Link extension
import TiptapImage from '@tiptap/extension-image'; // Import Tiptap Image extension

import { useImageUpload } from '@/hooks/use-image-upload'; // Import useImageUpload hook
import Image from 'next/image'; // Import Next.js Image component

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  currentUser: any | null; // Add currentUser prop
  isAdmin: boolean; // Add isAdmin prop
}

export function RichTextEditor({ value, onChange, currentUser, isAdmin }: RichTextEditorProps) {
  const {
    imageUrl,
    uploading,
    handleImageUpload,
    handleRemoveImage,
    setImageUrl,
  } = useImageUpload({
    bucketName: 'news-images',
    initialImageUrl: null, // Initial image URL is managed by the editor content itself
    currentUser: currentUser, // Pass the current user
    isAdmin: isAdmin, // Pass the admin status
  });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
        heading: {
          levels: [1, 2, 3],
        },
        strike: false,
        link: false, // Disable default link extension from StarterKit
      }),
      TiptapStrike,
      TiptapSubscript,
      TiptapSuperscript,
      TiptapTextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TiptapLink.configure({ // Use the explicitly imported TiptapLink
        openOnClick: false,
        autolink: true,
      }),
      TiptapImage.configure({
        inline: true, // Allow images to be inline
        allowBase64: true, // Allow base64 images (useful for pasting)
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose dark:prose-invert max-w-none min-h-[200px] p-4 focus:outline-none',
      },
    },
    immediatelyRender: false, // Menambahkan opsi ini untuk mencegah kesalahan hidrasi
  });

  // Effect to insert image into editor once uploaded
  React.useEffect(() => {
    if (imageUrl && editor && !uploading) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      setImageUrl(null); // Clear the imageUrl after insertion
    }
  }, [imageUrl, editor, uploading, setImageUrl]);

  const setLink = useCallback(() => {
    const previousUrl = editor?.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);

    if (url === null) {
      return;
    }

    if (url === '') {
      editor?.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    await handleImageUpload(event);
    // The image will be inserted via the useEffect when imageUrl updates
  }, [handleImageUpload]);

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-md">
      <div className="flex flex-wrap gap-1 p-2 border-b bg-gray-50">
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          variant={editor.isActive('strike') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Strikethrough className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          disabled={!editor.can().chain().focus().toggleSubscript().run()}
          variant={editor.isActive('subscript') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Subscript className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          disabled={!editor.can().chain().focus().toggleSuperscript().run()}
          variant={editor.isActive('superscript') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Superscript className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          disabled={!editor.can().chain().focus().toggleHeading({ level: 1 }).run()}
          variant={editor.isActive('heading', { level: 1 }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          disabled={!editor.can().chain().focus().toggleHeading({ level: 2 }).run()}
          variant={editor.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          disabled={!editor.can().chain().focus().toggleHeading({ level: 3 }).run()}
          variant={editor.isActive('heading', { level: 3 }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={!editor.can().chain().focus().toggleBulletList().run()}
          variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={!editor.can().chain().focus().toggleOrderedList().run()}
          variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          variant={editor.isActive({ textAlign: 'left' }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          variant={editor.isActive({ textAlign: 'center' }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          variant={editor.isActive({ textAlign: 'right' }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          variant={editor.isActive({ textAlign: 'justify' }) ? 'secondary' : 'ghost'}
          size="icon"
        >
          <AlignJustify className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={setLink}
          variant={editor.isActive('link') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().unsetLink().run()}
          disabled={!editor.isActive('link')}
          variant="ghost"
          size="icon"
        >
          <Link2Off className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          disabled={!editor.can().chain().focus().toggleBlockquote().run()}
          variant={editor.isActive('blockquote') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
          variant={editor.isActive('codeBlock') ? 'secondary' : 'ghost'}
          size="icon"
        >
          <Code className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          disabled={!editor.can().chain().focus().setHorizontalRule().run()}
          variant="ghost"
          size="icon"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          variant="ghost"
          size="icon"
        >
          <Eraser className="h-4 w-4" />
        </Button>

        {/* Image Upload Button */}
        <label htmlFor="tiptap-image-upload" className="relative">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="cursor-pointer"
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
          </Button>
          <input
            id="tiptap-image-upload"
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}