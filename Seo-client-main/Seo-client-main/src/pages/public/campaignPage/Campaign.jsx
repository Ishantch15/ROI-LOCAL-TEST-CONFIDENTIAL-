import AboutUs from '@/components/Aboutus'
import AppCTASplit from '@/components/appcta'
import BusinessGoals from '@/components/Bussinessgoals'
import CaseStudyShowcase from '@/components/case-study'
import Conclusion from '@/components/Conclusion'
import DomainMetricsDisplay from '@/components/DomainMetricsDisplay'
import Introduction from '@/components/IntroProposal'
import IntroVideo from '@/components/IntroVideo'
import MeasurementAndInvestment from '@/components/Measurement'
import Layout from '@/components/ProLayout'
import SEOGrowthPlan from '@/components/ProposalHome'
import SEOActivities from '@/components/SeoActivities'
import TableOfContents from '@/components/Tableofcontents'
import Testimonials from '@/components/Testinomials'
import Timeline from '@/components/Timeline'
import SEOComparison from '@/components/Whyus'
import { useAuth } from '@/context/AuthContext'
import { PriceProvider } from '@/context/PriceContext'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

const Campaign = () => {
     const { projectId } = useParams()
     const { api } = useAuth()
     const [serviceData, setServiceData] = useState(null)

     // Set meta title
     useEffect(() => {
          document.title = 'Transparent, Competitor-Focused SEO Solutions Designed to Grow Your Revenue — ROI Spectrum Proposal'
     }, [])

     useEffect(() => {
          const fetchProjectData = async () => {
               try {
                    const projectData = await api.get(`/api/v1/campaign/${projectId}`, {
                         skipAuthQueue: true
                    })
                    setServiceData(projectData.data.data)
               } catch (error) {
                    // eslint-disable-next-line no-unused-vars
                    throw new Error(error)
               }
          }

          fetchProjectData()
     }, [projectId, api])

     return (
          <Layout>
               {/* No need to include Header here as it's part of the Layout */}
               <SEOGrowthPlan />

               <TableOfContents />
               <IntroVideo videoUrl={serviceData?.introVideoUrl} />
               <DomainMetricsDisplay domainMetrics={serviceData?.domainMetrics} />

               <Introduction />
               <BusinessGoals />
               <PriceProvider>
                    <SEOActivities
                         serviceData={serviceData}
                         projectId={projectId}
                    />
               </PriceProvider>
               <Timeline />
               <MeasurementAndInvestment />
               <SEOComparison />
               <AboutUs />
               <Testimonials />
               <CaseStudyShowcase />
               <Conclusion />
               <AppCTASplit />
          </Layout>
     )
}

export default Campaign
