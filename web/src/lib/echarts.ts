import { LineChart } from 'echarts/charts';
import {
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';

export const CHART_THEME = 'netclass';

const THEME = {
  color: ['#155e54', '#b0472f', '#9a6a1e', '#bfd6cc', '#3a352c', '#7a7264'],
  textStyle: {
    color: '#1c1a16',
    fontSize: 12,
    fontFamily: "'IBM Plex Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  },
  legend: { textStyle: { color: '#5c5548' } },
  tooltip: {
    confine: true,
    backgroundColor: '#1c1a16',
    borderWidth: 0,
    textStyle: { color: '#fffcf5', fontSize: 11 },
  },
  categoryAxis: {
    axisLine: { lineStyle: { color: '#ded6c6' } },
    axisTick: { lineStyle: { color: '#ded6c6' } },
    axisLabel: { color: '#7a7264' },
    splitLine: { show: false },
  },
  valueAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#7a7264' },
    splitLine: { lineStyle: { color: '#eae3d5' } },
  },
};

echarts.use([
  LineChart,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
  CanvasRenderer,
]);

echarts.registerTheme(CHART_THEME, THEME);

export { echarts };
export type { EChartsCoreOption, EChartsType } from 'echarts/core';
