import {
  useEffect,
} from "react";

import {
  APP_NAME,
} from "@/shared/constants";

/**
 * Applique un titre homogène et restaure le titre précédent au démontage.
 */
export function useDocumentTitle(
  title?: string,
): void {
  useEffect(() => {
    const previousTitle = document.title;

    document.title = title
      ? `${title} | ${APP_NAME}`
      : APP_NAME;

    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
