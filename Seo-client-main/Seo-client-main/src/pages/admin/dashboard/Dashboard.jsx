import OngoingProjects from '@/components/admin/services/OngoingProjects'
// import ClientStatus from '../../../components/admin/ClientStatus'

import PendingKickoff from '@/components/admin/services/KickoffPening'

const Dashboard = () => {
     return (
          <div className="w-full">
               {/* <ClientStatus /> */}
               <OngoingProjects />
               <PendingKickoff />
          </div>
     )
}

export default Dashboard
