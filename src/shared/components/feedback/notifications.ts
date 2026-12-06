import { toast } from "sonner";
import { notificationSoundService } from "@/services/notifications/notification-sound.service";

export const notifySuccess = (message: string, description?: string) => {
  notificationSoundService.playAction();
  return toast.success(message, { description });
};
export const notifyError = (message: string, description?: string) => {
  if (description === "Action annulée.") return;
  toast.error(message, { description });
};
export const notifyWarning = (message: string, description?: string) => toast.warning(message, { description });
export const notifyInfo = (message: string, description?: string) => toast.info(message, { description });
