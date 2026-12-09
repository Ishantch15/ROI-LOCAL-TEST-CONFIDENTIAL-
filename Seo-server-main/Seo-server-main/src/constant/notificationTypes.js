/**
 * Push Notification Types
 * Used to determine navigation in mobile app when user taps a notification
 */
export default {
     /**
      * Navigate to subscription details page
      * Requires: projectId as entityId
      */
     SUBSCRIPTION: 'SUBSCRIPTION',

     /**
      * Navigate to reports page (monthly/weekly reports)
      * Requires: projectId as entityId
      */
     REPORTS: 'REPORTS',

     /**
      * Navigate to raise request page
      * Requires: projectId as entityId
      */
     RAISE_REQUEST: 'RAISE_REQUEST',

     /**
      * Navigate to specific meeting details
      * Requires: meetingId as entityId, projectId as additional data
      */
     MEETING_DETAIL: 'MEETING_DETAIL',

     /**
      * Navigate to meetings list page
      * Requires: projectId as entityId
      */
     MEETINGS: 'MEETINGS',

     /**
      * Navigate to default activities page
      * Requires: projectId as entityId
      */
     DEFAULT_ACTIVITIES: 'DEFAULT_ACTIVITIES',

     /**
      * Navigate to document page
      * Requires: documentId as entityId, projectId as additional data
      */
     DOCUMENT: 'DOCUMENT'
}
