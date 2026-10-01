import { Navigate, Route, Routes } from "react-router-dom";
import { DesignSystemPage } from "@/app/pages/DesignSystemPage";
import { Toaster } from "@/shared/components/ui/sonner";

export default function App() {
  return <><Routes><Route path="/dev/design-system" element={<DesignSystemPage />} /><Route path="*" element={<Navigate to="/dev/design-system" replace />} /></Routes><Toaster /></>;
}
