import { useState } from "react";
import { Link } from "react-router-dom";
import { Bot, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { supabase } from "../../service/supabase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [isResetLoading, setIsResetLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setResetMessage("");
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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

  const handleForgetPassword = async () => {
    setError("");
    setResetMessage("");

    if (!email.trim()) {
      setError("Please enter your email address first.");
      return;
    }

    setIsResetLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update/password`,
      });

      if (error) throw error;
      setResetMessage("Password reset link has been sent to your email.");
    } catch (err) {
      setError(err.message || "Unable to send reset email. Please try again.");
    } finally {
      setIsResetLoading(false);
    }
  };

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#f5f5f5] lg:min-h-dvh">
      {/* Desktop Welcome Panel */}
      <section className="relative hidden w-[43%] flex-col justify-between overflow-hidden bg-white px-10 py-10 lg:flex xl:px-16">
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
            Welcome back!
          </p>
          <h1 className="text-4xl font-semibold leading-[1.16] tracking-tight text-zinc-950 xl:text-5xl">
            Your ideas.
            <br />
            Your conversations.
            <br />
            <span className="text-zinc-400">One workspace.</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-6 text-zinc-500">
            Enter your account details and continue exploring what's possible
            with NovaChat.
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

      {/* Login Panel */}
      <section className="relative flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-[#f5f5f5] px-5 py-3 sm:px-8 lg:w-[57%] lg:px-12 lg:overflow-hidden">
        {" "}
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
          {" "}
          {/* Mobile Brand */}
          <div className="mb-9 flex items-center gap-3 lg:hidden">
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
          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Sign in
            </h1>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Welcome to NovaChat. Continue to your workspace.
            </p>
          </div>
          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isLoading}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-zinc-200 bg-white/90 text-sm font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <img
              src="/google-logo.png"
              alt="google-logo"
              className="h-6 w-auto cursor-pointer object-contain"
            />
            {isGoogleLoading ? "Connecting..." : "Continue with Google"}
          </button>
          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              or
            </span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>
          {/* Email Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-zinc-800"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="h-12 w-full rounded-full border border-zinc-200 bg-white px-5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-900/5"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-zinc-800"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgetPassword}
                  disabled={isResetLoading}
                  className="cursor-pointer text-xs font-medium text-zinc-500 transition hover:text-zinc-950 hover:underline disabled:opacity-50"
                >
                  {isResetLoading ? "Sending..." : "Forgot password?"}
                </button>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-full border border-zinc-200 bg-white px-5 pr-12 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-900/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-900"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {resetMessage && (
              <p
                role="status"
                className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {resetMessage}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white shadow-md shadow-zinc-950/10 transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : "Sign in"}
              {!isLoading && <ArrowUpRight size={17} />}
            </button>
          </form>
          {/* Signup Navigation */}
          <p className="mt-7 text-center text-sm text-zinc-500">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-zinc-950 hover:underline"
            >
              Sign up
            </Link>
          </p>
          <p className="mt-6 text-center text-[11px] leading-5 text-zinc-400">
            By continuing, you agree to NovaChat's Terms of Service and Privacy
            Policy.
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

export default Login;
