// // components/google-business/PhotoMetrics.jsx
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Camera, Users } from "lucide-react"

// export function PhotoMetrics({ projectId, api }) {
//   return (
//     <div className="space-y-4">
//       <Card className="border-2 border-amber-200 bg-gradient-to-br from-white to-amber-50">
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Camera className="h-5 w-5" />
//             Photo Metrics
//             <Badge variant="secondary" className="ml-2">Coming Soon</Badge>
//           </CardTitle>
//           <CardDescription>Photo performance data not available via current APIs</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="flex items-center justify-center h-64 text-gray-500">
//             <div className="text-center">
//               <Camera className="h-16 w-16 mx-auto mb-4 opacity-50" />
//               <h3 className="text-lg font-semibold mb-2">Photo Analytics Coming Soon</h3>
//               <p className="text-sm mb-4 max-w-md">
//                 Photo metrics including views, owner vs customer uploads, and category performance
//                 are not available through the current Google Business Profile APIs.
//               </p>
//               <div className="grid grid-cols-2 gap-4 text-left">
//                 <div className="p-3 bg-gray-50 rounded-lg">
//                   <div className="font-medium text-gray-900">Photo Views</div>
//                   <div className="text-sm text-gray-600">Total views of all photos</div>
//                 </div>
//                 <div className="p-3 bg-gray-50 rounded-lg">
//                   <div className="font-medium text-gray-900">Photo Categories</div>
//                   <div className="text-sm text-gray-600">Performance by photo type</div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
