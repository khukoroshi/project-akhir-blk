import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import api from "../../../services/api";
import { useAuth } from "../../../context/useAuth";

import Button from "../../common/Button";
import Input from "../../common/Input";
import AuthCard from "./AuthCard";
import PasswordInput from "./PasswordInput";
import { validateEmail } from "./authValidation";

function getRedirectTarget(from) {
  // Hanya path internal; tolak "//host" dan nilai non-string.
  if (
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//")
  ) {
    return from;
  }
  return "/";
}

function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = "Password is required";

    setFieldErrors(errors);
    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      login(response.data.data.user);
      navigate(getRedirectTarget(location.state?.from), { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Could not log in. Check your connection and try again",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Log in"
      description="Welcome back to AniSphere."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-accent hover:underline"
          >
            Create account
          </Link>
        </>
      }
    >
      <div role="alert">
        {errorMsg && (
          <p className="mb-4 rounded-md border border-danger bg-subtle p-3 text-sm text-danger">
            {errorMsg}
          </p>
        )}
      </div>

      <form onSubmit={handleLogin} noValidate className="space-y-4">
        <Input
          ref={emailRef}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />

        <PasswordInput
          ref={passwordRef}
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />

        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}

export default LoginForm;
