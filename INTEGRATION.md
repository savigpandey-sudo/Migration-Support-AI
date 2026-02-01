# Backend-Frontend Integration Guide

This guide explains how the backend and frontend are integrated in this project.

## Architecture

- **Backend**: Flask API running on port `10000`
- **Frontend**: React + Vite application running on port `8080`

## Setup Instructions

### 1. Backend Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Start the backend server:
```bash
python app.py
```

The backend will start on `http://localhost:10000`

### 2. Frontend Setup

1. Install dependencies:
```bash
cd frontend
bun install
# or
npm install
```

2. Configure API URL (optional):
   - Create a `.env.local` file in the `frontend` directory
   - Add: `VITE_API_URL=http://localhost:10000`
   - If not set, it defaults to `http://localhost:10000`

3. Start the frontend dev server:
```bash
bun dev
# or
npm run dev
```

The frontend will start on `http://localhost:8080`

## API Integration

### API Client

The frontend uses a centralized API client located at `frontend/src/lib/api.ts`:

- **Base URL**: Configurable via `VITE_API_URL` environment variable
- **Endpoints**:
  - `GET /` - Health check
  - `GET /api/signals` - Get all signals
  - `POST /api/signals` - Create a new signal
  - `POST /api/simulate/random-signal` - Generate a test signal

### React Hooks

Custom hooks are available in `frontend/src/hooks/useSignals.ts`:

- `useSignals()` - Fetch all signals (auto-refreshes every 5 seconds)
- `useCreateSignal()` - Create a new signal
- `useSimulateSignal()` - Generate a test signal
- `useApiHealth()` - Check backend connection status

### Example Usage

```tsx
import { useSignals, useSimulateSignal } from '@/hooks/useSignals';

function MyComponent() {
  const { data: signals, isLoading, error } = useSignals();
  const simulateSignal = useSimulateSignal();

  const handleTest = () => {
    simulateSignal.mutate();
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {signals?.map(signal => (
        <div key={signal.id}>{signal.message}</div>
      ))}
      <button onClick={handleTest}>Generate Test Signal</button>
    </div>
  );
}
```

## Components Using API

### AlertsBanner

The `AlertsBanner` component (`frontend/src/components/dashboard/AlertsBanner.tsx`) now:
- Fetches real-time signals from the backend
- Displays alerts based on signal severity
- Shows loading and error states
- Includes a button to generate test signals

### QuickActions

The `QuickActions` component includes:
- "Test Signal" button to generate test signals via API
- "Sync Status" button to manually refresh data

### Dashboard

The Dashboard page shows:
- Backend connection status badge
- Real-time alerts from the backend
- All other components continue to use mock data (can be updated later)

## CORS Configuration

The backend has CORS enabled to allow requests from the frontend:

```python
from flask_cors import CORS
CORS(app)  # Enable CORS for all routes
```

## Data Flow

1. Frontend components use React Query hooks (`useSignals`, etc.)
2. Hooks call the API client (`apiClient`)
3. API client makes HTTP requests to Flask backend
4. Backend processes requests and returns JSON responses
5. React Query caches and manages the data
6. Components automatically re-render when data updates

## Troubleshooting

### Backend not connecting

1. Check if backend is running: `curl http://localhost:10000`
2. Verify CORS is enabled in `backend/app.py`
3. Check browser console for CORS errors
4. Verify `VITE_API_URL` matches backend port

### Signals not updating

1. Check browser Network tab for API requests
2. Verify backend is generating signals
3. Check React Query DevTools for query status
4. Signals auto-refresh every 5 seconds

### Environment Variables

If you need to change the API URL:
- Development: Create `frontend/.env.local` with `VITE_API_URL=your-url`
- Production: Set environment variable before build

## Next Steps

To fully integrate:
1. Update other components (Tickets, Analytics) to use API data
2. Add more backend endpoints as needed
3. Implement authentication if required
4. Add error handling and retry logic
5. Set up production environment variables
