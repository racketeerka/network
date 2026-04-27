
import type { DiagramOptions, Selection, Stats } from './types';
import './Sidebar.css';

type Props = {
  options: DiagramOptions;
  setOptions: (o: DiagramOptions) => void;
  stats: Stats;
  selected: Selection;
  onClearSelection: () => void;
};

export default function Sidebar({
  options,
  setOptions,
  stats,
  selected,
  onClearSelection,
}: Props) {
  return (
    <aside className="sidebar">
      <Panel title="Параметры варианта 20" icon="▼">
        <ParamList />
      </Panel>

      <Panel title="Управление отображением" icon="⚙">
        <Toggle
          label="Соединения (кабели)"
          value={options.showConnections}
          onChange={(v) => setOptions({ ...options, showConnections: v })}
          accent="blue"
        />
        <Toggle
          label="Подписи комнат"
          value={options.showLabels}
          onChange={(v) => setOptions({ ...options, showLabels: v })}
          accent="blue"
        />
        <Toggle
          label="Трансиверы FOMAU"
          value={options.showFomau}
          onChange={(v) => setOptions({ ...options, showFomau: v })}
          accent="green"
        />
        <Toggle
          label="Длины кабелей Hub→SW"
          value={options.showDistances}
          onChange={(v) => setOptions({ ...options, showDistances: v })}
          accent="green"
        />
        <Toggle
          label="Анимация потока"
          value={options.animate}
          onChange={(v) => setOptions({ ...options, animate: v })}
          accent="red"
        />
        <Toggle
          label="Критический путь PDV"
          value={options.highlightPath}
          onChange={(v) => setOptions({ ...options, highlightPath: v })}
          accent="amber"
        />
      </Panel>

      {selected && (
        <Panel title="Выбранный элемент" icon="●" onClose={onClearSelection}>
          <SelectionInfo selected={selected} />
        </Panel>
      )}

      <Panel title="Спецификация оборудования" icon="▢">
        <SpecTable stats={stats} />
      </Panel>

      <Panel title="Расчёт PDV (IEEE 802.3)" icon="Σ">
        <PDVTable />
      </Panel>

      <Panel title="Легенда" icon="◇">
        <Legend />
      </Panel>

      <div className="footer">
        Лаб. работа №12–13 · ЛВС Ethernet · 10BASE-FL
      </div>
    </aside>
  );
}

