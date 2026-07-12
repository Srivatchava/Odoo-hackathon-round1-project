import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Truck,
  ClipboardCheck,
  ShieldCheck,
  BarChart3,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Moon,
  Sun,
  Globe,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth, ROLE_LABELS } from "../context/AuthContext";

const ROLES = [
  { id: "fleet_manager", label: "Fleet Manager", icon: Truck, demoEmail: "fleetmanager@transitops.com" },
  { id: "driver", label: "Dispatcher", icon: ClipboardCheck, demoEmail: "driver@transitops.com" },
  { id: "safety_officer", label: "Safety Officer", icon: ShieldCheck, demoEmail: "safety@transitops.com" },
  { id: "financial_analyst", label: "Financial Analyst", icon: BarChart3, demoEmail: "finance@transitops.com" },
];

const FEATURES = [
  {
    icon: Truck,
    title: "Fleet Management",
    description: "Track and maintain your entire fleet in real time.",
  },
  {
    icon: ClipboardCheck,
    title: "Smart Dispatching",
    description: "Assign the right driver and vehicle for every trip.",
  },
  {
    icon: ShieldCheck,
    title: "Safety & Compliance",
    description: "Ensure driver compliance and improve safety performance.",
  },
  {
    icon: BarChart3,
    title: "Financial Insights",
    description: "Monitor expenses, fuel consumption and profitability.",
  },
];

const LANGUAGES = ["English", "Español", "Français", "Deutsch", "हिन्दी"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [darkMode, setDarkMode] = useState(false);

  const [language, setLanguage] = useState("English");
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  const [selectedRole, setSelectedRole] = useState("fleet_manager");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(null); // null | "success" | "error"
  const [statusMessage, setStatusMessage] = useState("");

  // close language dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const validateField = (field, value) => {
    if (field === "email") {
      if (!value.trim()) return "Email address is required.";
      if (!EMAIL_REGEX.test(value.trim())) return "Enter a valid email address.";
    }
    if (field === "password") {
      if (!value) return "Password is required.";
      if (value.length < 6) return "Password must be at least 6 characters.";
    }
    return "";
  };

  const handleBlur = (field, value) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus(null);
    setStatusMessage("");

    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    const nextErrors = { email: emailError, password: passwordError };
    setErrors(nextErrors);
    setTouched({ email: true, password: true });

    if (emailError || passwordError) return;

    setIsSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      setFormStatus("success");
      setStatusMessage(`Signed in successfully as ${ROLE_LABELS[user.role] || user.role}.`);
      navigate("/dashboard");
    } catch (err) {
      setFormStatus("error");
      setStatusMessage(err.message || "Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleClick = (role) => {
    setSelectedRole(role.id);
    // Convenience: prefill the seeded demo account for that role.
    setEmail(role.demoEmail);
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen w-full flex bg-white dark:bg-slate-950 transition-colors">
        {/* Left panel: brand image + copy */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?q=80&w=1400&auto=format&fit=crop"
            alt="Cargo truck driving through a shipping port at dusk"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/95 via-slate-950/80 to-slate-950/60" />

          <div className="relative z-10 flex flex-col justify-between h-full w-full px-12 py-12 text-white">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center">
                <span className="text-blue-400 font-bold text-lg">T</span>
              </div>
              <div>
                <div className="text-xl font-bold leading-tight">
                  Transit<span className="text-blue-500">Ops</span>
                </div>
                <div className="text-xs text-slate-300">Cargo Management System</div>
              </div>
            </div>

            {/* Headline */}
            <div className="mt-auto">
              <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
                Move Cargo.
                <br />
                Manage <span className="text-blue-500">Operations.</span>
                <br />
                Deliver <span className="text-blue-500">Success.</span>
              </h1>
              <div className="h-1 w-16 bg-blue-500 rounded-full mb-6" />
              <p className="text-slate-300 max-w-md leading-relaxed">
                TransitOps helps logistics teams manage fleets, shipments, drivers
                and financials in one unified platform.
              </p>
            </div>

            {/* Feature list */}
            <div className="mt-10 space-y-5 mb-auto">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{title}</div>
                    <div className="text-sm text-slate-300">{description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel: sign-in form */}
        <div className="flex-1 flex items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-md">
            {/* Top bar */}
            <div className="flex items-center justify-end gap-3 mb-8">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {darkMode ? "Light" : "Dark"}
              </button>

              <div className="relative" ref={langRef}>
                <button
                  type="button"
                  onClick={() => setLangOpen((o) => !o)}
                  className="flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Globe className="h-4 w-4" />
                  {language}
                </button>
                {langOpen && (
                  <div className="absolute right-0 mt-2 w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1 z-20">
                    {LANGUAGES.map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => {
                          setLanguage(lng);
                          setLangOpen(false);
                        }}
                        className="flex w-full items-center justify-between px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        {lng}
                        {lng === language && <Check className="h-3.5 w-3.5 text-blue-600" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                Welcome Back!
              </h2>
              <p className="text-slate-500 dark:text-slate-400">
                Sign in to access your TransitOps account
              </p>
            </div>

            {/* Status banner */}
            {formStatus && (
              <div
                className={`mb-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                  formStatus === "success"
                    ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                {formStatus === "success" ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {statusMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Role selector */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Select Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map(({ id, label, icon: Icon }) => {
                    const active = selectedRole === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleRoleClick({ id, demoEmail: ROLES.find((r) => r.id === id).demoEmail })}
                        aria-pressed={active}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                          active
                            ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            active ? "text-blue-600 dark:text-blue-400" : "text-slate-400"
                          }`}
                        />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (touched.email) {
                        setErrors((prev) => ({ ...prev, email: validateField("email", e.target.value) }));
                      }
                    }}
                    onBlur={(e) => handleBlur("email", e.target.value)}
                    placeholder="Enter your email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={`w-full rounded-xl border bg-white dark:bg-slate-900 pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? "border-red-400 focus:ring-red-400"
                        : "border-slate-200 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      alert("Password reset link would be sent to your email.")
                    }
                    className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (touched.password) {
                        setErrors((prev) => ({
                          ...prev,
                          password: validateField("password", e.target.value),
                        }));
                      }
                    }}
                    onBlur={(e) => handleBlur("password", e.target.value)}
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className={`w-full rounded-xl border bg-white dark:bg-slate-900 pl-10 pr-10 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? "border-red-400 focus:ring-red-400"
                        : "border-slate-200 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Remember me */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-600 dark:text-slate-300">Remember me</span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:to-blue-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                Tap a role above to try a seeded demo account (password: Password123!)
              </p>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
