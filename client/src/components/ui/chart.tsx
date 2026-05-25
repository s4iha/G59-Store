import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";

interface ChartProps {
  data: any[];
  index: string;
  categories?: string[];
  colors?: string[];
  valueFormatter?: (value: number) => string;
}

/**
 * Line Chart Component
 */
export const LineChart: React.FC<ChartProps> = ({
  data,
  index,
  categories = [],
  colors = ["#2563eb"],
  valueFormatter = (value) => `${value}`,
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsLineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={index} />
        <YAxis tickFormatter={valueFormatter} />
        <Tooltip formatter={(value: number) => valueFormatter(value)} />
        <Legend />
        {categories.map((category, i) => (
          <Line
            key={category}
            type="monotone"
            dataKey={category}
            stroke={colors[i % colors.length]}
            strokeWidth={2}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
};

/**
 * Bar Chart Component
 */
export const BarChart: React.FC<ChartProps> = ({
  data,
  index,
  categories = [],
  colors = ["#2563eb"],
  valueFormatter = (value) => `${value}`,
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={index} />
        <YAxis tickFormatter={valueFormatter} />
        <Tooltip formatter={(value: number) => valueFormatter(value)} />
        <Legend />
        {categories.map((category, i) => (
          <Bar
            key={category}
            dataKey={category}
            fill={colors[i % colors.length]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
};

/**
 * Pie Chart Component
 */
export const PieChart: React.FC<ChartProps> = ({
  data,
  index,
  categories = ["value"],
  colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
  valueFormatter = (value) => `${value}`,
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsPieChart>
        <Tooltip formatter={(value: number) => valueFormatter(value)} />
        <Pie
          data={data}
          dataKey={categories[0]}
          nameKey={index}
          cx="50%"
          cy="50%"
          outerRadius={80}
          fill={colors[0]}
          label={(entry) => `${entry[index]}: ${valueFormatter(entry[categories[0]])}`}
        >
          {data.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={colors[i % colors.length]} />
          ))}
        </Pie>
      </RechartsPieChart>
    </ResponsiveContainer>
  );
};