import type { IStorage } from "./storage";
import { ConstitutionSearcher, HOLACRACY_CONSTITUTION } from "./holacracy-constitution";

export interface AssistantTip {
  id: string;
  category: 'governance' | 'tactical' | 'roles' | 'tensions' | 'meetings' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  constitutionReference?: string;
  constitutionText?: string;
  relevantData?: any;
}

export class HolacracyAssistant {
  private constitutionSearcher: ConstitutionSearcher;
  
  constructor(private storage: IStorage) {
    this.constitutionSearcher = new ConstitutionSearcher();
  }

  async generatePersonalizedTips(organizationId: number, userId: string): Promise<AssistantTip[]> {
    const tips: AssistantTip[] = [];

    // Gather organizational data
    const [circles, tensions, meetings, stats] = await Promise.all([
      this.storage.getCirclesByOrganization(organizationId),
      this.storage.getTensionsByOrganization(organizationId),
      this.storage.getMeetingsByOrganization(organizationId),
      this.storage.getDashboardStats(organizationId)
    ]);

    // Get user's roles for personalized advice
    const userRoles = await this.storage.getUserRoles(userId, organizationId);

    // Analyze tensions and provide governance tips
    tips.push(...this.analyzeTensions(tensions));
    
    // Analyze circle structure
    tips.push(...this.analyzeCircleStructure(circles));
    
    // Analyze role distribution
    tips.push(...this.analyzeRoles(userRoles, circles));
    
    // Analyze meeting patterns
    tips.push(...this.analyzeMeetings(meetings));
    
    // General constitution compliance tips
    tips.push(...this.getGeneralTips(stats));

    // Sort by priority and return top recommendations
    return tips.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }).slice(0, 8);
  }

  async answerQuestion(question: string): Promise<{ answer: string; constitutionSections: any[] }> {
    const result = this.constitutionSearcher.answerQuestion(question);
    
    return {
      answer: result.answer,
      constitutionSections: result.relevantSections.map(section => ({
        article: section.article,
        section: section.section,
        title: section.title,
        content: section.content,
        subsections: section.subsections
      }))
    };
  }

  private analyzeTensions(tensions: any[]): AssistantTip[] {
    const tips: AssistantTip[] = [];
    
    // Check for unresolved tensions
    const openTensions = tensions.filter(t => t.status === 'Open');
    const inProcessTensions = tensions.filter(t => t.status === 'In Process');
    
    if (openTensions.length > 5) {
      const governanceSection = this.constitutionSearcher.findExactReference('3.1');
      tips.push({
        id: 'too-many-open-tensions',
        category: 'tensions',
        priority: 'high',
        title: 'High Volume of Open Tensions',
        description: `You have ${openTensions.length} open tensions. The Constitution emphasizes addressing tensions promptly to maintain organizational flow.`,
        actionItems: [
          'Schedule additional governance meetings to process tensions',
          'Review if tensions are properly categorized (governance vs tactical)',
          'Consider if some tensions need to be broken down into smaller, actionable items'
        ],
        constitutionReference: 'Article 3.1 - Governance Process Purpose',
        constitutionText: governanceSection?.content || '',
        relevantData: { openCount: openTensions.length }
      });
    }

    if (inProcessTensions.length > 0 && inProcessTensions.some(t => {
      const daysSince = t.updatedAt ? Math.floor((Date.now() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60 * 24)) : 0;
      return daysSince > 14;
    })) {
      tips.push({
        id: 'stale-tensions',
        category: 'tensions',
        priority: 'medium',
        title: 'Stale In-Process Tensions',
        description: 'Some tensions have been "In Process" for over 2 weeks without updates.',
        actionItems: [
          'Review progress on long-standing tensions',
          'Consider if additional roles or accountabilities are needed',
          'Break down complex tensions into specific next actions'
        ],
        constitutionReference: 'Article 1.1 - Organizational Structure',
        relevantData: { staleCount: inProcessTensions.length }
      });
    }

    // Check tension types for process vs governance balance
    const governanceTensions = tensions.filter(t => t.type === 'Governance');
    const processTensions = tensions.filter(t => t.type === 'Process');
    
    if (governanceTensions.length === 0 && tensions.length > 0) {
      tips.push({
        id: 'no-governance-tensions',
        category: 'governance',
        priority: 'medium',
        title: 'Missing Governance Tensions',
        description: 'All your tensions are marked as "Process". Consider if some organizational structure issues need governance attention.',
        actionItems: [
          'Review if any tensions involve role clarification or policy changes',
          'Ensure team understands the difference between governance and tactical tensions',
          'Consider organizational structure improvements'
        ],
        constitutionReference: 'Article 3.2 - Governance Meeting Process'
      });
    }

    return tips;
  }

  private analyzeCircleStructure(circles: any[]): AssistantTip[] {
    const tips: AssistantTip[] = [];

    if (circles.length === 1) {
      tips.push({
        id: 'single-circle-structure',
        category: 'governance',
        priority: 'medium',
        title: 'Consider Sub-Circle Structure',
        description: 'Your organization has only one circle. As you grow, creating sub-circles can improve autonomy and clarity.',
        actionItems: [
          'Identify distinct areas of work that could become sub-circles',
          'Review if any roles have grown too large in scope',
          'Consider functional or domain-based circle organization'
        ],
        constitutionReference: 'Article 2.1 - Circle Basics',
        relevantData: { circleCount: circles.length }
      });
    }

    // Check for circles without clear purpose
    const circlesWithoutPurpose = circles.filter(c => !c.purpose || c.purpose.trim().length < 10);
    if (circlesWithoutPurpose.length > 0) {
      const circleBasicsSection = this.constitutionSearcher.findExactReference('2.1');
      tips.push({
        id: 'undefined-circle-purposes',
        category: 'governance',
        priority: 'high',
        title: 'Circles Need Clear Purpose Statements',
        description: `${circlesWithoutPurpose.length} circle(s) lack clear purpose statements, which are required by the Constitution.`,
        actionItems: [
          'Define specific purpose for each circle',
          'Ensure purposes are outcome-focused, not activity-focused',
          'Review purposes regularly to ensure they remain relevant'
        ],
        constitutionReference: 'Article 2.1 - Circle Basics',
        constitutionText: circleBasicsSection?.content || '',
        relevantData: { undefinedCount: circlesWithoutPurpose.length }
      });
    }

    return tips;
  }

  private analyzeRoles(userRoles: any[], circles: any[]): AssistantTip[] {
    const tips: AssistantTip[] = [];

    // Check if user has Lead Link role
    const hasLeadLinkRole = userRoles.some(role => role.name.toLowerCase().includes('lead link'));
    
    if (hasLeadLinkRole) {
      tips.push({
        id: 'lead-link-responsibilities',
        category: 'roles',
        priority: 'medium',
        title: 'Lead Link Best Practices',
        description: 'As a Lead Link, you have specific constitutional accountabilities for circle health.',
        actionItems: [
          'Regularly review circle purpose achievement',
          'Ensure all needed roles are filled and energized',
          'Monitor for missing accountabilities or domains',
          'Facilitate role clarity and assignment'
        ],
        constitutionReference: 'Article 2.2.1 - Lead Link Accountabilities'
      });
    }

    // Check for role clarity
    const rolesWithoutAccountabilities = userRoles.filter(role => 
      !role.accountabilities || role.accountabilities.length === 0
    );
    
    if (rolesWithoutAccountabilities.length > 0) {
      tips.push({
        id: 'unclear-role-accountabilities',
        category: 'roles',
        priority: 'high',
        title: 'Roles Need Clear Accountabilities',
        description: `${rolesWithoutAccountabilities.length} of your roles lack defined accountabilities.`,
        actionItems: [
          'Define specific, measurable accountabilities for each role',
          'Use action-oriented language (verbs, not nouns)',
          'Ensure accountabilities are unique to each role'
        ],
        constitutionReference: 'Article 1.3 - Roles and Accountabilities'
      });
    }

    return tips;
  }

  private analyzeMeetings(meetings: any[]): AssistantTip[] {
    const tips: AssistantTip[] = [];

    const scheduledMeetings = meetings.filter(m => m.status === 'Scheduled');
    const governanceMeetings = meetings.filter(m => m.type === 'Governance');
    const tacticalMeetings = meetings.filter(m => m.type === 'Tactical');

    if (governanceMeetings.length === 0 && meetings.length > 0) {
      tips.push({
        id: 'no-governance-meetings',
        category: 'meetings',
        priority: 'high',
        title: 'Schedule Regular Governance Meetings',
        description: 'No governance meetings are scheduled. The Constitution requires regular governance meetings for organizational health.',
        actionItems: [
          'Schedule monthly governance meetings at minimum',
          'Ensure all circle members understand governance vs tactical meeting purposes',
          'Create recurring meeting cadence'
        ],
        constitutionReference: 'Article 3.1 - Governance Process Purpose'
      });
    }

    if (tacticalMeetings.length === 0 && meetings.length > 0) {
      tips.push({
        id: 'no-tactical-meetings',
        category: 'meetings',
        priority: 'medium',
        title: 'Consider Regular Tactical Meetings',
        description: 'No tactical meetings scheduled. Regular tactical meetings help coordinate work and resolve operational tensions.',
        actionItems: [
          'Schedule weekly tactical meetings',
          'Focus on status updates and next actions',
          'Keep governance topics for governance meetings'
        ],
        constitutionReference: 'Article 4.2 - Tactical Meeting Process'
      });
    }

    return tips;
  }

  private getGeneralTips(stats: any): AssistantTip[] {
    const tips: AssistantTip[] = [];

    // Provide general Holacracy best practices based on constitution
    tips.push({
      id: 'constitution-study',
      category: 'general',
      priority: 'low',
      title: 'Regular Constitution Review',
      description: 'Deepen your Holacracy practice by regularly reviewing the Constitution principles.',
      actionItems: [
        'Schedule monthly constitution study sessions',
        'Focus on one article per session',
        'Practice applying principles to real scenarios'
      ],
      constitutionReference: 'Preamble - Constitution Purpose'
    });

    if (stats.roleCount < stats.circleCount * 3) {
      tips.push({
        id: 'role-distribution',
        category: 'roles',
        priority: 'medium',
        title: 'Consider Role Distribution',
        description: 'Your role-to-circle ratio suggests opportunities for better work distribution.',
        actionItems: [
          'Identify if anyone is carrying multiple accountabilities that could be separate roles',
          'Create specific roles for distinct areas of work',
          'Ensure roles are energized by appropriate people'
        ],
        constitutionReference: 'Article 1.3 - Roles and Accountabilities'
      });
    }

    return tips;
  }
}