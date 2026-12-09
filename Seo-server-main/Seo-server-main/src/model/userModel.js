import { Schema, model } from 'mongoose'

const userSchema = new Schema(
     {
          fullName: {
               type: String,
               required: true,
               trim: true
          },
          email: {
               type: String,
               unique: [true, 'User already exist with this email'],
               required: true,
               match: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/g // Simple regex for validating email format
          },
          // Phone number
          phoneNumber: {
               _id: false,
               isoCode: { type: String },
               countryCode: { type: String },
               internationalNumber: { type: String }
          },

          timezone: {
               type: String,
               trim: true
          },
          password: {
               type: String,
               required: true,
               select: false
          },
          isVerified: {
               type: Boolean,
               required: true,
               default: false
          },
          isActive: {
               type: Boolean,
               default: false
          },
          otp: {
               type: String,
               default: null
          },
          otpExpiresAt: {
               type: Date,
               default: null
          },
          projects: [
               {
                    type: Schema.Types.ObjectId,
                    ref: 'Project'
               }
          ],
          stripeCustomerId: { type: String },
          role: {
               type: String,
               enum: ['user', 'admin', 'manager', 'team-lead', 'executive'],
               default: 'user'
          },
          lastLoginAt: { type: Date, default: null },
          // Admin-specific fields
          reportingTo: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               default: null,
               select: false
          },

          // Direct reports (people who report to this user)
          directReports: {
               type: [
                    {
                         type: Schema.Types.ObjectId,
                         ref: 'User'
                    }
               ],
               select: false
          },

          // Projects assigned to this admin
          assignedProjects: {
               type: [
                    {
                         project: {
                              type: Schema.Types.ObjectId,
                              ref: 'Project'
                         },
                         role: { type: String },
                         assignedAt: { type: Date, default: Date.now },
                         assignedBy: {
                              type: Schema.Types.ObjectId,
                              ref: 'User'
                         },
                         status: {
                              type: String,
                              enum: ['active', 'completed', 'on-hold'],
                              default: 'active'
                         },
                         _id: false
                    }
               ],
               select: false
          }
     },
     {
          timestamps: true
     }
)

// Method to get all team members under an admin (recursive)
userSchema.methods.getAllTeamMembers = async function () {
     let teamMembers = [...this.directReports]

     for (const reportId of this.directReports) {
          const report = await this.constructor.findById(reportId)
          if (report) {
               const subTeam = await report.getAllTeamMembers()
               teamMembers = [...teamMembers, ...subTeam]
          }
     }

     return teamMembers
}

// Method to assign a project to a user
userSchema.methods.assignProject = async function (projectId, role, assignedBy, session = null) {
     if (!this.assignedProjects) {
          this.assignedProjects = []
     }

     this.assignedProjects.push({
          project: projectId,
          role,
          assignedBy,
          assignedAt: new Date(),
          status: 'active'
     })

     return await this.save({ session })
}

// Helper method to get active projects
userSchema.methods.getActiveProjects = function () {
     return this.assignedProjects.filter((assignment) => assignment.status === 'active').map((assignment) => assignment.project)
}

const User = model('User', userSchema)
export default User
