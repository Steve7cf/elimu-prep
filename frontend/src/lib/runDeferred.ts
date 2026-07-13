export function runDeferred(fn: () => void): () => void {
  let isActive = true;

  Promise.resolve().then(() => {
    if (isActive) fn();
  });

  return () => {
    isActive = false;
  };
}
