const cropAndLoadImage = async (url) => {
     try {
          return new Promise((resolve) => {
               const img = new Image()
               img.crossOrigin = 'anonymous'

               img.onload = () => {
                    const canvas = document.createElement('canvas')
                    canvas.width = img.naturalWidth
                    canvas.height = img.naturalHeight
                    const ctx = canvas.getContext('2d')
                    ctx.drawImage(img, 0, 0)

                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
                    const data = imageData.data
                    let top = canvas.height
                    let bottom = 0

                    for (let y = 0; y < canvas.height; y++) {
                         for (let x = 0; x < canvas.width; x++) {
                              const alpha = data[(y * canvas.width + x) * 4 + 3]
                              if (alpha > 10) {
                                   if (y < top) top = y
                                   if (y > bottom) bottom = y
                              }
                         }
                    }
                    if (top >= bottom) {
                         resolve(canvas.toDataURL('image/png'))
                         return
                    }
                    const croppedHeight = bottom - top + 1
                    const croppedCanvas = document.createElement('canvas')
                    croppedCanvas.width = canvas.width
                    croppedCanvas.height = croppedHeight
                    const croppedCtx = croppedCanvas.getContext('2d')
                    croppedCtx.drawImage(canvas, 0, top, canvas.width, croppedHeight, 0, 0, canvas.width, croppedHeight)

                    resolve(croppedCanvas.toDataURL('image/png'))
               }

               img.onerror = () => resolve(null)
               img.src = url
          })
     } catch {
          return null
     }
}

const slateNodesToHtml = (nodes) => {
     if (!nodes || !Array.isArray(nodes)) return '<p>No content</p>'
     const result = nodes.map((node) => nodeToHtml(node)).join('')
     return result || '<p>No content</p>'
}

const nodeToHtml = (node) => {
     if (node.text !== undefined) {
          let text = escapeHtml(node.text)
          text = text.replace(/\n/g, '<br/>')
          if (!text) text = ' '

          if (node.bold) text = `<strong>${text}</strong>`
          if (node.italic) text = `<em>${text}</em>`
          if (node.underline) text = `<u>${text}</u>`
          if (node.code) text = `<code style="background:#f3f4f6;padding:2px 4px;border-radius:3px;font-size:0.9em;">${text}</code>`

          return text
     }

     const childrenHtml = node.children ? node.children.map(nodeToHtml).join('') : '&nbsp;'

     switch (node.type) {
          case 'heading-one':
               return `<h1 style="font-size:20pt;font-weight:700;margin:0 0 12px 0;line-height:1.3;color:#111827;padding-bottom:6px;border-bottom:2px solid #e5e7eb;">${childrenHtml}</h1>`

          case 'heading-two':
               return `<h2 style="font-size:15pt;font-weight:600;margin:16px 0 8px 0;line-height:1.3;color:#1f2937;">${childrenHtml}</h2>`

          case 'block-quote':
               return `<blockquote style="border-left:4px solid #3b5bdb;margin:12px 0;padding:8px 16px;color:#4b5563;font-style:italic;background:#f0f4ff;">${childrenHtml}</blockquote>`

          case 'bulleted-list':
               return `<ul style="margin:8px 0 8px 0;padding-left:20px;">${childrenHtml}</ul>`

          case 'numbered-list':
               return `<ol style="margin:8px 0 8px 0;padding-left:20px;">${childrenHtml}</ol>`

          case 'list-item':
               return `<li style="margin:4px 0;line-height:1.6;color:#1f2937;">${childrenHtml}</li>`

          case 'paragraph':
          default: {
               const isEmpty = !childrenHtml || childrenHtml.trim() === '' || childrenHtml === '&nbsp;'
               if (isEmpty) return `<p style="margin:0;min-height:14px;">&nbsp;</p>`
               return `<p style="margin:0 0 10px 0;line-height:1.6;color:#1f2937;">${childrenHtml}</p>`
          }
     }
}

const escapeHtml = (text) => {
     if (!text) return ''
     return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')
}

export const generateDocumentPDF = async (title, slateContent, options = {}) => {
     const html2pdf = (await import('html2pdf.js')).default

     const logoBase64 = await cropAndLoadImage('/4.png')

     const logoHtml = logoBase64 ? `<img src="${logoBase64}" alt="Logo" style="height:50px;width:auto;object-fit:contain;display:block;" />` : ''

     const bodyHtml = slateNodesToHtml(slateContent)

     const safeFilename =
          (title || 'document')
               .replace(/[^a-z0-9\s\-_]/gi, ' ')
               .trim()
               .replace(/\s+/g, '_') || 'document'

     const generatedDate = new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
     })

     const fullHtml = `
     <div style="
          font-family: Arial, Helvetica, sans-serif;
          font-size: 11pt;
          color: #1f2937;
          background: #ffffff;
          width: 100%;
          margin: 0;
          padding: 0;
     ">

          <!-- ===== BLUE HEADER SECTION ===== -->
          <div style="
               background: linear-gradient(135deg, #1a3ab8 0%, #2a52d4 100%);
               width: 100%;
               padding: 22px 28px;
               display: flex;
               align-items: center;
               justify-content: space-between;
               box-sizing: border-box;
               margin-bottom: 30px;
          ">
               <!-- Left: Logo only -->
               <div style="display: flex; align-items: center;">
                    ${logoHtml}
               </div>

               <!-- Right: Date only -->
               <div style="
                    color: rgba(255,255,255,0.90);
                    font-size: 10pt;
                    text-align: right;
               ">${generatedDate}</div>
          </div>

          <!-- ===== WHITE CONTENT SECTION ===== -->
          <div style="
               padding: 0 28px 28px 28px;
               word-break: break-word;
               overflow-wrap: break-word;
               line-height: 1.7;
          ">
               <!-- Document Title as H1 heading -->
               <h1 style="
                    font-size: 22pt;
                    font-weight: 700;
                    color: #111827;
                    margin: 0 0 20px 0;
                    padding-bottom: 12px;
                    border-bottom: 2px solid #e5e7eb;
                    line-height: 1.2;
               ">${escapeHtml(title || 'Untitled Document')}</h1>

               <!-- Document Body -->
               ${bodyHtml}
          </div>

     </div>
     `

     const pdfOptions = {
          margin: 0,
          filename: `${safeFilename}.pdf`,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: {
               scale: 2,
               useCORS: true,
               allowTaint: true,
               logging: false,
               backgroundColor: '#ffffff',
               width: 794,
               windowWidth: 794
          },
          jsPDF: {
               unit: 'mm',
               format: 'a4',
               orientation: 'portrait'
          },
          pagebreak: { mode: ['css', 'legacy'] },
          ...options
     }

     await html2pdf().set(pdfOptions).from(fullHtml, 'string').save()
}
