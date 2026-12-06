import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/features/authentication/auth.context";
import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { RemoteDataProvider } from "@/app/providers/remote-data-provider";
import { AdminConfirmationHost } from "@/app/providers/admin-confirmation-host";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RemoteDataProvider>
          <TooltipProvider>
            {children}
            <AdminConfirmationHost />
            <Toaster />
          </TooltipProvider>
        </RemoteDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
