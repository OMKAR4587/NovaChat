import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../service/supabase";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
const UpdatePassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState();

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password do not match.");
      return;
    }

    try {
      setIsLoading(true);

      const { error } = supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccess("Password update succssfully!");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (error) {
      setError(error.message || "Unable to update password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f5] px-4">
      <form
        onSubmit={handleUpdatePassword}
        className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-zinc-100">
            <LockKeyhole size={22} />
          </div>

          <h1 className="text-2xl font-semibold text-zinc-900">
            Set New Password
          </h1>

          <p className="mt-2 text-sm font-semibold text-zinc-500">
            Enter your new password below
          </p>
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium text-zinc-700"
            htmlFor=""
          >
            New Password
          </label>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="h-11 w-full rounded-xl border border-zinc-200 px-4 pr-11 text-sm outline-none focus:border-zinc-400"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            >
              {showPassword ? <EyeOff className="cursor-pointer" size={18} /> : <Eye className="cursor-pointer" size={18} />}
            </button>
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-zinc-700">
            Confirm Password
          </label>

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              className="h-11 w-full text-sm rounded-xl border border-zinc-200 px-4 pr-11 outline-none focus:border-zinc-400"
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            >
              {showConfirmPassword ? <EyeOff className="cursor-pointer" size={18} /> : <Eye className="cursor-pointer" size={18} />}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{Error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="h-11 w-full rounded-full bg-zinc-950 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Updating" : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default UpdatePassword;
