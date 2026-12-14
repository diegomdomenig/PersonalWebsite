/*
 * Build-time chart renderer for blog posts. Turns a chart spec (JSON) into static SVG,
 * so every chart on the site shares one style. Used by src/components/blog/Chart.astro.
 *
 * Style rules (from the site's data-viz guidelines):
 * - categorical colors in fixed order (validated for color-blind safety, light surface);
 *   at most 4 series for line charts, 3 for scatter plots
 * - 2px lines, >= 8px markers with a 2px white ring, bars <= 24px thick with a 4px rounded
 *   data end and a square baseline end
 * - hairline, solid, recessive gridlines; text always in text colors, never series colors
 * - one value axis only (no dual axes)
 */
import { extent, max, min } from 'd3-array';
import { format as d3format } from 'd3-format';
import { scaleBand, scaleLinear, scaleUtc } from 'd3-scale';
import { line as d3line } from 'd3-shape';
import { utcFormat } from 'd3-time-format';

// ---------- Spec ----------

export type AxisSpec = {
  field: string;
  label?: string; // axis title / table column title
  type?: 'number' | 'date' | 'category';
  format?: string; // d3-format (numbers) or d3-time-format (dates) string
  prefix?: string; // e.g. '$'
  suffix?: string; // e.g. '%', ' °C'
  zero?: boolean; // force the axis to include 0 (always true for bar values)
  min?: number;
  max?: number;
};

export type ChartSpec = {
  type: 'line' | 'bar' | 'scatter';
  title: string;
  subtitle?: string;
  x: AxisSpec;
  y: AxisSpec;
  series?: string; // field that splits the data into series (line, scatter)
  orientation?: 'horizontal' | 'vertical'; // bar only, default horizontal
  sort?: 'descending' | 'ascending' | 'none'; // bar only, default none
  highlight?: string[]; // bar: categories drawn in color, the rest in gray
  labels?: { field: string; values: string[] }; // scatter: name a few points
  source: { name: string; url?: string; retrieved?: string };
  note?: string;
  data: Record<string, string | number | null>[];
};

export const SERIES_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600'];
const MUTED_BAR = '#c9ced6';
const INK = '#1a1a1a';
const INK_2 = '#666666';
const GRID = '#e7e7e7';
const AXIS = '#c2c2c2';
const SURFACE = '#ffffff';
const FONT = 12;
const CHAR_W = FONT * 0.58; // rough average glyph width for label layout

const MAX_SERIES = { line: 4, scatter: 3, bar: 1 } as const;

// ---------- Helpers ----------

function esc(s: unknown) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const textWidth = (s: string) => s.length * CHAR_W;

function fail(spec: ChartSpec, msg: string): never {
  throw new Error(`Chart "${spec?.title ?? '(untitled)'}": ${msg}`);
}

function isYearLike(values: number[]) {
  return values.every((v) => Number.isInteger(v) && v >= 1000 && v <= 3000);
}

/** Number formatter: explicit d3 format, else compact (12.9K) for large values, else up to 2 decimals. */
export function numberFormatter(axis: AxisSpec, sample: number[]) {
  const pre = axis.prefix ?? '';
  const suf = axis.suffix ?? '';
  let f: (n: number) => string;
  if (axis.format) {
    f = d3format(axis.format);
  } else if (axis.type !== 'date' && isYearLike(sample)) {
    f = d3format('d');
  } else if ((max(sample, Math.abs) ?? 0) >= 10000) {
    const s = d3format('.3~s');
    f = (n) => s(n).replace('k', 'K').replace('G', 'B');
  } else {
    f = d3format(',.2~f');
  }
  return (n: number) => `${n < 0 ? '−' : ''}${pre}${f(Math.abs(n))}${suf}`;
}

function dateFormatter(axis: AxisSpec, dates: Date[]) {
  if (axis.format) return utcFormat(axis.format);
  const [a, b] = extent(dates) as [Date, Date];
  const years = (b.getTime() - a.getTime()) / (365.25 * 864e5);
  return utcFormat(years > 3 ? '%Y' : years > 0.5 ? '%b %Y' : '%b %-d');
}

