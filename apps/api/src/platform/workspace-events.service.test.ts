import { describe, expect, it, vi } from 'vitest';
import { firstValueFrom, take, toArray } from 'rxjs';
import { WorkspaceEventsService } from './workspace-events.module';
import { ApplicationsService } from '../modules/applications.module';
import type { DatabaseService } from './database.module';
import type { WorkspaceAccessService } from '../modules/workspaces.module';
import type { ObjectStorage } from '@executive-match/storage';

describe('WorkspaceEventsService - Tenant Isolation & Streaming', () => {
  it('isolates recent buffers and live SSE streams strictly per workspaceId', async () => {
    const events = new WorkspaceEventsService();
    const receivedForWsA: unknown[] = [];
    const receivedForWsB: unknown[] = [];

    const subA = events.streamForWorkspace('ws-a', 0).subscribe((msg) => {
      receivedForWsA.push(msg.data);
    });
    const subB = events.streamForWorkspace('ws-b', 0).subscribe((msg) => {
      receivedForWsB.push(msg.data);
    });

    events.emit({
      workspaceId: 'ws-a',
      type: 'application.stage_changed',
      title: 'Candidate moved to OFFER',
      description: 'Moved to Offer stage',
      entityId: 'app-1',
      entityType: 'APPLICATION',
      metadata: { stage: 'OFFER', status: 'OFFERED' },
    });

    events.emit({
      workspaceId: 'ws-b',
      type: 'offer.accepted',
      title: 'Offer accepted in Workspace B',
      description: 'Signed contract',
      entityId: 'offer-2',
      entityType: 'OFFER',
    });

    expect(receivedForWsA).toHaveLength(1);
    expect((receivedForWsA[0] as { entityId: string }).entityId).toBe('app-1');

    expect(receivedForWsB).toHaveLength(1);
    expect((receivedForWsB[0] as { entityId: string }).entityId).toBe('offer-2');

    expect(events.getRecentEvents('ws-a')).toHaveLength(1);
    expect(events.getRecentEvents('ws-b')).toHaveLength(1);
    expect(events.getRecentEvents('ws-unknown')).toHaveLength(0);

    subA.unsubscribe();
    subB.unsubscribe();
  });

  it('caps recent buffer per workspace at 25 newest-first items', async () => {
    const events = new WorkspaceEventsService();

    for (let i = 1; i <= 30; i++) {
      events.emit({
        workspaceId: 'ws-cap',
        type: 'application.note_added',
        title: `Note ${i}`,
        description: `Content ${i}`,
        entityId: `app-${i}`,
        entityType: 'APPLICATION',
      });
    }

    const recent = events.getRecentEvents('ws-cap');
    expect(recent).toHaveLength(25);
    expect(recent[0]?.title).toBe('Note 30');
    expect(recent[24]?.title).toBe('Note 6');
  });

  it('emits live events when ApplicationsService moves a candidate ATS stage', async () => {
    const events = new WorkspaceEventsService();
    const streamPromise = firstValueFrom(events.streamForWorkspace('ws-ats', 0).pipe(take(1), toArray()));

    const db = {
      application: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'app-99',
          status: 'IN_REVIEW',
          currentStage: 'SCREENING',
        }),
      },
      $transaction: vi.fn().mockImplementation(async (cb) =>
        cb({
          application: {
            update: vi.fn().mockResolvedValue({
              id: 'app-99',
              currentStage: 'INTERVIEW',
              status: 'INTERVIEWING',
            }),
          },
          applicationStageHistory: { create: vi.fn() },
        }),
      ),
    } as unknown as DatabaseService;

    const access = {
      requireAction: vi.fn().mockResolvedValue({ id: 'ws-ats', slug: 'acme' }),
    } as unknown as WorkspaceAccessService;

    const storage = {} as ObjectStorage;
    const service = new ApplicationsService(db, access, storage, events);

    await service.updateApplicationStage(
      { id: 'u-1', email: 'vp@acme.com', globalRole: 'USER' },
      'acme',
      'app-99',
      { stage: 'INTERVIEW', notes: 'Advance to Architecture round' },
    );

    const emitted = await streamPromise;
    expect(emitted).toHaveLength(1);
    expect(emitted[0]?.type).toBe('application.stage_changed');
    expect((emitted[0]?.data as { metadata?: { stage?: string } }).metadata?.stage).toBe('INTERVIEW');
  });
});
