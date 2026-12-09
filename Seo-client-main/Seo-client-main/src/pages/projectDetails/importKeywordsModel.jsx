import { useState, useEffect, useRef } from 'react'
import { X, Upload, CheckCircle, AlertCircle, Download } from 'lucide-react'
import toast from 'react-hot-toast'

const ImportKeywordsModal = ({ isOpen, onClose, onImportComplete, projectId, api }) => {
     const [isAnimating, setIsAnimating] = useState(false)
     const [uploadedFile, setUploadedFile] = useState(null)
     const [fileData, setFileData] = useState([])
     const [fileHeaders, setFileHeaders] = useState([])
     const [isDragging, setIsDragging] = useState(false)
     const [validationErrors, setValidationErrors] = useState([])
     const [isValid, setIsValid] = useState(false)
     const [isImporting, setIsImporting] = useState(false)
     const [existingKeywords, setExistingKeywords] = useState([])
     const [duplicateCount, setDuplicateCount] = useState(0)
     const [newKeywordsCount, setNewKeywordsCount] = useState(0)

     const fileInputRef = useRef(null)

     useEffect(() => {
          if (isOpen) {
               setIsAnimating(true)
               document.body.style.overflow = 'hidden'
               // Fetch existing keywords when modal opens
               fetchExistingKeywords()
          } else {
               setIsAnimating(false)
               document.body.style.overflow = 'unset'
          }

          return () => {
               document.body.style.overflow = 'unset'
          }
     }, [isOpen])

     const fetchExistingKeywords = async () => {
          if (!projectId || !api) return

          try {
               const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)
               if (response.data.success) {
                    const keywords = response.data.data.targetKeywords || []
                    setExistingKeywords(keywords.map((k) => k.name.toLowerCase()))
               }
          } catch {
               // If 404 or error, just set empty array
               setExistingKeywords([])
          }
     }

     const handleClose = () => {
          setIsAnimating(false)
          setTimeout(() => {
               onClose()
               resetState()
          }, 300)
     }

     const resetState = () => {
          setUploadedFile(null)
          setFileData([])
          setFileHeaders([])
          setValidationErrors([])
          setIsValid(false)
          setDuplicateCount(0)
          setNewKeywordsCount(0)
     }

     const handleBackdropClick = (e) => {
          if (e.target === e.currentTarget) {
               handleClose()
          }
     }

     const handleDragOver = (e) => {
          e.preventDefault()
          setIsDragging(true)
     }

     const handleDragLeave = (e) => {
          e.preventDefault()
          setIsDragging(false)
     }

     const handleDrop = (e) => {
          e.preventDefault()
          setIsDragging(false)
          const file = e.dataTransfer.files[0]
          if (file) {
               handleFileUpload(file)
          }
     }

     const handleFileSelect = (e) => {
          const file = e.target.files[0]
          if (file) {
               handleFileUpload(file)
          }
     }

     const handleDownloadExample = () => {
          const link = document.createElement('a')
          link.href = '/example-keyword.csv'
          link.download = 'example-keyword.csv'
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
     }

     const validateKeywordData = (data, headers) => {
          const errors = []

          // Check if headers match expected fields
          const lowerHeaders = headers.map((h) => h?.toLowerCase() || '')
          const hasName = lowerHeaders.includes('name')
          const hasPosition = lowerHeaders.includes('position')

          if (!hasName) {
               errors.push('Missing required column: "name"')
          }
          if (!hasPosition) {
               errors.push('Missing required column: "position"')
          }

          if (errors.length > 0) {
               return { isValid: false, errors }
          }

          // Validate each row
          data.forEach((row, index) => {
               const rowNum = index + 1

               // Check required fields
               if (!row?.name || row.name.trim() === '') {
                    errors.push(`Row ${rowNum}: Missing keyword name`)
               }

               if (!row?.position || row.position.trim() === '') {
                    errors.push(`Row ${rowNum}: Missing position`)
               } else {
                    const pos = parseInt(row.position)
                    if (isNaN(pos) || pos < 1) {
                         errors.push(`Row ${rowNum}: Position must be a positive number`)
                    }
               }

               // Validate optional fields if present
               if (row.volume && row.volume.trim() !== '') {
                    const vol = parseInt(row.volume)
                    if (isNaN(vol) || vol < 0) {
                         errors.push(`Row ${rowNum}: Volume must be a non-negative number`)
                    }
               }

               if (row.url && row.url.trim() !== '') {
                    try {
                         new URL(row.url)
                    } catch {
                         errors.push(`Row ${rowNum}: Invalid URL format`)
                    }
               }
          })

          return {
               isValid: errors.length === 0,
               errors
          }
     }

     const handleFileUpload = (file) => {
          const allowedTypes = ['.csv']
          const fileExtension = '.' + file.name.split('.').pop().toLowerCase()

          if (!allowedTypes.includes(fileExtension)) {
               toast.error('Please upload a valid CSV file')
               return
          }

          setUploadedFile(file)
          setValidationErrors([])
          setIsValid(false)
          setDuplicateCount(0)
          setNewKeywordsCount(0)

          const reader = new FileReader()
          reader.onload = (e) => {
               const text = e.target.result
               const lines = text.split('\n').filter((line) => line.trim())

               if (lines.length > 0) {
                    const headers = lines[0].split(',').map((h) => h.trim())
                    setFileHeaders(headers)

                    // Parse all data rows
                    const data = lines.slice(1).map((line) => {
                         const values = line.split(',').map((v) => v.trim())
                         const row = {}
                         headers.forEach((header, index) => {
                              row[header?.toLowerCase() || ''] = values[index] || ''
                         })
                         return row
                    })

                    setFileData(data)

                    // Validate the data
                    const validation = validateKeywordData(data, headers)
                    setValidationErrors(validation.errors)
                    setIsValid(validation.isValid)

                    if (validation.isValid) {
                         // Check for duplicates
                         const duplicates = data.filter((row) => row.name && existingKeywords.includes(row.name.toLowerCase()))
                         const newKeywords = data.filter((row) => row.name && !existingKeywords.includes(row.name.toLowerCase()))

                         setDuplicateCount(duplicates.length)
                         setNewKeywordsCount(newKeywords.length)

                         if (newKeywords.length === 0) {
                              toast.error(`All ${data.length} keyword(s) already exist. No new keywords to import.`)
                         } else if (duplicates.length > 0) {
                              toast.success(
                                   `File validated! ${newKeywords.length} new keyword(s) ready to import. ${duplicates.length} duplicate(s) will be skipped.`
                              )
                         } else {
                              toast.success('File validated successfully!')
                         }
                    } else {
                         // Show each validation error as a separate toast
                         validation.errors.forEach((error) => {
                              toast.error(error)
                         })
                    }
               }
          }
          reader.readAsText(file)
     }

     const handleCancelUpload = () => {
          setUploadedFile(null)
          setFileData([])
          setFileHeaders([])
          setValidationErrors([])
          setIsValid(false)
          setDuplicateCount(0)
          setNewKeywordsCount(0)
          if (fileInputRef.current) {
               fileInputRef.current.value = ''
          }
     }

     const handleImportKeywords = async () => {
          if (!isValid || !projectId) {
               return
          }

          try {
               setIsImporting(true)

               // Filter out duplicates - only import new keywords
               const newKeywords = fileData.filter((row) => row.name && !existingKeywords.includes(row.name.toLowerCase()))

               if (newKeywords.length === 0) {
                    toast.error('All keywords already exist. No new keywords to import.')
                    setIsImporting(false)
                    return
               }

               // Transform data to API format
               const keywords = newKeywords.map((row) => ({
                    name: row.name,
                    position: parseInt(row.position),
                    volume: row.volume ? parseInt(row.volume) : undefined,
                    url: row.url || undefined
               }))

               const response = await api.post(`/api/v1/admin/projects/${projectId}/target-keywords`, {
                    keywords
               })

               if (response.data.success) {
                    // const totalUploaded = fileData.length
                    const imported = newKeywords.length
                    const skipped = duplicateCount

                    let message = ''
                    if (skipped > 0) {
                         message = `Successfully imported ${imported} keyword(s)! Skipped ${skipped} duplicate(s).`
                    } else {
                         message = `Successfully imported ${imported} keyword(s)!`
                    }

                    toast.success(message)

                    // Trigger parent to refetch keywords
                    if (onImportComplete) {
                         onImportComplete()
                    }

                    handleClose()
               } else {
                    throw new Error(response.data.message || 'Failed to import keywords')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to import keywords')
          } finally {
               setIsImporting(false)
          }
     }

     if (!isOpen) return null

     return (
          <div
               className={`fixed inset-0 z-50 transition-all duration-300 ease-out ${
                    isAnimating ? 'bg-black/70 backdrop-blur-sm' : 'bg-transparent'
               }`}
               onClick={handleBackdropClick}>
               <div
                    className={`fixed right-0 top-0 h-full bg-white shadow-2xl transform transition-all duration-300 ease-out ${
                         isAnimating ? 'translate-x-0' : 'translate-x-full'
                    }`}
                    style={{
                         width: '90%',
                         maxWidth: '600px'
                    }}
                    onClick={(e) => e.stopPropagation()}>
                    <button
                         onClick={handleClose}
                         className="absolute top-4 -left-11 bg-red-500 hover:bg-red-600 p-3 rounded-l-full shadow-lg transition-all duration-200">
                         <X className="w-5 h-5 text-white" />
                    </button>

                    <div className="h-full overflow-y-auto">
                         <div className="p-8 space-y-6">
                              <div>
                                   <h2 className="text-2xl font-semibold mb-2">Import Target Keywords</h2>
                                   <p className="text-gray-600">Upload a CSV file with your target keywords</p>
                                   <button
                                        onClick={handleDownloadExample}
                                        className="text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center gap-1.5 mt-2">
                                        <Download className="w-4 h-4" />
                                        Download Example CSV
                                   </button>
                              </div>

                              <div className="space-y-4">
                                   {!uploadedFile ? (
                                        <div
                                             onDragOver={handleDragOver}
                                             onDragLeave={handleDragLeave}
                                             onDrop={handleDrop}
                                             onClick={() => fileInputRef.current?.click()}
                                             className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                                                  isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                                             }`}>
                                             <div className="flex flex-col items-center gap-4">
                                                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                                                       <Upload className="w-10 h-10 text-blue-500" />
                                                  </div>
                                                  <div>
                                                       <p className="text-gray-700 font-medium">Select your file or drag and drop it here</p>
                                                       <p className="text-sm text-gray-500 mt-1">.csv files only</p>
                                                  </div>
                                             </div>
                                             <input
                                                  ref={fileInputRef}
                                                  type="file"
                                                  accept=".csv"
                                                  onChange={handleFileSelect}
                                                  className="hidden"
                                             />
                                        </div>
                                   ) : (
                                        <div className="space-y-4">
                                             {validationErrors.length > 0 && (
                                                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                                       <div className="flex items-start gap-2">
                                                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                                            <div className="flex-1">
                                                                 <p className="text-red-800 font-medium mb-2">Validation Errors:</p>
                                                                 <ul className="text-sm text-red-700 space-y-1">
                                                                      {validationErrors.map((error, index) => (
                                                                           <li key={index}>• {error}</li>
                                                                      ))}
                                                                 </ul>
                                                            </div>
                                                       </div>
                                                       <button
                                                            onClick={handleCancelUpload}
                                                            className="mt-3 text-red-700 hover:text-red-900 font-medium underline">
                                                            Upload a different file
                                                       </button>
                                                  </div>
                                             )}

                                             {isValid && (
                                                  <div
                                                       className={`border rounded-lg p-4 ${
                                                            newKeywordsCount === 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'
                                                       }`}>
                                                       <div className="flex items-start gap-3">
                                                            {newKeywordsCount === 0 ? (
                                                                 <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                                            ) : (
                                                                 <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                                            )}
                                                            <div className="flex-1">
                                                                 <p
                                                                      className={`font-medium ${
                                                                           newKeywordsCount === 0 ? 'text-yellow-800' : 'text-green-800'
                                                                      }`}>
                                                                      {newKeywordsCount === 0
                                                                           ? 'All keywords already exist!'
                                                                           : 'File validated successfully!'}
                                                                 </p>
                                                                 <p
                                                                      className={`text-sm ${
                                                                           newKeywordsCount === 0 ? 'text-yellow-600' : 'text-green-600'
                                                                      }`}>
                                                                      {uploadedFile.name}
                                                                 </p>
                                                                 <div className="mt-2 text-sm">
                                                                      {newKeywordsCount > 0 && (
                                                                           <p className="text-green-700">
                                                                                ✓ {newKeywordsCount} new keyword(s) ready to import
                                                                           </p>
                                                                      )}
                                                                      {duplicateCount > 0 && (
                                                                           <p
                                                                                className={
                                                                                     newKeywordsCount === 0 ? 'text-yellow-700' : 'text-orange-600'
                                                                                }>
                                                                                ⊘ {duplicateCount} duplicate(s) will be skipped
                                                                           </p>
                                                                      )}
                                                                 </div>
                                                            </div>
                                                            <button
                                                                 onClick={handleCancelUpload}
                                                                 className="text-gray-700 hover:text-gray-900 font-medium underline text-sm">
                                                                 Cancel
                                                            </button>
                                                       </div>
                                                  </div>
                                             )}

                                             {fileData.length > 0 && (
                                                  <div>
                                                       <h3 className="font-semibold mb-3">Preview (showing first 5 rows)</h3>
                                                       <div className="border border-gray-300 rounded-lg overflow-hidden">
                                                            <div className="overflow-x-auto">
                                                                 <table className="w-full">
                                                                      <thead className="bg-gray-50">
                                                                           <tr>
                                                                                {fileHeaders.map((header, index) => (
                                                                                     <th
                                                                                          key={index}
                                                                                          className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">
                                                                                          {header}
                                                                                     </th>
                                                                                ))}
                                                                           </tr>
                                                                      </thead>
                                                                      <tbody className="divide-y divide-gray-200">
                                                                           {fileData.slice(0, 5).map((row, rowIndex) => {
                                                                                const isDuplicate =
                                                                                     row?.name && existingKeywords.includes(row.name.toLowerCase())
                                                                                return (
                                                                                     <tr
                                                                                          key={rowIndex}
                                                                                          className={`${isDuplicate ? 'bg-orange-50' : 'bg-white'}`}>
                                                                                          {fileHeaders.map((header, colIndex) => (
                                                                                               <td
                                                                                                    key={colIndex}
                                                                                                    className={`px-4 py-2 text-sm whitespace-nowrap ${
                                                                                                         isDuplicate
                                                                                                              ? 'text-orange-700'
                                                                                                              : 'text-gray-700'
                                                                                                    }`}>
                                                                                                    {row[header?.toLowerCase()] || '-'}
                                                                                                    {colIndex === 0 && isDuplicate && (
                                                                                                         <span className="ml-2 text-xs text-orange-600">
                                                                                                              (duplicate)
                                                                                                         </span>
                                                                                                    )}
                                                                                               </td>
                                                                                          ))}
                                                                                     </tr>
                                                                                )
                                                                           })}
                                                                      </tbody>
                                                                 </table>
                                                            </div>
                                                       </div>
                                                  </div>
                                             )}

                                             {isValid && newKeywordsCount > 0 && (
                                                  <div className="flex justify-center pt-4">
                                                       <button
                                                            onClick={handleImportKeywords}
                                                            disabled={isImporting}
                                                            className="px-8 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                                                            {isImporting ? (
                                                                 <>
                                                                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                                      Importing...
                                                                 </>
                                                            ) : (
                                                                 <>
                                                                      <CheckCircle className="w-4 h-4" />
                                                                      Import {newKeywordsCount} Keyword(s)
                                                                 </>
                                                            )}
                                                       </button>
                                                  </div>
                                             )}
                                        </div>
                                   )}
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default ImportKeywordsModal
