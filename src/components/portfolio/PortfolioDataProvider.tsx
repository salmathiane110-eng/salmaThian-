import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, type ReactNode } from "react";

import { getPortfolioContent, type PortfolioData } from "@/lib/portfolio-data";
import { getSupabaseClient } from "@/lib/supabase";

const PortfolioDataContext = createContext<PortfolioData | null>(null);

const realtimeTables = [
  "site_settings",
  "navigation_items",
  "skills",
  "tools",
  "projects",
  "experiences",
  "certifications",
] as const;

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["portfolio-content"],
    queryFn: () => getPortfolioContent(),
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    const client = getSupabaseClient(false);
    const channel = client.channel("portfolio-public-sync");

    realtimeTables.forEach((table) => {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => void queryClient.invalidateQueries({ queryKey: ["portfolio-content"] }),
      );
    });

    channel.subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, [queryClient]);

  if (query.isPending) {
    return (
      <div className="portfolio-data-state" role="status">
        Chargement du portfolio…
      </div>
    );
  }

  if (query.error || !query.data) {
    return (
      <div className="portfolio-data-state portfolio-data-error" role="alert">
        Le portfolio n’a pas pu être chargé depuis Supabase.
      </div>
    );
  }

  return (
    <PortfolioDataContext.Provider value={query.data}>{children}</PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const data = useContext(PortfolioDataContext);
  if (!data) {
    throw new Error("usePortfolioData doit être utilisé dans PortfolioDataProvider.");
  }
  return data;
}
