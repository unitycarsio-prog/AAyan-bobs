export interface ArchiveEntry {
  id: string;
  title: string;
  content: string;
  tag: string;
}

export interface HallOfFameImage {
  id: string;
  url: string;
  caption: string;
}

export type ViewState = 'landing' | 'dashboard' | 'library' | 'chat' | 'game' | 'hall';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}