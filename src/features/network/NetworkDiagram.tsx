
import { useMemo } from 'react';
import { buildings, BACKBONE_LENGTH } from './data';
import type { Building, DiagramOptions, FloorData, Selection } from './types';
import './NetworkDiagram.css';

const SCALE = 14;
const FLOOR_GAP = 42;
const BUILDING_GAP = 210;
const PADDING = { top: 80, right: 90, bottom: 170, left: 100 };

type Props = {
  options: DiagramOptions;
  selected: Selection;
  onSelect: (s: Selection) => void;
};

function pcGrid(count: number, w: number, d: number) {
  if (count === 0) return [];
  const aspect = w / d;
  const cols = Math.max(1, Math.min(count, Math.round(Math.sqrt(count * aspect) + 0.05)));
  const rows = Math.ceil(count / cols);
  const padX = Math.min(1.2, w * 0.18);
  const padY = Math.min(1.2, d * 0.18);
  const cellW = (w - 2 * padX) / cols;
  const cellH = (d - 2 * padY) / rows;
  const result: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    result.push({
      x: padX + (col + 0.5) * cellW,
      y: padY + (row + 0.5) * cellH,
    });
  }
  return result;
}

export default function NetworkDiagram({ options, selected, onSelect }: Props) {
  const b1 = buildings[0];
  const b2 = buildings[1];
  const b1w = b1.D * SCALE;
  const b2w = b2.D * SCALE;
  const floorDepth = (b1.topDepth + b1.corridor + b1.bottomDepth) * SCALE;
  const buildingHeight = 3 * floorDepth + 2 * FLOOR_GAP;

  const b1x = PADDING.left;
  const b2x = b1x + b1w + BUILDING_GAP;
  const buildingY = PADDING.top;

  const totalWidth = b2x + b2w + PADDING.right;
  const totalHeight = buildingY + buildingHeight + PADDING.bottom;

  const sw1X = b1x + b1w / 2;
  const sw1Y = buildingY + buildingHeight + 90;
  const sw2X = b2x + b2w / 2;
  const sw2Y = buildingY + buildingHeight + 90;

  return (
    <svg
      className="diagram"
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="bgGrid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(99,132,200,0.07)" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="roomGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor="#1a2b44" />
          <stop offset="100%" stopColor="#101a2c" />
        </radialGradient>
        <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0f1d30" />
          <stop offset="50%" stopColor="#162a44" />
          <stop offset="100%" stopColor="#0f1d30" />
        </linearGradient>
        <linearGradient id="bbGrad" x1="0%" x2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>

      <rect width={totalWidth} height={totalHeight} fill="url(#bgGrid)" />

      <BuildingBlock
        building={b1}
        x={b1x}
        y={buildingY}
        switchX={sw1X}
        switchY={sw1Y}
        trunkSide="right"
        labelSide="left"
        options={options}
        onSelect={onSelect}
        selected={selected}
      />

      <BuildingBlock
        building={b2}
        x={b2x}
        y={buildingY}
        switchX={sw2X}
        switchY={sw2Y}
        trunkSide="left"
        labelSide="right"
        options={options}
        onSelect={onSelect}
        selected={selected}
      />

      <Backbone
        sw1={{ x: sw1X, y: sw1Y }}
        sw2={{ x: sw2X, y: sw2Y }}
        length={BACKBONE_LENGTH}
        animate={options.animate}
        highlighted={options.highlightPath}
        onSelect={onSelect}
      />

      <LegendInline x={PADDING.left} y={totalHeight - 50} />
    </svg>
  );
}

function LegendInline({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text className="legend-title">Масштаб 1:14 · Вид сверху · Этажи стопкой: 3 → 1</text>
    </g>
  );
}

type BBProps = {
  building: Building;
  x: number;
  y: number;
  switchX: number;
  switchY: number;
  trunkSide: 'left' | 'right';
  labelSide: 'left' | 'right';
  options: DiagramOptions;
  onSelect: (s: Selection) => void;
  selected: Selection;
};

