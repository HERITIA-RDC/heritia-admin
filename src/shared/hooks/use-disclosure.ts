import {
  useCallback,
  useState,
} from "react";

export function useDisclosure(
  initialState = false,
) {
  const [isOpen, setIsOpen] = useState(initialState);

  // Les callbacks stables peuvent être transmis directement aux composants Radix.
  const open = useCallback(
    () => setIsOpen(true),
    [],
  );
  const close = useCallback(
    () => setIsOpen(false),
    [],
  );
  const toggle = useCallback(
    () => setIsOpen((currentState) => !currentState),
    [],
  );

  return {
    isOpen,
    open,
    close,
    toggle,
  } as const;
}
