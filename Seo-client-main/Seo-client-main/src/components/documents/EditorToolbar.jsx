import { Button } from '@/components/ui/button'
import { Bold, Italic, Underline, Code, Heading1, Heading2, List, ListOrdered, Quote } from 'lucide-react'
import { toggleBlock, toggleMark, isBlockActive, isMarkActive } from './DocumentEditor'

export default function EditorToolbar({ editor }) {
     const MarkButton = ({ format, icon: Icon }) => {
          const isActive = isMarkActive(editor, format)
          return (
               <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    onMouseDown={(event) => {
                         event.preventDefault()
                         toggleMark(editor, format)
                    }}
                    className="h-8 w-8 p-0">
                    <Icon className="h-4 w-4" />
               </Button>
          )
     }

     const BlockButton = ({ format, icon: Icon }) => {
          const isActive = isBlockActive(editor, format)
          return (
               <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    onMouseDown={(event) => {
                         event.preventDefault()
                         toggleBlock(editor, format)
                    }}
                    className="h-8 w-8 p-0">
                    <Icon className="h-4 w-4" />
               </Button>
          )
     }

     return (
          <div className="border-b px-4 py-2 flex items-center gap-1 bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0 z-10 shadow-sm">
               <MarkButton
                    format="bold"
                    icon={Bold}
               />
               <MarkButton
                    format="italic"
                    icon={Italic}
               />
               <MarkButton
                    format="underline"
                    icon={Underline}
               />
               <MarkButton
                    format="code"
                    icon={Code}
               />
               <div className="w-px h-6 bg-gray-300 mx-2" />
               <BlockButton
                    format="heading-one"
                    icon={Heading1}
               />
               <BlockButton
                    format="heading-two"
                    icon={Heading2}
               />
               <BlockButton
                    format="block-quote"
                    icon={Quote}
               />
               <div className="w-px h-6 bg-gray-300 mx-2" />
               <BlockButton
                    format="numbered-list"
                    icon={ListOrdered}
               />
               <BlockButton
                    format="bulleted-list"
                    icon={List}
               />
          </div>
     )
}
