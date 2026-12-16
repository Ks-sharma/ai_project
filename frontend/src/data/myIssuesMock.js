/**
 * Mock data for the Citizen My Issues and Issue Details & Tracking pages.
 * Kept separate from UI components until FastAPI endpoints are integrated.
 */

export const ISSUE_STATUS_META = {
  reported: {
    label: 'Reported',
    className: 'status-reported',
    description:
      'Submitted and awaiting initial review by the CivicLens triage desk.',
  },
  awaiting_review: {
    label: 'Awaiting Review',
    className: 'status-reported',
    description:
      'Submitted and queued for municipal triage desk review.',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-under-review',
    description:
      'Currently being reviewed to determine department assignment.',
  },
  assigned: {
    label: 'Assigned',
    className: 'status-in-progress',
    description:
      'Assigned to a municipal department and queued for field dispatch.',
  },
  in_progress: {
    label: 'In Progress',
    className: 'status-in-progress',
    description:
      'Assigned to a municipal team and actively being worked on.',
  },
  resolved: {
    label: 'Resolved',
    className: 'status-resolved',
    description:
      'Work has been completed and the issue is marked resolved.',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
    description:
      'Closed during review because this request falls outside municipal scope.',
  },
  withdrawn: {
    label: 'Withdrawn',
    className: 'status-rejected',
    description:
      'Closed at the citizen’s request after municipal withdrawal approval.',
  },
}

