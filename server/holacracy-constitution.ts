// Holacracy Constitution knowledge base
// Based on the official Holacracy Constitution v5.0

export interface ConstitutionSection {
  article: string;
  section: string;
  title: string;
  content: string;
  subsections?: ConstitutionSubsection[];
}

export interface ConstitutionSubsection {
  id: string;
  title: string;
  content: string;
}

export const HOLACRACY_CONSTITUTION: ConstitutionSection[] = [
  {
    article: "1",
    section: "1.1",
    title: "Organizational Structure",
    content: "The organization's governance and operations are distributed among a set of roles. A role is an organizational construct with a descriptive name and one or more of the following:",
    subsections: [
      {
        id: "1.1.1",
        title: "Purpose",
        content: "A purpose is something the role will track, maintain, or express on behalf of the organization."
      },
      {
        id: "1.1.2", 
        title: "Domains",
        content: "A domain is something the role has the authority to exclusively control and regulate for the organization."
      },
      {
        id: "1.1.3",
        title: "Accountabilities",
        content: "Accountabilities are ongoing activities the role has the authority to enact and perform in service of other roles or the organization's purpose."
      }
    ]
  },
  {
    article: "1",
    section: "1.2",
    title: "Role Assignment",
    content: "The partners of the organization are expected to accept role assignments and energize roles by performing available role accountabilities to the best of their abilities.",
    subsections: [
      {
        id: "1.2.1",
        title: "Focus Allocation",
        content: "You have the authority to decide how to allocate your time and attention across your various role accountabilities, unless otherwise specified in this constitution."
      }
    ]
  },
  {
    article: "2",
    section: "2.1",
    title: "Circle Basics",
    content: "A circle is a container for organizing roles around a common purpose. The roles within a circle are its defined roles, and anyone filling one of those roles is a circle member.",
    subsections: [
      {
        id: "2.1.1",
        title: "Circle Purpose and Accountabilities",
        content: "Each circle has a purpose and zero or more accountabilities. A circle's purpose and accountabilities define what the circle as a whole is accountable for achieving."
      },
      {
        id: "2.1.2",
        title: "Circle Domains",
        content: "A circle may also control domains. When a circle controls a domain, its lead link role automatically controls that domain and may delegate control to other roles within the circle."
      }
    ]
  },
  {
    article: "2",
    section: "2.2",
    title: "Lead Link",
    content: "Each circle has a lead link role with the purpose of expressing the circle's purpose. The lead link holds the following accountabilities by default:",
    subsections: [
      {
        id: "2.2.1",
        title: "Lead Link Accountabilities",
        content: "Structuring the governance of the circle to express its purpose and enact its accountabilities; Assigning partners to the circle's roles; offering perspective to align role assignments with partner fit; Allocating the circle's resources across its various projects and/or roles; Establishing priorities and strategies for the circle; Defining metrics for the circle; Removing constraints within the circle to the super-circle expressing its purpose."
      }
    ]
  },
  {
    article: "3",
    section: "3.1",
    title: "Governance Process Purpose",
    content: "A circle's governance process has the power to: Define, amend, or remove the circle's roles and their accountabilities; Define, amend, or remove the circle's policies; Define, amend, or remove the circle's domain assignments to its roles or as policies specifying how the circle's domains may be delegated; Elect a facilitator, secretary, and any rep links the circle is entitled to select; Create sub-circles.",
    subsections: [
      {
        id: "3.1.1",
        title: "Scope of Governance",
        content: "Within a circle, its governance process can only create roles, accountabilities, and policies that are within the scope of the circle's purpose and accountabilities."
      }
    ]
  },
  {
    article: "3",
    section: "3.2",
    title: "Changing Governance",
    content: "Any circle member may propose changing its circle's governance by making a proposal as a governance participant.",
    subsections: [
      {
        id: "3.2.1",
        title: "Proposal Requirements",
        content: "A valid proposal must include: A tension the proposer senses; A specific governance change to resolve that tension; A clear and compelling reason why that governance change would resolve the tension."
      },
      {
        id: "3.2.2",
        title: "Testing Proposals",
        content: "To determine the validity of a proposal, the facilitator may ask the proposer clarifying questions. A proposal is valid if the facilitator reasonably believes the proposer has presented a clear tension and governance change that would address the tension."
      }
    ]
  },
  {
    article: "3",
    section: "3.3",
    title: "Governance Meetings",
    content: "A circle regularly holds governance meetings to enact its governance process. The secretary schedules regular governance meetings and may also schedule special governance meetings upon request.",
    subsections: [
      {
        id: "3.3.1",
        title: "Meeting Attendance",
        content: "All circle members are entitled to participate fully in a circle's governance meetings. The acting facilitator and acting secretary are also entitled to participate fully even if they are not otherwise circle members."
      },
      {
        id: "3.3.2",
        title: "Meeting Notice",
        content: "A circle may only hold a governance meeting if the secretary gives all circle members reasonable advance notice of the meeting."
      }
    ]
  },
  {
    article: "4",
    section: "4.1",
    title: "Tactical Meetings",
    content: "Any circle member may call a tactical meeting to help circle members coordinate across roles. The secretary is responsible for scheduling regular tactical meetings, and may also schedule special tactical meetings upon request.",
    subsections: [
      {
        id: "4.1.1",
        title: "Meeting Purpose",
        content: "Tactical meetings are for: Sharing the completion status of recurring actions and projects; Sharing metrics assigned to report in the meeting; Giving progress updates about projects; Surfacing tensions into actions or agenda items for future meetings."
      }
    ]
  },
  {
    article: "4",
    section: "4.2",
    title: "Tactical Meeting Process",
    content: "A facilitator must use the following process for tactical meetings: Check-in round; Checklist review; Metrics review; Progress updates; Triage issues; Closing round.",
    subsections: [
      {
        id: "4.2.1",
        title: "Issues Processing",
        content: "During triage issues, the meeting host focuses on one agenda item at a time. The person who added the agenda item may make requests of other roles, share information, or ask for discussion to help resolve their tension."
      }
    ]
  },
  {
    article: "5",
    section: "5.1",
    title: "Individual Action",
    content: "As a partner, you have the authority to take any action or make any decision to express the purpose or accountabilities of your roles, as long as you don't violate any constraints defined in this constitution or in the governance of any circle containing your roles.",
    subsections: [
      {
        id: "5.1.1",
        title: "Authority and Constraints",
        content: "However, you have no authority to impact a domain controlled by another role or by a circle as a whole, unless you have their permission. Your authority described in the prior paragraph is also limited by any constraints defined in section 5.2."
      }
    ]
  }
];

