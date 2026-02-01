from flask import Flask, jsonify, request
from flask_cors import CORS
from dataclasses import dataclass, field
from typing import List, Dict, Any
from datetime import datetime
import uuid
import random
import threading
import time
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# ================== DATA MODELS ================== #

@dataclass
class Signal:
    id: str
    type: str
    severity: str
    message: str
    merchant_id: str
    timestamp: datetime
    metadata: Dict[str, Any] = field(default_factory=dict)

# In-memory DB
signals_db: List[Signal] = []

# ================== MOCK SIGNAL GENERATOR ================== #

def generate_random_signal() -> Signal:
    types = ["support_ticket", "api_failure", "migration_error", "config_mismatch", "performance_degradation"]
    severities = ["low", "medium", "high", "critical"]

    return Signal(
        id=str(uuid.uuid4()),
        type=random.choice(types),
        severity=random.choice(severities),
        message="This is a random generated signal",
        merchant_id=f"MERCH_{random.randint(100, 999)}",
        timestamp=datetime.now(),
        metadata={"info": "demo"}
    )

# ================== BACKGROUND AGENT LOOP ================== #

def agent_loop():
    while True:
        time.sleep(5)  # every 5 seconds
        if signals_db:
            print(f"[AGENT] Observing {len(signals_db)} signals...")
            # For simplicity, just print latest signal
            latest = signals_db[-1]
            print(f"[AGENT] Latest signal: {latest.type} - {latest.message}")

# Start agent loop in a thread
threading.Thread(target=agent_loop, daemon=True).start()

# ================== ROUTES ================== #

@app.route("/")
def root():
    return jsonify({"status": "healthy", "service": "Neural Support Layer API"})

@app.route("/api/signals", methods=["GET"])
def get_signals():
    return jsonify([s.__dict__ for s in signals_db])

@app.route("/api/signals", methods=["POST"])
def create_signal():
    sig = generate_random_signal()
    signals_db.append(sig)
    return jsonify(sig.__dict__), 201

@app.route("/api/simulate/random-signal", methods=["POST"])
def simulate_random_signal():
    sig = generate_random_signal()
    signals_db.append(sig)
    return jsonify(sig.__dict__), 201

# ================== MAIN ================== #

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000, debug=True)
