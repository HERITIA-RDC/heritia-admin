import {
  useEffect,
  useState,
} from "react";

/**
 * Synchronise la valeur avec un délai afin d'éviter de déclencher
 * une action à chaque frappe utilisateur.
 */
export function useDebounce<TValue>(
  value: TValue,
  delay: number,
): TValue {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedValue(value),
      delay,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [delay, value]);

  return debouncedValue;
}