export class ConstitutionSearcher {
  searchByKeywords(keywords: string[]): ConstitutionSection[] {
    const results: ConstitutionSection[] = [];
    const lowerKeywords = keywords.map(k => k.toLowerCase());
    
    for (const section of HOLACRACY_CONSTITUTION) {
      const searchText = `${section.title} ${section.content}`.toLowerCase();
      const subsectionText = section.subsections?.map(s => `${s.title} ${s.content}`).join(' ').toLowerCase() || '';
      const fullText = `${searchText} ${subsectionText}`;
      
      const matchCount = lowerKeywords.filter(keyword => fullText.includes(keyword)).length;
      if (matchCount > 0) {
        results.push(section);
      }
    }
    
    return results.sort((a, b) => {
      const aText = `${a.title} ${a.content}`.toLowerCase();
      const bText = `${b.title} ${b.content}`.toLowerCase();
      const aMatches = lowerKeywords.filter(k => aText.includes(k)).length;
      const bMatches = lowerKeywords.filter(k => bText.includes(k)).length;
      return bMatches - aMatches;
    });
  }
  
  findExactReference(reference: string): ConstitutionSection | null {
    const section = HOLACRACY_CONSTITUTION.find(s => 
      s.section === reference || 
      `Article ${s.article}.${s.section.split('.')[1]}` === reference ||
      `${s.article}.${s.section.split('.')[1]}` === reference
    );
    return section || null;
  }
  
