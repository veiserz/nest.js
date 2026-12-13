import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

interface CorrelationStore {
  correlationId: string;
}

const storage = new AsyncLocalStorage<CorrelationStore>();

export const CorrelationContext = {
  run<T>(correlationId: string | undefined, fn: () => T): T {
    const id = correlationId?.trim() || randomUUID();
    return storage.run({ correlationId: id }, fn);
  },

  getId(): string | undefined {
    return storage.getStore()?.correlationId;
  },
};
