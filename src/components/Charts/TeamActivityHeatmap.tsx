import React from 'react';

interface HeatmapData {
  hour: number;
  day: string;
  value: number;
}

interface TeamActivityHeatmapProps {
  data: HeatmapData[];
}

const HeatmapCell = ({ x, y, width, height, value }: any) => {
  const intensity = Math.min(value / 10, 1); // Normalize to 0-1
  const opacity = 0.1 + intensity * 0.8; // Min opacity 0.1, max 0.9
  
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="hsl(var(--primary))"
      fillOpacity={opacity}
      stroke="hsl(var(--border))"
      strokeWidth={1}
      rx={2}
    />
  );
};

export const TeamActivityHeatmap = ({ data }: TeamActivityHeatmapProps) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="w-full">
      <div className="text-sm text-muted-foreground mb-4">Team Activity by Hour</div>
      <div className="grid grid-cols-24 gap-1 text-xs">
        {/* Header row with hours */}
        <div className="col-span-1"></div>
        {hours.map(hour => (
          <div key={hour} className="text-center text-muted-foreground">
            {hour === 0 ? '12' : hour > 12 ? hour - 12 : hour}
            {hour < 12 ? 'a' : 'p'}
          </div>
        ))}
        
        {/* Heatmap grid */}
        {days.map(day => (
          <>
            <div key={`label-${day}`} className="text-muted-foreground text-right pr-2 py-1">
              {day}
            </div>
            {hours.map(hour => {
              const cellData = data.find(d => d.day === day && d.hour === hour);
              const value = cellData?.value || 0;
              const intensity = Math.min(value / 10, 1);
              const opacity = 0.1 + intensity * 0.8;
              
              return (
                <div
                  key={`${day}-${hour}`}
                  className="aspect-square rounded border border-border cursor-pointer hover:border-primary transition-colors"
                  style={{
                    backgroundColor: `hsl(var(--primary) / ${opacity})`,
                  }}
                  title={`${day} ${hour}:00 - ${value} commits`}
                />
              );
            })}
          </>
        ))}
      </div>
      
      <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex items-center space-x-1">
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((opacity, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded border border-border"
              style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
};