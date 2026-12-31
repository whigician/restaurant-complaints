import { createContext, use } from 'react';

export type Point = [x: number, y: number, pressure: number];
export type Tool = { kind: 'pen' | 'marker'; color: string } | { kind: 'eraser' };
export interface Stroke {
  id: string;
  /** Size of the slide when the stroke was made, so it can follow the slide when that changes. */
  width: number;
  height: number;
  color: string;
  marker: boolean;
  points: Point[];
}

export interface DrawingState {
  active: boolean;
  setActive: (active: boolean) => void;
  tool: Tool;
  setTool: (tool: Tool) => void;
  strokes: Record<string, Stroke[]>;
  edit: (slide: string, change: (strokes: Stroke[]) => Stroke[]) => void;
}

export const DrawingContext = createContext<DrawingState | null>(null);

export function useDrawing(): DrawingState {
  const drawing = use(DrawingContext);
  if (!drawing) throw new Error('useDrawing must be used inside <DrawingProvider>');
  return drawing;
}
