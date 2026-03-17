export interface Attendee {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
}

export interface BreakParticipant {
  id: string;
  name: string;
  avatar: string;
}

export interface BreakRecord {
  id: string;
  createdAt: string;
  dateLabel: string;
  attendees: BreakParticipant[];
  payer: BreakParticipant;
}

export interface ContributionRecord {
  id: string;
  name: string;
  avatar: string;
  value: number;
}

export interface Statistics {
  totalBreaks: number;
  thisMonthBreaks: number;
  activeMembers: number;
  participation: number;
  monthlyData: Array<{
    month: string;
    breaks: number;
  }>;
  contributionData: ContributionRecord[];
  topContributor: ContributionRecord | null;
}

export interface AppState {
  attendees: Attendee[];
  latestBreak: BreakRecord | null;
  history: BreakRecord[];
  statistics: Statistics;
}
