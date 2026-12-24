import { useState } from "react";
import { Link } from "react-router-dom";
import { Bot, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { supabase } from "../../service/supabase";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      if (data.session) {
        window.location.href = "/";
      } else {
        setSuccess(
          "Account created! Please check your email to verify your account.",
        );
      }
    } catch (err) {
      setError(err.message || "Unable to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setIsGoogleLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: { prompt: "select_account" },
        },
      });

      if (error) throw error;
    } catch (err) {
      setError(
        err.message || "Unable to connect with Google. Please try again.",
      );
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#f5f5f5]">
      {/* Desktop Welcome Panel */}
      <section className="relative hidden w-[43%] flex-col justify-between overflow-hidden bg-white px-10 py-8 lg:flex xl:px-16">
        <div className="pointer-events-none absolute -left-32 top-1/4 size-80 rounded-full bg-zinc-100 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-full bg-gradient-to-t from-zinc-50 to-transparent" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-zinc-950 text-white">
            <Bot size={25} />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-950">
              NovaChat
            </h2>
            <p className="text-xs text-zinc-500">Your AI Assistant</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Get Started
          </p>
          <h1 className="text-4xl font-semibold leading-[1.16] tracking-tight text-zinc-950 xl:text-5xl">
            Think better.
            <br />
            Create more.
            <br />
            <span className="text-zinc-400">Start with NovaChat.</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-6 text-zinc-500">
            Create your account and discover a smarter way to explore ideas and
            conversations.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <div className="h-2 w-32 rounded-full bg-zinc-200" />
            <div className="h-2 w-16 rounded-full bg-zinc-100" />
          </div>
        </div>

        <p className="relative z-10 text-xs text-zinc-400">
          Built for ideas that go further. © {new Date().getFullYear()} NovaChat
        </p>
      </section>

      {/* Signup Panel */}
      <section className="relative flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-[#f5f5f5] px-5 py-3 sm:px-8 lg:w-[57%] lg:px-12 lg:overflow-hidden">
        {/* Background Decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute bottom-0 right-0 h-[190px] w-[230px] sm:right-4">
            <img
              src="/Novachat-login.png"
              alt=""
              className="h-full w-full object-contain object-right-bottom opacity-[0.12] grayscale"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#f5f5f5]/20 to-[#f5f5f5]/70" />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent to-[#f5f5f5]/50" />
          </div>
        </div>

        {/* Form Content */}
        <div className="relative z-10 w-full max-w-[390px] py-2">
          {/* Mobile Brand */}
          <div className="mb-4 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-zinc-950 text-white">
              <Bot size={23} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">NovaChat</h2>
              <p className="text-xs text-zinc-500">Your AI Assistant</p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-4">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
              Create account
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Join NovaChat and get started with your AI workspace.
            </p>
          </div>

          {/* Google Signup */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={isGoogleLoading || isLoading}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white/90 text-sm font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <img
              src="/google-logo.png"
              alt="google-logo"
              className="h-6 w-auto cursor-pointer object-contain"
            />
            {isGoogleLoading ? "Connecting..." : "Continue with Google"}
          </button>

          {/* Divider */}
          <div className="my-3 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              or
            </span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          {/* Signup Form */}
          <form onSubmit={handleSignup} className="space-y-3">
            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-sm font-medium text-zinc-800"
              >
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="h-11 w-full rounded-full border border-zinc-200 bg-white px-5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-900/5"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-sm font-medium text-zinc-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className="h-11 w-full rounded-full border border-zinc-200 bg-white px-5 pr-12 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-900/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute  right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-900"
                >
                  {showPassword ? (
                    <EyeOff size={18} className="cursor-pointer" />
                  ) : (
                    <Eye size={18} className="cursor-pointer" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-sm font-medium text-zinc-800"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  className="h-11 w-full rounded-full border border-zinc-200 bg-white px-5 pr-12 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-900/5"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-900"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} className="cursor-pointer" />
                  ) : (
                    <Eye size={18} className="cursor-pointer" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                className="rounded-xl border border-green-100 bg-green-50 px-4 py-2 text-sm text-green-700"
              >
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white shadow-md shadow-zinc-950/10 transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Creating account..." : "Create account"}
              {!isLoading && <ArrowUpRight size={16} />}
            </button>
          </form>

          {/* Login Navigation */}
          <p className="mt-4 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-zinc-950 hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>

      {/* Curved Desktop Divider */}
      <svg
        className="pointer-events-none absolute left-[43%] top-0 z-20 hidden h-full w-[100px] -translate-x-px drop-shadow-[2px_0_5px_rgba(0,0,0,0.06)] lg:block"
        viewBox="0 0 100 800"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 0 C65 100 22 175 68 270 C108 360 20 425 58 520 C94 620 32 700 82 800 L0 800 Z"
          fill="white"
        />
      </svg>
    </main>
  );
}

export default Signup;
