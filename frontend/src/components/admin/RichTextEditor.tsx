 import { useEditor, EditorContent } from "@tiptap/react";
 import StarterKit from "@tiptap/starter-kit";
 import Link from "@tiptap/extension-link";
 import Image from "@tiptap/extension-image";
 import Placeholder from "@tiptap/extension-placeholder";
 import { useEffect } from "react";
 import {
   Bold,
   Italic,
   List,
   ListOrdered,
   Quote,
   Undo,
   Redo,
   Link as LinkIcon,
   Image as ImageIcon,
   Heading1,
   Heading2,
   Heading3,
   Minus,
 } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { cn } from "@/lib/utils";
 
 interface RichTextEditorProps {
   content: string;
   onChange: (content: string) => void;
   placeholder?: string;
 }
 
 const MenuButton = ({
   onClick,
   isActive,
   disabled,
   children,
   title,
 }: {
   onClick: () => void;
   isActive?: boolean;
   disabled?: boolean;
   children: React.ReactNode;
   title: string;
 }) => (
   <Button
     type="button"
     variant="ghost"
     size="sm"
     onClick={onClick}
     disabled={disabled}
     title={title}
     className={cn(
       "h-8 w-8 p-0",
       isActive && "bg-accent text-accent-foreground"
     )}
   >
     {children}
   </Button>
 );
 
 const RichTextEditor: React.FC<RichTextEditorProps> = ({
   content,
   onChange,
   placeholder = "Tulis konten artikel di sini...",
 }) => {
   const editor = useEditor({
     extensions: [
       StarterKit.configure({
         heading: {
           levels: [1, 2, 3],
         },
       }),
       Link.configure({
         openOnClick: false,
         HTMLAttributes: {
           class: "text-primary underline",
         },
       }),
       Image.configure({
         HTMLAttributes: {
           class: "max-w-full rounded-lg",
         },
       }),
       Placeholder.configure({
         placeholder,
       }),
     ],
     content,
     onUpdate: ({ editor }) => {
       onChange(editor.getHTML());
     },
     editorProps: {
       attributes: {
         class:
           "prose prose-sm sm:prose max-w-none min-h-[200px] p-4 focus:outline-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-blockquote:border-primary prose-blockquote:text-muted-foreground",
       },
     },
   });
 
   useEffect(() => {
     if (editor && content !== editor.getHTML()) {
       editor.commands.setContent(content);
     }
   }, [content, editor]);
 
   const addLink = () => {
     const url = window.prompt("Masukkan URL:");
     if (url) {
       editor?.chain().focus().setLink({ href: url }).run();
     }
   };
 
   const addImage = () => {
     const url = window.prompt("Masukkan URL gambar:");
     if (url) {
       editor?.chain().focus().setImage({ src: url }).run();
     }
   };
 
   if (!editor) {
     return null;
   }
 
   return (
     <div className="border rounded-lg overflow-hidden bg-background">
       {/* Toolbar */}
       <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/30">
         <MenuButton
           onClick={() => editor.chain().focus().toggleBold().run()}
           isActive={editor.isActive("bold")}
           title="Bold"
         >
           <Bold className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().toggleItalic().run()}
           isActive={editor.isActive("italic")}
           title="Italic"
         >
           <Italic className="h-4 w-4" />
         </MenuButton>
         
         <div className="w-px h-6 bg-border mx-1" />
         
         <MenuButton
           onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
           isActive={editor.isActive("heading", { level: 1 })}
           title="Heading 1"
         >
           <Heading1 className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
           isActive={editor.isActive("heading", { level: 2 })}
           title="Heading 2"
         >
           <Heading2 className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
           isActive={editor.isActive("heading", { level: 3 })}
           title="Heading 3"
         >
           <Heading3 className="h-4 w-4" />
         </MenuButton>
         
         <div className="w-px h-6 bg-border mx-1" />
         
         <MenuButton
           onClick={() => editor.chain().focus().toggleBulletList().run()}
           isActive={editor.isActive("bulletList")}
           title="Bullet List"
         >
           <List className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().toggleOrderedList().run()}
           isActive={editor.isActive("orderedList")}
           title="Numbered List"
         >
           <ListOrdered className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().toggleBlockquote().run()}
           isActive={editor.isActive("blockquote")}
           title="Quote"
         >
           <Quote className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().setHorizontalRule().run()}
           title="Horizontal Rule"
         >
           <Minus className="h-4 w-4" />
         </MenuButton>
         
         <div className="w-px h-6 bg-border mx-1" />
         
         <MenuButton
           onClick={addLink}
           isActive={editor.isActive("link")}
           title="Add Link"
         >
           <LinkIcon className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={addImage}
           title="Add Image"
         >
           <ImageIcon className="h-4 w-4" />
         </MenuButton>
         
         <div className="w-px h-6 bg-border mx-1" />
         
         <MenuButton
           onClick={() => editor.chain().focus().undo().run()}
           disabled={!editor.can().undo()}
           title="Undo"
         >
           <Undo className="h-4 w-4" />
         </MenuButton>
         <MenuButton
           onClick={() => editor.chain().focus().redo().run()}
           disabled={!editor.can().redo()}
           title="Redo"
         >
           <Redo className="h-4 w-4" />
         </MenuButton>
       </div>
       
       {/* Editor Content */}
       <EditorContent editor={editor} />
     </div>
   );
 };
 
 export default RichTextEditor;