import { motion } from 'framer-motion'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './AccordianFAQ'

const BulletList = ({ items }) => (
     <ul className="list-none space-y-3">
          {items.map((item, index) => (
               <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center">
                    <div className="w-2 h-2 bg-gradient-to-r from-orange-400 to-red-400 rounded-full mr-3"></div>
                    <span className="text-black">{item}</span>
               </motion.li>
          ))}
     </ul>
)

const FAQSection = () => {
     const faqData = [
          {
               question: 'What services does ROI Spectrum offer?',
               answer: 'ROI Spectrum provides a full suite of digital solutions, including SEO, website development, digital marketing, and more. These services are designed to enhance your online presence, improve search engine rankings, and drive conversions.',
               type: 'text'
          },
          {
               question: 'How can ROI Spectrum’s SEO services benefit my business?',
               answer: 'Our SEO strategies are tailored to your industry and target audience. By optimizing your website’s content, structure, and backlinks, ROI Spectrum helps improve organic search visibility and drive qualified traffic that converts into leads and sales.',
               type: 'text'
          },
          {
               question: 'What makes your website development services stand out?',
               answer: 'ROI Spectrum focuses on creating responsive, user-friendly websites that are both visually appealing and technically sound. Our development process ensures fast loading times, seamless navigation, and mobile optimization—all critical factors for retaining visitors and boosting SEO.',
               type: 'text'
          },
          {
               question: 'How does ROI Spectrum approach digital marketing?',
               answer: 'Our digital marketing services are data-driven and multi-channel. We combine content marketing, social media strategy, PPC campaigns, and email marketing to reach your target audience effectively, ensuring your brand remains top-of-mind and competitive in the digital space.',
               type: 'text'
          },
          {
               question: 'Can ROI Spectrum help improve my website’s conversion rate?',
               answer: 'Absolutely. By employing conversion rate optimization (CRO) techniques, we analyze user behavior, refine landing pages, and improve your site`&asap`s overall usability. This holistic approach increases engagement and turns more visitors into customers.',
               type: 'text'
          },
          {
               question: 'How do you customize your digital strategies for different industries?',
               answer: 'At ROI Spectrum, we recognize that each business is unique. Our team conducts thorough market research and competitor analysis to tailor strategies that align with your specific industry challenges and business goals, ensuring a personalized approach to every campaign.',
               type: 'text'
          },
          {
               question: 'Are your services suitable for small businesses and large enterprises alike?',
               answer: 'Yes, our services are designed to scale with your business. Whether you’re a startup or an established enterprise, ROI Spectrum offers flexible packages and solutions that cater to various budgets and business sizes while delivering measurable results.',
               type: 'text'
          },
          {
               question: 'How do you ensure transparency and accountability in your projects?',
               answer: 'We prioritize clear communication and regular reporting. With detailed analytics and performance tracking, you’ll always know how your investment is performing, enabling data-driven decisions and continuous improvement of your digital strategy.',
               type: 'text'
          },
          {
               question: 'What is the typical timeline for seeing results from your SEO and digital marketing efforts?',
               answer: 'While results can vary depending on factors like industry competitiveness and current website status, many clients start seeing improvements in traffic and engagement within 3 to 6 months. Our ongoing analysis ensures that strategies are refined to maximize your return on investment over time.',
               type: 'text'
          },
          {
               question: ' How can I get started with ROI Spectrum’s services?',
               answer: 'Getting started is easy. Simply contact our team through the website’s inquiry form or give us a call. We’ll conduct an initial consultation to understand your business needs and design a custom digital strategy to help you achieve your goals.',
               type: 'text'
          }
     ]

     const renderAnswer = (item) => {
          if (item.type === 'list') {
               return (
                    <div className="space-y-4">
                         {item.introduction && <p className="text-black">{item.introduction}</p>}
                         <BulletList items={item.answer} />
                    </div>
               )
          }
          return <p className="text-black">{item.answer}</p>
     }

     const half = Math.ceil(faqData.length / 2)
     const leftColumn = faqData.slice(0, half)
     const rightColumn = faqData.slice(half)

     return (
          <div className="relative mx-auto max-w-full rounded-lg mt-5   py-6 bg-gray-100">
               {/* Background gradients */}
               <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full mix-blend-multiply filter blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-white rounded-full mix-blend-multiply filter blur-3xl" />
               </div>

               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                         initial={{ opacity: 0, y: 20 }}
                         whileInView={{ opacity: 1, y: 0 }}
                         viewport={{ once: true }}
                         transition={{ duration: 0.6 }}
                         className="text-center mb-12">
                         <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-p1 mb-4 text-black    ">Frequently Asked Questions</h2>
                         <p className="text-lg text-black font-bold max-w-3xl mx-auto">
                              Find answers to common questions about our software development services and expertise
                         </p>
                    </motion.div>

                    <motion.div
                         initial={{ opacity: 0, y: 20 }}
                         whileInView={{ opacity: 1, y: 0 }}
                         viewport={{ once: true }}
                         transition={{ duration: 0.6, delay: 0.2 }}
                         className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-4">
                              <Accordion
                                   type="single"
                                   collapsible
                                   className="space-y-2">
                                   {leftColumn.map((item, index) => (
                                        <AccordionItem
                                             key={index}
                                             value={`item-${index}`}
                                             className="border border-orange-300 rounded-lg bg-white/5 backdrop-blur-sm">
                                             <AccordionTrigger className="px-6 py-4 hover:no-underline group">
                                                  <span className="text-left text-p1 ">{item.question}</span>
                                             </AccordionTrigger>
                                             <AccordionContent className="px-4  pb-4">{renderAnswer(item)}</AccordionContent>
                                        </AccordionItem>
                                   ))}
                              </Accordion>
                         </div>

                         <div className="space-y-3">
                              <Accordion
                                   type="single"
                                   collapsible
                                   className="space-y-2">
                                   {rightColumn.map((item, index) => (
                                        <AccordionItem
                                             key={index + half}
                                             value={`item-${index + half}`}
                                             className="border border-orange-300 rounded-lg bg-white/5 backdrop-blur-sm">
                                             <AccordionTrigger className="px-6 py-4 hover:no-underline group">
                                                  <span className="text-left text-p1  transition-colors">{item.question}</span>
                                             </AccordionTrigger>
                                             <AccordionContent className="px-6 pb-6">{renderAnswer(item)}</AccordionContent>
                                        </AccordionItem>
                                   ))}
                              </Accordion>
                         </div>
                    </motion.div>
               </div>
          </div>
     )
}

export default FAQSection
