export default {
     SUCCESS: 'The operation has been successful',
     SOMETHING_WENT_WRONG: 'Something went wrong',
     NOT_FOUND: (entity) => `${entity} not found`,
     TOO_MANY_REQUESTS: 'Too many requests | Please try again after sometime',
     ALREADY_REGISTERED: 'User already registered with this email',
     UNAUTHORIZED: `You are not authorized to perform this action`,
     UNAUTHORIZED_ACCESS: 'You are not authorized to access this resource',
     OTP_SENT: 'Otp has been sent to your email, Please verify your account',
     OTP_EXPIRED: 'Otp has expired, Please request for a new one',
     INVALID_OTP: 'Invalid Otp',
     INVALID_REQUEST: 'Invalid request',
     PASSWORD_RESET: 'Password reset successfully',
     INVALID_PHONE_NUMBER: `Invalid phone number`,
     REQUIRED_FIELDS: 'All fields are required',
     ACCOUNT_NOT_VERIFIED: 'Please verify your account first',
     ACCOUNT_ALREADY_VERIFIED: 'This account is already verified',
     INCORRECT_PASSWORD: 'Incorrect password',
     REGISTER_SUCCESS: 'User registered successfully',
     INVALID_INPUT: (entity) => `Invalid input: ${entity} missing`,
     INVALID_ACTION: (entity) => `Invalid action on: ${entity}`,
     ALREADY_EXISTS: (entity) => `${entity} already exist`,
     PROJECT_CREATED: 'Project created successfully',
     MAX_LIMIT_REACHED: (entity) => `${entity} Limit Reached`,
     KEYWORD_ADDED: 'Keyword added successfully',
     KEYWORD_REMOVED: 'Keyword removed successfully',
     KEYWORD_UPDATED: 'Keyword updated successfully',
     KEYWORD_POSITION_UPDATED: 'Keyword position updated successfully',

     // Pre-configured service specific messages
     PRECONFIGURED_SERVICE_RETRIEVED: 'Pre-configured service retrieved successfully',
     PRECONFIGURED_SERVICE_CREATED: 'Pre-configured service created successfully',
     PRECONFIGURED_SERVICE_UPDATED: 'Pre-configured service updated successfully',
     INVALID_SERVICE_DATA: 'Invalid pre-configured service data provided',
     MISSING_SERVICE_FIELDS: 'Required fields for pre-configured service are missing',
     INVALID_SERVICE_STRUCTURE: 'Invalid service structure in pre-configured service',
     INVALID_ACTIVITY_CATEGORY: 'Invalid activity category structure in pre-configured service',
     INVALID_SUBCATEGORY: 'Invalid subcategory structure in pre-configured service',
     INVALID_SELECTED_ITEM: 'Invalid selected item in pre-configured service',
     // New response messages for multiple pre-configured services
     PRECONFIGURED_SERVICES_RETRIEVED: 'Pre-configured services retrieved successfully',
     PRECONFIGURED_SERVICE_DELETED: 'Pre-configured service deleted successfully',

     // Coupon specific messages
     COUPON_CREATED: 'Coupon created successfully',
     COUPON_UPDATED: 'Coupon updated successfully',
     COUPON_DELETED: 'Coupon deleted successfully',
     COUPON_RETRIEVED: 'Coupon retrieved successfully',
     COUPONS_RETRIEVED: 'All coupons retrieved successfully',
     INVALID_COUPON: 'Invalid or inactive coupon code',
     INVALID_DISCOUNT: 'Discount must be between 0 and 100',
     VALID_COUPON: 'Valid coupon code',

     DISCOUNT_CREATED: 'Discount created successfully',
     DISCOUNT_UPDATED: 'Discount updated successfully',
     DISCOUNT_DELETED: 'Discount deleted successfully',
     DISCOUNTS_RETRIEVED: 'Discounts retrieved successfully',

     // Google Analytics
     GOOGLE_AUTHORIZATION_SUCCESS: 'Google authorization successful',
     GOOGLE_AUTHORIZATION_ERROR: 'Google authorization error',
     GOOGLE_ACCOUNTS_RETRIEVED: 'Google accounts retrieved successfully',
     GOOGLE_PROPERTIES_RETRIEVED: 'Google properties retrieved successfully',
     GOOGLE_ANALYTICS_FETCHED: 'Google Analytics fetched successfully',
     GOOGLE_ACCOUNT_REMOVED: 'Google account removed successfully',
     GOOGLE_PROPERTIES_FETCHED: 'Google properties fetched successfully',
     GOOGLE_DATA_FETCHED: 'Google data fetched successfully',
     GOOGLE_ACCOUNT_CONNECTED: 'Google account connected successfully',
     GOOGLE_ANALYTICS_DATA_FETCHED: 'Google Analytics data fetched successfully',

     // Google Analytics Project-based messages
     GOOGLE_ANALYTICS_NO_ACCOUNT_FOUND: 'No Google Analytics accounts found',
     GOOGLE_ANALYTICS_PROPERTY_SAVED: 'Google Analytics property saved successfully',
     GOOGLE_ANALYTICS_PROPERTY_REMOVED: 'Google Analytics property removed successfully',
     GOOGLE_ANALYTICS_NOT_CONNECTED: 'Google Analytics not connected for this project',
     GOOGLE_ANALYTICS_ALREADY_CONNECTED: 'Google Analytics already connected for this project',

     // Google Search Console messages
     GOOGLE_CONSOLE_AUTHORIZATION_SUCCESS: 'Google Search Console authorization successful',
     GOOGLE_CONSOLE_SITES_RETRIEVED: 'Google Search Console sites retrieved successfully',
     GOOGLE_CONSOLE_NO_SITES_FOUND: 'No verified sites found in Google Search Console',
     GOOGLE_CONSOLE_PROPERTY_SAVED: 'Google Search Console property saved successfully',
     GOOGLE_CONSOLE_PROPERTY_REMOVED: 'Google Search Console property removed successfully',
     GOOGLE_CONSOLE_NOT_CONNECTED: 'Google Search Console not connected for this project',
     GOOGLE_CONSOLE_ALREADY_CONNECTED: 'Google Search Console already connected for this project',
     GOOGLE_CONSOLE_DATA_FETCHED: 'Google Search Console data fetched successfully',

     // OAuth messages
     OAUTH_CODE_MISSING: 'Authorization code missing',
     OAUTH_PROJECT_ID_MISSING: 'Project ID missing',
     OAUTH_INVALID_TYPE: 'Invalid OAuth type',
     TOKEN_REFRESH_FAILED: 'Failed to refresh access token',
     NO_REFRESH_TOKEN: 'No refresh token found. User must reauthorize',

     // Account specific messages
     NO_PERMISSION_OVER_ROLE: 'You do not have permission over this role',

     // Invitation specific messages
     INVITATION_SENT: 'Invitation sent successfully',
     INVALID_OR_EXPIRED_INVITATION: 'Invalid or expired invitation',
     VALID_INVITATION: 'Invitation is valid',
     INVITING_USER_NOT_EXIST: 'Inviting user does not exist',
     TOKEN_IS_REQUIRED: 'Token is required',

     // Team member assignment messages
     MANAGER_ALREADY_ASSIGNED: 'Manager is already assigned to this project',
     TEAM_LEAD_ALREADY_ASSIGNED: 'Team Lead is already assigned to this project',
     EXECUTIVE_ALREADY_ASSIGNED: 'Executive is already assigned to this project',
     MANAGER_ASSIGNED: 'Manager assigned successfully',
     TEAM_LEAD_ASSIGNED: 'Team Lead assigned successfully',
     EXECUTIVE_ASSIGNED: 'Executive assigned successfully',
     MANAGER_UNASSIGNED: 'Manager unassigned successfully',
     TEAM_LEAD_UNASSIGNED: 'Team Lead unassigned successfully',
     EXECUTIVE_UNASSIGNED: 'Executive unassigned successfully',
     MEETING_CREATED: 'Meeting created',
     MEETING_RESCHEDULED: 'Meeting Rescheduled',
     INVALID_OPERATION: 'Not A Valid Action',

     // Role validation messages
     INVALID_MANAGER_ROLE: 'User must have manager role to be assigned as manager',
     INVALID_TEAM_LEAD_ROLE: 'User must have team-lead role to be assigned as team lead',
     INVALID_EXECUTIVE_ROLE: 'User must have executive role to be assigned as executive',
     NO_AUTHORITY_TO_ASSIGN: 'You do not have authority to assign this role',
     NO_AUTHORITY_TO_UNASSIGN: 'You do not have authority to unassign this role',
     PROJECT_ALREADY_KICKED_OFF: 'Project has already been kicked off',
     INVALID_KICKOFF_STATUS: 'Project must be in TRIALING or ONGOING status before kickoff',
     NO_ACTIVE_MANAGER: 'Project must have an active manager before kickoff',
     NO_ACTIVE_TEAM_LEAD: 'Project must have an active team lead before kickoff',
     NO_ACTIVE_EXECUTIVE: 'Project must have an active executive before kickoff',
     NO_ACTIVE_MANAGER_TO_UNASSIGN: 'Project does not have an active manager',
     NO_ACTIVE_TEAM_LEAD_TO_UNASSIGN: 'Project does not have an active team lead',
     NO_ACTIVE_EXECUTIVE_TO_UNASSIGN: 'Project does not have an active executive',
     NOT_ASSOCIATED: 'User is not associated with this Project',
     MEETING_TIME_INVALID: 'Meeting time must be in future',

     // Project team messages
     PROJECT_TEAM_RETRIEVED: 'Project team retrieved successfully',
     PROJECT_KICKED_OFF: 'Project kicked off successfully',

     // Raise Request messages - used in createRaiseRequest
     REQUEST_CREATED: 'Request created successfully',
     MISSING_REQUIRED_FIELDS: 'Please provide all required fields',
     INVALID_PROJECT_ID: 'Invalid project ID',
     INVALID_RECIPIENT_ID: 'Invalid recipient ID',
     INVALID_REQUEST_TYPE: 'Invalid request type',
     INVALID_DEADLINE: 'Deadline must be a future date',
     REQUESTER_RECIPIENT_SAME: 'Requester and recipient cannot be the same',
     REQUEST_RETRIEVED: 'Request retrieved successfully',

     // Messages for reply functionality
     REPLY_ADDED_REQUEST_CLOSED: 'Reply added and request closed successfully',
     REQUEST_ALREADY_CLOSED: 'Request is already closed',
     REQUEST_NOT_OPEN: 'Request is not open for replies',
     REPLY_ALREADY_EXISTS: 'A reply has already been submitted for this request',
     REQUEST_NOT_FOUND: 'Request not found',
     REQUESTS_RETRIEVED: 'Requests retrieved successfully',
     INVALID_REQUEST_ID: 'Invalid request ID',
     UNAUTHORIZED_ACTION: 'Only the recipient can reply to this request',

     // Add new subscription webhook messages
     SUBSCRIPTION_PAYMENT_EXPIRED: 'Subscription payment expired, record deleted',
     SUBSCRIPTION_NOT_ACTIVE: 'Subscription not yet active or in trial',
     NON_SUBSCRIPTION_CHECKOUT: 'Non-subscription checkout completed',
     SUBSCRIPTION_STATUS_UPDATED: 'Subscription status updated successfully',
     SUBSCRIPTION_CREATED: 'Subscription created successfully',
     PAYMENT_RECEIVED: 'Payment received successfully',
     PAYMENT_FAILED: 'Payment failed',
     SUBSCRIPTION_RESUMED: 'Subscription resumed successfully',
     SUBSCRIPTION_PAUSED: 'Subscription paused successfully',
     UNHANDLED_EVENT: (type) => `Unhandled event type: ${type}`,

     // Existing subscription-related messages
     SUBSCRIPTION_CANCELED: 'Subscription canceled successfully',
     SUBSCRIPTION_RETRIEVED: 'Subscription retrieved successfully',
     SUBSCRIPTIONS_RETRIEVED: 'All subscriptions retrieved successfully',

     //Project specific messages
     CANNOT_CREATE_MONTHLY_REPORT: 'Cannot create monthly report for a pending project',
     PROJECT_MUST_BE_KICKEDOFF: 'Project must be kicked off before creating a monthly report',

     INVALID_QUERY_PARAMS: 'Invalid query parameters provided',
     GOOGLE_ANALYTICS_NO_DATA: 'No analytics data available for the selected period',
     INVALID_METRIC_SELECTED: 'Invalid metric selected',
     ORGANIC_TRAFFIC_DATA_FETCHED: 'Organic traffic data fetched successfully',
     TRAFFIC_DATA_FETCHED: 'Traffic data fetched successfully',
     AUDIENCE_DATA_FETCHED: 'Audience data fetched successfully',
     PAGES_DATA_FETCHED: 'Pages data fetched successfully',
     CONVERSIONS_DATA_FETCHED: 'Conversions data fetched successfully',
     GOOGLE_ANALYTICS_CONNECTION_EXPIRED: 'Google Analytics connection has expired, please reconnect',
     GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED: 'Google Search Console connection has expired, please reconnect',
     GOOGLE_BUSINESS_CONNECTION_EXPIRED: 'Google Business connection has expired, please reconnect',
     GOOGLE_BUSINESS_PROFILES_FETCHED: 'Google Business profiles fetched successfully',
     GOOGLE_BUSINESS_NO_ACCOUNTS_FOUND: 'No Google Business accounts found',
     GOOGLE_BUSINESS_NOT_CONNECTED: 'Google Business not connected for this project',
     GOOGLE_BUSINESS_PROFILE_SAVED: 'Google Business profile saved successfully',

     // New messages for weekly report functionality
     WEEKLY_REPORT_SENT: 'Weekly report sent successfully',
     WEEK_NOT_IN_PERIOD: 'Previous week does not overlap with the monthly reporting period',
     CLIENT_EMAIL_NOT_FOUND: 'Client email not found. Please ensure client information is complete.',
     EMAIL_SEND_FAILED: (error) => `Failed to send email: ${error}`,
     EMAIL_SERVICE_ERROR: (error) => `Email service error: ${error}`,

     // Additional messages you might need for other parts of your application
     WEEKLY_REPORT_PREVIEW_SUCCESS: 'Weekly report preview generated successfully',
     INVALID_DATE_RANGE: 'Invalid date range provided',
     NO_ACTIVITIES_FOUND: 'No activities found for the specified period',
     INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
     MONTHLY_ACTIVITY_NOT_ACCESSIBLE: 'Monthly activity is not accessible or does not belong to your organization',

     // Add these to src/constant/responseMessage.js

     // Document errors
     DOCUMENT_NOT_FOUND: 'Document not found',
     DOCUMENT_ALREADY_SHARED: 'Document has already been shared',
     DOCUMENT_ALREADY_FINALIZED: 'Document is already finalized',
     CANNOT_COMMENT_ON_DRAFT: 'Cannot comment on draft documents',
     CANNOT_COMMENT_ON_FINALIZED: 'Cannot comment on finalized documents',
     ONLY_PROJECT_OWNER_CAN_COMMENT: 'Only project owner can comment on documents',
     UNRESOLVED_COMMENTS_EXIST: (count) => `Cannot finalize: ${count} unresolved comment${count === 1 ? '' : 's'} remaining`,
     CANNOT_MODIFY_FINALIZED: 'Cannot modify a finalized document',

     // Comment errors
     COMMENT_NOT_FOUND: 'Comment not found',
     COMMENT_ALREADY_RESOLVED: 'Comment is already resolved',
     INVALID_MENTION_DATA: 'Invalid mention data provided',
     OVERLAPPING_MENTIONS: 'Mention positions cannot overlap',
     INVALID_MENTION_POSITION: 'Mention position is outside text bounds',
     MENTIONED_USER_NOT_IN_PROJECT: 'Mentioned user is not part of the project team',

     // Notification errors
     NOTIFICATION_SEND_FAILED: 'Failed to send notification',

     // Chat / PubNub messages
     CHAT_TOKEN_GENERATED: 'PubNub token generated successfully',
     CHAT_MESSAGES_RETRIEVED: 'Messages retrieved successfully',
     CHAT_MESSAGE_SAVED: 'Message saved successfully',
     CHAT_MESSAGE_DELETED: 'Message deleted successfully',
     CHAT_MESSAGES_READ: 'Messages marked as read',
     CHAT_CONTENT_REQUIRED: 'Message content is required for text messages',
     CHAT_FILE_URL_REQUIRED: 'File URL is required for file/image messages',
     CHAT_NO_PROJECTS: 'No projects found for this user'
}
