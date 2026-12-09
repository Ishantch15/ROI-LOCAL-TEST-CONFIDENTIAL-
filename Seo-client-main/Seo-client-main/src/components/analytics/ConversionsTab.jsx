// components/analytics/ConversionsTab.jsx
import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Conversions from './conversions/Conversions'
import AdsCampaigns from './conversions/AdsCampaigns'

export default function ConversionsTab({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const [activeSubTab, setActiveSubTab] = useState('conversions')

     const subTabs = [
          { value: 'conversions', label: 'CONVERSIONS' },
          { value: 'ads-campaigns', label: 'ADS CAMPAIGNS' }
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

                    <TabsContent value="conversions">
                         <Conversions
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                         />
                    </TabsContent>

                    <TabsContent value="ads-campaigns">
                         <AdsCampaigns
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