function parseDate(v: unknown) {
  const d = typeof v === 'number' ? new Date(Date.UTC(v, 0, 1)) : new Date(String(v));
  return d;
}

/** Path for a bar between v0 (baseline) and v1 (data end) with only the data end rounded. */
function barPath(
  orient: 'horizontal' | 'vertical',
  band0: number,
  thickness: number,
  base: number,
  end: number,
  r = 4,
) {
  const rr = Math.min(r, Math.abs(end - base), thickness / 2);
  // s points from the data end back toward the baseline, so the rounding stays inside the bar
  const s = end >= base ? 1 : -1;
  if (orient === 'vertical') {
    // band along x, value along y (screen coordinates: base and end are y positions)
    const x0 = band0;
    const x1 = band0 + thickness;
    return [
      `M${x0},${base}`,
      `V${end - s * rr}`,
      `Q${x0},${end} ${x0 + rr},${end}`,
      `H${x1 - rr}`,
      `Q${x1},${end} ${x1},${end - s * rr}`,
      `V${base}`,
      'Z',
    ].join('');
  }
  const y0 = band0;
  const y1 = band0 + thickness;
  return [
    `M${base},${y0}`,
    `H${end - s * rr}`,
    `Q${end},${y0} ${end},${y0 + rr}`,
    `V${y1 - rr}`,
    `Q${end},${y1} ${end - s * rr},${y1}`,
    `H${base}`,
    'Z',
  ].join('');
}

// ---------- Validation ----------

export function validateSpec(spec: ChartSpec) {
  if (!spec || typeof spec !== 'object') throw new Error('Chart spec is missing or not an object');
  if (!['line', 'bar', 'scatter'].includes(spec.type)) fail(spec, `unknown type "${spec.type}" (use line, bar or scatter)`);
  if (!spec.title) fail(spec, 'needs a "title"');
  if (!spec.source?.name) fail(spec, 'needs a "source" with at least a "name" (where the data comes from)');
  if (!Array.isArray(spec.data) || spec.data.length === 0) fail(spec, '"data" must be a non-empty array');
  for (const axis of ['x', 'y'] as const) {
    const f = spec[axis]?.field;
    if (!f) fail(spec, `"${axis}.field" is required`);
    if (!spec.data.some((row) => f in row)) fail(spec, `no data row has the field "${f}" (${axis})`);
  }
  if (spec.series) {
    const n = new Set(spec.data.map((d) => d[spec.series!])).size;
    const cap = MAX_SERIES[spec.type];
    if (spec.type === 'bar') fail(spec, '"series" is not supported for bar charts; use a line chart or several charts');
    if (n > cap) fail(spec, `${n} series, but ${spec.type} charts allow at most ${cap}. Fold the rest into "Other" or split into several charts`);
  }
}

// ---------- Rendering ----------

export type Rendered = {
  svg: string;
  legend: { name: string; color: string }[];
};

type Point = { x: number | Date; y: number; series: string; row: Record<string, unknown> };

function seriesOf(spec: ChartSpec) {
  if (!spec.series) return [''];
  return [...new Set(spec.data.map((d) => String(d[spec.series!])))];
}

function xValue(spec: ChartSpec, v: unknown): number | Date {
  return spec.x.type === 'date' ? parseDate(v) : Number(v);
}

function tipText(spec: ChartSpec, p: Point, fx: (v: any) => string, fy: (n: number) => string) {
  const parts = [];
  if (p.series) parts.push(p.series);
  if (spec.labels && p.row[spec.labels.field] != null) parts.push(String(p.row[spec.labels.field]));
  parts.push(`${spec.x.label ?? spec.x.field}: ${fx(p.x)}`);
  parts.push(`${spec.y.label ?? spec.y.field}: ${fy(p.y)}`);
  return parts.join(' · ');
}

