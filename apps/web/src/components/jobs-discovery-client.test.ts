import { describe, expect, it } from 'vitest';
import { filterDiscoveryJobs, type DiscoveryJobItem } from './jobs-discovery-client';

const SAMPLE: DiscoveryJobItem[] = [
  {
    id: '1',
    slug: 'vp-eng',
    title: 'VP of Engineering',
    companyName: 'Veridian Systems',
    location: 'San Francisco, CA',
    remoteType: 'Hybrid',
    postedAt: 'Today',
    skills: ['Go', 'Distributed Systems'],
    isLive: true,
  },
  {
    id: '2',
    slug: 'staff-ai',
    title: 'Staff AI Architect',
    companyName: 'Aetheris AI',
    location: 'Remote',
    remoteType: 'Remote',
    postedAt: 'Yesterday',
    skills: ['Python', 'LLM Evaluation'],
    isLive: true,
  },
];

describe('filterDiscoveryJobs', () => {
  it('filters by query across title, company, and skills', () => {
    expect(filterDiscoveryJobs(SAMPLE, 'veridian', 'All')).toHaveLength(1);
    expect(filterDiscoveryJobs(SAMPLE, 'python', 'All')[0]?.id).toBe('2');
    expect(filterDiscoveryJobs(SAMPLE, '', 'All')).toHaveLength(2);
  });

  it('filters by work mode cleanly', () => {
    expect(filterDiscoveryJobs(SAMPLE, '', 'Remote')).toHaveLength(1);
    expect(filterDiscoveryJobs(SAMPLE, '', 'Hybrid')[0]?.id).toBe('1');
    expect(filterDiscoveryJobs(SAMPLE, '', 'On-site')).toHaveLength(0);
  });
});
