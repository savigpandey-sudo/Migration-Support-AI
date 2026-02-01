import { useMemo } from "react";
import { HealthScoreCard } from "@/components/dashboard/HealthScoreCard";
import { TicketOverview } from "@/components/dashboard/TicketOverview";
import { MerchantHealthTable } from "@/components/dashboard/MerchantHealthTable";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { AlertsBanner } from "@/components/dashboard/AlertsBanner";
import { Badge } from "@/components/ui/badge";
import { 
  generateMockTickets, 
  generateMerchantHealth, 
  healthMetrics 
} from "@/lib/mockData";
import { useApiHealth } from "@/hooks/useSignals";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function Dashboard() {
  const tickets = useMemo(() => generateMockTickets(), []);
  const merchants = useMemo(() => generateMerchantHealth(), []);
  const { data: health, isLoading: healthLoading, isError: healthError } = useApiHealth();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Migration Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor merchant health, track tickets, and manage the migration process
          </p>
        </div>
        <div className="flex items-center gap-2">
          {healthLoading ? (
            <Badge variant="outline" className="gap-2">
              <Loader2 className="h-3 w-3 animate-spin" />
              Connecting...
            </Badge>
          ) : healthError ? (
            <Badge variant="destructive" className="gap-2">
              <XCircle className="h-3 w-3" />
              Backend Offline
            </Badge>
          ) : health ? (
            <Badge variant="default" className="gap-2 bg-green-500 hover:bg-green-600">
              <CheckCircle2 className="h-3 w-3" />
              Backend Connected
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Alerts Banner */}
      <AlertsBanner />

      {/* Health Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {healthMetrics.map((metric) => (
          <HealthScoreCard
            key={metric.name}
            title={metric.name}
            score={metric.value}
            target={metric.target}
            status={metric.status}
            trend={metric.trend}
            trendValue={metric.trendValue}
            suffix={metric.name === "Avg Response Time" ? "ms" : "%"}
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Overview - 2 columns */}
        <TicketOverview tickets={tickets} className="lg:col-span-2" />
        
        {/* Quick Actions - 1 column */}
        <QuickActions />
      </div>

      {/* Merchant Health Table */}
      <MerchantHealthTable merchants={merchants} />
    </div>
  );
}
