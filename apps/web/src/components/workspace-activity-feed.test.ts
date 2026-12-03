import { describe, it, expect } from 'vitest';
import {
  applyWorkspaceEventToApplications,
  mergeUniqueEvents,
  parseWorkspaceEventData,
  type WorkspaceActivityEvent,
} from './workspace-activity-feed';

describe('WorkspaceActivityFeed Stream Helpers', () => {
  const sampleStageEvent: WorkspaceActivityEvent = {
    id: 'evt-1',
    workspaceId: 'ws-1',
    type: 'application.stage_changed',
    title: 'Pipeline moved to OFFER',
    description: 'Moved to Offer stage',
    actorName: 'recruiter@company.com',
    entityId: 'app-101',
    entityType: 'APPLICATION',
    metadata: { stage: 'OFFER', status: 'OFFERED' },
    timestamp: '2026-12-03T11:30:00.000Z',
  };

  it('parses valid SSE event JSON and rejects ping/malformed payloads', () => {
    const parsed = parseWorkspaceEventData(JSON.stringify(sampleStageEvent));
    expect(parsed).not.toBeNull();
    expect(parsed?.id).toBe('evt-1');
    expect(parsed?.type).toBe('application.stage_changed');

    // Keep-alive ping objects do not satisfy event schema
    expect(parseWorkspaceEventData(JSON.stringify({ ts: '2026-12-03T11:30:00Z' }))).toBeNull();
    expect(parseWorkspaceEventData('not-valid-json')).toBeNull();
  });

  it('merges incoming events uniquely and respects max length', () => {
    const first = mergeUniqueEvents([], sampleStageEvent, 3);
    expect(first).toHaveLength(1);

    // Duplicate ID moves to top without duplicating count
    const deduped = mergeUniqueEvents(first, sampleStageEvent, 3);
    expect(deduped).toHaveLength(1);

    const e2 = { ...sampleStageEvent, id: 'evt-2', title: 'Second' };
    const e3 = { ...sampleStageEvent, id: 'evt-3', title: 'Third' };
    const e4 = { ...sampleStageEvent, id: 'evt-4', title: 'Fourth' };

    let list = mergeUniqueEvents(deduped, e2, 3);
    list = mergeUniqueEvents(list, e3, 3);
    list = mergeUniqueEvents(list, e4, 3);

    expect(list.map((e) => e.id)).toEqual(['evt-4', 'evt-3', 'evt-2']);
  });

  it('synchronizes Kanban application rows live when stage/status SSE events arrive', () => {
    const initialApps = [
      { id: 'app-101', currentStage: 'INTERVIEW', status: 'INTERVIEWING' },
      { id: 'app-102', currentStage: 'APPLIED', status: 'SUBMITTED' },
    ];

    const updated = applyWorkspaceEventToApplications(initialApps, sampleStageEvent);

    expect(updated[0]?.currentStage).toBe('OFFER');
    expect(updated[0]?.status).toBe('OFFERED');
    expect(updated[1]?.currentStage).toBe('APPLIED');
    expect(updated[1]?.status).toBe('SUBMITTED');
  });
});
