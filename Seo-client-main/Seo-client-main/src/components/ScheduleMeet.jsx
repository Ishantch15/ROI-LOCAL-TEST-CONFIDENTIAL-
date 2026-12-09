'use client'

import { useState } from 'react'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import MeetingList from './meeting-list'
// import MeetingTypes from "./meeting-type"
// import CreateMeeting from "./create-meeting"

import { Calendar } from 'lucide-react'

export default function Dashboard() {
     const [projectId] = useState('67ebae872fe78a3ebe110ae2') // Default project ID

     return (
          <div className="container mx-auto py-6">
               <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                         <Calendar className="h-6 w-6" />
                         <h1 className="text-2xl font-bold">Meeting Dashboard</h1>
                    </div>
               </div>

               <Tabs
                    defaultValue="meetings"
                    className="w-full">
                    {/* <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="meetings">Meetings</TabsTrigger>
          <TabsTrigger value="create">Create Meeting</TabsTrigger>
          <TabsTrigger value="types">Meeting Types</TabsTrigger>
        </TabsList> */}

                    <TabsContent value="meetings">
                         <MeetingList projectId={projectId} />
                    </TabsContent>

                    {/* <TabsContent value="create">
          <CreateMeeting projectId={projectId} />
        </TabsContent>

        <TabsContent value="types">
          <MeetingTypes />
        </TabsContent> */}
               </Tabs>
          </div>
     )
}