export const MOCK_MY_ISSUES = [
  {
    id: 'CL-2048',
    title: 'Broken streetlight near Oakwood Avenue crosswalk',
    category: 'Street Lighting',
    location: 'Oakwood Ave & 4th St',
    locationDetails: {
      streetAddress: 'Oakwood Ave & 4th St, Pole #14',
      locality: 'Oakwood North',
      landmark: 'Opposite Oakwood Community Pharmacy',
      city: 'Bengaluru',
      pinCode: '560001',
    },
    submittedAt: 'Dec 12, 2026',
    status: 'in_progress',
    department: 'Street Lighting & Electrical Maintenance',
    summary:
      'Streetlight pole #14 has been flickering and completely dark after 8 PM, reducing visibility at the pedestrian crossing.',
    description:
      'Streetlight pole #14 near the Oakwood Avenue & 4th Street pedestrian crosswalk has been flickering intermittently for a week and now stays completely off after 8:00 PM. Because this crossing is heavily used by evening commuters and nearby residents, the lack of lighting creates a safety hazard.',
    photos: [],
    timeline: [
      {
        stage: 'Reported',
        date: 'Dec 12, 2026',
        note: 'Issue submitted by citizen with location details.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'Under Review',
        date: 'Dec 12, 2026',
        note: 'Verified by CivicLens triage desk.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'Assigned',
        date: 'Dec 13, 2026',
        note: 'Assigned to Street Lighting & Electrical Maintenance.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'In Progress',
        date: 'Dec 13, 2026',
        note: 'Field technician scheduled for pole #14 inspection and fixture replacement.',
        state: 'current',
        completed: false,
      },
      {
        stage: 'Resolved',
        date: 'Pending',
        note: 'Will be marked resolved once lighting is restored and verified.',
        state: 'pending',
        completed: false,
      },
    ],
    activities: [
      {
        id: 'act-1',
        date: 'Dec 13, 2026 · 11:20 AM',
        department: 'Street Lighting & Electrical Maintenance',
        action: 'Work order created',
        remark:
          'Technician crew assigned to inspect electrical relay and replace LED ballast at Pole #14.',
      },
      {
        id: 'act-2',
        date: 'Dec 12, 2026 · 04:45 PM',
        department: 'Civic Triage Desk',
        action: 'Routed to department',
        remark:
          'Categorized as priority pedestrian-crossing lighting issue.',
      },
      {
        id: 'act-3',
        date: 'Dec 12, 2026 · 02:10 PM',
        department: 'Citizen Portal',
        action: 'Issue reported',
        remark: 'Report logged with tracking ID CL-2048.',
      },
    ],
  },
  {
    id: 'CL-2041',
    title: 'Deep pothole causing traffic slowdown on Maple Street',
    category: 'Roads & Potholes',
    location: '240 Maple Street',
    locationDetails: {
      streetAddress: '240 Maple Street, Northbound Lane',
      locality: 'Maple Heights',
      landmark: 'Near Maple Bus Stop #4',
      city: 'Bengaluru',
      pinCode: '560004',
    },
    submittedAt: 'Dec 10, 2026',
    status: 'reported',
    department: 'Pending Department Assignment',
    summary:
      'Large pothole in the northbound lane near the bus stop; vehicles are swerving to avoid it.',
    description:
      'A deep pothole (roughly 2 feet wide) has formed in the northbound lane directly outside 240 Maple Street. Two-wheelers and buses are forced to swerve sharply into the adjacent lane during peak hours.',
    photos: [],
    activities: [
      {
        id: 'act-2041-1',
        date: 'Dec 10, 2026 · 09:15 AM',
        department: 'Citizen Portal',
        action: 'Issue reported',
        remark: 'Report logged and queued for initial triage.',
      },
    ],
  },
  {
    id: 'CL-2035',
    title: 'Overflowing public recycling bin at Central Park entrance',
    category: 'Sanitation',
    location: 'Central Park East Gate',
    locationDetails: {
      streetAddress: 'Central Park East Gate Walkway',
      locality: 'Central District',
      landmark: 'Next to East Gate Ticket Kiosk',
      city: 'Bengaluru',
      pinCode: '560001',
    },
    submittedAt: 'Dec 07, 2026',
    status: 'resolved',
    department: 'Solid Waste & Sanitation',
    summary:
      'Public recycling bins were full following the weekend market. Crew emptied and sanitized the area.',
    description:
      'Both recycling bins at the Central Park East Gate were overflowing after the weekend market, causing litter to spill onto the pedestrian path.',
    photos: [],
    activities: [
      {
        id: 'act-2035-1',
        date: 'Dec 08, 2026 · 08:30 AM',
        department: 'Solid Waste & Sanitation',
        action: 'Marked Resolved',
        remark:
          'Bins emptied, surrounding walkway swept, and extra liner bags installed.',
      },
      {
        id: 'act-2035-2',
        date: 'Dec 07, 2026 · 03:00 PM',
        department: 'Solid Waste & Sanitation',
        action: 'Assigned to Zone-2 Crew',
        remark: 'Added to morning collection route.',
      },
    ],
  },
  {
    id: 'CL-2029',
    title: 'Blocked storm drain accumulating rainwater near Pine Plaza',
    category: 'Drainage & Water',
    location: 'Pine Plaza South Corner',
    locationDetails: {
      streetAddress: 'Pine Plaza South Corner',
      locality: 'Pinewood',
      landmark: 'Outside Pine Plaza Supermarket',
      city: 'Bengaluru',
      pinCode: '560012',
    },
    submittedAt: 'Dec 04, 2026',
    status: 'in_progress',
    department: 'Stormwater & Drainage Engineering',
    summary:
      'Leaves and debris are obstructing the storm grate, causing standing water across the sidewalk.',
    description:
      'The storm drain grate at the south corner of Pine Plaza is clogged with compacted leaves and silt, leaving ankle-deep water across the curb ramp after rain.',
    photos: [],
    activities: [
      {
        id: 'act-2029-1',
        date: 'Dec 05, 2026 · 10:40 AM',
        department: 'Stormwater & Drainage Engineering',
        action: 'Crew dispatched',
        remark: 'Desilting vacuum truck scheduled for clearing.',
      },
    ],
  },
  {
    id: 'CL-2024',
    title: 'Faded pedestrian zebra crossing outside Lincoln Elementary',
    category: 'Public Safety',
    location: '115 Elmwood Road',
    locationDetails: {
      streetAddress: '115 Elmwood Road',
      locality: 'Elmwood',
      landmark: 'Outside Lincoln Elementary Main Gate',
      city: 'Bengaluru',
      pinCode: '560018',
    },
    submittedAt: 'Dec 01, 2026',
    status: 'reported',
    department: 'Traffic & Road Markings',
    summary:
      'Crosswalk markings have worn off, making it harder for drivers to spot school-zone crossings.',
    description:
      'The white thermoplastic zebra crossing stripes outside Lincoln Elementary have faded almost completely, reducing visibility for morning school drop-off traffic.',
    photos: [],
  },
  {
    id: 'CL-2018',
    title: 'Damaged park bench along Riverside Walking Trail',
    category: 'Parks & Public Spaces',
    location: 'Riverside Trail Mile 2',
    locationDetails: {
      streetAddress: 'Riverside Walking Trail, Mile Marker 2',
      locality: 'Riverside',
      landmark: 'North Footbridge',
      city: 'Bengaluru',
      pinCode: '560020',
    },
    submittedAt: 'Nov 28, 2026',
    status: 'resolved',
    department: 'Parks & Horticulture',
    summary:
      'Wooden slats on the bench near the footbridge were cracked. Replaced by Parks Maintenance.',
    description:
      'Two wooden seat slats on the bench near the north footbridge were split and had exposed bolts.',
    photos: [],
    activities: [
      {
        id: 'act-2018-1',
        date: 'Nov 30, 2026 · 04:15 PM',
        department: 'Parks & Horticulture',
        action: 'Marked Resolved',
        remark: 'Replaced damaged slats and tightened anchor bolts.',
      },
    ],
  },
  {
    id: 'CL-2012',
    title: 'Leaking municipal water valve near Cedar Court',
    category: 'Drainage & Water',
    location: '18 Cedar Court',
    locationDetails: {
      streetAddress: '18 Cedar Court',
      locality: 'Cedar Enclave',
      city: 'Bengaluru',
      pinCode: '560025',
    },
    submittedAt: 'Nov 22, 2026',
    status: 'in_progress',
    department: 'Water Supply & Distribution',
    summary:
      'Continuous slow water seepage from the sidewalk valve cover reported to the Water Utility crew.',
    description:
      'Water has been pooling around the cast-iron valve cover on the sidewalk outside 18 Cedar Court for the past 48 hours.',
    photos: [],
  },
  {
    id: 'CL-2004',
    title: 'Fallen tree branch obstructing bike lane on Harbor Drive',
    category: 'Parks & Public Spaces',
    location: 'Harbor Drive & 9th Ave',
    locationDetails: {
      streetAddress: 'Harbor Drive & 9th Ave',
      locality: 'Harborfront',
      city: 'Bengaluru',
      pinCode: '560030',
    },
    submittedAt: 'Nov 15, 2026',
    status: 'resolved',
    department: 'Urban Forestry',
    summary:
      'Storm-damaged branch blocking the eastbound cycling lane was cleared by Forestry Services.',
    description:
      'A large storm-damaged branch fell into the eastbound protected bike lane on Harbor Drive.',
    photos: [],
  },
  {
    id: 'CL-1998',
    title: 'Private driveway repaving request on Birch Lane',
    category: 'Other',
    location: '42 Birch Lane',
    locationDetails: {
      streetAddress: '42 Birch Lane',
      locality: 'Birchwood',
      city: 'Bengaluru',
      pinCode: '560034',
    },
    submittedAt: 'Nov 10, 2026',
    status: 'rejected',
    department: 'Civic Triage Desk',
    summary:
      'Closed as out of municipal scope because the requested repair is on private residential property.',
    description:
      'Request to repave the private residential driveway apron inside 42 Birch Lane.',
    photos: [],
    activities: [
      {
        id: 'act-1998-1',
        date: 'Nov 11, 2026 · 01:05 PM',
        department: 'Civic Triage Desk',
        action: 'Request Rejected',
        remark:
          'Private property driveways fall outside municipal road maintenance jurisdiction. Please contact your property association.',
      },
    ],
  },
]