function BuildingBlock({
  building,
  x,
  y,
  switchX,
  switchY,
  trunkSide,
  labelSide,
  options,
  onSelect,
  selected,
}: BBProps) {
  const w = building.D * SCALE;
  const floorDepth = (building.topDepth + building.corridor + building.bottomDepth) * SCALE;
  const displayed = [...building.floors].reverse(); // 3,2,1

  const hubs = displayed.map((f, i) => ({
    floor: f,
    floorY: y + i * (floorDepth + FLOOR_GAP),
    hubX: x + w / 2,
    hubY:
      y +
      i * (floorDepth + FLOOR_GAP) +
      building.topDepth * SCALE +
      (building.corridor * SCALE) / 2,
  }));

  const trunkX = trunkSide === 'right' ? x + w + 34 : x - 34;
  const topHubY = hubs[0].hubY;
  const pathHighlight = options.highlightPath;

  const totalH = 3 * floorDepth + 2 * FLOOR_GAP;

  return (
    <g>
      {/* Building outer frame */}
      <rect
        x={x - 4}
        y={y - 4}
        width={w + 8}
        height={totalH + 8}
        className="building-frame"
        rx="4"
      />

      {/* Building tag */}
      <g transform={`translate(${x + w / 2}, ${y - 32})`}>
        <rect x="-80" y="-18" width="160" height="28" rx="14" className="building-tag" />
        <text y="-2" textAnchor="middle" className="building-name">
          {building.name.toUpperCase()}
        </text>
        <text y="10" textAnchor="middle" className="building-dims">
          {building.D} × {building.topDepth + building.corridor + building.bottomDepth} × {building.H} м
        </text>
      </g>

      {/* Floors */}
      {hubs.map((h) => {
        const isPathFloor = pathHighlight && h.floor.id === 3;
        return (
          <FloorComponent
            key={h.floor.id}
            building={building}
            floor={h.floor}
            x={x}
            y={h.floorY}
            hubX={h.hubX}
            hubY={h.hubY}
            labelSide={labelSide}
            options={options}
            onSelect={onSelect}
            selected={selected}
            pathHighlight={pathHighlight}
            isPathFloor={isPathFloor}
          />
        );
      })}

      {/* Hub → trunk horizontal segments */}
      {options.showConnections &&
        hubs.map((h) => {
          const isPath = pathHighlight && h.floor.id === 3;
          return (
            <line
              key={`trk-${h.floor.id}`}
              x1={h.hubX}
              y1={h.hubY}
              x2={trunkX}
              y2={h.hubY}
              className={`trunk-segment ${isPath ? 'path-highlight' : ''}`}
            />
          );
        })}

      {/* Distance labels on hub-trunk segments */}
      {options.showDistances &&
        hubs.map((h) => {
          const len = Math.abs(trunkX - h.hubX) / SCALE;
          return (
            <text
              key={`dl-${h.floor.id}`}
              x={(h.hubX + trunkX) / 2}
              y={h.hubY - 5}
              textAnchor="middle"
              className="dist-label"
            >
              ≈ {(len + 3).toFixed(0)} м
            </text>
          );
        })}

      {/* Trunk vertical riser + descent to switch */}
      {options.showConnections && (
        <path
          d={`M ${trunkX} ${topHubY} V ${switchY} H ${switchX}`}
          className={`trunk-main ${pathHighlight ? 'path-highlight' : ''}`}
          fill="none"
        />
      )}

      {/* Switch */}
      <SwitchComponent
        x={switchX}
        y={switchY}
        label={`SW${building.id}`}
        sublabel="10BASE-FL · Full-Duplex"
        buildingId={building.id}
        highlighted={pathHighlight}
        onSelect={onSelect}
        selected={selected}
      />
    </g>
  );
}

type FCProps = {
  building: Building;
  floor: FloorData;
  x: number;
  y: number;
  hubX: number;
  hubY: number;
  labelSide: 'left' | 'right';
  options: DiagramOptions;
  onSelect: (s: Selection) => void;
  selected: Selection;
  pathHighlight: boolean;
  isPathFloor: boolean;
};

