export interface Profile {
  id?: number;
  date: string;
  name: string;
  role: string;
  company: string;
  category: 'Founder' | 'Co-founder' | 'HR' | 'Leader' | 'Engineer';
  priority: 'High' | 'Medium' | 'Low';
  linkedInUrl: string;
  whyConnect: string;
  status: 'Pending' | 'Sent' | 'Connected' | 'Skipped' | 'Not Found';
  createdAt?: string;
  updatedAt?: string;
}

export interface Company {
  id?: number;
  name: string;
  linkedInUrl: string;
  industry: 'NLP' | 'Computer Vision' | 'MLOps' | 'GenAI' | 'Other';
  location: 'India' | 'US' | 'UK' | 'Europe' | 'Singapore' | 'Other';
  size: '50-100' | '100-500' | '500+';
  stage: 'Seed' | 'Series A' | 'Series B' | 'Series C' | 'Other';
  founders: string[];
  hrTeam: string[];
  engineeringLeads: string[];
  peopleConnected: number[];
  status: 'Active' | 'Exhausted';
  createdAt?: string;
}

export interface Progress {
  id?: number;
  startingConnections: number;
  currentConnections: number;
  goal: number;
  batchesGenerated: number;
  totalSuggested: number;
  totalConnected: number;
  updatedAt?: string;
}

export type CategoryFilter = 'All' | 'Founder' | 'Co-founder' | 'HR' | 'Leader' | 'Engineer' | 'Connected';
