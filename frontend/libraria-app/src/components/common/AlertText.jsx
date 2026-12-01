import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

/**
 * Plain-text status/error message (no border or background) with a dismiss X button.
 */
const AlertText = ({ text, type = 'error', onClear, className = '' }) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(false);
  }, [text]);

  if (!text || hidden) return null;

  const color = type === 'success' ? 'text-emerald-700' : 'text-red-600';

  const handleDismiss = () => {
    if (onClear) onClear();
    else setHidden(true);
  };

  return (
    <div className={`flex items-center justify-between gap-2 text-xs font-medium ${color} ${className}`}>
      <span>{text}</span>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss message"
        className="shrink-0 rounded p-0.5 opacity-70 transition hover:bg-black/5 hover:opacity-100"
      >
        <XMarkIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default AlertText;
