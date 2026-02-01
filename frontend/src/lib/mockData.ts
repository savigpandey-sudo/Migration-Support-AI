// Mock data for the Migration Support Platform

export type TicketPriority = "critical" | "high" | "medium" | "low";
export type TicketStatus = "open" | "in_progress" | "resolved" | "escalated";
export type RootCause = "merchant_setup" | "platform_bug" | "migration_gap" | "documentation";
export type IssueType = "missing_webhook" | "invalid_api_key" | "checkout_js_error" | "api_timeout";
export type MigrationStage = "pre" | "mid" | "post";

export interface Ticket {
  id: string;
  merchantId: string;
  merchantName: string;
  issueType: IssueType;
  migrationStage: MigrationStage;
  errorCode?: string;
  priority: TicketPriority;
  status: TicketStatus;
  rootCause: RootCause;
  createdAt: Date;
  updatedAt: Date;
  description: string;
  assignee?: string;
}

export interface HealthMetric {
  name: string;
  value: number;
  target: number;
  status: "healthy" | "warning" | "error";
  trend: "up" | "down" | "stable";
  trendValue: number;
}

export interface MerchantHealth {
  merchantId: string;
  merchantName: string;
  overallScore: number;
  apiHealth: number;
  webhookHealth: number;
  checkoutHealth: number;
  migrationProgress: number;
  lastActivity: Date;
  issues: number;
}

// Generate mock tickets
export const generateMockTickets = (): Ticket[] => {
  const issueTypes: IssueType[] = ["missing_webhook", "invalid_api_key", "checkout_js_error", "api_timeout"];
  const priorities: TicketPriority[] = ["critical", "high", "medium", "low"];
  const statuses: TicketStatus[] = ["open", "in_progress", "resolved", "escalated"];
  const rootCauses: RootCause[] = ["merchant_setup", "platform_bug", "migration_gap", "documentation"];
  const stages: MigrationStage[] = ["pre", "mid", "post"];

  const merchantNames = [
    "TechGadgets Pro", "Fashion Forward", "Home Essentials", "Sports Universe",
    "Beauty Box", "Pet Paradise", "Book Haven", "Organic Foods", "Kids World", "Auto Parts Plus"
  ];

  const descriptions: Record<IssueType, string[]> = {
    missing_webhook: [
      "Order confirmation webhooks not firing after checkout",
      "Inventory update webhooks missing for bulk updates",
      "Payment notification webhooks not reaching endpoint",
    ],
    invalid_api_key: [
      "API key rejected when syncing products",
      "Authentication failing on order retrieval",
      "Cannot connect to storefront API with provided credentials",
    ],
    checkout_js_error: [
      "Checkout button unresponsive on mobile devices",
      "Payment form not rendering after migration",
      "Cart abandonment due to JS errors on checkout page",
    ],
    api_timeout: [
      "Product catalog API timing out on large stores",
      "Order sync experiencing 30s+ delays",
      "Search API unresponsive during peak hours",
    ],
  };

  const tickets: Ticket[] = [];
  const now = new Date();

  for (let i = 0; i < 50; i++) {
    const issueType = issueTypes[Math.floor(Math.random() * issueTypes.length)];
    const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    
    tickets.push({
      id: `TKT-${String(1000 + i).padStart(5, "0")}`,
      merchantId: `MID-${String(100 + Math.floor(Math.random() * 100)).padStart(4, "0")}`,
      merchantName: merchantNames[Math.floor(Math.random() * merchantNames.length)],
      issueType,
      migrationStage: stages[Math.floor(Math.random() * stages.length)],
      errorCode: Math.random() > 0.3 ? `ERR-${Math.floor(Math.random() * 900 + 100)}` : undefined,
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      rootCause: rootCauses[Math.floor(Math.random() * rootCauses.length)],
      createdAt,
      updatedAt: new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000),
      description: descriptions[issueType][Math.floor(Math.random() * descriptions[issueType].length)],
      assignee: Math.random() > 0.2 ? ["Sarah", "Mike", "Alex", "Jordan"][Math.floor(Math.random() * 4)] : undefined,
    });
  }

  return tickets.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

export const healthMetrics: HealthMetric[] = [
  { name: "API Success Rate", value: 94.5, target: 99, status: "warning", trend: "up", trendValue: 2.3 },
  { name: "Webhook Delivery", value: 87.2, target: 95, status: "warning", trend: "down", trendValue: -3.1 },
  { name: "Checkout Completion", value: 76.8, target: 85, status: "error", trend: "stable", trendValue: 0.2 },
  { name: "Avg Response Time", value: 245, target: 200, status: "warning", trend: "up", trendValue: 15 },
];

export const generateMerchantHealth = (): MerchantHealth[] => {
  const merchantNames = [
    "TechGadgets Pro", "Fashion Forward", "Home Essentials", "Sports Universe",
    "Beauty Box", "Pet Paradise", "Book Haven", "Organic Foods", "Kids World", "Auto Parts Plus"
  ];

  return merchantNames.map((name, i) => ({
    merchantId: `MID-${String(100 + i).padStart(4, "0")}`,
    merchantName: name,
    overallScore: Math.floor(60 + Math.random() * 40),
    apiHealth: Math.floor(70 + Math.random() * 30),
    webhookHealth: Math.floor(50 + Math.random() * 50),
    checkoutHealth: Math.floor(60 + Math.random() * 40),
    migrationProgress: Math.floor(30 + Math.random() * 70),
    lastActivity: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
    issues: Math.floor(Math.random() * 8),
  }));
};

// Ticket analytics data
export const ticketTrends = [
  { date: "Mon", tickets: 45, resolved: 32 },
  { date: "Tue", tickets: 52, resolved: 41 },
  { date: "Wed", tickets: 61, resolved: 48 },
  { date: "Thu", tickets: 48, resolved: 44 },
  { date: "Fri", tickets: 55, resolved: 50 },
  { date: "Sat", tickets: 28, resolved: 25 },
  { date: "Sun", tickets: 22, resolved: 20 },
];

export const rootCauseDistribution = [
  { name: "Merchant Setup", value: 35, color: "hsl(217, 91%, 50%)" },
  { name: "Migration Gap", value: 28, color: "hsl(38, 92%, 50%)" },
  { name: "Platform Bug", value: 22, color: "hsl(0, 84%, 60%)" },
  { name: "Documentation", value: 15, color: "hsl(142, 76%, 36%)" },
];

export const issueTypeDistribution = [
  { name: "Checkout JS Error", value: 32, color: "hsl(0, 84%, 60%)" },
  { name: "Missing Webhook", value: 28, color: "hsl(38, 92%, 50%)" },
  { name: "API Timeout", value: 24, color: "hsl(217, 91%, 50%)" },
  { name: "Invalid API Key", value: 16, color: "hsl(142, 76%, 36%)" },
];

export const priorityLabels: Record<TicketPriority, string> = {
  critical: "P0 - Critical",
  high: "P1 - High",
  medium: "P2 - Medium",
  low: "P3 - Low",
};

export const issueTypeLabels: Record<IssueType, string> = {
  missing_webhook: "Missing Webhook",
  invalid_api_key: "Invalid API Key",
  checkout_js_error: "Checkout JS Error",
  api_timeout: "API Timeout",
};

export const rootCauseLabels: Record<RootCause, string> = {
  merchant_setup: "Merchant Setup",
  platform_bug: "Platform Bug",
  migration_gap: "Migration Gap",
  documentation: "Documentation",
};

export const migrationStageLabels: Record<MigrationStage, string> = {
  pre: "Pre-Migration",
  mid: "Mid-Migration",
  post: "Post-Migration",
};
