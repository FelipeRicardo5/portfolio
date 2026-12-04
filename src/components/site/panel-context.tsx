"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

export const PANEL_IDS = ["overview", "experience", "projects", "posts", "skills", "contact"] as const;

export type PanelId = (typeof PANEL_IDS)[number];

type PanelContextValue = {
  activePanel: PanelId;
  setActivePanel: (id: PanelId) => void;
};

const PanelContext = createContext<PanelContextValue | null>(null);

// The URL hash is the external store behind the active panel: it survives full
// page loads (`/{locale}#posts` deep links) and needs no effect-based setState.
const hashListeners = new Set<() => void>();

function emitHashChange() {
  hashListeners.forEach((listener) => listener());
}

function subscribeToHashChange(listener: () => void) {
  hashListeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    hashListeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

function getPanelFromHash(): PanelId {
  const hashId = window.location.hash.replace(/^#/, "");
  return (PANEL_IDS as readonly string[]).includes(hashId) ? (hashId as PanelId) : "overview";
}

function getServerPanel(): PanelId {
  return "overview";
}

export function PanelProvider({ children }: { children: ReactNode }) {
  const activePanel = useSyncExternalStore(subscribeToHashChange, getPanelFromHash, getServerPanel);

  const setActivePanel = (id: PanelId) => {
    // replaceState keeps panel switches out of the history stack, so it never
    // fires `hashchange` — notify the store manually.
    window.history.replaceState(null, "", `#${id}`);
    emitHashChange();
    window.scrollTo({ top: 0 });
  };

  return <PanelContext.Provider value={{ activePanel, setActivePanel }}>{children}</PanelContext.Provider>;
}

export function usePanel() {
  const context = useContext(PanelContext);

  if (!context) {
    throw new Error("usePanel must be used within a PanelProvider");
  }

  return context;
}
