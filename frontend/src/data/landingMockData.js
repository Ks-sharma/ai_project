/**
 * Illustrative content and interactive demonstration data for the CivicLens Landing Page.
 * All examples are clearly marked as illustrative and do not represent live backend metrics.
 */

export const CITY_HOTSPOTS = [
  {
    id: 'roads',
    label: 'Roads & Infrastructure',
    x: '18%',
    y: '70%',
    svgX: 144,
    svgY: 308,
    issueExample: 'Deep carriageway potholes & damaged crosswalks',
    howCivicLensHelps:
      'Citizens pin exact street locations with photos while AI routes structural issues directly to Roads & Infrastructure crews.',
    department: 'Roads and Infrastructure',
  },
  {
    id: 'buildings',
    label: 'Buildings & Public Facilities',
    x: '32%',
    y: '46%',
    svgX: 256,
    svgY: 202,
    issueExample: 'Unsafe municipal facility steps & broken signage',
    howCivicLensHelps:
      'Structural hazards around civic buildings and transit hubs are logged with photo evidence for rapid inspection.',
    department: 'Roads and Infrastructure',
  },
  {
    id: 'water',
    label: 'Water Supply & Drainage',
    x: '44%',
    y: '74%',
    svgX: 352,
    svgY: 325,
    issueExample: 'Leaking municipal mains & clogged storm drains',
    howCivicLensHelps:
      'Urgent water seepage and drainage blockages are flagged for rapid dispatch before localized flooding occurs.',
    department: 'Water and Drainage',
  },
  {
    id: 'parks',
    label: 'Parks & Public Spaces',
    x: '54%',
    y: '50%',
    svgX: 432,
    svgY: 220,
    issueExample: 'Damaged park benches & fallen trail branches',
    howCivicLensHelps:
      'Community members help keep shared greenways safe and accessible with transparent repair tracking.',
    department: 'Parks and Public Spaces',
  },
  {
    id: 'waste',
    label: 'Waste Management',
    x: '68%',
    y: '68%',
    svgX: 544,
    svgY: 299,
    issueExample: 'Overflowing public recycling & missed pickups',
    howCivicLensHelps:
      'Neighborhood sanitation reports surface recurring collection gaps so municipal teams can optimize route schedules.',
    department: 'Sanitation',
  },
  {
    id: 'lighting',
    label: 'Street Lighting',
    x: '82%',
    y: '46%',
    svgX: 656,
    svgY: 202,
    issueExample: 'Dark pedestrian crossings & flickering poles',
    howCivicLensHelps:
      'Evening safety hazards near parks and transit stops are prioritized for electrical maintenance teams.',
    department: 'Street Lighting',
  },
]

export const CIVIC_PROBLEMS = [
  {
    id: 'unreported',
    title: 'Unreported Civic Problems',
    description:
      'Everyday neighborhood hazards go unnoticed because residents lack an intuitive, accessible way to report them.',
    solution:
      'CivicLens lets citizens report issues in plain language with photos in under a minute.',
  },
  {
    id: 'fragmented',
    title: 'Fragmented Complaint Systems',
    description:
      'Phone hotlines, paper forms, and disconnected portals leave reports scattered across incompatible municipal silos.',
    solution:
      'One unified portal connects residents, AI categorization, and all municipal service departments.',
  },
  {
    id: 'transparency',
    title: 'Lack of Transparency',
    description:
      'Once a complaint is filed, citizens rarely know which department received it or whether any action is underway.',
    solution:
      'Every status transition and official remark is published to a clear, chronological timeline.',
  },
  {
    id: 'slow',
    title: 'Slow Issue Resolution',
    description:
      'Manual triage and unclear location descriptions delay assignment to the right field engineering team.',
    solution:
      'Structured location fields and AI-assisted priority cues speed up municipal routing.',
  },
  {
    id: 'tracking',
    title: 'Difficulty Tracking Complaints',
    description:
      'Without unified tracking IDs and structured activity timelines, follow-ups become frustrating for everyone.',
    solution:
      'Dedicated tracking IDs give citizens instant access to real-time status and history.',
  },
]

export const WORKFLOW_STAGES = [
  {
    id: 'report',
    step: '01',
    title: 'Report',
    subtitle: 'Citizens submit an issue',
    description:
      'Describe the neighborhood issue in plain language, add street and landmark details, and attach supporting photo evidence in seconds.',
    demoTag: 'Citizen Portal · /report',
  },
  {
    id: 'understand',
    step: '02',
    title: 'Understand',
    subtitle: 'AI helps interpret & categorize',
    description:
      'AI-assisted analysis structures the citizen’s description, suggests the right civic category, and highlights urgency cues for triage.',
    demoTag: 'Illustrative AI Triage',
  },
  {
    id: 'assign',
    step: '03',
    title: 'Assign',
    subtitle: 'Issues reach the right department',
    description:
      'Verified reports are routed to the responsible municipal department—such as Street Lighting, Sanitation, or Water & Drainage.',
    demoTag: 'Municipal Routing',
  },
  {
    id: 'action',
    step: '04',
    title: 'Take Action',
    subtitle: 'Officials review and manage',
    description:
      'Government officials review priorities, assign field staff, post official remarks, and transition status through a structured workflow.',
    demoTag: 'Government Portal · Triage',
  },
  {
    id: 'track',
    step: '05',
    title: 'Track',
    subtitle: 'Citizens follow progress',
    description:
      'Every update appears on a clear, chronological tracking timeline so residents can follow progress from submission to resolution.',
    demoTag: 'Live Status Timeline',
  },
]

