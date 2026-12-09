import { useState, useEffect } from 'react'
import { Edit, Check, X, PlusCircle, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'

const Coupons = () => {
     const [planDiscounts, setPlanDiscounts] = useState([])
     const [coupons, setCoupons] = useState([])
     const [editingPlanId, setEditingPlanId] = useState(null)
     const [editingCouponId, setEditingCouponId] = useState(null)
     const [editValue, setEditValue] = useState(0)
     const [showNewCouponForm, setShowNewCouponForm] = useState(false)
     const [showNewDiscountForm, setShowNewDiscountForm] = useState(false)
     const { api } = useAuth()
     const [newCoupon, setNewCoupon] = useState({
          code: '',
          name: '',
          discountPercentage: 0,
          validUntil: ''
     })
     const [newDiscount, setNewDiscount] = useState({
          type: '',
          name: '',
          discountPercentage: 0
     })

     useEffect(() => {
          fetchCoupons()
          fetchDiscounts()
     }, [])

     const fetchCoupons = async () => {
          try {
               const response = await api.get(`/api/v1/admin/coupons`)
               setCoupons(response.data.data)
          } catch (error) {
               alert('Failed to fetch coupons. Please try again later.', error)
          }
     }

     const fetchDiscounts = async () => {
          try {
               const response = await api.get(`/api/v1/admin/discounts`)
               setPlanDiscounts(response.data.data)
          } catch (error) {
               alert('setPlan Discount', error)
          }
     }

     const handleCreateDiscount = async (e) => {
          e.preventDefault()

          if (newDiscount.discountPercentage < 0 || newDiscount.discountPercentage > 100) {
               alert('Discount percentage must be between 0 and 100')
               return
          }

          const discountData = {
               type: newDiscount.type,
               name: newDiscount.name,
               discountPercentage: parseFloat(newDiscount.discountPercentage)
          }

          try {
               const response = await api.post(`/api/v1/admin/discounts`, discountData)

               if (response.data && response.data.data) {
                    setPlanDiscounts([...planDiscounts, response.data.data])
                    setShowNewDiscountForm(false)
                    setNewDiscount({
                         type: '',
                         name: '',
                         discountPercentage: 0
                    })
               } else {
                    throw new Error('Invalid response format')
               }
          } catch (error) {
               alert(error.response?.data?.message || 'Failed to create discount. Please check the data and try again.')
          }
     }

     const handleCreateCoupon = async (e) => {
          e.preventDefault()
          if (newCoupon.discountPercentage < 0 || newCoupon.discountPercentage > 100) {
               alert('Discount percentage must be between 0 and 100')
               return
          }

          try {
               const response = await api.post(`/api/v1/admin/coupons`, {
                    code: newCoupon.code,
                    name: newCoupon.name,
                    discountPercentage: parseFloat(newCoupon.discountPercentage),
                    validUntil: newCoupon.validUntil
               })

               setCoupons([...coupons, response.data.data])
               setShowNewCouponForm(false)
               setNewCoupon({
                    code: '',
                    name: '',
                    discountPercentage: 0,
                    validUntil: ''
               })
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     const handleEditPlan = (discount) => {
          setEditingPlanId(discount._id)
          setEditValue(discount.discountPercentage)
     }

     const handleSavePlan = async (_id) => {
          if (editValue >= 0 && editValue <= 100) {
               try {
                    await api.put(`/api/v1/admin/discounts/${_id}`, {
                         discountPercentage: parseFloat(editValue)
                    })
                    setPlanDiscounts(
                         planDiscounts.map((discount) =>
                              discount._id === _id ? { ...discount, discountPercentage: parseFloat(editValue) } : discount
                         )
                    )
                    setEditingPlanId(null)
               } catch (error) {
                    alert(`message ${error}`)
               }
          } else {
               alert('Discount percentage must be between 0 and 100')
          }
     }

     const handleEditCoupon = (coupon) => {
          setEditingCouponId(coupon._id)
          setNewCoupon({
               code: coupon.code,
               name: coupon.name,
               discountPercentage: coupon.discountPercentage,
               validUntil: new Date(coupon.validUntil).toISOString().split('T')[0]
          })
     }

     const handleSaveCoupon = async (_id) => {
          try {
               const response = await api.put(`/api/v1/admin/coupons/${_id}`, {
                    code: newCoupon.code,
                    name: newCoupon.name,
                    discountPercentage: parseFloat(newCoupon.discountPercentage),
                    validUntil: newCoupon.validUntil
               })

               setCoupons(coupons.map((coupon) => (coupon._id === _id ? response.data.data : coupon)))

               setEditingCouponId(null)
               setNewCoupon({
                    code: '',
                    name: '',
                    discountPercentage: 0,
                    validUntil: ''
               })
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     const togglePlanActive = async (_id) => {
          try {
               const discount = planDiscounts.find((d) => d._id === _id)
               await api.put(`/api/v1/admin/discounts/${_id}`, {
                    isActive: !discount.isActive
               })
               setPlanDiscounts(planDiscounts.map((discount) => (discount._id === _id ? { ...discount, isActive: !discount.isActive } : discount)))
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     const toggleCouponActive = async (_id) => {
          try {
               const coupon = coupons.find((c) => c._id === _id)
               await api.put(`/api/v1/admin/coupons/${_id}`, {
                    isActive: !coupon.isActive
               })
               setCoupons(coupons.map((coupon) => (coupon._id === _id ? { ...coupon, isActive: !coupon.isActive } : coupon)))
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     const deleteDiscount = async (_id) => {
          try {
               await api.delete(`/api/v1/admin/discounts/${_id}`)
               setPlanDiscounts(planDiscounts.filter((discount) => discount._id !== _id))
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     const deleteCoupon = async (_id) => {
          try {
               await api.delete(`/api/v1/admin/coupons/${_id}`)
               setCoupons(coupons.filter((coupon) => coupon._id !== _id))
          } catch (error) {
               alert(`message ${error}`)
          }
     }

     return (
          <div className="p-6">
               {/* Plan Discounts Section */}
               <section className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                         <h2 className="text-2xl font-bold">Plan Discounts</h2>
                         <button
                              onClick={() => setShowNewDiscountForm(true)}
                              className="bg-primary-color text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-800">
                              <PlusCircle size={20} />
                              Add New Discount
                         </button>
                    </div>

                    {showNewDiscountForm && (
                         <div className="bg-white p-6 rounded-lg shadow mb-6">
                              <h3 className="text-lg font-semibold mb-4">Create New Discount</h3>
                              <form
                                   onSubmit={handleCreateDiscount}
                                   className="grid grid-cols-2 gap-4">
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Type</label>
                                        <select
                                             className="w-full p-2 border rounded"
                                             value={newDiscount.type}
                                             onChange={(e) => setNewDiscount({ ...newDiscount, type: e.target.value })}
                                             required>
                                             <option value="">Select Plan Type</option>
                                             <option value="QUARTERLY">Quarterly Plan</option>
                                             <option value="HALF_YEARLY">Half Yearly Plan</option>
                                             <option value="YEARLY">Yearly Plan</option>
                                        </select>
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Name</label>
                                        <input
                                             type="text"
                                             className="w-full p-2 border rounded"
                                             value={newDiscount.name}
                                             onChange={(e) => setNewDiscount({ ...newDiscount, name: e.target.value })}
                                             required
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Discount Percentage</label>
                                        <input
                                             type="number"
                                             className="w-full p-2 border rounded"
                                             value={newDiscount.discountPercentage}
                                             onChange={(e) => setNewDiscount({ ...newDiscount, discountPercentage: Number(e.target.value) })}
                                             min="0"
                                             max="100"
                                             required
                                        />
                                   </div>
                                   <div className="col-span-2 flex justify-end gap-2">
                                        <button
                                             type="button"
                                             onClick={() => setShowNewDiscountForm(false)}
                                             className="px-4 py-2 text-white rounded bg-gray-900 hover:bg-gray-800">
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             className="px-4 py-2 bg-primary-color text-white rounded hover:bg-primary-color">
                                             Create Discount
                                        </button>
                                   </div>
                              </form>
                         </div>
                    )}

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                         <table className="w-full">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Plan Name</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Type</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Discount</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Actions</th>
                                   </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200">
                                   {planDiscounts.map((discount) => (
                                        <tr key={discount._id}>
                                             <td className="px-6 py-4">
                                                  <span className="font-medium">{discount.name}</span>
                                             </td>
                                             <td className="px-6 py-4">{discount.type}</td>
                                             <td className="px-6 py-4">
                                                  {editingPlanId === discount._id ? (
                                                       <div className="flex items-center gap-2">
                                                            <input
                                                                 type="number"
                                                                 className="w-20 px-2 py-1 border rounded"
                                                                 value={editValue}
                                                                 onChange={(e) => setEditValue(e.target.value)}
                                                                 min="0"
                                                                 max="100"
                                                            />
                                                            <button
                                                                 onClick={() => handleSavePlan(discount._id)}
                                                                 className="text-green-500 hover:text-green-700">
                                                                 <Check size={20} />
                                                            </button>
                                                            <button
                                                                 onClick={() => setEditingPlanId(null)}
                                                                 className="text-red-500 hover:text-red-700">
                                                                 <X size={20} />
                                                            </button>
                                                       </div>
                                                  ) : (
                                                       <span>{discount.discountPercentage}%</span>
                                                  )}
                                             </td>
                                             <td className="px-6 py-4">
                                                  <button
                                                       onClick={() => togglePlanActive(discount._id)}
                                                       className={`px-3 py-1 rounded-full text-sm ${
                                                            discount.isActive
                                                                 ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                                 : 'bg-red-100 text-red-800 hover:bg-red-200'
                                                       }`}>
                                                       {discount.isActive ? 'Active' : 'Inactive'}
                                                  </button>
                                             </td>
                                             <td className="px-6 py-4">
                                                  <div className="flex gap-2">
                                                       {editingPlanId !== discount._id && (
                                                            <button
                                                                 onClick={() => handleEditPlan(discount)}
                                                                 className="!text-orange-700 hover:text-blue-700">
                                                                 <Edit size={20} />
                                                            </button>
                                                       )}
                                                       <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                 <button className="text-red-500 hover:text-red-700">
                                                                      <Trash2 size={20} />
                                                                 </button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                 <AlertDialogHeader>
                                                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                      <AlertDialogDescription>
                                                                           This action cannot be undone. This will permanently delete the discount.
                                                                      </AlertDialogDescription>
                                                                 </AlertDialogHeader>
                                                                 <AlertDialogFooter>
                                                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                      <AlertDialogAction onClick={() => deleteDiscount(discount._id)}>
                                                                           Delete
                                                                      </AlertDialogAction>
                                                                 </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                       </AlertDialog>
                                                  </div>
                                             </td>
                                        </tr>
                                   ))}
                              </tbody>
                         </table>
                    </div>
               </section>

               {/* Coupons Section */}
               <section>
                    <div className="flex justify-between items-center mb-6">
                         <h2 className="text-2xl font-bold">Monthly Plan Coupons</h2>
                         <button
                              onClick={() => setShowNewCouponForm(true)}
                              className="bg-primary-color text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-800">
                              <PlusCircle size={20} />
                              Add New Coupon
                         </button>
                    </div>

                    {showNewCouponForm && (
                         <div className="bg-white p-6 rounded-lg shadow mb-6">
                              <h3 className="text-lg font-semibold mb-4">Create New Coupon</h3>
                              <form
                                   onSubmit={handleCreateCoupon}
                                   className="grid grid-cols-2 gap-4">
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Coupon Code</label>
                                        <input
                                             type="text"
                                             className="w-full p-2 border rounded"
                                             value={newCoupon.code}
                                             onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                             required
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Name</label>
                                        <input
                                             type="text"
                                             className="w-full p-2 border rounded"
                                             value={newCoupon.name}
                                             onChange={(e) => setNewCoupon({ ...newCoupon, name: e.target.value })}
                                             required
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Discount Percentage</label>
                                        <input
                                             type="number"
                                             className="w-full p-2 border rounded"
                                             value={newCoupon.discountPercentage}
                                             onChange={(e) => setNewCoupon({ ...newCoupon, discountPercentage: Number(e.target.value) })}
                                             min="0"
                                             max="100"
                                             required
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium mb-1">Valid Until</label>
                                        <input
                                             type="date"
                                             className="w-full p-2 border rounded"
                                             value={newCoupon.validUntil}
                                             onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                                             required
                                        />
                                   </div>
                                   <div className="col-span-2 flex justify-end gap-2">
                                        <button
                                             type="button"
                                             onClick={() => setShowNewCouponForm(false)}
                                             className="px-4 py-2 text-white rounded bg-gray-900 hover:bg-gray-800">
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             className="px-4 py-2 bg-primary-color text-white rounded hover:bg-primary-color">
                                             Create Coupon
                                        </button>
                                   </div>
                              </form>
                         </div>
                    )}

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                         <table className="w-full">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Code</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Name</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Discount</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Valid Until</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Actions</th>
                                   </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200">
                                   {coupons.map((coupon) => (
                                        <tr key={coupon._id}>
                                             <td className="px-6 py-4 font-medium">
                                                  {editingCouponId === coupon._id ? (
                                                       <input
                                                            type="text"
                                                            className="w-full p-2 border rounded"
                                                            value={newCoupon.code}
                                                            onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                                            required
                                                       />
                                                  ) : (
                                                       coupon.code
                                                  )}
                                             </td>
                                             <td className="px-6 py-4">
                                                  {editingCouponId === coupon._id ? (
                                                       <input
                                                            type="text"
                                                            className="w-full p-2 border rounded"
                                                            value={newCoupon.name}
                                                            onChange={(e) => setNewCoupon({ ...newCoupon, name: e.target.value })}
                                                            required
                                                       />
                                                  ) : (
                                                       coupon.name
                                                  )}
                                             </td>
                                             <td className="px-6 py-4">
                                                  {editingCouponId === coupon._id ? (
                                                       <input
                                                            type="number"
                                                            className="w-full p-2 border rounded"
                                                            value={newCoupon.discountPercentage}
                                                            onChange={(e) =>
                                                                 setNewCoupon({ ...newCoupon, discountPercentage: Number(e.target.value) })
                                                            }
                                                            min="0"
                                                            max="100"
                                                            required
                                                       />
                                                  ) : (
                                                       `${coupon.discountPercentage}%`
                                                  )}
                                             </td>
                                             <td className="px-6 py-4">
                                                  {editingCouponId === coupon._id ? (
                                                       <input
                                                            type="date"
                                                            className="w-full p-2 border rounded"
                                                            value={newCoupon.validUntil}
                                                            onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                                                            required
                                                       />
                                                  ) : (
                                                       new Date(coupon.validUntil).toLocaleDateString()
                                                  )}
                                             </td>
                                             <td className="px-6 py-4">
                                                  <button
                                                       onClick={() => toggleCouponActive(coupon._id)}
                                                       className={`px-3 py-1 rounded-full text-sm ${
                                                            coupon.isActive
                                                                 ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                                 : 'bg-red-100 text-red-800 hover:bg-red-200'
                                                       }`}>
                                                       {coupon.isActive ? 'Active' : 'Inactive'}
                                                  </button>
                                             </td>
                                             <td className="px-6 py-4">
                                                  <div className="flex gap-2">
                                                       {editingCouponId === coupon._id ? (
                                                            <div className="flex gap-2">
                                                                 <button
                                                                      onClick={() => handleSaveCoupon(coupon._id)}
                                                                      className="text-green-500 hover:text-green-700">
                                                                      <Check size={20} />
                                                                 </button>
                                                                 <button
                                                                      onClick={() => {
                                                                           setEditingCouponId(null)
                                                                           setNewCoupon({
                                                                                code: '',
                                                                                name: '',
                                                                                discountPercentage: 0,
                                                                                validUntil: ''
                                                                           })
                                                                      }}
                                                                      className="text-red-500 hover:text-red-700">
                                                                      <X size={20} />
                                                                 </button>
                                                            </div>
                                                       ) : (
                                                            <button
                                                                 onClick={() => handleEditCoupon(coupon)}
                                                                 className="!text-Orange-700 hover:text-orange-500">
                                                                 <Edit size={20} />
                                                            </button>
                                                       )}
                                                       <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                 <button className="text-red-500 hover:text-red-700">
                                                                      <Trash2 size={20} />
                                                                 </button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                 <AlertDialogHeader>
                                                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                      <AlertDialogDescription>
                                                                           This action cannot be undone. This will permanently delete the coupon.
                                                                      </AlertDialogDescription>
                                                                 </AlertDialogHeader>
                                                                 <AlertDialogFooter>
                                                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                      <AlertDialogAction onClick={() => deleteCoupon(coupon._id)}>
                                                                           Delete
                                                                      </AlertDialogAction>
                                                                 </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                       </AlertDialog>
                                                  </div>
                                             </td>
                                        </tr>
                                   ))}
                              </tbody>
                         </table>
                    </div>
               </section>
          </div>
     )
}

export default Coupons