  answerQuestion(question: string): { answer: string; relevantSections: ConstitutionSection[] } {
    const questionLower = question.toLowerCase();
    let relevantSections: ConstitutionSection[] = [];
    let answer = "";
    
    // Question pattern matching and responses
    if (questionLower.includes('lead link') && (questionLower.includes('accountabilities') || questionLower.includes('responsibilities'))) {
      relevantSections = this.searchByKeywords(['lead link', 'accountabilities']);
      answer = "According to Article 2.2.1, the Lead Link holds these accountabilities by default: Structuring the governance of the circle to express its purpose and enact its accountabilities; Assigning partners to the circle's roles; offering perspective to align role assignments with partner fit; Allocating the circle's resources across its various projects and/or roles; Establishing priorities and strategies for the circle; Defining metrics for the circle; Removing constraints within the circle to the super-circle expressing its purpose.";
    }
    else if (questionLower.includes('governance meeting') && (questionLower.includes('who') || questionLower.includes('attend'))) {
      relevantSections = this.searchByKeywords(['governance', 'meeting', 'attendance']);
      answer = "According to Article 3.3.1, all circle members are entitled to participate fully in a circle's governance meetings. The acting facilitator and acting secretary are also entitled to participate fully even if they are not otherwise circle members.";
    }
    else if (questionLower.includes('role') && questionLower.includes('authority')) {
      relevantSections = this.searchByKeywords(['individual action', 'authority', 'role']);
      answer = "According to Article 5.1, as a partner, you have the authority to take any action or make any decision to express the purpose or accountabilities of your roles, as long as you don't violate any constraints defined in the constitution or governance. However, you have no authority to impact a domain controlled by another role or circle without permission.";
    }
    else if (questionLower.includes('tension') && (questionLower.includes('what') || questionLower.includes('propose'))) {
      relevantSections = this.searchByKeywords(['tension', 'proposal', 'governance']);
      answer = "According to Article 3.2.1, a valid proposal must include: A tension the proposer senses; A specific governance change to resolve that tension; A clear and compelling reason why that governance change would resolve the tension.";
    }
    else if (questionLower.includes('circle') && questionLower.includes('purpose')) {
      relevantSections = this.searchByKeywords(['circle', 'purpose']);
      answer = "According to Article 2.1, a circle is a container for organizing roles around a common purpose. Each circle has a purpose and zero or more accountabilities that define what the circle as a whole is accountable for achieving.";
    }
    else if (questionLower.includes('domain') && (questionLower.includes('control') || questionLower.includes('authority'))) {
      relevantSections = this.searchByKeywords(['domain', 'control', 'authority']);
      answer = "According to Article 1.1.2, a domain is something the role has the authority to exclusively control and regulate for the organization. As stated in Article 5.1.1, you have no authority to impact a domain controlled by another role or circle without their permission.";
    }
    else if (questionLower.includes('tactical meeting')) {
      relevantSections = this.searchByKeywords(['tactical', 'meeting']);
      answer = "According to Article 4.1.1, tactical meetings are for: Sharing the completion status of recurring actions and projects; Sharing metrics assigned to report in the meeting; Giving progress updates about projects; Surfacing tensions into actions or agenda items for future meetings.";
    }
    else {
      // General keyword search
      const keywords = question.split(' ').filter(word => 
        word.length > 3 && 
        !['what', 'how', 'when', 'where', 'why', 'does', 'can', 'should', 'would'].includes(word.toLowerCase())
      );
      relevantSections = this.searchByKeywords(keywords);
      answer = relevantSections.length > 0 
        ? `Based on your question, here are the most relevant constitutional sections. Please review the full text below for detailed guidance.`
        : "I couldn't find specific constitutional guidance for your question. Please try rephrasing or ask about specific topics like roles, circles, governance meetings, tensions, or authority.";
    }
    
    return { answer, relevantSections: relevantSections.slice(0, 3) };
  }
}