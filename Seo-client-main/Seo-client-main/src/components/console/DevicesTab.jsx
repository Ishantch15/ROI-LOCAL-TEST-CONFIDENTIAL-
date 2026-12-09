import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Monitor, Smartphone, Globe } from 'lucide-react'

export default function DevicesTab({ devices }) {
     // Get device icon
     const getDeviceIcon = (device) => {
          switch (device?.toLowerCase()) {
               case 'mobile':
                    return <Smartphone className="h-4 w-4" />
               case 'desktop':
                    return <Monitor className="h-4 w-4" />
               case 'tablet':
                    return <Monitor className="h-4 w-4" />
               default:
                    return <Globe className="h-4 w-4" />
          }
     }

     return (
          <div className="mt-0">
               <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance by Device</h3>
                    <p className="text-gray-600">How your site performs across different devices</p>
               </div>

               {devices && devices.length > 0 ? (
                    <div className="overflow-x-auto rounded-lg border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 shadow-sm">
                         <Table>
                              <TableHeader>
                                   <TableRow className="bg-gradient-to-br from-slate-50 to-gray-100 hover:bg-slate-50 border-b border-slate-200">
                                        <TableHead className="font-bold text-slate-700 py-4 px-6 text-sm tracking-wide">Device</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">Clicks</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">
                                             Impressions
                                        </TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">CTR</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">
                                             Position
                                        </TableHead>
                                   </TableRow>
                              </TableHeader>
                              <TableBody>
                                   {devices.map((device, index) => (
                                        <TableRow
                                             key={index}
                                             className="hover:bg-blue-50/50 transition-colors duration-200 border-b border-slate-100 group">
                                             <TableCell className="py-4 px-6">
                                                  <div className="flex items-center gap-3">
                                                       <div className="text-blue-500">{getDeviceIcon(device.device)}</div>
                                                       <span className="font-semibold text-slate-800 text-sm capitalize">
                                                            {device.device || 'Unknown'}
                                                       </span>
                                                  </div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{device.clicks.toLocaleString()}</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{device.impressions.toLocaleString()}</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{(device.ctr * 100).toFixed(2)}%</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{device.position.toFixed(1)}</div>
                                             </TableCell>
                                        </TableRow>
                                   ))}
                              </TableBody>
                         </Table>
                    </div>
               ) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                         <Monitor className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                         <p>No device data available</p>
                    </div>
               )}
          </div>
     )
}
