"""
Neural Support Layer - Backend API
Complete FastAPI backend for Agentic AI Self-Healing Support System

This is a production-ready backend that handles:
- Signal/ticket ingestion
- Claude AI integration for reasoning
- Agent loop execution (Observe-Reason-Decide-Act)
- Hypothesis generation and tracking
- Action approval workflow
- Real-time updates via polling
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from enum import Enum
import asyncio
import httpx
import uuid
import random
from collections import defaultdict
from contextlib import asynccontextmanager


# ============================================================================
# CONFIGURATION
# ============================================================================

CLAUDE_API_URL = "https://api.anthropic.com/v1/messages"
CLAUDE_MODEL = "claude-sonnet-4-20250514"

# In production, use environment variables
# ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
# For hackathon/demo, API key will be handled by Claude.ai artifacts

# ============================================================================
# ENUMS
# ============================================================================

class SignalType(str, Enum):
    SUPPORT_TICKET = "support_ticket"
    API_FAILURE = "api_failure"
    WEBHOOK_FAILURE = "webhook_failure"
    MIGRATION_ERROR = "migration_error"
    CONFIG_MISMATCH = "config_mismatch"
    PERFORMANCE_DEGRADATION = "performance_degradation"

class SeverityLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class RootCause(str, Enum):
    MIGRATION_ISSUE = "migration_issue"
    PLATFORM_BUG = "platform_bug"
    MERCHANT_CONFIG = "merchant_config"
    DOCUMENTATION_GAP = "documentation_gap"
    SYSTEM_OVERLOAD = "system_overload"

class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ActionStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    EXECUTED = "executed"
    FAILED = "failed"

class HypothesisStatus(str, Enum):
    ACTIVE = "active"
    RESOLVED = "resolved"
    REJECTED = "rejected"

# ============================================================================
# DATA MODELS
# ============================================================================

class Signal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: SignalType
    severity: SeverityLevel
    message: str
    merchant_id: str
    timestamp: datetime = Field(default_factory=datetime.now)
    metadata: Dict[str, Any] = Field(default_factory=dict)

class AIAnalysis(BaseModel):
    root_cause: RootCause
    confidence: float = Field(ge=0.0, le=1.0)
    reasoning: str
    suggested_action: str
    risk_level: RiskLevel
    requires_human_approval: bool
    affected_merchants: List[str] = Field(default_factory=list)

class Action(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    hypothesis_id: str
    description: str
    action_type: str
    risk_level: RiskLevel
    status: ActionStatus = ActionStatus.PENDING
    created_at: datetime = Field(default_factory=datetime.now)
    approved_at: Optional[datetime] = None
    executed_at: Optional[datetime] = None
    impact: Optional[str] = None

class Hypothesis(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    title: str
    root_cause: RootCause
    confidence: float
    reasoning: str
    affected_merchants: List[str]
    signal_count: int
    status: HypothesisStatus = HypothesisStatus.ACTIVE
    actions: List[Action] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    resolved_at: Optional[datetime] = None

class Decision(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=datetime.now)
    signal: Signal
    analysis: AIAnalysis
    action: str
    status: str

class Stats(BaseModel):
    tickets_processed: int = 0
    issues_resolved: int = 0
    avg_confidence: float = 0.0
    escalations: int = 0
    active_hypotheses: int = 0
    auto_executed: int = 0

# ============================================================================
# IN-MEMORY DATA STORE (Replace with DB in production)
# ============================================================================

class DataStore:
    def __init__(self):
        self.signals: List[Signal] = []
        self.hypotheses: Dict[str, Hypothesis] = {}
        self.decisions: List[Decision] = []
        self.actions: Dict[str, Action] = {}
        self.stats = Stats()
        self.conversation_history: List[Dict] = []
        self.signal_patterns: Dict[str, List[Signal]] = defaultdict(list)
        
    def add_signal(self, signal: Signal):
        self.signals.append(signal)
        # Group by merchant for pattern detection
        self.signal_patterns[signal.merchant_id].append(signal)
        
    def add_hypothesis(self, hypothesis: Hypothesis):
        self.hypotheses[hypothesis.id] = hypothesis
        
    def add_decision(self, decision: Decision):
        self.decisions.append(decision)
        
    def add_action(self, action: Action):
        self.actions[action.id] = action
        
    def get_recent_signals(self, limit: int = 50) -> List[Signal]:
        return sorted(self.signals, key=lambda x: x.timestamp, reverse=True)[:limit]
    
    def get_active_hypotheses(self) -> List[Hypothesis]:
        return [h for h in self.hypotheses.values() if h.status == HypothesisStatus.ACTIVE]
    
    def detect_pattern(self) -> Optional[Dict]:
        """Detect if multiple signals share common characteristics"""
        # Look for webhook failures in last 5 minutes
        recent_time = datetime.now() - timedelta(minutes=5)
        recent_signals = [s for s in self.signals if s.timestamp > recent_time]
        
        if len(recent_signals) < 3:
            return None
            
        # Group by type
        type_counts = defaultdict(int)
        for signal in recent_signals:
            type_counts[signal.type] += 1
            
        # Check for webhook crisis (multiple webhook failures)
        if type_counts.get(SignalType.WEBHOOK_FAILURE, 0) >= 3:
            webhook_signals = [s for s in recent_signals if s.type == SignalType.WEBHOOK_FAILURE]
            return {
                "pattern_type": "webhook_crisis",
                "signal_count": len(webhook_signals),
                "signals": webhook_signals,
                "affected_merchants": list(set([s.merchant_id for s in webhook_signals]))
            }
            
        return None

# Initialize data store
db = DataStore()

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[STARTUP] Neural Support Layer API starting...")
    print("[STARTUP] Agent loop will run in background")

    task = asyncio.create_task(run_agent_loop())

    yield  # 👈 app runs here

    print("[SHUTDOWN] Stopping agent loop...")
    task.cancel()


# ============================================================================
# FASTAPI APP
# ============================================================================

app = FastAPI(
    title="Neural Support Layer API",
    description="Agentic AI Self-Healing Support System",
    version="1.0.0",
    lifespan=lifespan
)


# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# CLAUDE AI INTEGRATION
# ============================================================================

async def analyze_with_claude(signals: List[Signal], pattern: Optional[Dict] = None) -> AIAnalysis:
    """
    Call Claude AI to analyze signals and generate insights
    """
    
    # Prepare context
    if pattern:
        context = f"""Pattern Detected: {pattern['pattern_type']}
