type Listener = () => void;

const listeners = new Set<Listener>();

export const onSessionInvalid = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const emitSessionInvalid = () => {
  listeners.forEach(listener => {
    try {
      listener();
    } catch {
      // Session listeners must not throw into the API layer.
    }
  });
};
