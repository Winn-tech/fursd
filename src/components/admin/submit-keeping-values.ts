import { startTransition, type FormEvent } from "react";

/**
 * Submits a form to its action without React's automatic reset. That reset
 * puts radios and selects back to their first values on screen, so after a
 * failed save an editor would show (and could save) an old status.
 */
export function submitKeepingValues(action: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
}
