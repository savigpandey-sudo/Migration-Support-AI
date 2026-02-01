import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";

interface HealthScoreCardProps {
  title: string;
  score: number;
  target: number;
  status: "healthy" | "warning" | "error";
  trend: "up" | "down" | "stable";
  trendValue: number;
  suffix?: string;
  className?: string;
}

export function HealthScoreCard({
  title,
  score,
  target,
  status,
  trend,
  trendValue,
  suffix = "%",
  className,
}: HealthScoreCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case "healthy": return "text-success";
      case "warning": return "text-warning";
      case "error": return "text-destructive";
    }
  };

  const getStatusBg = () => {
    switch (status) {
      case "healthy": return "bg-success/10";
      case "warning": return "bg-warning/10";
      case "error": return "bg-destructive/10";
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case "healthy": return <CheckCircle2 className="h-5 w-5" />;
      case "warning": return <AlertTriangle className="h-5 w-5" />;
      case "error": return <AlertCircle className="h-5 w-5" />;
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up": return <TrendingUp className="h-4 w-4" />;
      case "down": return <TrendingDown className="h-4 w-4" />;
      case "stable": return <Minus className="h-4 w-4" />;
    }
  };

  const getTrendColor = () => {
    // For most metrics, up is good, down is bad
    if (title === "Avg Response Time") {
      // For response time, up is bad, down is good
      return trend === "down" ? "text-success" : trend === "up" ? "text-destructive" : "text-muted-foreground";
    }
    return trend === "up" ? "text-success" : trend === "down" ? "text-destructive" : "text-muted-foreground";
  };

  const progressPercentage = Math.min((score / target) * 100, 100);

  return (
    <Card className={cn("relative overflow-hidden group hover:shadow-lg transition-all duration-300", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className={cn("p-2 rounded-lg", getStatusBg(), getStatusColor())}>
            {getStatusIcon()}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-card-foreground">
              {score.toFixed(1)}
            </span>
            <span className="text-lg text-muted-foreground mb-1">{suffix}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Target: {target}{suffix}
            </span>
            <div className={cn("flex items-center gap-1", getTrendColor())}>
              {getTrendIcon()}
              <span>{Math.abs(trendValue).toFixed(1)}{suffix}</span>
            </div>
          </div>
          
          <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className={cn(
                "absolute inset-y-0 left-0 rounded-full transition-all duration-500",
                status === "healthy" ? "bg-success" : 
                status === "warning" ? "bg-warning" : "bg-destructive"
              )}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </CardContent>
      
      {/* Decorative gradient */}
      <div className={cn(
        "absolute inset-x-0 bottom-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
        status === "healthy" ? "bg-gradient-to-r from-success/50 to-success" :
        status === "warning" ? "bg-gradient-to-r from-warning/50 to-warning" :
        "bg-gradient-to-r from-destructive/50 to-destructive"
      )} />
    </Card>
  );
}
