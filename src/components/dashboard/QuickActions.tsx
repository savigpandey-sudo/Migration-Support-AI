import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  FileText, 
  Send, 
  RefreshCw,
  Zap,
  MessageSquare,
  BookOpen,
  AlertOctagon
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface QuickActionsProps {
  className?: string;
}

export function QuickActions({ className }: QuickActionsProps) {
  const navigate = useNavigate();

  const actions = [
    {
      icon: Plus,
      label: "New Ticket",
      description: "Create support ticket",
      onClick: () => navigate("/tickets/new"),
      variant: "default" as const,
      highlight: true,
    },
    {
      icon: AlertOctagon,
      label: "Escalate Issue",
      description: "Flag critical problem",
      onClick: () => {},
      variant: "outline" as const,
    },
    {
      icon: Send,
      label: "Bulk Notify",
      description: "Message merchants",
      onClick: () => {},
      variant: "outline" as const,
    },
    {
      icon: RefreshCw,
      label: "Sync Status",
      description: "Refresh health data",
      onClick: () => {},
      variant: "outline" as const,
    },
    {
      icon: FileText,
      label: "Export Report",
      description: "Download analytics",
      onClick: () => {},
      variant: "outline" as const,
    },
    {
      icon: BookOpen,
      label: "Documentation",
      description: "View migration docs",
      onClick: () => {},
      variant: "outline" as const,
    },
  ];

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant}
              onClick={action.onClick}
              className={cn(
                "h-auto flex-col gap-2 py-4 px-3",
                action.highlight && "bg-primary hover:bg-primary/90"
              )}
            >
              <action.icon className="h-5 w-5" />
              <div className="text-center">
                <p className="text-sm font-medium">{action.label}</p>
                <p className={cn(
                  "text-xs mt-0.5",
                  action.highlight ? "text-primary-foreground/70" : "text-muted-foreground"
                )}>
                  {action.description}
                </p>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
