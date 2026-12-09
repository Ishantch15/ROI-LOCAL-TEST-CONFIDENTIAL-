const productData = [
     {
          name: 'Apple Watch Series 7',
          category: 'Electronics',
          price: 296,
          sold: 22,
          profit: 45
     },
     {
          name: 'Macbook Pro M1',
          category: 'Electronics',
          price: 546,
          sold: 12,
          profit: 125
     },
     {
          name: 'Dell Inspiron 15',
          category: 'Electronics',
          price: 443,
          sold: 64,
          profit: 247
     },
     {
          name: 'HP Probook 450',
          category: 'Electronics',
          price: 499,
          sold: 72,
          profit: 103
     }
]

const TableTwo = () => {
     return (
          <div className="bg-white rounded-lg border border-gray-200 shadow-lg dark:bg-gray-800 dark:border-gray-700">
               {/* Header */}
               <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h4 className="text-xl font-semibold text-gray-900 dark:text-white">Top Products</h4>
               </div>

               {/* Table Header */}
               <div className="grid grid-cols-6 sm:grid-cols-8 gap-4 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                    <div className="col-span-3 flex items-center">
                         <p className="font-medium text-gray-900 dark:text-white">Product Name</p>
                    </div>
                    <div className="col-span-2 hidden sm:flex items-center">
                         <p className="font-medium text-gray-900 dark:text-white">Category</p>
                    </div>
                    <div className="col-span-1 flex items-center">
                         <p className="font-medium text-gray-900 dark:text-white">Price</p>
                    </div>
                    <div className="col-span-1 flex items-center">
                         <p className="font-medium text-gray-900 dark:text-white">Sold</p>
                    </div>
                    <div className="col-span-1 flex items-center">
                         <p className="font-medium text-gray-900 dark:text-white">Profit</p>
                    </div>
               </div>

               {/* Table Body */}
               {productData.map((product, index) => (
                    <div
                         key={index}
                         className="grid grid-cols-6 sm:grid-cols-8 gap-4 p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                         <div className="col-span-3 flex items-center">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                   <p className="text-sm text-gray-900 dark:text-white">{product.name}</p>
                              </div>
                         </div>
                         <div className="col-span-2 hidden sm:flex items-center">
                              <p className="text-sm text-gray-900 dark:text-white">{product.category}</p>
                         </div>
                         <div className="col-span-1 flex items-center">
                              <p className="text-sm text-gray-900 dark:text-white">${product.price}</p>
                         </div>
                         <div className="col-span-1 flex items-center">
                              <p className="text-sm text-gray-900 dark:text-white">{product.sold}</p>
                         </div>
                         <div className="col-span-1 flex items-center">
                              <p className="text-sm text-green-500">${product.profit}</p>
                         </div>
                    </div>
               ))}
          </div>
     )
}

export default TableTwo
