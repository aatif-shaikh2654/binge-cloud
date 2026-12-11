"use client";

import { signup } from "@/features/auth/services/auth.service";
import { SignupPayload } from "@/features/auth/types/user";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Lock, Mail, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const signupSchema = z
  .object({
    usernameOrEmail: z
      .string()
      .min(3, { message: "Username or email must be at least 3 characters." }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string().min(6, {
      message: "Confirmation password must be at least 6 characters.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

interface SignupFormProps {
  onClose?: () => void;
  onLoginClick?: () => void;
}

export default function SignupForm({ onClose, onLoginClick }: SignupFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      usernameOrEmail: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: SignupPayload) => signup(data),
    onSuccess: () => {
      toast.success("Account created successfully!");
      reset();
      if (onLoginClick) onLoginClick();
    },
    onError: (error: unknown) => {
      console.error("Signup failed:", error);
      const errorMessage = error instanceof Error ? error.message : "Signup failed. Please try again.";
      if (
        errorMessage.toLowerCase().includes("username") ||
        errorMessage.toLowerCase().includes("email")
      ) {
        setError("usernameOrEmail", {
          type: "server",
          message: errorMessage,
        });
      }
    },
  });

  const onSubmit = (data: SignupFormData) => {
    mutate({
      usernameOrEmail: data.usernameOrEmail,
      password: data.password,
    });
  };

  return (
    <Card className="w-full max-w-md gap-0 py-0 rounded-3xl border-foreground/10 bg-popover shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
      <CardHeader className="relative flex flex-col items-center gap-0 px-7 pt-10 pb-0 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-28 h-64 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--primary)_40%,transparent),transparent_70%)]"
        />
        <span className="relative mb-5 flex size-14 items-center justify-center rounded-2xl bg-background/60 shadow-lg ring-1 ring-foreground/10 backdrop-blur">
          <span className="relative size-9">
            <Image
              src="/favicon/apple-touch-icon.png"
              alt=""
              fill
              sizes="36px"
              className="object-contain"
            />
          </span>
        </span>
        <div className="relative flex flex-col items-center gap-1.5">
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <CardDescription className="max-w-xs">
            Save titles, track progress and pick up anywhere.
          </CardDescription>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 size-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        )}
      </CardHeader>

      <CardContent className="px-7 pt-8 pb-7">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            {...register("usernameOrEmail")}
            type="text"
            label="Username or email"
            id="usernameOrEmail"
            name="usernameOrEmail"
            autoComplete="username"
            placeholder="you@example.com"
            icon={<Mail className="size-4" />}
            error={errors.usernameOrEmail?.message}
          />

          <Input
            {...register("password")}
            type={showPassword ? "text" : "password"}
            label="Password"
            id="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            icon={<Lock className="size-4" />}
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="size-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
          />

          <Input
            {...register("confirmPassword")}
            type={showConfirmPassword ? "text" : "password"}
            label="Confirm password"
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            icon={<Lock className="size-4" />}
            error={errors.confirmPassword?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                className="size-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
          />

          <Button
            type="submit"
            variant="premiumBlue"
            className="mt-2 h-12 w-full gap-2 rounded-xl text-[15px] shadow-lg shadow-primary/25 hover:shadow-primary/40"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center gap-1 border-t border-border bg-muted/40 px-7 py-4 text-sm text-muted-foreground">
        Already have an account?
        <button
          type="button"
          onClick={onLoginClick}
          className="font-semibold text-primary hover:underline cursor-pointer"
        >
          Log in
        </button>
      </CardFooter>
    </Card>
  );
}
