import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

/**
 * AssistantMessage
 *
 * Renders an AI response bubble with markdown support and an optional
 * typewriter reveal animation.
 *
 * ANIMATION FIX:
 * The original code defined a `type()` function inside useEffect but never
 * called it, so animated messages would show blank. Fixed by calling type(0)
 * to start the recursive chain.
 *
 * When `animate` is false (for historical messages loaded from DB), the full
 * message is displayed immediately — no re-animation on every render.
 */
export default function AssistantMessage({
  message,
  animate = false,
  speed = 10,
}) {
  const [displayed, setDisplayed] = useState(animate ? "" : message);
  const timeoutRef = useRef(null);
  const isMountedRef = useRef(true);

  // Track mount status so we don't setState on unmounted components
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!message) return;

    // Clear any in-progress animation from a previous render
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Historical messages: show instantly, no animation
    if (!animate) {
      setDisplayed(message);
      return;
    }

    // ── Typewriter animation ────────────────────────────────────
    // Recursive setTimeout chain: each call reveals one more character.
    // setTimeout is used instead of setInterval because it allows us to
    // cleanly stop at the end (no off-by-one) and avoids stacking callbacks.
    const type = (i) => {
      if (!isMountedRef.current) return;

      setDisplayed(message.slice(0, i));

      if (i < message.length) {
        timeoutRef.current = setTimeout(() => type(i + 1), speed);
      }
    };

    type(1); // Start with the first character

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [message, animate, speed]);

  return (
    <div className="d-flex mb-3">
      <div
        className="assistant-bubble p-3 rounded-4 border shadow-sm"
        style={{ maxWidth: "80%" }}
      >
        <ReactMarkdown>{displayed}</ReactMarkdown>
      </div>
    </div>
  );
}