export const AI_DEMO_STAGES = [
  {
    id: 'original',
    step: '1',
    label: 'Original Citizen Description',
    badge: 'Raw Input',
    content: '"A streetlight is not working near a public park."',
    detail:
      'Citizens don’t need to know municipal department codes or technical jargon to file a clear report.',
  },
  {
    id: 'understanding',
    step: '2',
    label: 'AI-Assisted Understanding',
    badge: 'Semantic Parsing',
    content:
      'Detected infrastructure asset: Public Streetlight · Context: Pedestrian safety near public park.',
    detail:
      'Natural language understanding extracts the affected asset, failure mode (outage), and nearby public-space context.',
  },
  {
    id: 'category',
    step: '3',
    label: 'Suggested Issue Category',
    badge: 'Classification',
    content: 'Street Lighting',
    detail:
      'Mapped to CivicLens’s standardized municipal taxonomy for consistent analytics and ward heatmaps.',
  },
  {
    id: 'structured',
    step: '4',
    label: 'Structured Report',
    badge: 'Standardized Payload',
    content:
      'Title: Non-functional streetlight near public park · Asset: Lighting Pole · Visibility Risk: Evening Pedestrian Zone.',
    detail:
      'Creates a clean, searchable record ready for municipal triage queues and department dashboards.',
  },
  {
    id: 'routing',
    step: '5',
    label: 'Suggested Priority & Routing',
    badge: 'Triage Recommendation',
    content:
      'Priority: High (Public Safety / Park Perimeter) · Recommended Department: Street Lighting.',
    detail:
      'Officials retain full control to confirm, adjust, or reassign before saving to the official workflow.',
  },
]

export const PLATFORM_FEATURES = [
  {
    id: 'ai-understanding',
    title: 'AI-Assisted Issue Understanding',
    summary: 'Turns plain-language citizen descriptions into structured, triage-ready civic reports.',
    details:
      'Reduces manual data entry for citizens while giving municipal triage desks clean categories and priority signals.',
  },
  {
    id: 'transparent-tracking',
    title: 'Transparent Issue Tracking',
    summary: 'Follow every stage from Reported and Under Review to Assigned, In Progress, and Resolved.',
    details:
      'Each report receives a tracking ID and an auditable activity timeline showing official updates.',
  },
  {
    id: 'dept-management',
    title: 'Department-Level Issue Management',
    summary: 'Dedicated queues and workload visibility across core municipal service units.',
    details:
      'Track active, resolved, and rejected issues across Roads, Water, Sanitation, Lighting, and Parks.',
  },
  {
    id: 'muni-visibility',
    title: 'Municipality-Wide Visibility',
    summary: 'Unified operational view across wards, neighborhoods, and priority queues.',
    details:
      'Helps municipal leaders spot overdue issues and ward-level hotspots from one cohesive console.',
  },
  {
    id: 'analytics',
    title: 'Analytics & Reporting',
    summary: 'Interactive trend, ward, category, and priority breakdowns derived from shared records.',
    details:
      'Filter by date range, ward, department, category, and priority to inform resource planning.',
  },
  {
    id: 'communication',
    title: 'Citizen-Government Communication',
    summary: 'Clear official remarks, rejection reasons, and resolution notes visible to residents.',
    details:
      'Bridges the information gap between field crews and the communities they serve.',
  },
  {
    id: 'assistant',
    title: 'Shared AI Assistant Experience',
    summary: 'Consistent floating assistant launcher ready across both Citizen and Government portals.',
    details:
      'Designed to guide citizens during reporting and assist officials with municipal triage workflows.',
  },
]

export const TRUST_PILLARS = [
  {
    title: 'Visibility into Complaint Progress',
    description:
      'Every report moves through explicit, understandable workflow stages with clear timestamps.',
  },
  {
    title: 'Clear Department Accountability',
    description:
      'Department assignments and official remarks are recorded in an activity timeline rather than lost in internal emails.',
  },
  {
    title: 'Structured Issue Management',
    description:
      'Standardized categories, priorities, and ward metadata ensure urgent safety issues surface first.',
  },
  {
    title: 'Data-Informed Civic Administration',
    description:
      'Ward-level distributions and category analytics help municipalities allocate maintenance teams thoughtfully.',
  },
]