function FloorComponent({
  building,
  floor,
  x,
  y,
  hubX,
  hubY,
  labelSide,
  options,
  onSelect,
  selected,
  pathHighlight,
  isPathFloor,
}: FCProps) {
  const w = building.D * SCALE;
  const topDepthPx = building.topDepth * SCALE;
  const corridorPx = building.corridor * SCALE;
  const bottomDepthPx = building.bottomDepth * SCALE;
  const floorDepth = topDepthPx + corridorPx + bottomDepthPx;

  const labelX = labelSide === 'left' ? x - 56 : x + w + 56;

  return (
    <g>
      {/* Floor base */}
      <rect x={x} y={y} width={w} height={floorDepth} className="floor-base" rx="3" />

      {/* Corridor */}
      <rect x={x} y={y + topDepthPx} width={w} height={corridorPx} className="corridor-base" />
      <text
        x={x + 16}
        y={y + topDepthPx + corridorPx / 2 + 3}
        className="corridor-label"
      >
        КОРИДОР 2 м
      </text>

      {/* Top rooms */}
      {building.topRoomLabels.map((label, i) => {
        const roomW = w / building.topRoomLabels.length;
        const roomX = x + i * roomW;
        const count = floor.top[i];
        const isPath =
          pathHighlight && building.id === 1 && floor.id === 3 && i === 0;
        return (
          <RoomComponent
            key={`t${i}`}
            x={roomX}
            y={y}
            width={roomW}
            depth={topDepthPx}
            roomWidthM={building.D / building.topRoomLabels.length}
            roomDepthM={building.topDepth}
            label={label}
            count={count}
            hubX={hubX}
            hubY={hubY}
            options={options}
            onSelect={onSelect}
            selected={selected}
            buildingId={building.id}
            floorId={floor.id}
            side="top"
            isPathRoom={isPath}
          />
        );
      })}

      {/* Bottom rooms */}
      {building.bottomRoomLabels.map((label, i) => {
        const roomW = w / building.bottomRoomLabels.length;
        const roomX = x + i * roomW;
        const roomY = y + topDepthPx + corridorPx;
        const count = floor.bottom[i];
        const isPath =
          pathHighlight && building.id === 2 && floor.id === 3 && i === 2;
        return (
          <RoomComponent
            key={`b${i}`}
            x={roomX}
            y={roomY}
            width={roomW}
            depth={bottomDepthPx}
            roomWidthM={building.D / building.bottomRoomLabels.length}
            roomDepthM={building.bottomDepth}
            label={label}
            count={count}
            hubX={hubX}
            hubY={hubY}
            options={options}
            onSelect={onSelect}
            selected={selected}
            buildingId={building.id}
            floorId={floor.id}
            side="bottom"
            isPathRoom={isPath}
          />
        );
      })}

      {/* Floor label */}
      <g transform={`translate(${labelX}, ${y + floorDepth / 2})`}>
        <rect x="-24" y="-18" width="48" height="36" rx="6" className="floor-label-bg" />
        <text y="-3" textAnchor="middle" className="floor-label-top">ЭТАЖ</text>
        <text y="14" textAnchor="middle" className="floor-label-num">{floor.id}</text>
      </g>

      {/* Hub */}
      <HubComponent
        x={hubX}
        y={hubY}
        label={`H${building.id}.${floor.id}`}
        buildingId={building.id}
        floorId={floor.id}
        onSelect={onSelect}
        selected={selected}
        highlighted={isPathFloor}
      />
    </g>
  );
}

type RCProps = {
  x: number;
  y: number;
  width: number;
  depth: number;
  roomWidthM: number;
  roomDepthM: number;
  label: string;
  count: number;
  hubX: number;
  hubY: number;
  options: DiagramOptions;
  onSelect: (s: Selection) => void;
  selected: Selection;
  buildingId: number;
  floorId: number;
  side: 'top' | 'bottom';
  isPathRoom: boolean;
};

