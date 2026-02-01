import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ticket, priorityLabels, issueTypeLabels } from "@/lib/mockData";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { Clock, AlertCircle, CheckCircle2, Loader2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface TicketOverviewProps {
  tickets: Ticket[];
  className?: string;
}

export function TicketOverview({ tickets, className }: TicketOverviewProps) {
  const navigate = useNavigate();
  const recentTickets = tickets.slice(0, 5);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-priority-critical text-white";
      case "high": return "bg-priority-high text-white";
      case "medium": return "bg-priority-medium text-white";
      case "low": return "bg-priority-low text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open": return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "in_progress": return <Loader2 className="h-4 w-4 text-warning animate-spin" />;
      case "resolved": return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "escalated": return <ArrowUpRight className="h-4 w-4 text-destructive" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const ticketStats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === "open").length,
    critical: tickets.filter(t => t.priority === "critical").length,
    escalated: tickets.filter(t => t.status === "escalated").length,
  };

  return (
    <Card className={cn("", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div>
          <CardTitle className="text-lg font-semibold">Recent Tickets</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {ticketStats.open} open • {ticketStats.critical} critical
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => navigate("/tickets")}
          className="gap-2"
        >
          View All
          <ArrowUpRight className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentTickets.map((ticket) => (
          <div 
            key={ticket.id}
            className="flex items-start gap-4 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer group"
          >
            <div className="flex-shrink-0 mt-0.5">
              {getStatusIcon(ticket.status)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm truncate">
                  {ticket.id}
                </span>
                <Badge variant="outline" className="text-xs">
                  {ticket.merchantName}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {ticket.description}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={cn("text-xs", getPriorityColor(ticket.priority))}>
                  {priorityLabels[ticket.priority]}
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