export const FAQ_ITEMS = [
  {
    question: 'What is CivicLens?',
    answer:
      'CivicLens is an AI-powered civic issue reporting and municipal governance platform connecting citizens and local government teams on one transparent platform.',
  },
  {
    question: 'Who can use CivicLens?',
    answer:
      'Residents can register as citizens to report and track neighborhood issues. Authorized municipal staff can sign in to the Government Portal to triage, assign, and analyze reports.',
  },
  {
    question: 'How do I report an issue?',
    answer:
      'Sign in to the Citizen Portal, open Report an Issue, enter the issue title, category, description, and location details, attach optional photo evidence, and review before submitting.',
  },
  {
    question: 'Can I track my complaint?',
    answer:
      'Yes. Every submitted issue receives a tracking ID and a dedicated Issue Details & Tracking view showing its current status, official updates, and progress timeline.',
  },
  {
    question: 'How do government officials use the platform?',
    answer:
      'Officials use the Government Dashboard, All Municipal Issues queue, Issue Details & Triage panel, Municipal Analytics, and Departments directory to manage city-wide operations.',
  },
  {
    question: 'What role does AI play?',
    answer:
      'AI is designed to assist with interpreting plain-language citizen descriptions, suggesting categories, structuring reports, and recommending routing priorities—while human officials remain in control of final decisions.',
  },
  {
    question: 'Is CivicLens connected to live municipal systems?',
    answer:
      'This frontend currently runs in an interactive demonstration mode using illustrative mock data while backend FastAPI integration is in progress.',
  },
]

export const ISSUE_JOURNEY_STAGES = [
  {
    id: 'reported',
    label: 'Reported',
    actor: 'Citizen',
    sampleTime: 'Illustrative · Day 1, 09:15 AM',
    summary:
      'Citizen submits a plain-language description, street address, and optional photo evidence.',
    detail:
      'A tracking ID is generated and the report enters the municipal triage queue.',
  },
  {
    id: 'under_review',
    label: 'Under Review',
    actor: 'Civic Triage Desk',
    sampleTime: 'Illustrative · Day 1, 11:40 AM',
    summary:
      'Officials review AI-suggested category and priority cues to validate scope and urgency.',
    detail:
      'Duplicate or out-of-scope requests are filtered cleanly with transparent remarks.',
  },
  {
    id: 'assigned',
    label: 'Assigned',
    actor: 'Department Supervisor',
    sampleTime: 'Illustrative · Day 1, 02:10 PM',
    summary:
      'The report is routed to the responsible municipal department and assigned to a field lead.',
    detail:
      'Department workload dashboards and ward queues update immediately.',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    actor: 'Municipal Field Crew',
    sampleTime: 'Illustrative · Day 2, 10:05 AM',
    summary:
      'Field crews inspect the site, dispatch equipment, and post progress remarks.',
    detail:
      'Citizens can view active work status on their tracking timeline without calling support.',
  },
  {
    id: 'resolved',
    label: 'Resolved',
    actor: 'Operations Lead',
    sampleTime: 'Illustrative · Day 3, 04:30 PM',
    summary:
      'Completion is verified, resolution notes are recorded, and the citizen receives closure.',
    detail:
      'Resolution metrics feed into municipal analytics for long-term service planning.',
  },
]

export const CIVIC_NETWORK_NODES = [
  {
    id: 'citizens',
    label: 'Citizens',
    role: 'Community Observers',
    x: 150,
    y: 95,
    description:
      'Residents surface hyper-local infrastructure, lighting, sanitation, and water issues with photo evidence.',
    connectsTo: ['ai', 'resolution'],
  },
  {
    id: 'ai',
    label: 'AI Assistance',
    role: 'Structured Interpretation',
    x: 400,
    y: 65,
    description:
      'Interprets plain-language descriptions, suggests standardized categories, and highlights urgency cues.',
    connectsTo: ['citizens', 'departments', 'officials'],
  },
  {
    id: 'departments',
    label: 'Civic Departments',
    role: 'Specialized Service Units',
    x: 650,
    y: 95,
    description:
      'Roads, Water & Drainage, Street Lighting, Sanitation, and Parks teams receive clear, actionable work queues.',
    connectsTo: ['ai', 'officials', 'resolution'],
  },
  {
    id: 'officials',
    label: 'Government Officials',
    role: 'Triage & Oversight',
    x: 560,
    y: 235,
    description:
      'Review priorities, assign field staff, post official remarks, and monitor ward-level analytics.',
    connectsTo: ['ai', 'departments', 'resolution'],
  },
  {
    id: 'resolution',
    label: 'Issue Resolution',
    role: 'Transparent Outcome',
    x: 240,
    y: 235,
    description:
      'Verified completion with auditable timeline updates closes the loop back to the community.',
    connectsTo: ['citizens', 'departments', 'officials'],
  },
]

