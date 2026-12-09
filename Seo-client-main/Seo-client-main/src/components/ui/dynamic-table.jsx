import { flexRender } from '@tanstack/react-table'
import { useReactTable } from '@tanstack/react-table'
import { getCoreRowModel } from '@tanstack/react-table'
import { TableCell } from '@/components/ui/table'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCaption } from '@/components/ui/table'
import {
     Pagination,
     PaginationContent,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious,
     PaginationEllipsis
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Default pagination values
const defaultPagination = {
     currentPage: 1,
     totalPages: 1,
     itemsPerPage: 10,
     hasNextPage: false,
     hasPrevPage: false
}

export const DynamicTable = ({
     data = [],
     columns = [],
     caption,
     pagination = defaultPagination, // Provide default value
     onPageChange,
     onItemsPerPageChange
}) => {
     // Ensure pagination object has all required properties
     const safePagination = {
          ...defaultPagination,
          ...pagination
     }

     // Convert columns format to Tanstack Table format
     const tableColumns = columns.map((column) => ({
          accessorKey: column.key,
          header: column.header,
          cell: column.render ? ({ row }) => column.render(row.original[column.key], row.original) : ({ getValue }) => getValue()
     }))

     const table = useReactTable({
          data,
          columns: tableColumns,
          getCoreRowModel: getCoreRowModel(),
          manualPagination: true,
          pageCount: safePagination.totalPages,
          state: {
               pagination: {
                    pageIndex: safePagination.currentPage - 1,
                    pageSize: safePagination.itemsPerPage
               }
          }
     })

     // Early return if no data or columns
     if (!data || !data.length || !columns || !columns.length) {
          return <div className="text-center p-4 text-gray-500">No data available</div>
     }

     // Function to generate page numbers with ellipsis
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPages = safePagination.totalPages
          const currentPage = safePagination.currentPage - 1

          if (totalPages <= maxVisiblePages + 2) {
               for (let i = 0; i < totalPages; i++) {
                    pageNumbers.push(i)
               }
          } else {
               pageNumbers.push(0)
               if (currentPage <= maxVisiblePages - 2) {
                    for (let i = 1; i < maxVisiblePages; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               } else if (currentPage >= totalPages - (maxVisiblePages - 1)) {
                    pageNumbers.push('ellipsis')
                    for (let i = totalPages - maxVisiblePages; i < totalPages - 1; i++) {
                         pageNumbers.push(i)
                    }
               } else {
                    pageNumbers.push('ellipsis')
                    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               }
               pageNumbers.push(totalPages - 1)
          }
          return pageNumbers
     }

     return (
          <div className="w-full">
               <div className="rounded-lg border bg-card">
                    <div className="flex items-center justify-end p-4 border-b">
                         <div className="flex items-center space-x-2">
                              <span className="text-sm text-muted-foreground">Rows per page:</span>
                              <Select
                                   value={safePagination.itemsPerPage.toString()}
                                   onValueChange={(value) => {
                                        onItemsPerPageChange?.(Number(value))
                                   }}>
                                   <SelectTrigger className="w-[100px]">
                                        <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                        <SelectItem value="10">10 rows</SelectItem>
                                        <SelectItem value="20">20 rows</SelectItem>
                                        <SelectItem value="30">30 rows</SelectItem>
                                   </SelectContent>
                              </Select>
                         </div>
                    </div>
                    <Table>
                         {caption && <TableCaption>{caption}</TableCaption>}
                         <TableHeader>
                              <TableRow>
                                   {table.getHeaderGroups().map((headerGroup) =>
                                        headerGroup.headers.map((header) => (
                                             <TableHead
                                                  key={header.id}
                                                  className={columns.find((col) => col.key === header.column.id)?.className}>
                                                  {flexRender(header.column.columnDef.header, header.getContext())}
                                             </TableHead>
                                        ))
                                   )}
                              </TableRow>
                         </TableHeader>
                         <TableBody>
                              {table.getRowModel().rows.map((row) => (
                                   <TableRow key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                             <TableCell
                                                  key={cell.id}
                                                  className={columns.find((col) => col.key === cell.column.id)?.cellClassName}>
                                                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                             </TableCell>
                                        ))}
                                   </TableRow>
                              ))}
                         </TableBody>
                    </Table>
               </div>
               <div className="flex items-center justify-between px-2 py-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground w-24">
                         <div className="w-22">
                              <span>
                                   Page {safePagination.currentPage} of {safePagination.totalPages}
                              </span>
                         </div>
                    </div>
                    <Pagination>
                         <PaginationContent>
                              <PaginationItem>
                                   <PaginationPrevious
                                        onClick={() => onPageChange?.(safePagination.currentPage - 1)}
                                        disabled={!safePagination.hasPrevPage}
                                        className={!safePagination.hasPrevPage ? 'pointer-events-none opacity-50' : ''}
                                   />
                              </PaginationItem>
                              {getPageNumbers().map((pageNum, idx) => (
                                   <PaginationItem key={idx}>
                                        {pageNum === 'ellipsis' ? (
                                             <PaginationEllipsis />
                                        ) : (
                                             <PaginationLink
                                                  onClick={() => onPageChange?.(pageNum + 1)}
                                                  isActive={safePagination.currentPage - 1 === pageNum}>
                                                  {pageNum + 1}
                                             </PaginationLink>
                                        )}
                                   </PaginationItem>
                              ))}
                              <PaginationItem>
                                   <PaginationNext
                                        onClick={() => onPageChange?.(safePagination.currentPage + 1)}
                                        disabled={!safePagination.hasNextPage}
                                        className={!safePagination.hasNextPage ? 'pointer-events-none opacity-50' : ''}
                                   />
                              </PaginationItem>
                         </PaginationContent>
                    </Pagination>
               </div>
          </div>
     )
}
