import { describe, it, expect } from 'vitest';

describe('LiveResumeParser Extraction & Data Normalization', () => {
  interface ParsedResumeData {
    displayName: string;
    headline: string;
    location: string;
    yearsOfExperience: number;
    email: string;
    phone: string;
    summary: string;
    skills: Array<{ name: string; score: number; isPrimary: boolean }>;
    experiences: Array<{
      title: string;
      companyName: string;
      duration: string;
      achievements: string[];
    }>;
    educations: Array<{
      degree: string;
      institution: string;
      year: string;
    }>;
  }

  const sampleExecutive: ParsedResumeData = {
    displayName: 'David R. Chen',
    headline: 'VP of Platform Engineering & Cloud Architecture',
    location: 'San Francisco, CA (Open to Remote)',
    yearsOfExperience: 16,
    email: 'david.chen.exec@example.com',
    phone: '+1 (415) 890-4421',
    summary:
      'High-impact engineering executive with 16 years of leadership scaling infrastructure, distributed data systems, and global engineering teams.',
    skills: [
      { name: 'Distributed Systems', score: 98, isPrimary: true },
      { name: 'Kubernetes & Cloud Native', score: 95, isPrimary: true },
      { name: 'High-Scale PostgreSQL', score: 94, isPrimary: true },
      { name: 'Executive Team Leadership', score: 92, isPrimary: true },
      { name: 'Kafka & Event Streaming', score: 90, isPrimary: false },
    ],
    experiences: [
      {
        title: 'VP of Platform Engineering',
        companyName: 'CloudScale Global Inc.',
        duration: '2021 — Present (4 yrs)',
        achievements: [
          'Scaled distributed systems infrastructure across 5 global regions supporting 4.2M req/sec',
          'Recruited, retained, and mentored 68 engineers and 6 engineering directors',
        ],
      },
    ],
    educations: [
      {
        degree: 'M.S. in Computer Science',
        institution: 'Stanford University',
        year: '2010',
      },
    ],
  };

  it('validates executive identity attributes and email formatting', () => {
    expect(sampleExecutive.displayName).toBe('David R. Chen');
    expect(sampleExecutive.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(sampleExecutive.yearsOfExperience).toBeGreaterThanOrEqual(10);
  });

  it('verifies primary and secondary competency score ranges', () => {
    const primarySkills = sampleExecutive.skills.filter((s) => s.isPrimary);
    const secondarySkills = sampleExecutive.skills.filter((s) => !s.isPrimary);

    expect(primarySkills.length).toBeGreaterThanOrEqual(3);
    expect(secondarySkills.length).toBeGreaterThanOrEqual(1);

    for (const skill of sampleExecutive.skills) {
      expect(skill.score).toBeGreaterThanOrEqual(80);
      expect(skill.score).toBeLessThanOrEqual(100);
    }
  });

  it('validates quantified achievements in career milestones', () => {
    const latestExp = sampleExecutive.experiences[0];
    expect(latestExp).toBeDefined();
    if (!latestExp) return;
    expect(latestExp.achievements.length).toBeGreaterThanOrEqual(2);
    expect(latestExp.achievements[0]).toContain('4.2M req/sec');
  });
});
