export const projects = [
  {
    id: 1,
    name: 'Project Alpha',
    client: 'ABC Corp',
    progress: 65,
    bugs: 12,
    delayDays: 8,
    teamLoad: 90,
    risk: 'High',
    status: 'In Progress',
    startDate: '2026-01-15',
    deadline: '2026-06-30',
  },
  {
    id: 2,
    name: 'Project Beta',
    client: 'XYZ Ltd',
    progress: 82,
    bugs: 3,
    delayDays: 1,
    teamLoad: 45,
    risk: 'Low',
    status: 'In Progress',
    startDate: '2026-02-01',
    deadline: '2026-05-15',
  },
  {
    id: 3,
    name: 'Project Gamma',
    client: 'TechNova',
    progress: 48,
    bugs: 20,
    delayDays: 15,
    teamLoad: 95,
    risk: 'High',
    status: 'At Risk',
    startDate: '2025-11-01',
    deadline: '2026-04-30',
  },
  {
    id: 4,
    name: 'Project Delta',
    client: 'CloudSync',
    progress: 71,
    bugs: 5,
    delayDays: 4,
    teamLoad: 60,
    risk: 'Medium',
    status: 'In Progress',
    startDate: '2026-03-01',
    deadline: '2026-08-15',
  },
  {
    id: 5,
    name: 'Project Epsilon',
    client: 'FutureSoft',
    progress: 55,
    bugs: 8,
    delayDays: 6,
    teamLoad: 75,
    risk: 'Medium',
    status: 'In Progress',
    startDate: '2026-02-15',
    deadline: '2026-07-31',
  },
];

export const leads = [
  { id: 1, company: 'ABC Corp', value: 52000, status: 'Hot', score: 92, contact: 'Sarah Chen', lastContact: '2026-05-18' },
  { id: 2, company: 'XYZ Ltd', value: 31000, status: 'Warm', score: 67, contact: 'James Wilson', lastContact: '2026-05-15' },
  { id: 3, company: 'TechNova', value: 78000, status: 'Hot', score: 88, contact: 'Maria Garcia', lastContact: '2026-05-19' },
  { id: 4, company: 'CloudSync', value: 12000, status: 'Cold', score: 34, contact: 'David Park', lastContact: '2026-04-28' },
  { id: 5, company: 'FutureSoft', value: 45000, status: 'Warm', score: 71, contact: 'Lisa Zhang', lastContact: '2026-05-12' },
];

export const monthlyRevenue = [
  { month: 'Jun', revenue: 38000 },
  { month: 'Jul', revenue: 42000 },
  { month: 'Aug', revenue: 39000 },
  { month: 'Sep', revenue: 47000 },
  { month: 'Oct', revenue: 52000 },
  { month: 'Nov', revenue: 49000 },
  { month: 'Dec', revenue: 55000 },
  { month: 'Jan', revenue: 58000 },
  { month: 'Feb', revenue: 62000 },
  { month: 'Mar', revenue: 67000 },
  { month: 'Apr', revenue: 72000 },
  { month: 'May', revenue: 78000 },
];

export const tasks = [
  {
    id: 1,
    title: 'Finalize Q2 Risk Assessment Report',
    owner: 'John',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-05-22',
    project: 'Project Alpha',
  },
  {
    id: 2,
    title: 'Deploy Beta v2.1 to Staging',
    owner: 'Sarah',
    priority: 'Critical',
    status: 'Pending',
    dueDate: '2026-05-21',
    project: 'Project Beta',
  },
  {
    id: 3,
    title: 'Client Onboarding: TechNova Integration',
    owner: 'Mike',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-05-25',
    project: 'Project Gamma',
  },
  {
    id: 4,
    title: 'Patch Critical Security Vulnerability',
    owner: 'Emma',
    priority: 'Critical',
    status: 'Completed',
    dueDate: '2026-05-19',
    project: 'Project Delta',
  },
  {
    id: 5,
    title: 'Prepare Investor Dashboard Analytics',
    owner: 'John',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '2026-05-28',
    project: 'Project Epsilon',
  },
];

