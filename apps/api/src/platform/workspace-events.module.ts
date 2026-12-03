import { Global, Injectable, Module, type MessageEvent } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, Subject, filter, interval, map, merge } from 'rxjs';

export type WorkspaceEventType =
  | 'application.created'
  | 'application.stage_changed'
  | 'application.status_changed'
  | 'application.note_added'
  | 'interview.scheduled'
  | 'interview.scorecard_submitted'
  | 'interview.cancelled'
  | 'offer.created'
  | 'offer.sent'
  | 'offer.accepted'
  | 'offer.declined';

export interface WorkspaceActivityEvent {
  id: string;
  workspaceId: string;
  type: WorkspaceEventType;
  title: string;
  description: string;
  actorName?: string;
  entityId: string;
  entityType: 'APPLICATION' | 'INTERVIEW' | 'OFFER';
  metadata?: Record<string, unknown>;
  timestamp: string;
}

export type EmitWorkspaceEventInput = Omit<WorkspaceActivityEvent, 'id' | 'timestamp'>;

const MAX_RECENT_EVENTS_PER_WORKSPACE = 25;

@Injectable()
export class WorkspaceEventsService {
  private readonly subject = new Subject<WorkspaceActivityEvent>();
  private readonly recentByWorkspace = new Map<string, WorkspaceActivityEvent[]>();

  /**
   * Emits a tenant-scoped activity event to active subscribers and updates the recent buffer.
   */
  emit(input: EmitWorkspaceEventInput): WorkspaceActivityEvent {
    const event: WorkspaceActivityEvent = {
      ...input,
      id: randomUUID(),
      timestamp: new Date().toISOString(),
    };

    const existing = this.recentByWorkspace.get(event.workspaceId) ?? [];
    const next = [event, ...existing].slice(0, MAX_RECENT_EVENTS_PER_WORKSPACE);
    this.recentByWorkspace.set(event.workspaceId, next);

    this.subject.next(event);
    return event;
  }

  /**
   * Returns a defensive copy of recent activity events strictly for the specified workspace.
   */
  getRecentEvents(workspaceId: string): WorkspaceActivityEvent[] {
    return [...(this.recentByWorkspace.get(workspaceId) ?? [])];
  }

  /**
   * Creates an RxJS Observable SSE stream strictly filtered by workspaceId,
   * paired with keep-alive heartbeats to prevent proxy idle timeouts.
   */
  streamForWorkspace(workspaceId: string, heartbeatMs = 25_000): Observable<MessageEvent> {
    const live$ = this.subject.asObservable().pipe(
      filter((event) => event.workspaceId === workspaceId),
      map(
        (event): MessageEvent => ({
          id: event.id,
          type: event.type,
          data: event,
        }),
      ),
    );

    if (heartbeatMs <= 0) {
      return live$;
    }

    const ping$ = interval(heartbeatMs).pipe(
      map(
        (): MessageEvent => ({
          type: 'ping',
          data: { ts: new Date().toISOString() },
        }),
      ),
    );

    return merge(live$, ping$);
  }
}

@Global()
@Module({
  providers: [WorkspaceEventsService],
  exports: [WorkspaceEventsService],
})
export class WorkspaceEventsModule {}
