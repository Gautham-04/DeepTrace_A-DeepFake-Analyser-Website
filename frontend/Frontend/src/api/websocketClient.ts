import type { AnalysisResult, AnalysisStatus } from '@/types/analysis';

interface WebSocketCallbacks {
  onStatus:   (status: AnalysisStatus)   => void;
  onComplete: (result: AnalysisResult)   => void;
  onError:    (error: string)            => void;
  onConnect?: ()                         => void;
  onDisconnect?: ()                      => void;
}

interface WebSocketMessage {
  type:    'status' | 'complete' | 'error';
  payload: unknown;
}

const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAY_MS     = 2000;

export class DeepTraceWebSocket {
  private ws:              WebSocket | null = null;
  private analysisId:      string;
  private callbacks:       WebSocketCallbacks;
  private reconnectCount:  number = 0;
  private reconnectTimer:  ReturnType<typeof setTimeout> | null = null;
  private destroyed:       boolean = false;

  constructor(analysisId: string, callbacks: WebSocketCallbacks) {
    this.analysisId = analysisId;
    this.callbacks  = callbacks;
  }

  connect(): void {
    if (this.destroyed) return;

    const base = (
      import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'
    ) as string;

    const wsBase = base
      .replace(/^https:\/\//, 'wss://')
      .replace(/^http:\/\/,/,   'ws://')
      .replace(/^http:\/\//,    'ws://');

    const url = `${wsBase}/ws/analysis/${this.analysisId}`;

    try {
      this.ws = new WebSocket(url);
    } catch (err) {
      this.callbacks.onError(`Failed to create WebSocket: ${String(err)}`);
      return;
    }

    this.ws.onopen = () => {
      this.reconnectCount = 0;
      this.callbacks.onConnect?.();
    };

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const msg = JSON.parse(event.data as string) as WebSocketMessage;
        this.handleMessage(msg);
      } catch {
        this.callbacks.onError('Received malformed message from server.');
      }
    };

    this.ws.onerror = () => {
      this.callbacks.onError('WebSocket connection error.');
    };

    this.ws.onclose = (event: CloseEvent) => {
      this.callbacks.onDisconnect?.();

      /* Attempt reconnect unless intentionally closed or destroyed */
      if (
        !this.destroyed &&
        !event.wasClean &&
        this.reconnectCount < MAX_RECONNECT_ATTEMPTS
      ) {
        this.scheduleReconnect();
      }
    };
  }

  private handleMessage(msg: WebSocketMessage): void {
    switch (msg.type) {
      case 'status':
        this.callbacks.onStatus(msg.payload as AnalysisStatus);
        break;
      case 'complete':
        this.callbacks.onComplete(msg.payload as AnalysisResult);
        break;
      case 'error':
        this.callbacks.onError(
          typeof msg.payload === 'string'
            ? msg.payload
            : 'Analysis error received from server.'
        );
        break;
      default:
        /* Unknown message type — ignore */
        break;
    }
  }

  private scheduleReconnect(): void {
    this.reconnectCount++;
    const delay = RECONNECT_DELAY_MS * this.reconnectCount;

    this.reconnectTimer = setTimeout(() => {
      if (!this.destroyed) {
        this.connect();
      }
    }, delay);
  }

  disconnect(): void {
    this.destroyed = true;

    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      /* Remove listeners before closing to prevent onclose reconnect */
      this.ws.onopen    = null;
      this.ws.onmessage = null;
      this.ws.onerror   = null;
      this.ws.onclose   = null;

      if (
        this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING
      ) {
        this.ws.close(1000, 'Client disconnected');
      }

      this.ws = null;
    }
  }

  get readyState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}