import { createBrowserRouter, Outlet, useParams } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { PriceProvider } from '../context/PriceContext'
import AdminLayout from '@/layouts/AdminLayout'
import Login from '@/pages/authentication/Login'
import Signup from '@/pages/authentication/Signup'
import Campaign from '@/pages/public/campaignPage/Campaign'
import Home from '@/pages/public/Home'
import PricingPlansPage from '@/pages/public/PricingPlans'
import Services from '@/pages/public/Services'
import { PrivateRoute } from './PrivateRoute'
import Dashboard from '@/pages/admin/dashboard/Dashboard'
import Users from '@/pages/admin/dashboard/Users'
import Billings from '@/pages/admin/dashboard/Billings'
import Coupons from '@/pages/admin/dashboard/Coupons'
import AdminServices from '@/pages/admin/dashboard/Services'
import UserDashboard from '@/pages/user/Dashboard'
import PublicLayout from '@/layouts/PublicLayout'
import NotFound from '@/components/NotFound'
import ForgotPassword from '@/pages/authentication/ForgotPassword'
import PaymentSuccess from '@/components/paymentStatus/PaymentSuccess'
import PaymentFailure from '@/components/paymentStatus/PaymentFailure'
import ChangePassword from '@/pages/authentication/ChangePassword'
import DocumentPage from '@/components/analytics/pages/DocumentPage'
import UserLayout from '@/layouts/UserLayout'
import Updates from '@/pages/user/Updates'
import AuthCallback from '@/pages/user/GoogleAuth/AuthCallback'
import AdminSignup from '@/pages/authentication/AdminSignup'
import Types from '@/pages/admin/dashboard/types'

// Placeholder components for new admin role pages
const PlaceholderComponent = () => <div className="p-8">This page is under construction</div>

import ProjectsTable from '@/components/ProjectsTable'
import InvitedUsers from '@/pages/admin/dashboard/Invitations'
import MeetingNotificationManager from '@/components/ScheduleMeet'
import RaiseRequestList from '@/components/RaiseRequest'
import PreConfiguredServicePage from '@/components/PreConfiguredServicePage'
import Activities from '@/pages/projects/Activities'

const ManagerAnalytics = () => <PlaceholderComponent />
const ManagerReports = () => <PlaceholderComponent />
const Resources = () => <PlaceholderComponent />
const TeamMembers = () => <PlaceholderComponent />
const Tasks = () => <PlaceholderComponent />
const Schedule = () => <PlaceholderComponent />
const Issues = () => <PlaceholderComponent />
const Performance = () => <PlaceholderComponent />
const Profile = () => <PlaceholderComponent />

// Create a component to handle executive redirect
import { useAuth } from '@/context/AuthContext'
import { Navigate } from 'react-router-dom'
import ProjectDetailsPage from '@/pages/projectDetails/ProjectDetails'

import ProjectDetailsLayout from '@/layouts/ProjectDetailLayout'
import Analytics from '@/pages/projectDetails/Analytics'
import ProjectLogsPage from '@/pages/projectDetails/Logs'
import ActivityReport from '@/pages/projectDetails/ActivityReport'
import Rankings from '@/pages/projectDetails/Rankings'
import OnPage from '@/pages/projectDetails/OnPage'
import KnowledgeBase from '@/components/Knowledgebase'
import Support from '@/pages/user/Support'
import PendingProjects from '@/pages/admin/dashboard/PendingProjects'
import SEOActivitiesManager from '@/pages/projectDetails/DefaultCategory'
import GoogleBusiness from '@/pages/projectDetails/GoogleBusiness'
import { PublicRoute } from './PublicRoute'
import UserBillings from '@/pages/user/Billings'
import RejectionLogsPage from '@/pages/projectDetails/rejectionLogs'
import ActivitiesE from '@/pages/projects/Activities'
import Documents from '@/pages/projectDetails/Documents'
import ProjectSetting from '@/pages/projectDetails/ProjectSetting'
import ProjectContentSuggestion from '@/pages/projectDetails/projectContentSuggestion'

const AdminDashboardDefault = () => {
     const { user } = useAuth()

     // Redirect executives to projects page
     if (user?.role === 'executive') {
          return (
               <Navigate
                    to="/admin/dashboard/projects"
                    replace
               />
          )
     }

     // Show regular dashboard for other admin roles
     return <Dashboard />
}

// ADD THIS NEW COMPONENT HERE
const ProjectRaiseRequest = () => {
     const { projectId } = useParams()
     return <RaiseRequestList projectId={projectId} />
}

const ProjectDetailsDefault = () => {
     const { user } = useAuth()

     // Redirect executives to executive-activities page
     if (user?.role === 'executive') {
          return (
               <Navigate
                    to="executive-activities"
                    replace
               />
          )
     }

     // Show analytics for other roles
     return <Analytics />
}

// Root layout component that only wraps AuthProvider
const RootLayout = () => {
     return (
          <AuthProvider>
               <Outlet />
          </AuthProvider>
     )
}