function RoomComponent({
  x,
  y,
  width,
  depth,
  roomWidthM,
  roomDepthM,
  label,
  count,
  hubX,
  hubY,
  options,
  onSelect,
  selected,
  buildingId,
  floorId,
  side,
  isPathRoom,
}: RCProps) {
  const pcs = useMemo(
    () => pcGrid(count, roomWidthM, roomDepthM),
    [count, roomWidthM, roomDepthM]
  );

  const isSelected =
    selected?.type === 'room' &&
    selected.buildingId === buildingId &&
    selected.floorId === floorId &&
    selected.label === label;

  const handleHover = () =>
    onSelect({
      type: 'room',
      buildingId,
      floorId,
      label,
      pcCount: count,
      note: `Площадь ≈ ${(roomWidthM * roomDepthM).toFixed(0)} м²`,
    });

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={depth}
        className={`room ${count === 0 ? 'empty' : ''} ${isSelected ? 'selected' : ''}`}
        onMouseEnter={handleHover}
        onClick={handleHover}
        rx="2"
      />

      {options.showLabels && (
        <g pointerEvents="none">
          <text x={x + 6} y={y + 13} className="room-label">
            {label}
          </text>
          <text
            x={x + width - 6}
            y={y + 13}
            textAnchor="end"
            className={`room-count ${count === 0 ? 'zero' : ''}`}
          >
            {count > 0 ? `${count} ПК` : '—'}
          </text>
        </g>
      )}

      {/* PC cables */}
      {options.showConnections &&
        pcs.map((p, i) => {
          const pcX = x + p.x * SCALE;
          const pcY = y + p.y * SCALE;
          const isPath = isPathRoom && i === 0;
          return (
            <line
              key={`l${i}`}
              x1={pcX}
              y1={pcY}
              x2={hubX}
              y2={hubY}
              className={`pc-cable ${isPath ? 'path-highlight' : ''}`}
            />
          );
        })}

      {/* Computer icons */}
      {pcs.map((p, i) => {
        const pcX = x + p.x * SCALE;
        const pcY = y + p.y * SCALE;
        const isPath = isPathRoom && i === 0;
        return (
          <ComputerIcon
            key={`c${i}`}
            x={pcX}
            y={pcY}
            highlighted={isPath}
            showFomau={options.showFomau}
            side={side}
          />
        );
      })}
    </g>
  );
}

function ComputerIcon({
  x,
  y,
  highlighted,
  showFomau,
  side,
}: {
  x: number;
  y: number;
  highlighted: boolean;
  showFomau: boolean;
  side: 'top' | 'bottom';
}) {
  return (
    <g transform={`translate(${x}, ${y})`} className={`pc ${highlighted ? 'highlighted' : ''}`}>
      <rect x="-5" y="-4" width="10" height="7" rx="1" className="pc-screen" />
      <rect x="-4" y="-3" width="8" height="5" className="pc-display" />
      <line x1="0" y1="3" x2="0" y2="4.2" className="pc-neck" />
      <rect x="-2.5" y="4" width="5" height="1" rx="0.4" className="pc-stand" />
      {showFomau && (
        <g transform={`translate(0, ${side === 'top' ? -9 : 9})`}>
          <rect x="-3.5" y="-2" width="7" height="4" rx="0.6" className="fomau-body" />
          <circle cx="-1.2" cy="0" r="0.6" className="fomau-led" />
          <circle cx="1.2" cy="0" r="0.6" className="fomau-led on" />
        </g>
      )}
    </g>
  );
}

type HubProps = {
  x: number;
  y: number;
  label: string;
  buildingId: number;
  floorId: number;
  onSelect: (s: Selection) => void;
  selected: Selection;
  highlighted: boolean;
};

function HubComponent({
  x,
  y,
  label,
  buildingId,
  floorId,
  onSelect,
  selected,
  highlighted,
}: HubProps) {
  const isSelected =
    selected?.type === 'hub' &&
    selected.buildingId === buildingId &&
    selected.floorId === floorId;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={`hub-group ${highlighted ? 'highlighted' : ''} ${isSelected ? 'selected' : ''}`}
      onMouseEnter={() =>
        onSelect({ type: 'hub', buildingId, floorId, label, note: '16-port 10BASE-FL concentrator' })
      }
    >
      <rect x="-18" y="-6" width="36" height="12" rx="2" className="hub-body" />
      <rect x="-17" y="-5" width="34" height="1.5" className="hub-top" />
      {[-12, -7, -2, 3, 8, 13].map((cx) => (
        <circle key={cx} cx={cx} cy="1.5" r="1.2" className="hub-led" />
      ))}
      <text y="-9" textAnchor="middle" className="hub-label">
        {label}
      </text>
    </g>
  );
}

