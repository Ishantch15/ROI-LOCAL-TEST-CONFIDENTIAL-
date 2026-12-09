// components/analytics/shared/constants.js
export const channelColors = {
     'Organic Search': '#4F46E5', // Indigo
     Direct: '#10B981', // Green
     Referral: '#F59E0B', // Amber
     'Organic Social': '#3B82F6', // Blue
     'Paid Search': '#EF4444', // Red
     Email: '#EC4899', // Pink
     'Organic Shopping': '#14B8A6', // Teal
     'Mobile Push Notifications': '#8B5CF6', // Purple
     Unassigned: '#6B7280', // Gray
     '(Other)': '#6B7280' // Gray for (Other) as well
}

// Device colors for consistency
export const deviceColors = {
     mobile: '#4F46E5',
     desktop: '#F59E0B',
     tablet: '#10B981',
     smart_tv: '#EF4444',
     default: '#6B7280'
}

// Country colors (you can expand this based on your needs)
export const countryColors = {
     'United States': '#4F46E5',
     'United Kingdom': '#EF4444',
     Canada: '#10B981',
     Australia: '#F59E0B',
     Germany: '#8B5CF6',
     France: '#EC4899',
     India: '#14B8A6',
     China: '#FBBF24',
     Japan: '#F97316',
     Brazil: '#84CC16',
     'United Arab Emirates': '#06B6D4',
     Ireland: '#22C55E',
     'Hong Kong': '#A855F7',
     default: '#6B7280'
}

// Search engine colors
export const searchEngineColors = {
     google: '#4F46E5',
     bing: '#F59E0B',
     yahoo: '#8B5CF6',
     duckduckgo: '#EF4444',
     yandex: '#FBBF24',
     baidu: '#10B981',
     default: '#6B7280'
}

// Source colors (for referral sources, social platforms, etc.)
export const sourceColors = {
     google: '#4F46E5',
     facebook: '#1877F2',
     twitter: '#1DA1F2',
     instagram: '#E4405F',
     linkedin: '#0A66C2',
     youtube: '#FF0000',
     tiktok: '#000000',
     pinterest: '#E60023',
     reddit: '#FF4500',
     default: '#6B7280'
}

// Metric configuration
export const metricConfig = {
     sessions: { label: 'Sessions', key: 'sessions' },
     engagedSessions: { label: 'Engaged Sessions', key: 'engagedSessions' },
     newUsers: { label: 'New Users %', key: 'newUsers' },
     users: { label: 'Users', key: 'users' },
     views: { label: 'Views', key: 'views' },
     avgEngagementTime: { label: 'Avg. Engagement Time', key: 'avgEngagementTime' },
     engagementRate: { label: 'Engagement Rate', key: 'engagementRate' },
     conversions: { label: 'Conversions', key: 'conversions' },
     goalValue: { label: 'Goal Value', key: 'goalValue' }
}

// Goal/Event colors for conversions
export const goalColors = {
     purchase: '#4F46E5',
     phone_9058911589: '#10B981',
     email__seo: '#F59E0B',
     phone_18663876111: '#EF4444',
     '(organic)': '#4F46E5',
     '(direct)': '#10B981',
     '(referral)': '#F59E0B',
     default: '#6B7280'
}
