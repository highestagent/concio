import {useEffect, useRef} from 'react';
import type {WebMcpTool} from './types';

interface BrowserModelContext {
  registerTool?(tool: WebMcpTool<never, unknown>, options?: {signal?: AbortSignal}): void | Promise<void>;
  unregisterTool?(name: string): void | Promise<void>;
  provideContext?(ctx: {tools: WebMcpTool<never, unknown>[]}): void | Promise<void>;
}

const activeRegistry = new Map<string, WebMcpTool<Record<string, unknown>, unknown>>();

/** Resolves the browser's WebMCP host (`document.modelContext` in current drafts, `navigator.modelContext` in earlier ones). */
export function getBrowserModelContext(): BrowserModelContext | null {
  if (typeof document !== 'undefined' && 'modelContext' in document) {
    return (document as unknown as {modelContext?: BrowserModelContext}).modelContext ?? null;
  }
  if (typeof navigator !== 'undefined' && 'modelContext' in navigator) {
    return (navigator as unknown as {modelContext?: BrowserModelContext}).modelContext ?? null;
  }
  return null;
}

/** Lists currently active route tools (for dev inspection and testing). */
export function listActiveWebMcpTools() {
  return [...activeRegistry.values()].map(({name, description, inputSchema, annotations}) => ({
    name,
    description,
    inputSchema,
    annotations,
  }));
}

/** Invokes an active tool by name using the same path an external WebMCP agent takes. */
export async function invokeActiveWebMcpTool(name: string, args: Record<string, unknown> = {}): Promise<unknown> {
  const tool = activeRegistry.get(name);
  if (!tool) throw new Error(`WebMCP tool "${name}" is not registered on the current screen.`);
  return await tool.execute(args);
}

function syncRootDataset() {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.webmcpTools = String(activeRegistry.size);
}

/**
 * Registers route-scoped WebMCP tools while a page is mounted and unregisters
 * them cleanly on route transitions. Uses stable wrapper delegates so reactive
 * React state inside `execute()` stays fresh without re-registering tools on every render.
 */
export function useWebMcpTools(tools: WebMcpTool<never, unknown>[]) {
  const latestRef = useRef<Map<string, WebMcpTool<Record<string, unknown>, unknown>>>(new Map());
  latestRef.current = new Map(
    tools.map((t) => [t.name, t as unknown as WebMcpTool<Record<string, unknown>, unknown>]),
  );

  const signature = tools.map((t) => t.name).join('|');

  useEffect(() => {
    const currentTools = [...latestRef.current.values()];
    if (currentTools.length === 0) return;

    const controller = new AbortController();
    const mc = getBrowserModelContext();
    const delegates: WebMcpTool<Record<string, unknown>, unknown>[] = currentTools.map((spec) => ({
      name: spec.name,
      description: spec.description,
      inputSchema: spec.inputSchema,
      annotations: spec.annotations,
      execute: async (args: Record<string, unknown>) => {
        const live = latestRef.current.get(spec.name);
        if (!live) throw new Error(`Tool "${spec.name}" is no longer mounted.`);
        return await live.execute(args ?? {});
      },
    }));

    for (const d of delegates) activeRegistry.set(d.name, d);
    syncRootDataset();

    if (mc?.registerTool) {
      for (const d of delegates) {
        try {
          void Promise.resolve(mc.registerTool(d as WebMcpTool<never, unknown>, {signal: controller.signal})).catch(
            () => {},
          );
        } catch {
          /* ignore experimental browser signature differences */
        }
      }
    } else if (mc?.provideContext) {
      try {
        void Promise.resolve(mc.provideContext({tools: delegates as WebMcpTool<never, unknown>[]})).catch(() => {});
      } catch {
        /* ignore */
      }
    }

    return () => {
      controller.abort();
      for (const d of delegates) {
        activeRegistry.delete(d.name);
        if (mc?.unregisterTool) {
          try {
            void Promise.resolve(mc.unregisterTool(d.name)).catch(() => {});
          } catch {
            /* ignore */
          }
        }
      }
      syncRootDataset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
}

/** Declarative WebMCP `<form>` attributes (`toolname`, `tooldescription`). */
export function webMcpFormAttrs(name: string, description: string): Record<string, string> {
  return {toolname: name, tooldescription: description};
}

/** Declarative WebMCP form control attribute (`toolparamdescription`). */
export function webMcpParamAttrs(description: string): Record<string, string> {
  return {toolparamdescription: description};
}
