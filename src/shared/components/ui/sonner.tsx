import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
export function Toaster(props: ToasterProps) { return <Sonner position="top-right" richColors icons={{ success: <CircleCheck className="size-4" />, error: <CircleX className="size-4" />, warning: <TriangleAlert className="size-4" />, info: <Info className="size-4" />, loading: <LoaderCircle className="size-4 animate-spin" /> }} toastOptions={{ style: { borderRadius: "12px", fontFamily: "Geist Variable" } }} {...props} />; }
