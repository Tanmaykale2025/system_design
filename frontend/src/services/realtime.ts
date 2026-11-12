export type RealtimeEventType =
  | 'TOPIC_UPDATED'
  | 'NOTES_UPDATED'
  | 'NOTES_DELETED'
  | 'SETTINGS_UPDATED'
  | 'STUDY_TIMER_SYNC';

export interface RealtimeMessage {
  type: RealtimeEventType;
  data: Record<string, any>;
  timestamp: string;
}

type Listener = (msg: RealtimeMessage) => void;

class RealtimeService {
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<Listener>> = new Map();
  private isConnected = false;
  private reconnectTimeout: any = null;
  private pingInterval: any = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private statusListeners: Set<(connected: boolean) => void> = new Set();

  constructor() {
    // Setup cross-tab BroadcastChannel for zero-latency multi-tab sync
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel('sd_tracker_realtime');
      this.broadcastChannel.onmessage = (event) => {
        if (event.data && event.data.type) {
          this.notifyListeners(event.data);
        }
      };
    }
  }

  public init() {
    this.connect();
  }

  public getConnected(): boolean {
    return this.isConnected;
  }

  public onStatusChange(callback: (connected: boolean) => void) {
    this.statusListeners.add(callback);
    callback(this.isConnected);
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  private notifyStatusChange(connected: boolean) {
    this.isConnected = connected;
    this.statusListeners.forEach((cb) => {
      try {
        cb(connected);
      } catch (e) {
        console.warn('Status listener error:', e);
      }
    });
  }

  private connect() {
    if (typeof window === 'undefined') return;

    // Clear any previous reconnection timer
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      // Connect through Vite proxy /ws (or directly to :8000 if not proxied)
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.notifyStatusChange(true);
        // Start heartbeat ping
        this.startHeartbeat();
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'pong') return;
          this.notifyListeners(payload);
          // Broadcast to other tabs as well
          this.broadcastChannel?.postMessage(payload);
        } catch (e) {
          // Non-JSON message
        }
      };

      this.socket.onclose = () => {
        this.notifyStatusChange(false);
        this.cleanupHeartbeat();
        this.scheduleReconnect();
      };

      this.socket.onerror = () => {
        this.notifyStatusChange(false);
        try {
          this.socket?.close();
        } catch {
          // ignore
        }
      };
    } catch (err) {
      this.notifyStatusChange(false);
      this.scheduleReconnect();
    }
  }

  private startHeartbeat() {
    this.cleanupHeartbeat();
    this.pingInterval = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  }

  private cleanupHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) return;
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect();
    }, 3000);
  }

  private notifyListeners(msg: RealtimeMessage) {
    // Notify specific listeners
    const specific = this.listeners.get(msg.type);
    if (specific) {
      specific.forEach((listener) => {
        try {
          listener(msg);
        } catch (err) {
          console.error('Error in realtime listener:', err);
        }
      });
    }

    // Notify wildcard '*' listeners
    const wildcard = this.listeners.get('*');
    if (wildcard) {
      wildcard.forEach((listener) => {
        try {
          listener(msg);
        } catch (err) {
          console.error('Error in wildcard realtime listener:', err);
        }
      });
    }
  }

  public subscribe(eventType: RealtimeEventType | '*', callback: Listener): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    return () => {
      const set = this.listeners.get(eventType);
      if (set) {
        set.delete(callback);
      }
    };
  }

  public broadcastLocal(eventType: RealtimeEventType, data: Record<string, any>) {
    const payload: RealtimeMessage = {
      type: eventType,
      data,
      timestamp: new Date().toISOString(),
    };
    this.notifyListeners(payload);
    this.broadcastChannel?.postMessage(payload);

    // Also forward through WebSocket if open so remote clients receive it
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      try {
        this.socket.send(JSON.stringify(payload));
      } catch (e) {
        // ignore
      }
    }
  }
}

export const realtime = new RealtimeService();
