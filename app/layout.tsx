"use client";
import { WagmiProvider, createConfig, http } from "wagmi";
import { localhost } from "viem/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../styles/globals.css";
import "../utils/polyfills"; // Importar el polyfill

const config = createConfig({
  chains: [localhost],
  transports: {
    [localhost.id]: http("http://localhost:8545"),
  },
});

const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}