export function getIssueTimeline(issue) {
  if (Array.isArray(issue.timeline) && issue.timeline.length > 0) {
    return issue.timeline
  }

  if (issue.status === 'withdrawn') {
    return [
      {
        stage: 'Reported',
        date: issue.submittedAt,
        note: 'Issue logged in CivicLens.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'Withdrawn',
        date:
          issue.withdrawalRequest?.reviewedAt ||
          issue.lastUpdated ||
          'Closed',
        note:
          issue.withdrawalRequest?.reviewRemarks ||
          'Withdrawal request approved by municipal reviewer.',
        state: 'rejected',
        completed: true,
      },
    ]
  }

  if (issue.status === 'rejected') {
    const rejectionRemark =
      issue.activities?.[0]?.remark ||
      'Closed during review because this request falls outside municipal scope.'

    return [
      {
        stage: 'Reported',
        date: issue.submittedAt,
        note: 'Issue logged in CivicLens.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'Under Review',
        date: issue.submittedAt,
        note: 'Reviewed by CivicLens triage desk.',
        state: 'completed',
        completed: true,
      },
      {
        stage: 'Rejected',
        date: issue.activities?.[0]?.date || 'Reviewed',
        note: rejectionRemark,
        state: 'rejected',
        completed: false,
      },
    ]
  }

  const isUnderReviewOrBeyond = [
    'under_review',
    'assigned',
    'in_progress',
    'resolved',
  ].includes(issue.status)
  const isAssignedOrBeyond = [
    'assigned',
    'in_progress',
    'resolved',
  ].includes(issue.status)
  const isInProgressOrBeyond =
    issue.status === 'in_progress' || issue.status === 'resolved'
  const isResolved = issue.status === 'resolved'

  return [
    {
      stage: 'Reported',
      date: issue.submittedAt,
      note: 'Issue logged in CivicLens.',
      state: 'completed',
      completed: true,
    },
    {
      stage: 'Under Review',
      date: isUnderReviewOrBeyond ? 'Reviewed' : 'Pending',
      note: isUnderReviewOrBeyond
        ? 'Initial triage completed.'
        : 'Queued for initial triage.',
      state: isAssignedOrBeyond
        ? 'completed'
        : issue.status === 'under_review' ||
            issue.status === 'reported' ||
            issue.status === 'awaiting_review'
          ? 'current'
          : 'pending',
      completed: isAssignedOrBeyond,
    },
    {
      stage: 'Assigned',
      date: isAssignedOrBeyond ? 'Assigned' : 'Pending',
      note: isAssignedOrBeyond
        ? `Assigned to ${issue.department || 'municipal team'}.`
        : 'Awaiting department assignment.',
      state: isInProgressOrBeyond
        ? 'completed'
        : issue.status === 'assigned'
          ? 'current'
          : 'pending',
      completed: isInProgressOrBeyond,
    },
    {
      stage: 'In Progress',
      date: isResolved ? 'Completed' : isInProgressOrBeyond ? 'Active' : 'Pending',
      note: isResolved
        ? 'Field work completed.'
        : isInProgressOrBeyond
          ? 'Municipal crew is actively working on this issue.'
          : 'Work will begin after assignment.',
      state: isResolved
        ? 'completed'
        : issue.status === 'in_progress'
          ? 'current'
          : 'pending',
      completed: isResolved,
    },
    {
      stage: 'Resolved',
      date: isResolved ? 'Completed' : 'Pending',
      note: isResolved
        ? 'Issue marked resolved by city operations.'
        : 'Pending completion and verification.',
      state: isResolved ? 'completed' : 'pending',
      completed: isResolved,
    },
  ]
}

