import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
  RefreshCw,
  Download,
  Trash2,
  UserPlus
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { 
  generateMockTickets, 
  Ticket,
  priorityLabels, 
  issueTypeLabels,
  rootCauseLabels,
  migrationStageLabels,
  type TicketPriority,
  type TicketStatus,
  type IssueType,
} from "@/lib/mockData";

export default function Tickets() {
  const navigate = useNavigate();
  const allTickets = useMemo(() => generateMockTickets(), []);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [issueTypeFilter, setIssueTypeFilter] = useState<string>("all");
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);

  // Filter tickets
  const filteredTickets = useMemo(() => {
    return allTickets.filter(ticket => {
      const matchesSearch = 
        ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
      const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
      const matchesIssueType = issueTypeFilter === "all" || ticket.issueType === issueTypeFilter;

      return matchesSearch && matchesPriority && matchesStatus && matchesIssueType;
    });
  }, [allTickets, searchQuery, priorityFilter, statusFilter, issueTypeFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: allTickets.length,
    open: allTickets.filter(t => t.status === "open").length,
    critical: allTickets.filter(t => t.priority === "critical").length,
    resolved: allTickets.filter(t => t.status === "resolved").length,
  }), [allTickets]);

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case "critical": return "bg-priority-critical text-white";
      case "high": return "bg-priority-high text-white";
      case "medium": return "bg-priority-medium text-white";
      case "low": return "bg-priority-low text-white";
    }
  };

  const getStatusIcon = (status: TicketStatus) => {
    switch (status) {
      case "open": return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "in_progress": return <Loader2 className="h-4 w-4 text-warning animate-spin" />;
      case "resolved": return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "escalated": return <ArrowUpRight className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusLabel = (status: TicketStatus) => {
    return status.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase());
  };

  const toggleTicketSelection = (ticketId: string) => {
    setSelectedTickets(prev => 
      prev.includes(ticketId) 
        ? prev.filter(id => id !== ticketId)
        : [...prev, ticketId]
    );
  };

  const toggleAllSelection = () => {
    if (selectedTickets.length === filteredTickets.length) {
      setSelectedTickets([]);
    } else {
      setSelectedTickets(filteredTickets.map(t => t.id));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Support Tickets</h1>
          <p className="text-muted-foreground">
            Manage and track merchant support requests
          </p>
        </div>
        <Button onClick={() => navigate("/tickets/new")} className="gap-2">
          <Plus className="h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-secondary/30">
          <CardContent className="pt-4 pb-4">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Tickets</p>
          </CardContent>
        </Card>
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-4 pb-4">
            <p className="text-2xl font-bold text-destructive">{stats.open}</p>
            <p className="text-sm text-muted-foreground">Open</p>
          </CardContent>
        </Card>
        <Card className="bg-priority-critical/10 border-priority-critical/20">
          <CardContent className="pt-4 pb-4">
            <p className="text-2xl font-bold text-priority-critical">{stats.critical}</p>
            <p className="text-sm text-muted-foreground">Critical</p>
          </CardContent>
        </Card>
        <Card className="bg-success/10 border-success/20">
          <CardContent className="pt-4 pb-4">
            <p className="text-2xl font-bold text-success">{stats.resolved}</p>
            <p className="text-sm text-muted-foreground">Resolved</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tickets, merchants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
              <Select value={issueTypeFilter} onValueChange={setIssueTypeFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Issue Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Issues</SelectItem>
                  {Object.entries(issueTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedTickets.length > 0 && (
        <div className="flex items-center gap-4 p-3 bg-primary/10 rounded-lg animate-fade-in">
          <span className="text-sm font-medium">
            {selectedTickets.length} ticket{selectedTickets.length !== 1 ? "s" : ""} selected
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <UserPlus className="h-4 w-4" />
              Assign
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Update Status
            </Button>
            <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
              Close
            </Button>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="w-12 p-4">
                    <Checkbox
                      checked={selectedTickets.length === filteredTickets.length && filteredTickets.length > 0}
                      onCheckedChange={toggleAllSelection}
                    />
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Ticket</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Issue Type</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden lg:table-cell">Root Cause</th>
                  <th className="text-center p-4 text-sm font-medium text-muted-foreground">Priority</th>
                  <th className="text-center p-4 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden sm:table-cell">Created</th>
                  <th className="w-12 p-4"></th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.slice(0, 15).map((ticket) => (
                  <tr 
                    key={ticket.id}
                    className="border-b border-border/50 hover:bg-secondary/20 transition-colors"
                  >
                    <td className="p-4">
                      <Checkbox
                        checked={selectedTickets.includes(ticket.id)}
                        onCheckedChange={() => toggleTicketSelection(ticket.id)}
                      />
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-sm">{ticket.id}</p>
                        <p className="text-sm text-muted-foreground">{ticket.merchantName}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 max-w-[300px]">
                          {ticket.description}
                        </p>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <Badge variant="outline" className="text-xs">
                        {issueTypeLabels[ticket.issueType]}
                      </Badge>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {rootCauseLabels[ticket.rootCause]}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <Badge className={cn("text-xs", getPriorityColor(ticket.priority))}>
                        {priorityLabels[ticket.priority]}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {getStatusIcon(ticket.status)}
                        <span className="text-sm hidden xl:inline">
                          {getStatusLabel(ticket.status)}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                      </span>
                    </td>
                    <td className="p-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Assign Agent</DropdownMenuItem>
                          <DropdownMenuItem>Update Status</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">
                            Close Ticket
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredTickets.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No tickets found matching your filters</p>
            </div>
          )}
          
          {filteredTickets.length > 15 && (
            <div className="p-4 text-center border-t border-border">
              <p className="text-sm text-muted-foreground">
                Showing 15 of {filteredTickets.length} tickets
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
