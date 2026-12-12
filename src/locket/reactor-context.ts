import { createContext, useContext } from "react";

export type HeartDock = "inline" | "bottom-right" | "bottom-left";
export interface HeartReactorState {
  open: boolean;
  preview: boolean;
  minUsd: number;
  show: (preview?: boolean, view?: "reactor" | "integrate") => void;
  close: () => void;
}

export const HeartReactorContext = createContext<HeartReactorState | null>(null);
export function useHeartReactor() {
  const value = useContext(HeartReactorContext);
  if (!value) throw new Error("HeartReactorTrigger must be inside HeartCore.");
  return value;
}
export const useOptionalHeartReactor = () => useContext(HeartReactorContext);