export function renderChart(spec: ChartSpec, width: number): Rendered {
  validateSpec(spec);
  return spec.type === 'bar' ? renderBar(spec, width) : renderXY(spec, width);
}

function renderXY(spec: ChartSpec, width: number): Rendered {
  const small = width < 480;
  const height = small ? 240 : 320;
  const names = seriesOf(spec);
  const color = (s: string) => SERIES_COLORS[Math.max(0, names.indexOf(s))];

  const points: Point[] = spec.data
    .filter((d) => d[spec.x.field] != null && d[spec.y.field] != null && d[spec.y.field] !== '')
    .map((d) => ({
      x: xValue(spec, d[spec.x.field]),
      y: Number(d[spec.y.field]),
      series: spec.series ? String(d[spec.series]) : '',
      row: d,
    }));
  if (points.some((p) => Number.isNaN(p.y))) fail(spec, `"${spec.y.field}" contains non-numeric values`);

  const ys = points.map((p) => p.y);
  const fy = numberFormatter(spec.y, ys);
  const isDate = spec.x.type === 'date';
  const fx: (v: any) => string = isDate
    ? dateFormatter(spec.x, points.map((p) => p.x as Date))
    : numberFormatter(spec.x, points.map((p) => p.x as number));

  // y scale
  let [y0, y1] = extent(ys) as [number, number];
  const zero = spec.y.zero ?? false;
  if (zero) {
    y0 = Math.min(0, y0);
    y1 = Math.max(0, y1);
  }
  if (spec.y.min != null) y0 = spec.y.min;
  if (spec.y.max != null) y1 = spec.y.max;
  if (y0 === y1) {
    y0 -= 1;
    y1 += 1;
  }
  if (spec.type === 'scatter' && spec.y.min == null && spec.y.max == null && !zero) {
    // keep dots off the axes
    const pad = (y1 - y0) * 0.06;
    y0 -= pad;
    y1 += pad;
  }
  const yScale = scaleLinear().domain([y0, y1]).nice(small ? 4 : 5);
  const yTicks = yScale.ticks(small ? 4 : 5);

  // end labels (line charts): value at the end of each series, skipped if they would collide
  const lastBySeries = new Map<string, Point>();
  if (spec.type === 'line') {
    for (const name of names) {
      const pts = points.filter((p) => p.series === name);
      const last = pts.reduce((a, b) => (+b.x > +a.x ? b : a), pts[0]);
      if (last) lastBySeries.set(name, last);
    }
  }
  const endLabelW = Math.max(0, ...[...lastBySeries.values()].map((p) => textWidth(fy(p.y))));

  const margin = {
    top: 10,
    right: spec.type === 'line' ? endLabelW + 14 : 12,
    bottom: spec.x.label && !small ? 44 : 26,
    left: Math.max(...yTicks.map((t) => textWidth(fy(t)))) + 10,
  };
  const iw = width - margin.left - margin.right;
  const ih = height - margin.top - margin.bottom;
  yScale.range([margin.top + ih, margin.top]);

  // x scale
  let xScale: any;
  if (isDate) {
    xScale = scaleUtc()
      .domain(extent(points, (p) => p.x as Date) as [Date, Date])
      .range([margin.left, margin.left + iw]);
  } else {
    let [a, b] = extent(points, (p) => p.x as number) as [number, number];
    if (spec.x.zero) a = Math.min(0, a);
    if (spec.x.min != null) a = spec.x.min;
    if (spec.x.max != null) b = spec.x.max;
    if (spec.type === 'scatter' && spec.x.min == null && spec.x.max == null && !spec.x.zero) {
      const pad = (b - a) * 0.04 || 1;
      a -= pad;
      b += pad;
    }
    xScale = scaleLinear().domain([a, b]).range([margin.left, margin.left + iw]);
    if (spec.type === 'scatter') xScale.nice();
  }
  const xTickCount = Math.max(2, Math.floor(iw / (small ? 70 : 90)));
  let xTicks: any[] = xScale.ticks(xTickCount);
  if (!isDate && isYearLike(points.map((p) => p.x as number))) xTicks = xTicks.filter((t: number) => Number.isInteger(t));

  const out: string[] = [];
  // gridlines + y tick labels
  for (const t of yTicks) {
    const y = yScale(t);
    out.push(`<line x1="${margin.left}" x2="${margin.left + iw}" y1="${y}" y2="${y}" stroke="${t === 0 && zero ? AXIS : GRID}" stroke-width="1" shape-rendering="crispEdges"/>`);
    out.push(`<text x="${margin.left - 8}" y="${y}" dy="0.32em" text-anchor="end" fill="${INK_2}" class="tick">${esc(fy(t))}</text>`);
  }
  // x axis baseline + ticks
  const baseY = margin.top + ih;
  out.push(`<line x1="${margin.left}" x2="${margin.left + iw}" y1="${baseY}" y2="${baseY}" stroke="${AXIS}" stroke-width="1" shape-rendering="crispEdges"/>`);
  for (const t of xTicks) {
    const x = xScale(t);
    out.push(`<line x1="${x}" x2="${x}" y1="${baseY}" y2="${baseY + 4}" stroke="${AXIS}" stroke-width="1"/>`);
    out.push(`<text x="${x}" y="${baseY + 16}" text-anchor="middle" fill="${INK_2}" class="tick">${esc(fx(t))}</text>`);
  }
  if (spec.x.label && !small) {
    out.push(`<text x="${margin.left + iw / 2}" y="${height - 6}" text-anchor="middle" fill="${INK_2}">${esc(spec.x.label)}</text>`);
  }

  // marks
  if (spec.type === 'line') {
    const gen = d3line<Point>()
      .x((p) => xScale(p.x))
      .y((p) => yScale(p.y));
    names.forEach((name) => {
      const pts = points.filter((p) => p.series === name).sort((a, b) => +a.x - +b.x);
      out.push(`<path d="${gen(pts)}" fill="none" stroke="${color(name)}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
    });
    // end dots + labels (labels skipped where two ends are closer than one line of text)
    const ends = [...lastBySeries.entries()].map(([name, p]) => ({ name, p, y: yScale(p.y) }));
    const collide = ends.some((a, i) => ends.some((b, j) => i < j && Math.abs(a.y - b.y) < FONT + 2));
    for (const { name, p, y } of ends) {
      const x = xScale(p.x);
      out.push(`<circle cx="${x}" cy="${y}" r="4" fill="${color(name)}" stroke="${SURFACE}" stroke-width="2"/>`);
      if (!collide) out.push(`<text x="${x + 8}" y="${y}" dy="0.32em" fill="${INK}" class="end-label">${esc(fy(p.y))}</text>`);
    }
  } else {
    const labelSet = new Set(spec.labels?.values ?? []);
    for (const p of points) {
      out.push(`<circle cx="${xScale(p.x)}" cy="${yScale(p.y)}" r="4" fill="${color(p.series)}" stroke="${SURFACE}" stroke-width="2"/>`);
    }
    if (spec.labels) {
      for (const p of points) {
        const name = p.row[spec.labels.field];
        if (name == null || !labelSet.has(String(name))) continue;
        const x = xScale(p.x);
        const anchor = x > margin.left + iw * 0.8 ? 'end' : 'start';
        out.push(`<text x="${x + (anchor === 'end' ? -8 : 8)}" y="${yScale(p.y) - 8}" text-anchor="${anchor}" fill="${INK}" class="point-label">${esc(name)}</text>`);
      }
    }
  }

  // hover targets (larger than the marks)
  for (const p of points) {
    out.push(`<circle cx="${xScale(p.x)}" cy="${yScale(p.y)}" r="${small ? 9 : 7}" fill="transparent" data-tip="${esc(tipText(spec, p, fx, fy))}"/>`);
  }

  return {
    svg: wrapSvg(spec, width, height, out),
    legend: spec.series ? names.map((n) => ({ name: n, color: color(n) })) : [],
  };
}

function renderBar(spec: ChartSpec, width: number): Rendered {
  const small = width < 480;
  const orient = spec.orientation ?? 'horizontal';
  let rows = spec.data
    .filter((d) => d[spec.y.field] != null && d[spec.y.field] !== '')
    .map((d) => ({ cat: String(d[spec.x.field]), v: Number(d[spec.y.field]), row: d }));
  if (rows.some((r) => Number.isNaN(r.v))) fail(spec, `"${spec.y.field}" contains non-numeric values`);
  if (spec.sort === 'descending') rows = [...rows].sort((a, b) => b.v - a.v);
  if (spec.sort === 'ascending') rows = [...rows].sort((a, b) => a.v - b.v);

  const fy = numberFormatter(spec.y, rows.map((r) => r.v));
  const highlight = new Set(spec.highlight ?? []);
  const fill = (cat: string) => (highlight.size === 0 || highlight.has(cat) ? SERIES_COLORS[0] : MUTED_BAR);
  let lo = Math.min(0, min(rows, (r) => r.v) ?? 0);
  let hi = Math.max(0, max(rows, (r) => r.v) ?? 0);
  if (spec.y.max != null) hi = spec.y.max;
  if (lo === hi) hi = 1;
  const out: string[] = [];
  const tip = (r: (typeof rows)[number]) => `${r.cat} · ${spec.y.label ?? spec.y.field}: ${fy(r.v)}`;

  if (orient === 'horizontal') {
    // categories down the side, value at the tip of every bar, no value axis
    const step = small ? 30 : 32;
    const catW = Math.min(width * 0.4, Math.max(...rows.map((r) => textWidth(r.cat))) + 12);
    const valW = Math.max(...rows.map((r) => textWidth(fy(r.v)))) + 10;
    const negW = lo < 0 ? valW : 0;
    const margin = { top: 4, right: valW, bottom: 4, left: catW + negW };
    const height = margin.top + margin.bottom + rows.length * step;
    const x = scaleLinear().domain([lo, hi]).range([margin.left, width - margin.right]);
    const band = scaleBand<string>()
      .domain(rows.map((r) => r.cat))
      .range([margin.top, height - margin.bottom])
      .paddingInner(0.25)
      .paddingOuter(0.1);
    const thick = Math.min(24, band.bandwidth());
    out.push(`<line x1="${x(0)}" x2="${x(0)}" y1="${margin.top}" y2="${height - margin.bottom}" stroke="${AXIS}" stroke-width="1" shape-rendering="crispEdges"/>`);
    for (const r of rows) {
      const b0 = band(r.cat)! + (band.bandwidth() - thick) / 2;
      const cy = b0 + thick / 2;
      let cat = r.cat;
      const maxChars = Math.floor((catW - 12) / CHAR_W + 1e-6); // epsilon: 6 * w / w can be 5.999…
      if (cat.length > maxChars) cat = cat.slice(0, maxChars - 1) + '…';
      out.push(`<text x="${catW - 10}" y="${cy}" dy="0.32em" text-anchor="end" fill="${INK}">${esc(cat)}</text>`);
      if (r.v !== 0) out.push(`<path d="${barPath('horizontal', b0, thick, x(0), x(r.v))}" fill="${fill(r.cat)}"/>`);
      const tx = r.v >= 0 ? x(r.v) + 6 : x(r.v) - 6;
      out.push(`<text x="${tx}" y="${cy}" dy="0.32em" text-anchor="${r.v >= 0 ? 'start' : 'end'}" fill="${INK_2}" class="tick">${esc(fy(r.v))}</text>`);
      out.push(`<rect x="0" y="${band(r.cat)}" width="${width}" height="${band.bandwidth()}" fill="transparent" data-tip="${esc(tip(r))}"/>`);
    }
    return { svg: wrapSvg(spec, width, height, out), legend: [] };
  }

  // vertical columns: categories along the bottom, value axis with gridlines
  const height = small ? 240 : 300;
  const yScale = scaleLinear().domain([lo, hi]).nice(small ? 4 : 5);
  const yTicks = yScale.ticks(small ? 4 : 5);
  const margin = { top: 10, right: 8, bottom: 26, left: Math.max(...yTicks.map((t) => textWidth(fy(t)))) + 10 };
  yScale.range([height - margin.bottom, margin.top]);
  const band = scaleBand<string>()
    .domain(rows.map((r) => r.cat))
    .range([margin.left, width - margin.right])
    .paddingInner(0.2)
    .paddingOuter(0.1);
  const thick = Math.min(24, band.bandwidth());
  for (const t of yTicks) {
    const y = yScale(t);
    out.push(`<line x1="${margin.left}" x2="${width - margin.right}" y1="${y}" y2="${y}" stroke="${t === 0 ? AXIS : GRID}" stroke-width="1" shape-rendering="crispEdges"/>`);
    out.push(`<text x="${margin.left - 8}" y="${y}" dy="0.32em" text-anchor="end" fill="${INK_2}" class="tick">${esc(fy(t))}</text>`);
  }
  // show every nth category label so they never overlap
  const maxLabelW = Math.max(...rows.map((r) => textWidth(r.cat))) + 8;
  const every = Math.max(1, Math.ceil(maxLabelW / band.step()));
  rows.forEach((r, i) => {
    const b0 = band(r.cat)! + (band.bandwidth() - thick) / 2;
    if (r.v !== 0) out.push(`<path d="${barPath('vertical', b0, thick, yScale(0), yScale(r.v))}" fill="${fill(r.cat)}"/>`);
    if (i % every === 0) out.push(`<text x="${b0 + thick / 2}" y="${height - margin.bottom + 16}" text-anchor="middle" fill="${INK_2}" class="tick">${esc(r.cat)}</text>`);
    out.push(`<rect x="${band(r.cat)}" y="${margin.top}" width="${band.bandwidth()}" height="${height - margin.top - margin.bottom}" fill="transparent" data-tip="${esc(tip(r))}"/>`);
  });
  return { svg: wrapSvg(spec, width, height, out), legend: [] };
}

function wrapSvg(spec: ChartSpec, width: number, height: number, body: string[]) {
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(spec.title)}" font-size="${FONT}">${body.join('')}</svg>`;
}

// ---------- Table view (accessibility: every chart's data, readable without color) ----------

export function tableOf(spec: ChartSpec) {
  const ys = spec.data.map((d) => Number(d[spec.y.field])).filter((n) => !Number.isNaN(n));
  const fy = numberFormatter(spec.y, ys);
  const fx: (v: any) => string =
    spec.x.type === 'date'
      ? dateFormatter(spec.x, spec.data.map((d) => parseDate(d[spec.x.field])))
      : spec.x.type === 'category' || spec.type === 'bar'
        ? String
        : numberFormatter(spec.x, spec.data.map((d) => Number(d[spec.x.field])));
  const cols = [
    ...(spec.series ? [{ title: spec.series, get: (d: any) => String(d[spec.series!]) }] : []),
    ...(spec.labels ? [{ title: spec.labels.field, get: (d: any) => String(d[spec.labels!.field] ?? '') }] : []),
    {
      title: spec.x.label ?? spec.x.field,
      get: (d: any) => (spec.x.type === 'date' ? fx(parseDate(d[spec.x.field])) : fx(d[spec.x.field])),
    },
    { title: spec.y.label ?? spec.y.field, get: (d: any) => (d[spec.y.field] == null || d[spec.y.field] === '' ? '–' : fy(Number(d[spec.y.field]))) },
  ];
  return { head: cols.map((c) => c.title), rows: spec.data.map((d) => cols.map((c) => c.get(d))) };
}