// Layout component for price-sensitive routes
const PricingLayout = () => {
     return (
          <PriceProvider>
               <Outlet />
          </PriceProvider>
     )
}
export const router = createBrowserRouter([
     {
          element: <RootLayout />,
          children: [
               {
                    path: '/',
                    element: <PublicLayout />,
                    children: [
                         {
                              element: <PricingLayout />,
                              children: [
                                   { path: '', element: <Home /> },
                                   { path: 'services', element: <Services /> },
                                   { path: 'pricing-plans', element: <PricingPlansPage /> }
                              ]
                         },
                         { path: 'campaign/:projectId', element: <Campaign /> }
                    ]
               },
               {
                    path: '/auth',
                    element: (
                         <PublicRoute>
                              <Outlet />
                         </PublicRoute>
                    ),
                    children: [
                         { path: 'signup', element: <Signup /> },
                         { path: 'register', element: <AdminSignup /> },
                         { path: 'login', element: <Login /> },
                         { path: 'forgotpassword', element: <ForgotPassword /> }
                    ]
               },
               {
                    path: '/subscription/success',
                    element: (
                         <PrivateRoute allowedRoles={['user']}>
                              <PaymentSuccess />
                         </PrivateRoute>
                    )
               },
               {
                    path: '/subscription/failed',
                    element: (
                         <PrivateRoute allowedRoles={['user']}>
                              <PaymentFailure />
                         </PrivateRoute>
                    )
               },
               {
                    path: '/auth/callback',
                    element: (
                         <PrivateRoute allowedRoles={['user', 'admin', 'manager', 'team-lead', 'executive']}>
                              <AuthCallback />
                         </PrivateRoute>
                    )
               },
               // Admin dashboard routes - accessible by admin, manager, team-lead, and executive roles
               {
                    path: '/admin/dashboard',
                    element: (
                         <PrivateRoute allowedRoles={['admin', 'manager', 'team-lead', 'executive']}>
                              <AdminLayout />
                         </PrivateRoute>
                    ),
                    children: [
                         // Updated default route to handle executive redirect
                         { path: '', element: <AdminDashboardDefault /> },
                         { path: 'users', element: <Users /> },
                         { path: 'projects', element: <ProjectsTable /> },
                         { path: 'billings', element: <Billings /> },
                         { path: 'coupons', element: <Coupons /> },
                         { path: 'services', element: <AdminServices /> },
                         { path: 'projects/pending', element: <PendingProjects /> },
                         { path: 'preconfigure', element: <PreConfiguredServicePage /> },
                         { path: 'types', element: <Types /> },

                         // Manager routes
                         { path: 'teams', element: <InvitedUsers /> },
                         { path: 'analytics', element: <ManagerAnalytics /> },
                         { path: 'reports', element: <ManagerReports /> },
                         { path: 'resources', element: <Resources /> },
                         { path: 'schedulemeet', element: <MeetingNotificationManager /> },
                         { path: 'raise-request', element: <RaiseRequestList /> },
                         { path: 'knowledge-base', element: <KnowledgeBase /> },

                         // Team Lead routes
                         { path: 'team-members', element: <TeamMembers /> },
                         { path: 'tasks', element: <Tasks /> },
                         { path: 'schedule', element: <Schedule /> },
                         { path: 'issues', element: <Issues /> },
                         { path: 'performance', element: <Performance /> },

                         // Common routes
                         { path: 'profile', element: <Profile /> },
                         { path: 'change-password', element: <ChangePassword /> }
                    ]
               },

               {
                    path: 'admin/activities',
                    element: (
                         <PrivateRoute allowedRoles={['admin', 'manager', 'team-lead', 'executive']}>
                              <AdminLayout />
                         </PrivateRoute>
                    ),
                    children: [{ path: ':projectId', element: <Activities /> }]
               },

               {
                    path: 'project-details',
                    element: (
                         <PrivateRoute allowedRoles={['admin', 'manager', 'user', 'team-lead', 'executive']}>
                              <ProjectDetailsLayout />
                         </PrivateRoute>
                    ),

                    children: [
                         {
                              path: ':projectId',
                              element: <ProjectDetailsPage />,
                              children: [
                                   // Default/index route that shows when no specific child is selected
                                   { index: true, element: <ProjectDetailsDefault /> },

                                   // Specific child routes
                                   { path: 'analytics', element: <Analytics /> },
                                   { path: 'console', element: <Rankings /> },
                                   { path: 'google-business', element: <GoogleBusiness /> },
                                   { path: 'logs', element: <ProjectLogsPage /> },
                                   { path: 'rejection-logs', element: <RejectionLogsPage /> },
                                   { path: 'executive-activities', element: <ActivitiesE /> },
                                   { path: 'raise-request', element: <ProjectRaiseRequest /> },
                                   { path: 'activity-reports', element: <ActivityReport /> },
                                   { path: 'keywords', element: <OnPage /> },
                                   { path: 'on-page', element: <SEOActivitiesManager /> },
                                   { path: 'documents', element: <Documents /> },
                                   { path: 'project-settings', element: <ProjectSetting /> },
                                   { path: 'content-suggestion', element: <ProjectContentSuggestion /> }
                              ]
                         }
                    ]
               },

               {
                    path: 'projects/:projectId/documents/:documentId',
                    element: (
                         <PrivateRoute allowedRoles={['admin', 'manager', 'user', 'team-lead', 'executive']}>
                              <DocumentPage />
                         </PrivateRoute>
                    )
               },

               {
                    path: '/dashboard',
                    element: (
                         <PrivateRoute allowedRoles={['user']}>
                              <UserLayout />
                         </PrivateRoute>
                    ),
                    children: [
                         { path: '', element: <UserDashboard /> },
                         { path: 'schedulemeet', element: <MeetingNotificationManager /> },
                         { path: 'raise-request', element: <RaiseRequestList /> },
                         { path: 'updates', element: <Updates /> },
                         { path: 'support', element: <Support /> },
                         { path: 'change-password', element: <ChangePassword /> },
                         { path: 'billings', element: <UserBillings /> }
                    ]
               },
               {
                    path: '*',
                    element: <NotFound />
               }
          ]
     }
])
