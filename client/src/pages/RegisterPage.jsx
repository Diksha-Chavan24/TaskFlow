import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  User,
} from "lucide-react";
import AuthLayout from "./AuthLayout";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../services/apiClient";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { level: 1, label: "Weak", tone: "weak" };
  if (score === 2) return { level: 2, label: "Fair", tone: "fair" };
  if (score === 3) return { level: 3, label: "Good", tone: "good" };
  return { level: 4, label: "Strong", tone: "strong" };
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = getPasswordStrength(formData.password);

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

  const validate = () => {
    const next = {};
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) {
      next.name = "Please enter your full name.";
    } else if (name.length < 2) {
      next.name = "Full name must be at least 2 characters.";
    } else if (name.length > 80) {
      next.name = "Full name must be 80 characters or fewer.";
    }

    if (!email) {
      next.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email)) {
      next.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      next.password = "Please create a password.";
    } else if (formData.password.length < 6) {
      next.password = "Password must be at least 6 characters.";
    } else if (formData.password.length > 128) {
      next.password = "Password must be 128 characters or fewer.";
    }

    if (!formData.confirmPassword) {
      next.confirmPassword = "Please confirm your password.";
    } else if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = "Passwords do not match.";
    }

    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      navigate("/", { replace: true });
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "Unable to create your account. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card-header">
        <h2>Create your account</h2>
        <p>Start organizing your work with your own private TaskFlow workspace.</p>
      </div>

      {submitError && (
        <div className="inline-alert error auth-alert" role="alert">
          <AlertCircle size={16} />
          <span>{submitError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="register-name">Full name</label>
          <div className="input-with-icon">
            <User size={16} className="input-leading-icon" aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={errors.name ? "has-error" : ""}
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
            />
          </div>
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="register-email">Email address</label>
          <div className="input-with-icon">
            <Mail size={16} className="input-leading-icon" aria-hidden="true" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={errors.email ? "has-error" : ""}
              aria-invalid={Boolean(errors.email)}
              disabled={isSubmitting}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="register-password">Password</label>
          <div className="input-with-icon">
            <Lock size={16} className="input-leading-icon" aria-hidden="true" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`has-trailing-btn ${errors.password ? "has-error" : ""}`}
              aria-invalid={Boolean(errors.password)}
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="input-trailing-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {formData.password && (
            <div className="password-strength" aria-live="polite">
              <div className="password-strength-bars">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`strength-bar ${
                      step <= strength.level ? `active ${strength.tone}` : ""
                    }`}
                  />
                ))}
              </div>
              <span className={`strength-label ${strength.tone}`}>{strength.label}</span>
            </div>
          )}
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="register-confirm-password">Confirm password</label>
          <div className="input-with-icon">
            <Lock size={16} className="input-leading-icon" aria-hidden="true" />
            <input
              id="register-confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              className={errors.confirmPassword ? "has-error" : ""}
              aria-invalid={Boolean(errors.confirmPassword)}
              disabled={isSubmitting}
            />
          </div>
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={16} className="spin" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch-text">
        Already have an account?{" "}
        <Link to="/login" className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
