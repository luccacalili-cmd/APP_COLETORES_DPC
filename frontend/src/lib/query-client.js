import { QueryClient } from '@tanstack/react-query';

export const queryClientInstance = new QueryClient({
    defaultOptions: {
        queries: {
            // A mágica acontece aqui: os dados ficam na memória RAM por 5 minutos!
            staleTime: 1000 * 60 * 5, 
            gcTime: 1000 * 60 * 10,
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});