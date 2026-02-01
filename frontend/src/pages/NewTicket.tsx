import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  AlertCircle, 
  Ticket, 
  Zap,
  ArrowLeft,
  Lightbulb
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  issueTypeLabels, 
  migrationStageLabels, 
  priorityLabels,
  type IssueType,
  type MigrationStage,
  type TicketPriority,
  type RootCause
} from "@/lib/mockData";

// Auto-categorization rules
const autoCategorize = (issueType: IssueType, errorCode: string): { 
  priority: TicketPriority; 
  rootCause: RootCause;
  suggestion: string;
} => {
  // Priority based on issue type
  let priority: TicketPriority = "medium";
  let rootCause: RootCause = "merchant_setup";
  let suggestion = "";

  switch (issueType) {
    case "checkout_js_error":
      priority = "critical";
      rootCause = errorCode.includes("500") ? "platform_bug" : "migration_gap";
      suggestion = "Checkout issues directly impact revenue. Check if this affects other merchants.";
      break;
    case "api_timeout":
      priority = "high";
      rootCause = "platform_bug";
      suggestion = "API timeouts may indicate infrastructure issues. Monitor for patterns.";
      break;
    case "missing_webhook":
      priority = "high";
      rootCause = "migration_gap";
      suggestion = "Webhook configuration often needs re-setup after migration.";
      break;
    case "invalid_api_key":
      priority = "medium";
      rootCause = "merchant_setup";
      suggestion = "Guide merchant to regenerate API keys in the new dashboard.";
      break;
  }

  return { priority, rootCause, suggestion };
};

interface FormData {
  merchantId: string;
  merchantName: string;
  issueType: IssueType | "";
  migrationStage: MigrationStage | "";
  errorCode: string;
  description: string;
}

export default function NewTicket() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    merchantId: "",
    merchantName: "",
    issueType: "",
    migrationStage: "",
    errorCode: "",
    description: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Auto-categorization based on selections
  const autoCategory = useMemo(() => {
    if (formData.issueType) {
      return autoCategorize(formData.issueType as IssueType, formData.errorCode);
    }
    return null;
  }, [formData.issueType, formData.errorCode]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.merchantId.trim()) {
      newErrors.merchantId = "Merchant ID is required";
    }

    if (!formData.issueType) {
      newErrors.issueType = "Issue Type is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ merchantId: true, issueType: true, description: true });

    if (validateForm()) {
      setIsSubmitted(true);
      setTimeout(() => {
        navigate("/tickets");
      }, 2000);
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateForm();
  };

  const getInputClassName = (field: string) => {
    const hasError = touched[field] && errors[field];
    return cn(
      "transition-all duration-200",
      hasError
        ? "border-destructive ring-2 ring-destructive/20 focus-visible:ring-destructive/40"
        : "hover:border-primary/50 focus-visible:ring-primary/30"
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-priority-critical text-white";
      case "high": return "bg-priority-high text-white";
      case "medium": return "bg-priority-medium text-white";
      case "low": return "bg-priority-low text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <Card className="border-success/30">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <h2 className="text-2xl font-semibold">Ticket Created Successfully!</h2>
              <p className="text-muted-foreground">
                Your ticket has been submitted and auto-categorized. Redirecting to tickets...
              </p>
              {autoCategory && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Badge className={getPriorityColor(autoCategory.priority)}>
                    {priorityLabels[autoCategory.priority]}
                  </Badge>
                  <Badge variant="outline">
                    {autoCategory.rootCause.replace("_", " ")}
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate("/tickets")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Support Ticket</h1>
          <p className="text-muted-foreground">
            Submit a new ticket with auto-categorization and priority assignment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Ticket className="h-5 w-5 text-primary" />
              Ticket Details
            </CardTitle>
            <CardDescription>
              Fill in the required information. Priority and root cause will be auto-assigned.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="merchantId">
                    Merchant ID <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="merchantId"
                    placeholder="e.g., MID-0123"
                    value={formData.merchantId}
                    onChange={(e) => setFormData({ ...formData, merchantId: e.target.value })}
                    onBlur={() => handleBlur("merchantId")}
                    className={getInputClassName("merchantId")}
                  />
                  {touched.merchantId && errors.merchantId && (
                    <div className="flex items-center gap-1.5 text-destructive text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {errors.merchantId}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="merchantName">Merchant Name</Label>
                  <Input
                    id="merchantName"
                    placeholder="e.g., TechGadgets Pro"
                    value={formData.merchantName}
                    onChange={(e) => setFormData({ ...formData, merchantName: e.target.value })}
                    className="hover:border-primary/50 focus-visible:ring-primary/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>
                    Issue Type <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.issueType}
                    onValueChange={(value) => {
                      setFormData({ ...formData, issueType: value as IssueType });
                      setTouched((prev) => ({ ...prev, issueType: true }));
                    }}
                  >
                    <SelectTrigger className={getInputClassName("issueType")}>
                      <SelectValue placeholder="Select issue type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(issueTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {touched.issueType && errors.issueType && (
                    <div className="flex items-center gap-1.5 text-destructive text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {errors.issueType}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Migration Stage</Label>
                  <Select
                    value={formData.migrationStage}
                    onValueChange={(value) => setFormData({ ...formData, migrationStage: value as MigrationStage })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(migrationStageLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="errorCode">Error Code</Label>
                <Input
                  id="errorCode"
                  placeholder="e.g., ERR-500, TIMEOUT-001"
                  value={formData.errorCode}
                  onChange={(e) => setFormData({ ...formData, errorCode: e.target.value })}
                  className="hover:border-primary/50 focus-visible:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe the issue in detail. Include steps to reproduce, expected vs actual behavior..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  onBlur={() => handleBlur("description")}
                  className={cn(getInputClassName("description"), "min-h-[120px]")}
                />
                {touched.description && errors.description && (
                  <div className="flex items-center gap-1.5 text-destructive text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.description}
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full h-11">
                Create Ticket
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Auto-Categorization Panel */}
        <div className="space-y-4">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Auto-Categorization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {autoCategory ? (
                <>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Priority</p>
                    <Badge className={getPriorityColor(autoCategory.priority)}>
                      {priorityLabels[autoCategory.priority]}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Root Cause</p>
                    <Badge variant="outline">
                      {autoCategory.rootCause.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Select an issue type to see auto-categorization
                </p>
              )}
            </CardContent>
          </Card>

          {autoCategory?.suggestion && (
            <Card className="border-warning/20 bg-warning/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-warning" />
                  Suggestion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {autoCategory.suggestion}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
