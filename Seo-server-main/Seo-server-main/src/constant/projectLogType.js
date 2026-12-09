export const projectLogTypes = {
     project_created: 'PROJECT_CREATED',
     payment_done: 'PAYMENT_DONE',
     payment_failed: 'PAYMENT_FAILED',
     subscription_cancelled: 'SUBSCRIPTION_CANCELLED',
     kickoff_invite_sent: 'KICKOFF_INVITE_SENT',
     kickoff_happened: 'KICKOFF_HAPPENED',
     manager_assigned: 'MANAGER_ASSIGNED',
     team_lead_assigned: 'TEAM_LEAD_ASSIGNED',
     executive_assigned: 'EXECUTIVE_ASSIGNED',
     daily_report_approved: 'DAILY_REPORT_APPROVED',
     request_raised: 'REQUEST_RAISED',
     mentioned: 'MENTIONED',
     monthly_report_sent: 'MONTHLY_REPORT_SENT',
     rating_given: 'RATING_GIVEN',
     project_hold: 'PROJECT_HOLD',
     raise_request_created: 'RAISE_REQUEST_CREATED',
     raise_request_closed: 'RAISE_REQUEST_CLOSED',
     raise_request_self_closed: 'RAISE_REQUEST_SELF_CLOSED',
     meeting_created: 'MEETING_CREATED',
     meeting_rescheduled: 'MEETING_RESCHEDULE',
     meeting_cancelled: 'MEETING_CANCELLED',
     meeting_done: 'MEETING_DONE',
     payment_method_updated: 'PAYMENT_METHOD_UPDATED'
}

export const projectLogTypeEnums = Object.values(projectLogTypes)