function Panel({
  title,
  icon,
  children,
  onClose,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  onClose?: () => void;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <span className="panel-icon">{icon}</span>
        <h2 className="panel-title">{title}</h2>
        {onClose && (
          <button className="panel-close" onClick={onClose} aria-label="close">
            ✕
          </button>
        )}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

function Toggle({
  label,
  value,
  onChange,
  accent,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  accent: string;
}) {
  return (
    <label className={`toggle toggle-${accent}`}>
      <span className="toggle-label">{label}</span>
      <span
        className={`switch ${value ? 'on' : ''}`}
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
      >
        <span className="thumb" />
      </span>
    </label>
  );
}

function ParamList() {
  const rows: [string, string, string][] = [
    ['L1', '1000 м', 'Между зданиями (Max/2)'],
    ['Здание 1', '18 × 18 × 9 м', 'D1 × L × H1'],
    ['L11 / L12', '10 / 6 м', 'Глубина комнат'],
    ['Здание 2', '42 × 18 × 9 м', 'D2 × L × H2'],
    ['L21 / L22', '6 / 10 м', 'Глубина комнат'],
    ['Коридор', '2 м', 'Ширина, оба здания'],
    ['Среда', '10BASE-FL', 'Опт. многомод'],
    ['Max 10BASE-FL', '2000 м', 'Норма сегмента'],
  ];
  return (
    <table className="kv-table">
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <td className="k">{r[0]}</td>
            <td className="v">{r[1]}</td>
            <td className="d">{r[2]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SpecTable({ stats }: { stats: Stats }) {
  const rows: [string, string, string][] = [
    ['Рабочие станции (ПК)', String(stats.totalPCs), 'шт'],
    ['  · в Здании 1', String(stats.b1PCs), 'шт'],
    ['  · в Здании 2', String(stats.b2PCs), 'шт'],
    ['Сетевые адаптеры AUI', String(stats.totalPCs), 'шт'],
    ['Трансиверы FOMAU', String(stats.fomau), 'шт'],
    ['Кабели AUI (~20 м)', String(stats.auiCables), 'шт'],
    ['Концентраторы 10BASE-FL', String(stats.hubs), 'шт'],
    ['Коммутаторы 10BASE-FL', String(stats.switches), 'шт'],
    ['Опт. кабель ПК→Hub', `≈ ${stats.pcFiber}`, 'м'],
    ['Опт. кабель Hub→SW', `≈ ${stats.hubSwFiber}`, 'м'],
    ['Магистраль SW1↔SW2', String(stats.backbone), 'м'],
    ['Всего оптоволокна', `≈ ${stats.totalFiberM}`, 'м'],
    ['Разъёмы ST', String(stats.totalPCs * 4 + stats.hubs * 4 + 4), 'шт'],
  ];
  return (
    <table className="spec-table">
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={r[0].startsWith('  ') ? 'sub' : ''}>
            <td>{r[0]}</td>
            <td className="num">{r[1]}</td>
            <td className="unit">{r[2]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PDVTable() {
  const rows: [string, string, 'ok' | 'limit' | 'info'][] = [
    ['Локальный домен', '174.8 bT', 'ok'],
    ['Сквозной путь', '378.5 bT', 'ok'],
    ['Лимит PDV', '575 bT', 'limit'],
    ['IPG сокращение', '10.5 bT', 'ok'],
    ['Лимит IPG', '49 bT', 'limit'],
    ['Повторителей в домене', '1 ≤ 4', 'ok'],
  ];
  return (
    <>
      <table className="kv-table">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r[2]}>
              <td className="k">{r[0]}</td>
              <td className={`v num ${r[2]}`}>{r[1]}</td>
              <td className="d">
                {r[2] === 'ok' ? '✓' : r[2] === 'limit' ? '⛬' : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pdv-note">
        Сеть соответствует IEEE 802.3. Коммутаторы разделяют домены коллизий,
        поэтому магистраль 1000 м не входит в расчёт PDV каждого локального
        домена.
      </div>
    </>
  );
}

function Legend() {
  return (
    <div className="legend-items">
      <LegendRow cls="pc-s" label="Рабочая станция (ПК + FOMAU)" />
      <LegendRow cls="hub-s" label="Концентратор 10BASE-FL (Hub)" />
      <LegendRow cls="sw-s" label="Коммутатор 10BASE-FL (Switch)" />
      <LegendRow cls="cable-pc" label="Оптический кабель ПК → Hub" line />
      <LegendRow cls="cable-trunk" label="Оптический кабель Hub → Switch" line />
      <LegendRow cls="cable-backbone" label="Магистраль (1000 м, SW ↔ SW)" line />
      <LegendRow cls="path-s" label="Критический путь PDV" line />
    </div>
  );
}

function LegendRow({
  cls,
  label,
  line,
}: {
  cls: string;
  label: string;
  line?: boolean;
}) {
  return (
    <div className="legend-item">
      <span className={`legend-swatch ${cls} ${line ? 'line' : ''}`} />
      <span>{label}</span>
    </div>
  );
}

function SelectionInfo({ selected }: { selected: NonNullable<Selection> }) {
  if (selected.type === 'room') {
    return (
      <div className="selection-info">
        <div className="si-header">
          <span className="si-kind">КОМНАТА</span>
          <span className="si-label">{selected.label}</span>
        </div>
        <div className="si-meta">
          Здание {selected.buildingId} · Этаж {selected.floorId}
        </div>
        <div className="si-big">
          {selected.pcCount ?? 0}
          <span> ПК</span>
        </div>
        <div className="si-hint">{selected.note}</div>
        <div className="si-hint">
          Каждый ПК подключён через FOMAU оптическим кабелем к концентратору
          этажа <b>H{selected.buildingId}.{selected.floorId}</b>.
        </div>
      </div>
    );
  }
  if (selected.type === 'hub') {
    return (
      <div className="selection-info">
        <div className="si-header">
          <span className="si-kind">КОНЦЕНТРАТОР</span>
          <span className="si-label">{selected.label}</span>
        </div>
        <div className="si-meta">
          Здание {selected.buildingId} · Этаж {selected.floorId}
        </div>
        <div className="si-hint">
          16-портовый Hub 10BASE-FL. Образует отдельный домен коллизий со всеми
          станциями этажа. Uplink к коммутатору здания по полнодуплексному
          оптическому каналу.
        </div>
      </div>
    );
  }
  if (selected.type === 'switch') {
    return (
      <div className="selection-info">
        <div className="si-header">
          <span className="si-kind">КОММУТАТОР</span>
          <span className="si-label">{selected.label}</span>
        </div>
        <div className="si-meta">Здание {selected.buildingId}</div>
        <div className="si-hint">{selected.note}</div>
      </div>
    );
  }
  if (selected.type === 'backbone') {
    return (
      <div className="selection-info">
        <div className="si-header">
          <span className="si-kind">МАГИСТРАЛЬ</span>
          <span className="si-label">SW1 ↔ SW2</span>
        </div>
        <div className="si-big">
          1000<span> м</span>
        </div>
        <div className="si-hint">{selected.note}</div>
      </div>
    );
  }
  return null;
}
