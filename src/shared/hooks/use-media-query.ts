import {
  useCallback,
  useSyncExternalStore,
} from "react";

function getMediaQueryMatch(
  query: string,
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia(query).matches;
}

/**
 * Observe une media query lorsque le comportement ne peut pas être exprimé
 * uniquement avec les classes responsives.
 */
export function useMediaQuery(
  query: string,
): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mediaQuery = window.matchMedia(query);

      mediaQuery.addEventListener(
        "change",
        notify,
      );

      return () => {
        mediaQuery.removeEventListener(
          "change",
          notify,
        );
      };
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => getMediaQueryMatch(query),
    [query],
  );

  // La valeur serveur reste neutre si le hook est rendu hors du navigateur.
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => false,
  );
}
