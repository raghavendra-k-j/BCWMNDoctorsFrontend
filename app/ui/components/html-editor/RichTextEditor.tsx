import React, { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import {
  MdFormatBold,
  MdFormatItalic,
  MdFormatUnderlined,
  MdSubject,
  MdImage,
  MdFormatAlignLeft,
  MdFormatAlignCenter,
  MdFormatAlignRight,
  MdSuperscript,
  MdSubscript,
  MdFullscreen,
  MdFullscreenExit,
} from "react-icons/md";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link,
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Color,
      Highlight,
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHeadingDropdownOpen, setIsHeadingDropdownOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!editor) return null;

  // ===== Image Upload =====
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      editor.chain().focus().setImage({ src: base64 }).run();
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const triggerFileUpload = () => fileInputRef.current?.click();

  // ===== Toolbar Actions =====
  const toggleBold = () => editor.chain().focus().toggleBold().run();
  const toggleItalic = () => editor.chain().focus().toggleItalic().run();
  const toggleUnderline = () => editor.chain().focus().toggleUnderline().run();
  const setParagraph = () => editor.chain().focus().setParagraph().run();
  const setAlignment = (alignment: "left" | "center" | "right") =>
    editor.chain().focus().setTextAlign(alignment).run();

  const setHeading = (level: 1 | 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
    setIsHeadingDropdownOpen(false);
  };

  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  return (
    <div
      className={`border rounded bg-white ${
        isFullscreen
          ? "fixed top-0 left-0 right-0 bottom-0 z-50 p-4 flex flex-col"
          : "p-2"
      }`}
    >
      {/* Toolbar */}
      <div className="relative mb-2 flex justify-between items-center flex-wrap gap-2">
        <div className="flex flex-wrap gap-2 items-center">
          {/* Image Upload */}
          <button
          type="button"
            onClick={triggerFileUpload}
            className="text-sm px-2 py-1 hover:bg-gray-200 rounded"
            title="Insert Image"
          >
            <MdImage className="w-5 h-5" />
          </button>

          {/* Headings Dropdown */}
          <div className="relative">
            <button
            type="button"
              onClick={() => setIsHeadingDropdownOpen((prev) => !prev)}
              className="text-sm font-semibold px-2 py-1 hover:bg-gray-200 rounded"
              title="Headings"
            >
              H₁ ▾
            </button>
            {isHeadingDropdownOpen && (
              <div className="absolute z-10 mt-1 w-32 bg-white border border-gray-300 rounded shadow-lg">
                <button
                type="button"
                  onClick={() => setHeading(1)}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                >
                  H₁ Heading 1
                </button>
                <button
                type="button"
                  onClick={() => setHeading(2)}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                >
                  H₂ Heading 2
                </button>
                <button
                type="button"
                  onClick={() => setHeading(3)}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                >
                  H₃ Heading 3
                </button>
              </div>
            )}
          </div>

          {/* Basic Formatting */}
          <button
          type="button"
            onClick={toggleBold}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Bold"
          >
            <MdFormatBold className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={toggleItalic}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Italic"
          >
            <MdFormatItalic className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={toggleUnderline}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Underline"
          >
            <MdFormatUnderlined className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={setParagraph}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Paragraph"
          >
            <MdSubject className="w-5 h-5" />
          </button>

          {/* Text Alignment */}
          <button
          type="button"
            onClick={() => setAlignment("left")}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Align Left"
          >
            <MdFormatAlignLeft className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={() => setAlignment("center")}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Align Center"
          >
            <MdFormatAlignCenter className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={() => setAlignment("right")}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Align Right"
          >
            <MdFormatAlignRight className="w-5 h-5" />
          </button>

          {/* Super/Subscript */}
          <button
          type="button"
            onClick={() => editor.chain().focus().run()}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Superscript"
          >
            <MdSuperscript className="w-5 h-5" />
          </button>
          <button
          type="button"
            onClick={() => editor.chain().focus().run()}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title="Subscript"
          >
            <MdSubscript className="w-5 h-5" />
          </button>

          {/* Fullscreen */}
          <button
          type="button"
            onClick={toggleFullscreen}
            className="px-2 py-1 hover:bg-gray-200 rounded"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullscreen ? (
              <MdFullscreenExit className="w-5 h-5" />
            ) : (
              <MdFullscreen className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div
        className={`border border-gray-300 rounded p-2 ${
          isFullscreen ? "flex-1 overflow-y-auto" : ""
        }`}
      >
        <EditorContent editor={editor} className="min-h-[250px] prose" />
      </div>

      {/* Hidden Image Input */}
      <input
      type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
