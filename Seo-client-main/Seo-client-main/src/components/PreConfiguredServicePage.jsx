'use client'

import { ServiceBundleManager } from './ServiceBundleManager'

export default function PreConfiguredServicePage() {
     return (
          <div className="container mx-auto py-8">
               <h1 className="text-2xl font-bold mb-6">Manage Service Bundle</h1>
               <ServiceBundleManager />
          </div>
     )
}
