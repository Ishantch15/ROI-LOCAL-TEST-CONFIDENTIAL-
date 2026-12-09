// components/analytics/AudienceTab.jsx
import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import GeographyAudience from '@/components/analytics/audience/GeographyAudience'
import DevicesAudience from '@/components/analytics/audience/DevicesAudience'

export default function AudienceTab({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const [activeSubTab, setActiveSubTab] = useState('geography')

     const subTabs = [
          { value: 'geography', label: 'GEOGRAPHY' },
          { value: 'devices', label: 'DEVICES' }
     ]

     // Don't render if no date range is set
     if (!dateRange) {
          return <div className="text-center text-muted-foreground py-8">Please select a date range to view analytics data.</div>
     }

     return (
          <div className="space-y-4">
               <Tabs
                    value={activeSubTab}
                    onValueChange={setActiveSubTab}
                    className="space-y-4">
                    <TabsList className="bg-transparent border-b rounded-none h-auto p-0 space-x-6">
                         {subTabs.map((tab) => (
                              <TabsTrigger
                                   key={tab.value}
                                   value={tab.value}
                                   className="bg-transparent rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3 font-medium text-xs">
                                   {tab.label}
                              </TabsTrigger>
                         ))}
                    </TabsList>

                    <TabsContent value="geography">
                         <GeographyAudience
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                         />
                    </TabsContent>

                    <TabsContent value="devices">
                         <DevicesAudience
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                         />
                    </TabsContent>
               </Tabs>
          </div>
     )
}
