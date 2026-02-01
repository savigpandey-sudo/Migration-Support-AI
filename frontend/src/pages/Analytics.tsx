import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  Area,
  AreaChart
} from "recharts";
import { 
  generateMockTickets, 
  ticketTrends,
  rootCauseDistribution,
  issueTypeDistribution,
  priorityLabels,
  issueTypeLabels,
  rootCauseLabels,
} from "@/lib/mockData";
import { TrendingUp, TrendingDown, AlertTriangle, Clock, Target, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Analytics() {
  const tickets = useMemo(() => generateMockTickets(), []);

  // Calculate analytics
  const analytics = useMemo(() => {
    const now = new Date();
    const last24h = tickets.filter(t => 
      now.getTime() - t.createdAt.getTime() < 24 * 60 * 60 * 1000
    );
    
    const avgResolutionTime = 4.2; // hours (mock)
    const firstResponseTime = 12; // minutes (mock)
    
    const priorityBreakdown = {
      critical: tickets.filter(t => t.priority === "critical").length,
      high: tickets.filter(t => t.priority === "high").length,
      medium: tickets.filter(t => t.priority === "medium").length,
      low: tickets.filter(t => t.priority === "low").length,
    };

    const migrationStageBreakdown = [
      { name: "Pre-Migration", value: tickets.filter(t => t.migrationStage === "pre").length, color: "hsl(217, 91%, 50%)" },
      { name: "Mid-Migration", value: tickets.filter(t => t.migrationStage === "mid").length, color: "hsl(38, 92%, 50%)" },
      { name: "Post-Migration", value: tickets.filter(t => t.migrationStage === "post").length, color: "hsl(142, 76%, 36%)" },
    ];

    return {
      totalTickets: tickets.length,
      last24h: last24h.length,
      avgResolutionTime,
      firstResponseTime,
      priorityBreakdown,
      migrationStageBreakdown,
      resolutionRate: 72,
      escalationRate: 8,
    };
  }, [tickets]);

  const kpiCards = [
    {
      title: "Tickets (24h)",
      value: analytics.last24h,
      change: "+12%",
      trend: "up" as const,
      icon: AlertTriangle,
      color: "text-warning",
    },
    {
      title: "Avg Resolution",
      value: `${analytics.avgResolutionTime}h`,
      change: "-8%",
      trend: "down" as const,
      icon: Clock,
      color: "text-success",
    },
    {
      title: "First Response",
      value: `${analytics.firstResponseTime}m`,
      change: "-15%",
      trend: "down" as const,
      icon: Zap,
      color: "text-success",
    },
    {
      title: "Resolution Rate",
      value: `${analytics.resolutionRate}%`,
      change: "+5%",
      trend: "up" as const,
      icon: Target,
      color: "text-success",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Analytics & Insights</h1>
        <p className="text-muted-foreground">
          Track patterns, identify root causes, and monitor migration health
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title} className="relative overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{kpi.title}</p>
                  <p className="text-3xl font-bold mt-1">{kpi.value}</p>
                  <div className={cn(
                    "flex items-center gap-1 mt-2 text-sm",
                    kpi.color
                  )}>
                    {kpi.trend === "up" ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    <span>{kpi.change}</span>
                  </div>
                </div>
                <div className={cn("p-3 rounded-lg bg-secondary", kpi.color)}>
                  <kpi.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ticket Volume Trend</CardTitle>
            <CardDescription>Daily ticket creation vs resolution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ticketTrends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }} 
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="tickets" 
                    name="New Tickets"
                    stroke="hsl(217, 91%, 50%)" 
                    fill="hsl(217, 91%, 50%)"
                    fillOpacity={0.2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="resolved" 
                    name="Resolved"
                    stroke="hsl(142, 76%, 36%)" 
                    fill="hsl(142, 76%, 36%)"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Root Cause Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Root Cause Distribution</CardTitle>
            <CardDescription>Understanding where issues originate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rootCauseDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {rootCauseDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 ml-4">
                {rootCauseDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                    <Badge variant="outline" className="ml-auto">
                      {item.value}%
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Issue Type Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Issue Type Breakdown</CardTitle>
            <CardDescription>Most common issues during migration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={issueTypeDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="name" type="category" width={120} className="text-xs" />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {issueTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Migration Stage Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tickets by Migration Stage</CardTitle>
            <CardDescription>Where in the migration journey issues occur</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.migrationStageBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {analytics.migrationStageBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 ml-4">
                {analytics.migrationStageBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                    <Badge variant="outline" className="ml-auto">
                      {item.value}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights Panel */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-card border">
              <h4 className="font-medium text-sm mb-2">Pattern Detected</h4>
              <p className="text-sm text-muted-foreground">
                32% of checkout errors occur in mid-migration stage. Consider adding a pre-migration checkout validation step.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border">
              <h4 className="font-medium text-sm mb-2">Recommendation</h4>
              <p className="text-sm text-muted-foreground">
                Webhook issues spike on Tuesdays. Schedule proactive health checks for Monday evenings.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border">
              <h4 className="font-medium text-sm mb-2">Documentation Gap</h4>
              <p className="text-sm text-muted-foreground">
                16% of tickets mention "API key regeneration". Add a guided wizard for this flow.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
