import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polyline, Text as SvgText } from 'react-native-svg';
import { CURVE_PERCENTILES, percentileCurves, type Metric } from '@/lib/growth';
import type { Sex } from '@/lib/types';
import { colors, fonts } from '@/theme';

export interface ChartPoint {
  months: number;
  value: number;
}

const PAD = { left: 40, right: 34, top: 12, bottom: 30 };
const HEIGHT = 280;

/** WHO percentile curves (3rd–97th) with the baby's measurements, in display units. */
export function GrowthChart({
  sex,
  metric,
  maxMonths,
  points,
  convert,
  accent,
}: {
  sex: Sex;
  metric: Metric;
  maxMonths: number;
  points: ChartPoint[];
  /** Converts metric storage units (kg / cm) to display units. */
  convert: (v: number) => number;
  accent: string;
}) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const curves = percentileCurves(sex, metric, maxMonths, maxMonths > 24 ? 1 : maxMonths > 12 ? 0.5 : 0.25);
  const visible = points.filter((p) => p.months >= 0 && p.months <= maxMonths);
  const allY = [
    ...curves[3].map(([, v]) => convert(v)),
    ...curves[97].map(([, v]) => convert(v)),
    ...visible.map((p) => p.value),
  ];
  const rawMin = Math.min(...allY);
  const rawMax = Math.max(...allY);
  const step = niceStep((rawMax - rawMin) / 5);
  const yMin = Math.floor(rawMin / step) * step;
  const yMax = Math.ceil(rawMax / step) * step;

  const plotW = Math.max(1, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (m: number) => PAD.left + (m / maxMonths) * plotW;
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  const xStep = maxMonths <= 3 ? 0.5 : maxMonths <= 6 ? 1 : maxMonths <= 12 ? 2 : maxMonths <= 24 ? 3 : 6;
  const xTicks: number[] = [];
  for (let m = 0; m <= maxMonths + 1e-9; m += xStep) xTicks.push(m);
  const yTicks: number[] = [];
  for (let v = yMin; v <= yMax + 1e-9; v += step) yTicks.push(v);

  const line = (pts: [number, number][]) => pts.map(([m, v]) => `${x(m).toFixed(1)},${y(convert(v)).toFixed(1)}`).join(' ');
  const band = (lo: [number, number][], hi: [number, number][]) =>
    `M${lo.map(([m, v]) => `${x(m)},${y(convert(v))}`).join('L')}L${[...hi].reverse().map(([m, v]) => `${x(m)},${y(convert(v))}`).join('L')}Z`;
  const sorted = [...visible].sort((a, b) => a.months - b.months);

  return (
    <View onLayout={onLayout} style={{ height: HEIGHT }} accessibilityLabel={`Growth chart with ${visible.length} measurements`}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          <Path d={band(curves[3], curves[97])} fill={colors.mintSoft} />
          <Path d={band(curves[15], curves[85])} fill={colors.mint} opacity={0.25} />
          {yTicks.map((v) => (
            <G key={`y${v}`}>
              <Line x1={PAD.left} x2={PAD.left + plotW} y1={y(v)} y2={y(v)} stroke={colors.border} strokeWidth={0.5} />
              <SvgText x={PAD.left - 6} y={y(v) + 4} fontSize={10} fill={colors.muted} textAnchor="end" fontFamily={fonts.body}>
                {fmt(v)}
              </SvgText>
            </G>
          ))}
          {xTicks.map((m) => (
            <SvgText key={`x${m}`} x={x(m)} y={HEIGHT - 10} fontSize={10} fill={colors.muted} textAnchor="middle" fontFamily={fonts.body}>
              {fmt(m)}
            </SvgText>
          ))}
          {CURVE_PERCENTILES.map((p) => {
            const pts = curves[p];
            const last = pts[pts.length - 1];
            return (
              <G key={p}>
                <Polyline
                  points={line(pts)}
                  fill="none"
                  stroke={p === 50 ? colors.mint : colors.muted}
                  strokeWidth={p === 50 ? 2 : 1}
                  strokeDasharray={p === 50 ? undefined : '4 3'}
                />
                <SvgText x={x(last[0]) + 3} y={y(convert(last[1])) + 3} fontSize={9} fill={colors.muted} fontFamily={fonts.body}>
                  {p}
                </SvgText>
              </G>
            );
          })}
          {sorted.length > 1 ? (
            <Polyline points={sorted.map((p) => `${x(p.months)},${y(p.value)}`).join(' ')} fill="none" stroke={accent} strokeWidth={2.5} />
          ) : null}
          {sorted.map((p, i) => (
            <Circle key={i} cx={x(p.months)} cy={y(p.value)} r={5} fill={accent} stroke={colors.white} strokeWidth={2} />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

function niceStep(raw: number) {
  if (!(raw > 0)) return 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