Signal Count: {pattern['signal_count']}
Affected Merchants: {', '.join(pattern['affected_merchants'])}

Signals:
"""
        for signal in pattern['signals']:
            context += f"- {signal.type}: {signal.message} (Merchant: {signal.merchant_id})\n"
    else:
        context = f"Signal: {signals[0].type}\nMessage: {signals[0].message}\nMerchant: {signals[0].merchant_id}"
    
    # Build prompt
    prompt = f"""You are a self-healing support agent for an e-commerce platform undergoing headless migration.

{context}

Analyze this situation and provide a JSON response with:
{{
  "root_cause": "migration_issue|platform_bug|merchant_config|documentation_gap|system_overload",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation of what's happening and why",
  "suggested_action": "specific action to take",
  "risk_level": "low|medium|high|critical",
  "requires_human_approval": true|false,
  "affected_merchants": ["merchant_id1", "merchant_id2"]
}}

Consider:
- If this affects multiple merchants, it's likely a platform/migration issue
- Webhook failures during migration often indicate API version mismatches
- High confidence (>0.85) + low risk = auto-execute
- Critical risk always requires human approval
- Provide actionable, specific recommendations"""

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                CLAUDE_API_URL,
                headers={
                    "Content-Type": "application/json",
                    # Note: In Claude artifacts, API key is handled automatically
                    # In production: "x-api-key": ANTHROPIC_API_KEY
                },
                json={
                    "model": CLAUDE_MODEL,
                    "max_tokens": 1000,
                    "messages": [
                        *db.conversation_history[-10:],  # Last 5 exchanges
                        {"role": "user", "content": prompt}
                    ]
                }
            )
            
            if response.status_code != 200:
                # Fallback analysis if Claude API fails
                return AIAnalysis(
                    root_cause=RootCause.PLATFORM_BUG,
                    confidence=0.6,
                    reasoning="API call failed, using fallback analysis",
                    suggested_action="Manual investigation required",
                    risk_level=RiskLevel.HIGH,
                    requires_human_approval=True,
                    affected_merchants=[s.merchant_id for s in signals]
                )
            
            data = response.json()
            ai_response = data['content'][0]['text']
            
            # Store in conversation history
            db.conversation_history.append({"role": "user", "content": prompt})
            db.conversation_history.append({"role": "assistant", "content": ai_response})
            
            # Parse JSON response
            import json
            cleaned = ai_response.replace('```json', '').replace('```', '').strip()
            analysis_data = json.loads(cleaned)
            
            return AIAnalysis(**analysis_data)
            
    except Exception as e:
        print(f"Claude API Error: {e}")
        # Fallback analysis
        return AIAnalysis(
            root_cause=RootCause.PLATFORM_BUG,
            confidence=0.5,
            reasoning=f"Error in AI analysis: {str(e)}. Requires manual review.",
            suggested_action="Escalate to engineering team for investigation",
            risk_level=RiskLevel.HIGH,
            requires_human_approval=True,
            affected_merchants=[s.merchant_id for s in signals]
        )

# ============================================================================
# AGENT LOOP
# ============================================================================

async def agent_observe():
    """OBSERVE: Check for patterns in recent signals"""
    pattern = db.detect_pattern()
    return pattern

async def agent_reason(pattern: Dict) -> AIAnalysis:
    """REASON: Use Claude to analyze the pattern"""
    analysis = await analyze_with_claude(pattern['signals'], pattern)
    return analysis

async def agent_decide(analysis: AIAnalysis, pattern: Dict) -> Hypothesis:
    """DECIDE: Create hypothesis and proposed actions"""
    
    hypothesis = Hypothesis(
        title=f"{pattern['pattern_type'].replace('_', ' ').title()} - {len(pattern['signals'])} incidents",
        root_cause=analysis.root_cause,
        confidence=analysis.confidence,
        reasoning=analysis.reasoning,
        affected_merchants=analysis.affected_merchants,
        signal_count=len(pattern['signals'])
    )
    
    # Generate actions based on analysis
    actions = []
    
    # Action 1: Immediate mitigation
    if analysis.risk_level in [RiskLevel.CRITICAL, RiskLevel.HIGH]:
        actions.append(Action(
            hypothesis_id=hypothesis.id,
            description=f"Emergency: {analysis.suggested_action}",
            action_type="immediate_mitigation",
            risk_level=analysis.risk_level,
            status=ActionStatus.PENDING if analysis.requires_human_approval else ActionStatus.APPROVED
        ))
    
    # Action 2: Communication
    actions.append(Action(
        hypothesis_id=hypothesis.id,
        description=f"Notify affected merchants ({len(analysis.affected_merchants)} merchants) about the issue and ETA for resolution",
        action_type="merchant_communication",
        risk_level=RiskLevel.LOW,
        status=ActionStatus.APPROVED  # Auto-approve communication
    ))
    
    # Action 3: Engineering escalation
    if analysis.root_cause in [RootCause.PLATFORM_BUG, RootCause.MIGRATION_ISSUE]:
        actions.append(Action(
            hypothesis_id=hypothesis.id,
            description=f"Create P0 ticket for engineering: {analysis.root_cause.value}",
            action_type="engineering_escalation",
            risk_level=RiskLevel.MEDIUM,
            status=ActionStatus.APPROVED
        ))
    
    # Action 4: Documentation update
    if analysis.root_cause == RootCause.DOCUMENTATION_GAP:
        actions.append(Action(
            hypothesis_id=hypothesis.id,
            description="Update migration documentation with new troubleshooting steps",
            action_type="documentation_update",
            risk_level=RiskLevel.LOW,
            status=ActionStatus.APPROVED
        ))
    
    hypothesis.actions = actions
    
    # Store actions
    for action in actions:
        db.add_action(action)
    
    return hypothesis

async def agent_act(hypothesis: Hypothesis):
    """ACT: Execute approved actions"""
    
    executed_count = 0
    
    for action in hypothesis.actions:
        if action.status == ActionStatus.APPROVED:
            # Simulate action execution
            await asyncio.sleep(0.5)  # Simulate API call
            
            action.status = ActionStatus.EXECUTED
            action.executed_at = datetime.now()
            action.impact = f"Successfully executed: {action.description}"
            
            executed_count += 1
            db.stats.auto_executed += 1
    
    # If all critical actions executed, resolve hypothesis
    critical_actions = [a for a in hypothesis.actions if a.risk_level in [RiskLevel.CRITICAL, RiskLevel.HIGH]]
    if all(a.status == ActionStatus.EXECUTED for a in critical_actions):
        hypothesis.status = HypothesisStatus.RESOLVED
        hypothesis.resolved_at = datetime.now()
        db.stats.issues_resolved += 1
    
    return executed_count

async def run_agent_loop():
    """Main agent loop execution"""
    
    while True:
        try:
            # OBSERVE
            pattern = await agent_observe()
            
            if pattern:
                print(f"[AGENT] Pattern detected: {pattern['pattern_type']}")
                
                # REASON
                analysis = await agent_reason(pattern)
                print(f"[AGENT] Analysis complete - Confidence: {analysis.confidence}")
                
                # DECIDE
                hypothesis = await agent_decide(analysis, pattern)
                db.add_hypothesis(hypothesis)
                db.stats.active_hypotheses = len(db.get_active_hypotheses())
                print(f"[AGENT] Hypothesis created: {hypothesis.id}")
                
                # ACT (only on auto-approved actions)
                executed = await agent_act(hypothesis)
                print(f"[AGENT] Actions executed: {executed}")
                
                # Update stats
                db.stats.tickets_processed += len(pattern['signals'])
                if analysis.requires_human_approval:
                    db.stats.escalations += 1
                
                # Calculate avg confidence
                total_confidence = sum(h.confidence for h in db.hypotheses.values())
                db.stats.avg_confidence = total_confidence / len(db.hypotheses) if db.hypotheses else 0
        
        except Exception as e:
            print(f"[AGENT ERROR] {e}")
        
        # Wait before next loop iteration
        await asyncio.sleep(2)

# ============================================================================
# MOCK DATA GENERATORS
# ============================================================================

def generate_webhook_crisis_signals(count: int = 40) -> List[Signal]:
    """Generate multiple webhook failure signals"""
    signals = []
    
    webhook_errors = [
        "Webhook endpoint returning 500 errors",
        "Order webhook timeout after 30s",
        "Payment webhook authentication failed",
        "Webhook signature validation error",
        "Webhook delivery failed - connection refused"
    ]
    
    for i in range(count):
        signal = Signal(
            type=SignalType.WEBHOOK_FAILURE,
            severity=random.choice([SeverityLevel.HIGH, SeverityLevel.CRITICAL]),
            message=random.choice(webhook_errors),
            merchant_id=f"MERCH_{random.randint(100, 999)}",
            metadata={
                "endpoint": random.choice(["/webhooks/orders", "/webhooks/payments", "/webhooks/inventory"]),
                "error_code": random.choice(["500", "503", "401", "timeout"]),
                "retry_count": random.randint(1, 5)
            }
        )
        signals.append(signal)
    
    return signals

def generate_random_signal() -> Signal:
    """Generate a single random signal"""
    
    signal_templates = [
        {
            "type": SignalType.SUPPORT_TICKET,
            "severity": SeverityLevel.HIGH,
            "message": "Merchant reports checkout failing after migration",
            "metadata": {"error_code": "CHECKOUT_FAILED", "attempts": 3}
        },
        {
            "type": SignalType.API_FAILURE,
            "severity": SeverityLevel.CRITICAL,
            "message": "Storefront API rate limit exceeded",
            "metadata": {"endpoint": "/api/products", "rate_limit": 1000}
        },
        {
            "type": SignalType.MIGRATION_ERROR,
            "severity": SeverityLevel.MEDIUM,
            "message": "Product sync incomplete for merchant catalog",
            "metadata": {"stage": "product_migration", "progress": 67}
        },
        {
            "type": SignalType.CONFIG_MISMATCH,
            "severity": SeverityLevel.HIGH,
            "message": "API credentials misconfigured in headless setup",
            "metadata": {"config_key": "storefront_api_token", "issue": "invalid_scope"}
        },
        {
            "type": SignalType.PERFORMANCE_DEGRADATION,
            "severity": SeverityLevel.MEDIUM,
            "message": "Cart load time increased by 300% post-migration",
            "metadata": {"avg_load_time": "4.2s", "baseline": "1.1s"}
        }
    ]
    
    template = random.choice(signal_templates)
    
    return Signal(
        type=template["type"],
        severity=template["severity"],
        message=template["message"],
        merchant_id=f"MERCH_{random.randint(100, 999)}",
        metadata=template["metadata"]
    )

# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Neural Support Layer API",
        "version": "1.0.0"
    }

@app.get("/api/stats", response_model=Stats)
async def get_stats():
    """Get current system statistics"""
    return db.stats

@app.get("/api/signals", response_model=List[Signal])
async def get_signals(limit: int = 50):
    """Get recent signals"""
    return db.get_recent_signals(limit)

@app.get("/api/hypotheses", response_model=List[Hypothesis])
async def get_hypotheses():
    """Get all active hypotheses"""
    return db.get_active_hypotheses()

@app.get("/api/decisions", response_model=List[Decision])
async def get_decisions(limit: int = 10):
    """Get recent decisions"""
    return sorted(db.decisions, key=lambda x: x.timestamp, reverse=True)[:limit]

@app.post("/api/signals", response_model=Signal)
async def create_signal(signal: Signal):
    """Create a new signal (for external integrations)"""
    db.add_signal(signal)
    return signal

@app.post("/api/simulate/webhook-crisis")
async def simulate_webhook_crisis(background_tasks: BackgroundTasks):
    """
    Simulate a webhook crisis - generates 40 webhook failure signals
    This triggers the agent loop to detect pattern and create hypothesis
    """
    
    # Generate signals
    signals = generate_webhook_crisis_signals(40)
    
    # Add to database with slight delay to simulate real-time arrival
    for signal in signals:
        db.add_signal(signal)
        await asyncio.sleep(0.05)  # 50ms between signals
    
    return {
        "message": "Webhook crisis simulated",
        "signal_count": len(signals),
        "affected_merchants": len(set([s.merchant_id for s in signals]))
    }

@app.post("/api/simulate/random-signal")
async def simulate_random_signal():
    """Generate a random signal for testing"""
    signal = generate_random_signal()
    db.add_signal(signal)
    return signal

@app.post("/api/actions/{action_id}/approve")
async def approve_action(action_id: str):
    """Approve a pending action"""
    
    action = db.actions.get(action_id)
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    
    if action.status != ActionStatus.PENDING:
        raise HTTPException(status_code=400, detail="Action is not pending")
    
    action.status = ActionStatus.APPROVED
    action.approved_at = datetime.now()
    
    # Execute the action
    await asyncio.sleep(1)  # Simulate execution
    action.status = ActionStatus.EXECUTED
    action.executed_at = datetime.now()
    action.impact = f"Successfully executed: {action.description}"
    
    db.stats.auto_executed += 1
    
    # Check if hypothesis should be resolved
    hypothesis = db.hypotheses.get(action.hypothesis_id)
    if hypothesis:
        critical_actions = [a for a in hypothesis.actions if a.risk_level in [RiskLevel.CRITICAL, RiskLevel.HIGH]]
        if all(db.actions[a.id].status == ActionStatus.EXECUTED for a in critical_actions):
            hypothesis.status = HypothesisStatus.RESOLVED
            hypothesis.resolved_at = datetime.now()
            db.stats.issues_resolved += 1
            db.stats.active_hypotheses = len(db.get_active_hypotheses())
    
    return {
        "message": "Action approved and executed",
        "action": action
    }

@app.post("/api/actions/{action_id}/reject")
async def reject_action(action_id: str):
    """Reject a pending action"""
    
    action = db.actions.get(action_id)
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    
    action.status = ActionStatus.REJECTED
    
    return {
        "message": "Action rejected",
        "action": action
    }

@app.post("/api/hypotheses/{hypothesis_id}/resolve")
async def resolve_hypothesis(hypothesis_id: str):
    """Manually resolve a hypothesis"""
    
    hypothesis = db.hypotheses.get(hypothesis_id)
    if not hypothesis:
        raise HTTPException(status_code=404, detail="Hypothesis not found")
    
    hypothesis.status = HypothesisStatus.RESOLVED
    hypothesis.resolved_at = datetime.now()
    db.stats.issues_resolved += 1
    db.stats.active_hypotheses = len(db.get_active_hypotheses())
    
    return {
        "message": "Hypothesis resolved",
        "hypothesis": hypothesis
    }

# ============================================================================
# STARTUP EVENT
# ============================================================================



# ============================================================================
# MAIN
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
