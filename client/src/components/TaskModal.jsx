import { useEffect, useRef, useState } from "react";
import { AlertCircle, CalendarDays, Flag, LoaderCircle, X } from "lucide-react";
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  getDayDiffFromToday,
  toDateInputValue,
  validateTaskForm,
} from "../utils/taskUtils";

function buildInitialForm(editingTask, defaultStatus) {
  if (editingTask) {
    return {
      title: editingTask.title || "",
      description: editingTask.description || "",
      status: editingTask.status || "Pending",
      priority: editingTask.priority || "Medium",
      dueDate: toDateInputValue(editingTask.dueDate),
    };
  }
  return {
    title: "",
    description: "",
    status: STATUS_OPTIONS.includes(defaultStatus) ? defaultStatus : "Pending",
    priority: "Medium",
    dueDate: "",
  };
}

function TaskModalForm({ editingTask, defaultStatus, onClose, onSave }) {
  const [formData, setFormData] = useState(() =>
    buildInitialForm(editingTask, defaultStatus)
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleInputRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  const isEditing = Boolean(editingTask);
  const titleLength = formData.title.length;
  const descriptionLength = formData.description.length;
  const dueDiff = formData.dueDate ? getDayDiffFromToday(formData.dueDate) : null;
  const showPastDateHint = dueDiff !== null && dueDiff < 0 && formData.status !== "Completed";

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateTaskForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate || null,
    };

    try {
      await onSave(payload, editingTask?._id);
      onClose();
    } catch (error) {
      setSubmitError(error.message || "Unable to save task. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title">{isEditing ? "Edit Task" : "Create New Task"}</h2>
            <p>
              {isEditing
                ? "Update task details, status, priority, or deadline."
                : "Capture what needs to get done and set its priority."}
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div className="inline-alert error" role="alert">
              <AlertCircle size={16} />
              <span>{submitError}</span>
            </div>
          )}

          <div className="form-field">
            <div className="form-label-row">
              <label htmlFor="task-title-input">
                Task title <span className="required-star">*</span>
              </label>
              <span className={`char-count tabular-nums ${titleLength > 150 ? "over" : ""}`}>
                {titleLength}/150
              </span>
            </div>
            <input
              id="task-title-input"
              ref={titleInputRef}
              type="text"
              placeholder="e.g., Finalize Q1 product roadmap"
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              className={errors.title ? "has-error" : ""}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "task-title-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.title && (
              <p id="task-title-error" className="field-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-field">
            <div className="form-label-row">
              <label htmlFor="task-desc-input">Description</label>
              <span className={`char-count tabular-nums ${descriptionLength > 2000 ? "over" : ""}`}>
                {descriptionLength}/2000
              </span>
            </div>
            <textarea
              id="task-desc-input"
              rows={4}
              placeholder="Add helpful context, acceptance criteria, or notes..."
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              className={errors.description ? "has-error" : ""}
              aria-invalid={Boolean(errors.description)}
              disabled={isSubmitting}
            />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label>Status</label>
              <div className="segmented-control" role="radiogroup" aria-label="Task status">
                {STATUS_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={formData.status === option}
                    className={`segmented-btn ${formData.status === option ? "active" : ""}`}
                    onClick={() => updateField("status", option)}
                    disabled={isSubmitting}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {errors.status && <p className="field-error">{errors.status}</p>}
            </div>

            <div className="form-field">
              <label>Priority</label>
              <div className="segmented-control" role="radiogroup" aria-label="Task priority">
                {PRIORITY_OPTIONS.map((option) => {
                  const slug = option.toLowerCase();
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={formData.priority === option}
                      className={`segmented-btn priority-${slug} ${
                        formData.priority === option ? "active" : ""
                      }`}
                      onClick={() => updateField("priority", option)}
                      disabled={isSubmitting}
                    >
                      <Flag size={11} />
                      {option}
                    </button>
                  );
                })}
              </div>
              {errors.priority && <p className="field-error">{errors.priority}</p>}
            </div>
          </div>

          <div className="form-field">
            <div className="form-label-row">
              <label htmlFor="task-due-input">
                <CalendarDays size={13} className="inline-icon" />
                Due date
              </label>
              {formData.dueDate && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => updateField("dueDate", "")}
                  disabled={isSubmitting}
                >
                  Clear date
                </button>
              )}
            </div>
            <input
              id="task-due-input"
              type="date"
              value={formData.dueDate}
              onChange={(e) => updateField("dueDate", e.target.value)}
              className={errors.dueDate ? "has-error" : ""}
              disabled={isSubmitting}
            />
            {errors.dueDate && <p className="field-error">{errors.dueDate}</p>}
            {showPastDateHint && (
              <p className="field-hint warning">
                This date is in the past, so the task will be marked as overdue until completed.
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle size={15} className="spin" />
                  {isEditing ? "Saving..." : "Creating..."}
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TaskModal({
  isOpen,
  editingTask,
  defaultStatus = "Pending",
  onClose,
  onSave,
}) {
  if (!isOpen) return null;

  return (
    <TaskModalForm
      key={editingTask?._id || `new-${defaultStatus}`}
      editingTask={editingTask}
      defaultStatus={defaultStatus}
      onClose={onClose}
      onSave={onSave}
    />
  );
}
