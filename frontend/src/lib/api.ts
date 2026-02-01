// API client for backend integration

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';

export interface Signal {
  id: string;
  type: string;
  severity: string;
  message: string;
  merchant_id: string;
  timestamp: string;
  metadata: Record<string, any>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  async getHealth(): Promise<{ status: string; service: string }> {
    return this.request<{ status: string; service: string }>('/');
  }

  async getSignals(): Promise<Signal[]> {
    return this.request<Signal[]>('/api/signals');
  }

  async createSignal(): Promise<Signal> {
    return this.request<Signal>('/api/signals', {
      method: 'POST',
    });
  }

  async simulateRandomSignal(): Promise<Signal> {
    return this.request<Signal>('/api/simulate/random-signal', {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
