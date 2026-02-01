import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, type Signal } from '@/lib/api';

// Query key factory
export const signalKeys = {
  all: ['signals'] as const,
  lists: () => [...signalKeys.all, 'list'] as const,
  list: (filters: string) => [...signalKeys.lists(), { filters }] as const,
  details: () => [...signalKeys.all, 'detail'] as const,
  detail: (id: string) => [...signalKeys.details(), id] as const,
};

// Hook to fetch all signals
export function useSignals() {
  return useQuery({
    queryKey: signalKeys.lists(),
    queryFn: () => apiClient.getSignals(),
    refetchInterval: 5000, // Refetch every 5 seconds
  });
}

// Hook to create a new signal
export function useCreateSignal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.createSignal(),
    onSuccess: () => {
      // Invalidate and refetch signals
      queryClient.invalidateQueries({ queryKey: signalKeys.lists() });
    },
  });
}

// Hook to simulate a random signal
export function useSimulateSignal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.simulateRandomSignal(),
    onSuccess: () => {
      // Invalidate and refetch signals
      queryClient.invalidateQueries({ queryKey: signalKeys.lists() });
    },
  });
}

// Hook to check API health
export function useApiHealth() {
  return useQuery({
    queryKey: ['api', 'health'],
    queryFn: () => apiClient.getHealth(),
    refetchInterval: 30000, // Check health every 30 seconds
  });
}
