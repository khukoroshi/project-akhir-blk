import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../../services/api";

import Button from "../../common/Button";
import Input from "../../common/Input";
import AuthCard from "./AuthCard";
import PasswordInput from "./PasswordInput";
import {
  NAME_HINT,
  PASSWORD_HINT,
  validateEmail,
  validateName,
  validateNewPassword,
} from "./authValidation";

function RegisterForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const errors = {};
    const nameError = validateName(form.name);
    const emailError = validateEmail(form.email);
    const passwordError = validateNewPassword(form.password);
    if (nameError) errors.name = nameError;
    if (emailError) errors.email = emailError;
    if (passwordError) errors.password = passwordError;
    if (!form.confirmPassword) {
      errors.confirmPassword = "Confirm your password";
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setFieldErrors(errors);

    const firstInvalid = [
      ["name", nameRef],
      ["email", emailRef],
      ["password", passwordRef],
      ["confirmPassword", confirmPasswordRef],
    ].find(([key]) => errors[key]);

    if (firstInvalid) {
      firstInvalid[1].current?.focus();
      return;
    }

    setLoading(true);

    try {
      // confirmPassword hanya divalidasi di klien, tidak dikirim.
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/login");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Could not create the account. Check your connection and try again",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create account"
      description="Join AniSphere to track anime and connect with fans."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Log in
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

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          ref={nameRef}
          label="Username"
          name="name"
          autoComplete="username"
          value={form.name}
          onChange={handleChange}
          hint={NAME_HINT}
          error={fieldErrors.name}
        />

        <Input
          ref={emailRef}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />

        <PasswordInput
          ref={passwordRef}
          label="Password"
          name="password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          hint={PASSWORD_HINT}
          error={fieldErrors.password}
        />

        <PasswordInput
          ref={confirmPasswordRef}
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
        />

        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}

export default RegisterForm;
