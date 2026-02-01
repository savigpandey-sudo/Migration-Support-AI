import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  X, 
  ChevronRight, 
  Bell,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  description: string;
  action?: string;
}

const alerts: Alert[] = [
  {
    id: "1",
    type: "critical",
    title: "Checkout Failures Spike",
    description: "12 merchants reporting checkout JS errors in the last hour",
    action: "View affected merchants",
  },
  {
    id: "2",
    type: "warning",
    title: "Webhook Delivery Issues",
    description: "Average webhook success rate dropped to 87%",
    action: "Check webhook logs",
  },
  {
    id: "3",
    type: "info",
    title: "Migration Milestone",
    description: "75% of merchants have completed pre-migration checks",
    action: "View progress",
  },
];

interface AlertsBannerProps {
  className?: string;
}

export function AlertsBanner({ className }: AlertsBannerProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(true);

  const visibleAlerts = alerts.filter(a => !dismissedAlerts.includes(a.id));
  const criticalCount = visibleAlerts.filter(a => a.type === "critical").length;

  if (visibleAlerts.length === 0) return null;

  const getAlertStyles = (type: string) => {
    switch (type) {
      case "critical":
        return "border-destructive/50 bg-destructive/5";
      case "warning":
        return "border-warning/50 bg-warning/5";
      default:
        return "border-info/50 bg-info/5";
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      default:
        return <Bell className="h-5 w-5 text-info" />;
    }
  };

  return (
    <Card className={cn("border-l-4 border-l-destructive overflow-hidden", className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <Zap className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Active Alerts</h3>
              <p className="text-xs text-muted-foreground">
                {visibleAlerts.length} alert{visibleAlerts.length !== 1 ? "s" : ""} requiring attention
                {criticalCount > 0 && (
                  <Badge variant="destructive" className="ml-2 text-xs">
                    {criticalCount} critical
                  </Badge>
                )}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="text-muted-foreground"
          >
            {expanded ? "Collapse" : "Expand"}
          </Button>
        </div>

        {expanded && (
          <div className="space-y-2 animate-fade-in">
            {visibleAlerts.map((alert) => (
              <div 
                key={alert.id}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg border",
                  getAlertStyles(alert.type)
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getAlertIcon(alert.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{alert.title}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {alert.description}
                  </p>
                  {alert.action && (
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto p-0 mt-1 text-primary"
                    >
                      {alert.action}
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-foreground"
                  onClick={() => setDismissedAlerts([...dismissedAlerts, alert.id])}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
