'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge, Button } from '@executive-match/ui';
import {
  Activity,
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  FileSignature,
  MessageSquare,
  Radio,
  Sparkles,
  Star,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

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

const STREAM_EVENT_TYPES: WorkspaceEventType[] = [
  'application.created',
  'application.stage_changed',
  'application.status_changed',
  'application.note_added',
  'interview.scheduled',
  'interview.scorecard_submitted',
  'interview.cancelled',
  'offer.created',
  'offer.sent',
  'offer.accepted',
  'offer.declined',
];

/**
 * Safely parses an incoming SSE JSON string into a typed WorkspaceActivityEvent.
 */
export function parseWorkspaceEventData(raw: string): WorkspaceActivityEvent | null {
  try {
    const parsed = JSON.parse(raw) as Partial<WorkspaceActivityEvent>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.id !== 'string' ||
      typeof parsed.type !== 'string' ||
      typeof parsed.title !== 'string' ||
      typeof parsed.timestamp !== 'string'
    ) {
      return null;
    }
    return parsed as WorkspaceActivityEvent;
  } catch {
    return null;
  }
}

/**
 * Prepends an incoming event to the feed list while avoiding duplicates and bounding length.
 */
export function mergeUniqueEvents(
  existing: WorkspaceActivityEvent[],
  incoming: WorkspaceActivityEvent,
  maxItems = 25,
): WorkspaceActivityEvent[] {
  const filtered = existing.filter((item) => item.id !== incoming.id);
  return [incoming, ...filtered].slice(0, Math.max(1, maxItems));
}

/**
 * Updates in-memory Kanban application state immediately when stage/status SSE events arrive.
 */
export function applyWorkspaceEventToApplications<
  T extends { id: string; currentStage: string; status: string },
>(apps: T[], event: WorkspaceActivityEvent): T[] {
  if (
    event.type !== 'application.stage_changed' &&
    event.type !== 'application.status_changed'
  ) {
    return apps;
  }

  const nextStage =
    typeof event.metadata?.stage === 'string'
      ? event.metadata.stage.toUpperCase()
      : undefined;
  const nextStatus =
    typeof event.metadata?.status === 'string'
      ? event.metadata.status.toUpperCase()
      : undefined;

  if (!nextStage && !nextStatus) {
    return apps;
  }

  return apps.map((app) =>
    app.id === event.entityId
      ? {
          ...app,
          currentStage: nextStage ?? app.currentStage,
          status: nextStatus ?? app.status,
        }
      : app,
  );
}

