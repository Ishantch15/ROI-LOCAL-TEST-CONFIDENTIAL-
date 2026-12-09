import { useParams } from 'react-router-dom'
import DocumentEditor from '@/components/documents/DocumentEditor'

export default function DocumentPage() {
     const { projectId, documentId } = useParams()

     return (
          <DocumentEditor
               projectId={projectId}
               documentId={documentId}
          />
     )
}
