"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { PrimaryButton } from "@/components/ui/primary-button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authFormSchema, type AuthFormValues } from "@/lib/validations";

export function AuthForm({
  mode,
  googleEnabled = false,
}: {
  mode: "login" | "register";
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authFormSchema(mode)),
    mode: "onBlur",
  });

  async function submit(values: AuthFormValues) {
    try {
      if (mode === "register") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const result = await response.json();
        if (!response.ok) {
          toast.error(result.error || "Something went wrong.");
          return;
        }
        toast.success(
          result.message || "Verify your email before signing in.",
        );
        return;
      }

      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        callbackUrl: "/auth/continue",
        redirect: false,
      });
      if (!result || result.error) {
        toast.error(
          "Invalid email or password, or your email has not been verified.",
        );
        return;
      }

      toast.success("Welcome back.");
      router.push(result.url || "/auth/continue");
      router.refresh();
    } catch (error) {
      console.error("Authentication request failed", error);
      toast.error("Unable to reach the server. Please try again.");
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="space-y-4"
    >
      {mode === "register" && (
        <div>
          <Input
            placeholder="Your name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name")}
          />
          {errors.name && (
            <p id="name-error" role="alert" className="mt-1 text-sm text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>
      )}
      <div>
        <Input
          type="email"
          placeholder="Email address"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id="email-error" role="alert" className="mt-1 text-sm text-rose-600">
            {errors.email.message}
          </p>
        )}
      </div>
      <div>
        <PasswordInput
          placeholder="Password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
        {errors.password && (
          <p
            id="password-error"
            role="alert"
            className="mt-1 text-sm text-rose-600"
          >
            {errors.password.message}
          </p>
        )}
      </div>
      <PrimaryButton
        type="submit"
        isLoading={isSubmitting}
        className="w-full"
      >
        {mode === "login" ? "Sign in" : "Create account"}
      </PrimaryButton>
      {googleEnabled && (
        <div className="space-y-3">
          <p className="text-center text-sm text-slate-500">or</p>
          <PrimaryButton
            type="button"
            className="w-full"
            disabled={isSubmitting}
            onClick={() =>
              void signIn("google", { callbackUrl: "/auth/continue" })
            }
          >
            Continue with Google
          </PrimaryButton>
        </div>
      )}
    </form>
  );
}
