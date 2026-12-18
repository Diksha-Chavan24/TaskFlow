import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

function ToastIcon({ type }) {
  if (type === "error") return <AlertCircle size={17} />;
  if (type === "info") return <Info size={17} />;
  return <CheckCircle2 size={17} />;
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type || "success"}`}
          role={toast.type === "error" ? "alert" : "status"}
        >
          <span className="toast-icon">
            <ToastIcon type={toast.type} />
          </span>
          <div className="toast-body">
            {toast.title && <strong>{toast.title}</strong>}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
