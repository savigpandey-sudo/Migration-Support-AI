import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MerchantHealth } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

interface MerchantHealthTableProps {
  merchants: MerchantHealth[];
  className?: string;
}

export function MerchantHealthTable({ merchants, className }: MerchantHealthTableProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { icon: CheckCircle2, class: "bg-success/10 text-success border-success/20" };
    if (score >= 60) return { icon: AlertTriangle, class: "bg-warning/10 text-warning border-warning/20" };
    return { icon: XCircle, class: "bg-destructive/10 text-destructive border-destructive/20" };
  };

  const getProgressColor = (value: number) => {
    if (value >= 80) return "bg-success";
    if (value >= 60) return "bg-warning";
    return "bg-destructive";
  };

  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Merchant Health Overview</CardTitle>
        <p className="text-sm text-muted-foreground">
          Monitor migration progress and system health per merchant
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Merchant</th>
                <th className="text-center py-3 px-2 text-sm font-medium text-muted-foreground">Health</th>
                <th className="text-center py-3 px-2 text-sm font-medium text-muted-foreground hidden sm:table-cell">API</th>
                <th className="text-center py-3 px-2 text-sm font-medium text-muted-foreground hidden md:table-cell">Webhooks</th>
                <th className="text-center py-3 px-2 text-sm font-medium text-muted-foreground hidden lg:table-cell">Checkout</th>
                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Migration</th>
                <th className="text-center py-3 px-2 text-sm font-medium text-muted-foreground">Issues</th>
              </tr>
            </thead>
            <tbody>
              {merchants.slice(0, 6).map((merchant) => {
                const badge = getScoreBadge(merchant.overallScore);
                const Icon = badge.icon;
                
                return (
                  <tr 
                    key={merchant.merchantId}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-3 px-2">
                      <div>
                        <p className="font-medium text-sm">{merchant.merchantName}</p>
                        <p className="text-xs text-muted-foreground">{merchant.merchantId}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant="outline" className={cn("gap-1", badge.class)}>
                        <Icon className="h-3 w-3" />
                        {merchant.overallScore}%
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-center hidden sm:table-cell">
                      <span className={cn("text-sm font-medium", getScoreColor(merchant.apiHealth))}>
                        {merchant.apiHealth}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center hidden md:table-cell">
                      <span className={cn("text-sm font-medium", getScoreColor(merchant.webhookHealth))}>
                        {merchant.webhookHealth}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center hidden lg:table-cell">
                      <span className={cn("text-sm font-medium", getScoreColor(merchant.checkoutHealth))}>
                        {merchant.checkoutHealth}%
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={merchant.migrationProgress} 
                          className="h-2 w-20"
                        />
                        <span className="text-xs text-muted-foreground w-8">
                          {merchant.migrationProgress}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center">
                      {merchant.issues > 0 ? (
                        <Badge variant="destructive" className="min-w-[2rem]">
                          {merchant.issues}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                          0
                        </Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
