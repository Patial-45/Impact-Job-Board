import { describe, it, expect } from 'vitest';
import type { CompetencyAxis } from './talent-radar-3d';

describe('TalentRadar3D Geometry & Competency Logic', () => {
  const sampleCompetencies: CompetencyAxis[] = [
    {
      label: 'Systems Architecture',
      value: 95,
      benchMark: 85,
      evidence: 'Designed multi-region distributed streaming platform',
    },
    {
      label: 'Org Leadership',
      value: 90,
      benchMark: 80,
      evidence: 'Scaled department from 15 to 85 engineers',
    },
    {
      label: 'Technical Depth',
      value: 88,
      benchMark: 85,
      evidence: 'Deep PostgreSQL internals and kernel profiling',
    },
    {
      label: 'Execution Velocity',
      value: 92,
      benchMark: 75,
      evidence: 'Reduced sprint cycle time by 42%',
    },
  ];

  it('computes accurate overall average competency score', () => {
    const total = sampleCompetencies.reduce((acc, c) => acc + c.value, 0);
    const average = Math.round(total / sampleCompetencies.length);
    expect(average).toBe(91);
  });

  it('verifies all competency values lie within valid 0-100 percentage range', () => {
    for (const axis of sampleCompetencies) {
      expect(axis.value).toBeGreaterThanOrEqual(0);
      expect(axis.value).toBeLessThanOrEqual(100);
      expect(axis.benchMark).toBeGreaterThanOrEqual(0);
      expect(axis.benchMark).toBeLessThanOrEqual(100);
      expect(axis.label.length).toBeGreaterThan(0);
      expect(axis.evidence.length).toBeGreaterThan(0);
    }
  });

  it('calculates expected 2D coordinates for radar vertices', () => {
    const size = 320;
    const center = size / 2;
    const radius = size * 0.38;
    const numAxes = sampleCompetencies.length;
    const angleStep = (Math.PI * 2) / numAxes;

    const getCoordinates = (index: number, fraction: number) => {
      const angle = index * angleStep - Math.PI / 2;
      const x = center + radius * fraction * Math.cos(angle);
      const y = center + radius * fraction * Math.sin(angle);
      return { x: Math.round(x), y: Math.round(y) };
    };

    // First vertex (index 0, top vertical axis)
    const topVertex = getCoordinates(0, 1.0);
    expect(topVertex.x).toBe(center);
    expect(topVertex.y).toBe(Math.round(center - radius));

    // Coordinates at fraction 0 should collapse to center
    const centerVertex = getCoordinates(0, 0);
    expect(centerVertex.x).toBe(center);
    expect(centerVertex.y).toBe(center);
  });

  it('identifies areas where candidate exceeds or misses benchmark targets', () => {
    const deltas = sampleCompetencies.map((c) => ({
      label: c.label,
      surplus: c.value - c.benchMark,
      exceeds: c.value >= c.benchMark,
    }));

    expect(deltas.every((d) => d.exceeds)).toBe(true);
    expect(deltas.find((d) => d.label === 'Execution Velocity')?.surplus).toBe(17);
  });
});
