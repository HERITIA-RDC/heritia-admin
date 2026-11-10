import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/features/authentication/auth.context";
import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { RemoteDataProvider } from "@/app/providers/remote-data-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RemoteDataProvider>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </RemoteDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
