import { useState, useEffect, useCallback } from "react";

// Hook to receive tool results from ChatGPT
export function useToolResult<T = Record<string, unknown>>() {
  const [toolResult, setToolResult] = useState<T | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      const message = event.data;
      if (!message || message.jsonrpc !== "2.0") return;
      if (message.method !== "ui/notifications/tool-result") return;
      setToolResult((message.params?.structuredContent ?? null) as T | null);
    };
    window.addEventListener("message", onMessage, { passive: true });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return toolResult;
}

// Hook to get metadata from tool response
export function useToolMeta<T = Record<string, unknown>>() {
  const [meta, setMeta] = useState<T | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      const message = event.data;
      if (!message || message.jsonrpc !== "2.0") return;
      if (message.method !== "ui/notifications/tool-result") return;
      setMeta((message.params?._meta ?? null) as T | null);
    };
    window.addEventListener("message", onMessage, { passive: true });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return meta;
}

// Hook to call MCP tools from widget
export function useCallTool() {
  const callTool = useCallback(
    async (name: string, args: Record<string, unknown>) => {
      if (window.openai?.callTool) {
        return window.openai.callTool(name, args);
      }
      // Fallback: JSON-RPC via postMessage
      return new Promise<unknown>((resolve) => {
        const id = `tool-${Date.now()}`;
        const handler = (event: MessageEvent) => {
          if (event.data?.id === id) {
            window.removeEventListener("message", handler);
            resolve(event.data.result);
          }
        };
        window.addEventListener("message", handler, { passive: true });
        window.parent.postMessage(
          { jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } },
          "*"
        );
      });
    },
    []
  );
  return callTool;
}

// Hook to get current theme
export function useTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">(
    () => window.openai?.theme ?? "light"
  );

  useEffect(() => {
    const check = () => {
      const t = window.openai?.theme;
      if (t && t !== theme) setTheme(t);
    };
    const interval = setInterval(check, 500);
    return () => clearInterval(interval);
  }, [theme]);

  return theme;
}
