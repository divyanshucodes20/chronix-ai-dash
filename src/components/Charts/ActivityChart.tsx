import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface ActivityChartProps {
  data: Array<{
    time: string;
    commits: number;
    lines_added: number;
    lines_deleted: number;
    files_modified?: number;
  }>;
}

export const ActivityChart = ({ data }: ActivityChartProps) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="time" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--card-foreground))'
            }}
          />
          <Legend />
          <Bar 
            dataKey="commits" 
            fill="hsl(var(--primary))" 
            name="Commits"
            radius={[2, 2, 0, 0]}
          />
          <Bar 
            dataKey="lines_added" 
            fill="hsl(var(--success))" 
            name="Lines Added"
            radius={[2, 2, 0, 0]}
          />
          <Bar 
            dataKey="lines_deleted" 
            fill="hsl(var(--destructive))" 
            name="Lines Deleted"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};