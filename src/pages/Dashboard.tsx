import { useMemo } from "react";
import { HealthScoreCard } from "@/components/dashboard/HealthScoreCard";
import { TicketOverview } from "@/components/dashboard/TicketOverview";
import { MerchantHealthTable } from "@/components/dashboard/MerchantHealthTable";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { AlertsBanner } from "@/components/dashboard/AlertsBanner";
import { 
  generateMockTickets, 
  generateMerchantHealth, 
  healthMetrics 
} from "@/lib/mockData";

export default function Dashboard() {
  const tickets = useMemo(() => generateMockTickets(), []);
  const merchants = useMemo(() => generateMerchantHealth(), []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Migration Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Monitor merchant health, track tickets, and manage the migration process
        </p>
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
