
import type { Building, Stats } from './types';

export const BACKBONE_LENGTH = 1000;

export const buildings: Building[] = [
  {
    id: 1,
    name: 'Здание 1',
    D: 18,
    topDepth: 10,
    bottomDepth: 6,
    corridor: 2,
    H: 9,
    topRoomLabels: ['К1', 'К2', 'К3'],
    bottomRoomLabels: ['К4', 'К5', 'К6'],
    floors: [
      { id: 1, top: [3, 0, 2], bottom: [1, 2, 1] },
      { id: 2, top: [2, 2, 1], bottom: [2, 5, 3] },
      { id: 3, top: [2, 1, 2], bottom: [1, 3, 1] },
    ],
  },
  {
    id: 2,
    name: 'Здание 2',
    D: 42,
    topDepth: 6,
    bottomDepth: 10,
    corridor: 2,
    H: 9,
    topRoomLabels: ['К1', 'К2'],
    bottomRoomLabels: ['К3', 'К4', 'К5'],
    floors: [
      { id: 1, top: [2, 3], bottom: [1, 2, 3] },
      { id: 2, top: [4, 2], bottom: [5, 1, 2] },
      { id: 3, top: [4, 5], bottom: [1, 2, 3] },
    ],
  },
];

export function computeStats(bs: Building[]): Stats {
  let totalPCs = 0;
  let b1PCs = 0;
  let b2PCs = 0;
  bs.forEach((b) => {
    b.floors.forEach((f) => {
      const sum =
        f.top.reduce((a, x) => a + x, 0) + f.bottom.reduce((a, x) => a + x, 0);
      totalPCs += sum;
      if (b.id === 1) b1PCs += sum;
      else b2PCs += sum;
    });
  });
  const hubs = bs.length * 3;
  const switches = bs.length;
  const pcFiber = Math.round(totalPCs * 22);
  const hubSwFiber = hubs * 12;
  const backbone = BACKBONE_LENGTH;
  const totalFiberM = pcFiber + hubSwFiber + backbone;
  return {
    totalPCs,
    b1PCs,
    b2PCs,
    hubs,
    switches,
    pcFiber,
    hubSwFiber,
    backbone,
    totalFiberM,
    fomau: totalPCs,
    auiCables: totalPCs,
  };
}
