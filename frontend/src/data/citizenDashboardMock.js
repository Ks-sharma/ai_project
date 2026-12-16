/**
 * Shared citizen user profile and notification mock data.
 * Issue counts and recent issues are derived from `myIssuesMock.js`
 * so Dashboard, My Issues, and Issue Details share one source of truth.
 */

export {
  ISSUE_STATUS_META as STATUS_META,
  getDashboardStats,
  getRecentIssues,
} from './myIssuesMock'

export const MOCK_CITIZEN_USER = {
  name: 'Alex Rivera',
  initials: 'AR',
  role: 'citizen',
  neighborhood: 'Downtown District',
}

export const MOCK_NOTIFICATIONS = [
  {
    id: 'n1',
    text: 'Issue CL-2048 status updated to In Progress.',
    time: '2h ago',
  },
  {
    id: 'n2',
    text: 'Issue CL-2035 has been marked Resolved.',
    time: '3d ago',
  },
]
