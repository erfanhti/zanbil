export interface NotificationEvent {
  notificationId: string;
  recipientId: string;
  type: string;
  title: string;
  message: string;
  href: string;
  createdAt: string;
}

type Listener = (event: NotificationEvent) => void;

interface NotificationBus {
  listeners: Map<string, Set<Listener>>;
}

const globalForNotificationBus = globalThis as typeof globalThis & {
  __zanbilNotificationBus?: NotificationBus;
};

const bus: NotificationBus =
  globalForNotificationBus.__zanbilNotificationBus ?? {
    listeners: new Map(),
  };
globalForNotificationBus.__zanbilNotificationBus = bus;

export function subscribeToNotifications(
  recipientId: string,
  listener: Listener,
): () => void {
  const listeners = bus.listeners.get(recipientId) ?? new Set<Listener>();
  listeners.add(listener);
  bus.listeners.set(recipientId, listeners);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) bus.listeners.delete(recipientId);
  };
}

export function publishNotification(event: NotificationEvent): void {
  bus.listeners.get(event.recipientId)?.forEach((listener) => listener(event));
}