export function getIssueSummaryCounts(issues = MOCK_MY_ISSUES) {
  const reported = issues.filter(
    (i) => i.status === 'reported' || i.status === 'awaiting_review'
  ).length
  const underReview = issues.filter((i) => i.status === 'under_review').length
  const inProgress = issues.filter(
    (i) => i.status === 'in_progress' || i.status === 'assigned'
  ).length
  const resolved = issues.filter((i) => i.status === 'resolved').length
  const rejected = issues.filter((i) => i.status === 'rejected').length
  const withdrawn = issues.filter((i) => i.status === 'withdrawn').length

  return {
    total: issues.length,
    reported: reported + underReview,
    inProgress,
    resolved,
    rejected,
    withdrawn,
  }
}

export function getDashboardStats(issues = MOCK_MY_ISSUES) {
  const counts = getIssueSummaryCounts(issues)
  return [
    {
      id: 'total',
      label: 'Total Reports',
      value: counts.total,
      caption:
        counts.rejected > 0 || counts.withdrawn > 0
          ? `Includes ${[
              counts.rejected > 0 ? `${counts.rejected} rejected` : '',
              counts.withdrawn > 0 ? `${counts.withdrawn} withdrawn` : '',
            ]
              .filter(Boolean)
              .join(' · ')}`
          : 'All submitted reports',
      tone: 'navy',
      route: '/issues',
    },
    {
      id: 'reported',
      label: 'Reported',
      value: counts.reported,
      caption: 'Awaiting team assignment',
      tone: 'amber',
      route: '/issues?status=reported',
    },
    {
      id: 'in_progress',
      label: 'In Progress',
      value: counts.inProgress,
      caption: 'Assigned to city teams',
      tone: 'teal',
      route: '/issues?status=in_progress',
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: counts.resolved,
      caption: 'Completed resolutions',
      tone: 'emerald',
      route: '/issues?status=resolved',
    },
  ]
}

export function getRecentIssues(issues = MOCK_MY_ISSUES, limit = 5) {
  return issues.slice(0, limit)
}

export const ISSUE_CATEGORIES = Array.from(
  new Set(MOCK_MY_ISSUES.map((issue) => issue.category))
)
