import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertTriangle } from 'lucide-react'
import TrafficSourcesOverview from '@/components/analytics/trafficSource/TrafficSourcesOverview'
import OrganicTraffic from '@/components/analytics/trafficSource/OrganicTraffic'
import PaidTraffic from '@/components/analytics/trafficSource/PaidTraffic'
import ReferralTraffic from '@/components/analytics/trafficSource/ReferralTraffic'
import SocialTraffic from '@/components/analytics/trafficSource/SocialTraffic'

export default function TrafficSourcesTab({
     projectId,
     dateRange,
     compareRange,
     isCompareEnabled = false,
     isRefreshing,
     onTokenExpired // Add this prop to communicate back to parent
}) {
     const [activeSubTab, setActiveSubTab] = useState('overview')
     const [hasTokenError, setHasTokenError] = useState(false)

     // Function to handle token expiration errors from child components
     const handleTokenExpiration = () => {
          setHasTokenError(true)
          if (onTokenExpired) {
               onTokenExpired()
          }
     }

     // Reset token error when date range changes (user might have reconnected)
     useEffect(() => {
          setHasTokenError(false)
     }, [dateRange, isRefreshing])

     const subTabs = [
          { value: 'overview', label: 'OVERVIEW' },
          { value: 'organic', label: 'ORGANIC TRAFFIC' },
          { value: 'paid', label: 'PAID TRAFFIC' },
          { value: 'referral', label: 'REFERRAL TRAFFIC' },
          { value: 'social', label: 'SOCIAL TRAFFIC' }
     ]

     // Don't render if no date range is set
     if (!dateRange) {
          return <div className="text-center text-muted-foreground py-8">Please select a date range to view analytics data.</div>
     }

     // Show token error if detected
     if (hasTokenError) {
          return (
               <Alert className="bg-orange-50 border-orange-200">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <AlertTitle className="text-orange-800">Connection Issue</AlertTitle>
                    <AlertDescription className="text-orange-700">
                         Your Analytics connection has expired. Please refresh the page or reconnect your account.
                    </AlertDescription>
               </Alert>
          )
     }

     return (
          <div className="space-y-4">
               <Tabs
                    value={activeSubTab}
                    onValueChange={setActiveSubTab}
                    className="space-y-4">
                    <TabsList className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-1 space-x-1">
                         {subTabs.map((tab) => (
                              <TabsTrigger
                                   key={tab.value}
                                   value={tab.value}
                                   className="rounded-md border-transparent data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-primary px-3 py-2 font-medium text-xs transition-all">
                                   {tab.label}
                              </TabsTrigger>
                         ))}
                    </TabsList>

                    <TabsContent value="overview">
                         <TrafficSourcesOverview
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                              onTokenExpired={handleTokenExpiration}
                         />
                    </TabsContent>

                    <TabsContent value="organic">
                         <OrganicTraffic
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                              onTokenExpired={handleTokenExpiration}
                         />
                    </TabsContent>

                    <TabsContent value="paid">
                         <PaidTraffic
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                              onTokenExpired={handleTokenExpiration}
                         />
                    </TabsContent>

                    <TabsContent value="referral">
                         <ReferralTraffic
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                              onTokenExpired={handleTokenExpiration}
                         />
                    </TabsContent>

                    <TabsContent value="social">
                         <SocialTraffic
                              projectId={projectId}
                              dateRange={dateRange}
                              compareRange={compareRange}
                              isCompareEnabled={isCompareEnabled}
                              isRefreshing={isRefreshing}
                              onTokenExpired={handleTokenExpiration}
                         />
                    </TabsContent>
               </Tabs>
          </div>
     )
}