function getEventVisual(type: WorkspaceEventType) {
  switch (type) {
    case 'application.created':
      return { icon: UserPlus, tone: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25' };
    case 'application.stage_changed':
    case 'application.status_changed':
      return { icon: ArrowRight, tone: 'text-primary bg-primary/10 border-primary/25' };
    case 'application.note_added':
      return { icon: MessageSquare, tone: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25' };
    case 'interview.scheduled':
      return { icon: Calendar, tone: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25' };
    case 'interview.scorecard_submitted':
      return { icon: Star, tone: 'text-amber-500 bg-amber-500/10 border-amber-500/25' };
    case 'interview.cancelled':
      return { icon: XCircle, tone: 'text-red-500 bg-red-500/10 border-red-500/25' };
    case 'offer.accepted':
      return { icon: CheckCircle2, tone: 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30' };
    case 'offer.declined':
      return { icon: XCircle, tone: 'text-red-500 bg-red-500/10 border-red-500/25' };
    default:
      return { icon: FileSignature, tone: 'text-primary bg-primary/10 border-primary/25' };
  }
}

export function WorkspaceActivityFeed({
  workspaceSlug,
  onEvent,
}: {
  workspaceSlug: string;
  onEvent?: (event: WorkspaceActivityEvent) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<WorkspaceActivityEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestToast, setLatestToast] = useState<WorkspaceActivityEvent | null>(null);

  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  useEffect(() => {
    let active = true;

    async function fetchInitialSnapshot() {
      try {
        const res = await fetch(
          `${apiUrl}/workspaces/${encodeURIComponent(workspaceSlug)}/events/recent`,
          { credentials: 'include' },
        );
        if (res.ok && active) {
          const data = (await res.json()) as { items?: WorkspaceActivityEvent[] };
          if (Array.isArray(data.items)) {
            setEvents(data.items.slice(0, 25));
          }
        }
      } catch {
        // Offline or unreachable backend; live SSE will reconnect automatically
      }
    }

    void fetchInitialSnapshot();

    if (typeof EventSource === 'undefined') {
      return () => {
        active = false;
      };
    }

    const streamUrl = `${apiUrl}/workspaces/${encodeURIComponent(workspaceSlug)}/events/stream`;
    const source = new EventSource(streamUrl, { withCredentials: true });

    const handleIncoming = (rawData: string) => {
      if (!active) return;
      const parsed = parseWorkspaceEventData(rawData);
      if (!parsed) return;

      setEvents((prev) => mergeUniqueEvents(prev, parsed));
      if (!isOpenRef.current) {
        setUnreadCount((c) => c + 1);
      }
      setLatestToast(parsed);
      setTimeout(() => {
        setLatestToast((curr) => (curr?.id === parsed.id ? null : curr));
      }, 4500);

      onEventRef.current?.(parsed);
    };

    source.onopen = () => {
      if (active) setConnected(true);
    };

    source.onerror = () => {
      if (active) setConnected(false);
    };

    for (const evType of STREAM_EVENT_TYPES) {
      source.addEventListener(evType, (e: Event) => {
        const msgEvent = e as MessageEvent<string>;
        if (typeof msgEvent.data === 'string') {
          handleIncoming(msgEvent.data);
        }
      });
    }

    source.onmessage = (msgEvent) => {
      if (typeof msgEvent.data === 'string') {
        handleIncoming(msgEvent.data);
      }
    };

    return () => {
      active = false;
      source.close();
    };
  }, [workspaceSlug]);

  function handleOpenDrawer() {
    setIsOpen(true);
    setUnreadCount(0);
  }

  return (
    <>
      {/* Live Stream Trigger Button */}
      <button
        type="button"
        onClick={handleOpenDrawer}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-semibold text-foreground transition-all shadow-xs relative shrink-0"
        title="Open Live Workspace Pipeline Feed"
      >
        <span className="relative flex h-2 w-2">
          {connected && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              connected ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
        </span>
        <Radio className="w-3.5 h-3.5 text-emerald-500" />
        <span>Live Feed</span>
        {unreadCount > 0 && (
          <span className="px-1.5 py-0.5 text-[10px] font-black rounded-full bg-emerald-500 text-white leading-none">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Real-Time Subtle Floating Event Toast */}
      <AnimatePresence>
        {latestToast && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-5 right-5 z-40 max-w-sm card-3d p-3.5 bg-card/95 backdrop-blur-md border border-emerald-500/40 shadow-2xl flex items-start gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <div className="font-bold text-foreground truncate">{latestToast.title}</div>
              <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                {latestToast.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLatestToast(null)}
              className="text-muted-foreground hover:text-foreground p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Live Activity Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-full max-w-md bg-card border-l border-border shadow-2xl flex flex-col h-full"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-border flex items-center justify-between gap-3 bg-muted/20">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-extrabold text-foreground tracking-tight">
                      Live Workspace Pipeline Stream
                    </h3>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        connected ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    <span>
                      {connected
                        ? 'SSE connected — streaming real-time ATS updates'
                        : 'Reconnecting to workspace stream...'}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Close Live Feed"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Stream Events List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {events.length === 0 ? (
                  <div className="py-16 text-center space-y-2.5 text-xs text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto text-muted-foreground/50" />
                    <p className="font-semibold text-foreground">No live activity recorded yet</p>
                    <p className="max-w-xs mx-auto leading-relaxed">
                      Stage transitions, interview scorecards, and candidate offer signatures will
                      stream here instantly.
                    </p>
                  </div>
                ) : (
                  events.map((ev) => {
                    const visual = getEventVisual(ev.type);
                    const Icon = visual.icon;
                    return (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-xl border border-border bg-background/70 hover:border-primary/40 transition-colors flex items-start gap-3 text-xs"
                      >
                        <div
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${visual.tone}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-foreground truncate">{ev.title}</span>
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {ev.entityType}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground leading-relaxed line-clamp-2">
                            {ev.description}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
                            <span>{ev.actorName ? `By ${ev.actorName}` : 'System'}</span>
                            <span className="font-mono">
                              {new Date(ev.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Tenant-isolated workspace stream</span>
                <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
                  Close
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