type SWProps = {
  x: number;
  y: number;
  label: string;
  sublabel: string;
  buildingId: number;
  highlighted: boolean;
  onSelect: (s: Selection) => void;
  selected: Selection;
};

function SwitchComponent({
  x,
  y,
  label,
  sublabel,
  buildingId,
  highlighted,
  onSelect,
  selected,
}: SWProps) {
  const isSelected = selected?.type === 'switch' && selected.buildingId === buildingId;
  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={`sw-group ${highlighted ? 'highlighted' : ''} ${isSelected ? 'selected' : ''}`}
      onMouseEnter={() =>
        onSelect({
          type: 'switch',
          buildingId,
          label,
          note: '8-port 10BASE-FL switch. Разделяет домены коллизий, full-duplex.',
        })
      }
    >
      <rect x="-40" y="-14" width="80" height="28" rx="4" className="sw-body" />
      <rect x="-39" y="-13" width="78" height="3" className="sw-top" />
      {[-32, -26, -20, -14, -8].map((cx) => (
        <circle key={cx} cx={cx} cy="3" r="1.6" className="sw-port" />
      ))}
      <circle cx="24" cy="3" r="2.2" className="sw-port backbone" />
      <circle cx="32" cy="3" r="2.2" className="sw-port backbone" />
      <text x="-36" y="-4" className="sw-port-label">
        ↓ HUB
      </text>
      <text x="28" y="-4" textAnchor="middle" className="sw-port-label bb">
        BB
      </text>
      <text y="-22" textAnchor="middle" className="sw-label">
        {label}
      </text>
      <text y="28" textAnchor="middle" className="sw-sub">
        {sublabel}
      </text>
    </g>
  );
}

type BackProps = {
  sw1: { x: number; y: number };
  sw2: { x: number; y: number };
  length: number;
  animate: boolean;
  highlighted: boolean;
  onSelect: (s: Selection) => void;
};

function Backbone({ sw1, sw2, length, animate, highlighted, onSelect }: BackProps) {
  const startX = sw1.x + 42;
  const endX = sw2.x - 42;
  const midX = (startX + endX) / 2;
  const y = sw1.y;

  return (
    <g
      className={`backbone-group ${highlighted ? 'path-highlight' : ''}`}
      onMouseEnter={() =>
        onSelect({
          type: 'backbone',
          label: `Магистраль ${length} м`,
          note: 'Многомодовый 62.5/125, дуплекс ST-ST. Full-duplex между SW1 и SW2.',
        })
      }
    >
      <line x1={startX} y1={y} x2={endX} y2={y} className="backbone-shadow" />
      <line x1={startX} y1={y} x2={endX} y2={y} className="backbone-line" />
      <line
        x1={startX}
        y1={y}
        x2={endX}
        y2={y}
        className={`backbone-flow ${animate ? 'animate' : ''}`}
      />

      {/* Break marker */}
      <g transform={`translate(${midX}, ${y})`}>
        <line x1="-40" y1="-10" x2="-28" y2="10" className="break-slash" />
        <line x1="-22" y1="-10" x2="-10" y2="10" className="break-slash" />
        <rect x="-8" y="-12" width="56" height="24" rx="6" className="bb-pill" />
        <text textAnchor="middle" y="-1" className="bb-pill-label">
          {length} м
        </text>
        <text textAnchor="middle" y="8" className="bb-pill-sub">
          FIBER
        </text>
        <line x1="54" y1="-10" x2="66" y2="10" className="break-slash" />
        <line x1="72" y1="-10" x2="84" y2="10" className="break-slash" />
      </g>

      {/* Title */}
      <text x={midX} y={y - 34} textAnchor="middle" className="backbone-title">
        МАГИСТРАЛЬ 10BASE-FL
      </text>
      <text x={midX} y={y + 42} textAnchor="middle" className="backbone-sub">
        Многомод 62.5/125 · ST-ST · Full-duplex
      </text>
    </g>
  );
}