export const kpiData = {
  totalRevenue: { value: 78000, change: 12.5, label: 'Monthly Revenue', prefix: '$' },
  activeProjects: { value: 5, change: 0, label: 'Active Projects', prefix: '' },
  openBugs: { value: 48, change: -8.2, label: 'Open Bugs', prefix: '' },
  teamEfficiency: { value: 87, change: 3.1, label: 'Team Efficiency', prefix: '', suffix: '%' },
};

export const suggestedCommands = [
  'Show all high-risk projects and recommend mitigation strategies',
  'Draft a professional status update email for ABC Corp stakeholders',
  'Analyze pipeline bottlenecks and suggest resource reallocation',
  'Generate a comprehensive Q2 executive performance summary',
  'Identify top 3 revenue opportunities from current leads',
  'Create a risk assessment matrix for all active projects',
];

export const mockResponses = {
  'high-risk': `## 🚨 High-Risk Project Analysis

### Critical Projects Identified:

**1. Project Alpha — ABC Corp**
- **Risk Level:** HIGH | Progress: 65% | Bugs: 12 | Delay: 8 days
- **Root Cause:** Team overload at 90% capacity with cascading bug backlog
- **Mitigation Strategy:**
  - ✅ Immediately reassign 2 developers from Project Beta (45% load)
  - ✅ Implement daily bug triage standups for next 2 sprints
  - ✅ Negotiate 5-day deadline extension with stakeholder Sarah Chen
  - ✅ Deploy automated regression testing pipeline

**2. Project Gamma — TechNova**
- **Risk Level:** CRITICAL | Progress: 48% | Bugs: 20 | Delay: 15 days
- **Root Cause:** Scope creep combined with 95% team utilization
- **Mitigation Strategy:**
  - ⚠️ URGENT: Escalate to VP Engineering for resource injection
  - ✅ Freeze non-critical feature requests immediately
  - ✅ Bring in 2 contract developers for 4-week engagement
  - ✅ Re-baseline project timeline with client Maria Garcia

### Recommended Executive Actions:
1. Schedule emergency portfolio review within 48 hours
2. Activate contingency budget for temporary staffing
3. Implement weekly risk dashboard reviews until stabilized`,

  'email': `## 📧 Draft: ABC Corp Status Update

**To:** Sarah Chen, VP Operations — ABC Corp
**From:** Executive AI Command Center
**Subject:** Project Alpha — Weekly Status & Recovery Plan

---

Dear Sarah,

I hope this message finds you well. I'm writing to provide a transparent update on **Project Alpha's** current trajectory and the concrete steps we're implementing to ensure successful delivery.

### Current Status
- **Overall Progress:** 65% complete
- **Sprint Velocity:** Trending upward after recent optimizations
- **Quality Metrics:** 12 open bugs (down from 18 last week)

### Key Achievements This Week
✅ Core API integration module completed ahead of schedule
✅ Security audit passed with zero critical findings
✅ User acceptance testing framework deployed

### Challenges & Mitigation
We've identified a potential 8-day delay risk driven by increased QA complexity. Our mitigation plan includes:

1. **Resource Augmentation** — Adding 2 senior developers effective Monday
2. **Parallel Workstreams** — Splitting remaining deliverables into 3 independent tracks
3. **Daily Syncs** — Implementing focused 15-min daily standups

### Revised Timeline
We're confident in delivering the complete solution by **July 8, 2026**, representing a marginal 8-day adjustment from the original baseline.

I'd welcome the opportunity to discuss this in more detail. Would Thursday at 2 PM work for a quick call?

Best regards,
*Executive AI Command Center*`,

  'bottleneck': `## 🔍 Pipeline Bottleneck Analysis

### Critical Bottlenecks Identified:

**1. Resource Allocation Imbalance**
- Project Beta runs at 45% team load while Alpha & Gamma exceed 90%
- **Impact:** $23,400/month in underutilized capacity
- **Action:** Cross-assign 3 engineers from Beta → Alpha/Gamma

**2. Bug Density Correlation**
- Projects with >10 bugs show 2.3x higher delay rates
- Gamma's 20-bug count is the primary schedule risk driver
- **Action:** Implement automated testing to reduce bug escape rate by 40%

**3. Client Communication Gaps**
- Average 5.2 days between client touchpoints
- Hot leads (ABC Corp, TechNova) need 2-day communication cadence
- **Action:** Deploy automated weekly digest reports

### Resource Reallocation Matrix:

| From | To | Engineers | Impact |
|------|-----|-----------|--------|
| Beta | Alpha | 2 | -15 days delay |
| Delta | Gamma | 1 | -8 days delay |
| New Hire | Epsilon | 1 | +12% velocity |

### Projected Improvement:
- Overall portfolio delay reduction: **62%**
- Bug resolution velocity increase: **3.1x**
- Team utilization optimization: **78% → 85% balanced load**`,

  'summary': `## 📊 Q2 Executive Performance Summary

### Portfolio Health Overview
| Metric | Value | Trend | Status |
|--------|-------|-------|--------|
| Total Revenue | $78,000 | ↑ 12.5% | 🟢 Excellent |
| Active Projects | 5 | — | 🟡 Monitor |
| Pipeline Value | $218,000 | ↑ 8.3% | 🟢 Strong |
| Team Efficiency | 87% | ↑ 3.1% | 🟢 Improving |
| Risk Score | 6.2/10 | ↓ 0.8 | 🟡 Moderate |

### Revenue Trajectory
- **12-month growth:** $38K → $78K (105% increase)
- **Projected Q3:** $85K–$92K based on current pipeline
- **Key driver:** Enterprise account expansion (ABC Corp + TechNova)

### Critical Alerts
⚠️ 2 projects at HIGH risk requiring immediate intervention
⚠️ 3 key accounts need escalated engagement cadence

### Strategic Recommendations
1. **Invest in automation** — 40% of current bottlenecks are process-related
2. **Expand sales team** — Pipeline capacity exceeds current coverage by 2.1x
3. **Implement predictive analytics** — Early warning system for project risks
4. **Client success program** — Reduce churn risk on warm leads`,

  'revenue': `## 💰 Revenue Opportunity Analysis

### Top 3 Revenue Opportunities:

**1. TechNova — $78,000 (Score: 88/100)**
- Status: 🔥 HOT | Contact: Maria Garcia
- **Opportunity:** Enterprise license expansion + professional services
- **Next Steps:** Schedule executive demo by May 25
- **Win Probability:** 87%

**2. ABC Corp — $52,000 (Score: 92/100)**
- Status: 🔥 HOT | Contact: Sarah Chen
- **Opportunity:** Multi-year contract renewal with upgraded tier
- **Next Steps:** Present ROI analysis from Project Alpha delivery
- **Win Probability:** 91%

**3. FutureSoft — $45,000 (Score: 71/100)**
- Status: 🟡 WARM | Contact: Lisa Zhang
- **Opportunity:** New implementation project + training package
- **Next Steps:** Send case study from similar deployment
- **Win Probability:** 64%

### Combined Pipeline Value: $175,000
### Weighted Revenue Forecast: $139,250`,

  'risk': `## ⚡ Risk Assessment Matrix

### Project Risk Overview

| Project | Risk | Bugs | Delay | Load | Score | Action |
|---------|------|------|-------|------|-------|--------|
| Alpha | 🔴 HIGH | 12 | 8d | 90% | 8.2/10 | Escalate |
| Gamma | 🔴 HIGH | 20 | 15d | 95% | 9.1/10 | Critical |
| Epsilon | 🟡 MED | 8 | 6d | 75% | 5.8/10 | Monitor |
| Delta | 🟡 MED | 5 | 4d | 60% | 4.2/10 | Track |
| Beta | 🟢 LOW | 3 | 1d | 45% | 2.1/10 | Stable |

### Risk Factors Breakdown:
- **Technical Debt:** Gamma leads with 20 unresolved bugs
- **Resource Strain:** Alpha & Gamma teams near burnout threshold
- **Schedule Pressure:** Gamma's 15-day delay is portfolio-critical
- **Client Impact:** Both high-risk projects serve HOT leads

### Recommended Risk Mitigation Timeline:
- **Week 1:** Emergency resource rebalancing
- **Week 2:** Bug blitz sprint for Gamma
- **Week 3:** Stakeholder communication refresh
- **Week 4:** Risk reassessment and baseline update`,
};
