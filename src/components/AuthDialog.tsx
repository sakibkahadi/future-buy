"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PrimaryButton } from "@/components/ui/primary-button";
import { AuthForm } from "@/components/AuthForm";

type AuthMode = "login" | "register";
type SetAuthMode = (mode: AuthMode) => void;

const AuthDialogContext = createContext<SetAuthMode | null>(null);

export function AuthDialogProvider({
  children,
  initialMode = null,
  googleEnabled = false,
}: {
  children: ReactNode;
  initialMode?: AuthMode | null;
  googleEnabled?: boolean;
}) {
  const [mode, setMode] = useState<AuthMode | null>(initialMode);

  return (
    <Dialog
      open={mode !== null}
      onOpenChange={(open) => {
        if (!open) setMode(null);
      }}
    >
      <AuthDialogContext.Provider value={setMode}>
        {children}
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <div className="mb-5 space-y-1">
            <DialogTitle className="text-xl font-bold">
              {mode === "register" ? "Create your account" : "Welcome back"}
            </DialogTitle>
            <DialogDescription>
              {mode === "register"
                ? "Your purchase goals, all in one place."
                : "Plan your next great purchase."}
            </DialogDescription>
          </div>
          <AuthForm
            key={mode}
            mode={mode === "register" ? "register" : "login"}
            googleEnabled={googleEnabled}
          />
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-600">
            <span>
              {mode === "register"
                ? "Already have an account?"
                : "New here?"}
            </span>
            <PrimaryButton
              type="button"
              size="sm"
              onClick={() =>
                setMode(mode === "register" ? "login" : "register")
              }
            >
              {mode === "register" ? "Sign in" : "Create an account"}
            </PrimaryButton>
          </div>
        </DialogContent>
      </AuthDialogContext.Provider>
    </Dialog>
  );
}

export function AuthDialogTrigger({
  mode,
  children,
}: {
  mode: AuthMode;
  children: ReactNode;
}) {
  const setMode = useContext(AuthDialogContext);
  if (!setMode) {
    throw new Error(
      "AuthDialogTrigger must be rendered inside AuthDialogProvider.",
    );
  }

  return (
    <DialogTrigger asChild onClick={() => setMode(mode)}>
      {children}
    </DialogTrigger>
  );
}
