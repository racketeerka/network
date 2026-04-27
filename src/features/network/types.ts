
export type DiagramOptions = {
  showConnections: boolean;
  showLabels: boolean;
  highlightPath: boolean;
  animate: boolean;
  showFomau: boolean;
  showDistances: boolean;
};

export type Selection = {
  type: 'room' | 'hub' | 'switch' | 'backbone';
  buildingId?: number;
  floorId?: number;
  label?: string;
  pcCount?: number;
  note?: string;
} | null;

export type FloorData = {
  id: number;
  top: number[];
  bottom: number[];
};

export type Building = {
  id: number;
  name: string;
  D: number;
  topDepth: number;
  bottomDepth: number;
  corridor: number;
  H: number;
  topRoomLabels: string[];
  bottomRoomLabels: string[];
  floors: FloorData[];
};

export type Stats = {
  totalPCs: number;
  hubs: number;
  switches: number;
  pcFiber: number;
  hubSwFiber: number;
  backbone: number;
  totalFiberM: number;
  fomau: number;
  auiCables: number;
  b1PCs: number;
  b2PCs: number;
};
