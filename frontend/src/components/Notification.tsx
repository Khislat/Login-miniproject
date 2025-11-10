interface NotificationProps {
  tone?: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
}

export function Notification({ tone = 'info', message, onClose }: NotificationProps) {
  if (!message) {
    return null;
  }

  return (
    <div className={`notification notification-${tone}`}>
      <span>{message}</span>
      {onClose ? (
        <button type="button" className="notification-close" onClick={onClose}>
          ×
        </button>
      ) : null}
    </div>
  );
}

