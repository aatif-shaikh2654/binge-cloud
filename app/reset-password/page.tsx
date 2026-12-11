"use client";

import { resetPassword } from "@/features/auth/services/auth.service";
import { ResetPasswordPayload } from "@/features/auth/types/user";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const resetPasswordSchema = z
  .object({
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

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: ResetPasswordPayload) => resetPassword(data),
    onSuccess: () => {
      toast.success("Password reset successfully!");
      setTimeout(() => router.push("/"), 2000);
    },
    onError: (error: unknown) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to reset password. The link may have expired.";
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    if (!token) {
      toast.error("Invalid reset link. Please request a new one.");
      return;
    }
    mutate({ token, password: data.password });
  };

  if (!token) {
    return (
      <div className="flex-1 min-h-[70vh] flex items-center justify-center bg-background px-4 py-12">
        <Card className="w-full max-w-md gap-0 py-0">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <span className="size-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <Lock className="size-5" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl font-black tracking-tight text-foreground">
                This link doesn&apos;t work
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The password reset link is invalid or has expired. Request a
                new one from the log in screen.
              </p>
            </div>
            <Button
              variant="premiumBlue"
              onClick={() => router.push("/")}
              className="mt-2 h-11 px-6 text-sm"
            >
              Go home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-[70vh] flex items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md gap-0 py-0">
        <CardHeader className="flex items-center gap-3 px-6 pt-6 pb-0">
          <span className="relative size-10 shrink-0">
            <Image
              src="/favicon/apple-touch-icon.png"
              alt=""
              fill
              sizes="40px"
              className="object-contain"
            />
          </span>
          <div className="flex flex-col gap-0.5 min-w-0">
            <CardTitle>
              {isSuccess ? "Password updated" : "Set a new password"}
            </CardTitle>
            <CardDescription>
              {isSuccess
                ? "Taking you back home…"
                : "Choose a password with at least 6 characters."}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-6 py-6">
          {isSuccess ? (
            <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
              <span className="size-9 shrink-0 rounded-lg bg-good text-white flex items-center justify-center">
                <CheckCircle className="size-4" />
              </span>
              <p className="text-sm text-foreground leading-relaxed">
                Your password has been reset. You&apos;ll be redirected to the
                home page in a moment.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <Input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                label="New password"
                id="new-password"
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
                label="Confirm new password"
                id="confirm-password"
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
                className="mt-1 h-11 w-full gap-2 text-sm"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Reset password"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-[70vh] flex items-center justify-center bg-background">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
