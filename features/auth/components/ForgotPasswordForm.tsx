"use client";

import { forgotPassword } from "@/features/auth/services/auth.service";
import { ForgotPasswordPayload } from "@/features/auth/types/user";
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
import { ArrowLeft, Loader2, Mail, MailCheck, X } from "lucide-react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

interface ForgotPasswordFormProps {
  onClose?: () => void;
  onLoginClick?: () => void;
}

export default function ForgotPasswordForm({
  onClose,
  onLoginClick,
}: ForgotPasswordFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: ForgotPasswordPayload) => forgotPassword(data),
    onSuccess: () => {
      toast.success("Reset link sent! Check your email.");
      reset();
    },
    onError: (error: unknown) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    mutate({ email: data.email });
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
          <CardTitle className="text-2xl">Reset your password</CardTitle>
          <CardDescription className="max-w-xs">
            {isSuccess
              ? "Check your inbox for the reset link."
              : "We'll email you a link to set a new password."}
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
        {isSuccess ? (
          <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-4">
            <span className="size-9 shrink-0 rounded-xl bg-primary text-white flex items-center justify-center shadow-md shadow-primary/30">
              <MailCheck className="size-4" />
            </span>
            <p className="text-sm text-foreground leading-relaxed">
              We&apos;ve sent a password reset link to your email. It expires in
              15 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              {...register("email")}
              type="email"
              label="Email address"
              id="forgot-email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              icon={<Mail className="size-4" />}
              error={errors.email?.message}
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
                  Sending…
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-muted/40 px-7 py-4">
        <button
          type="button"
          onClick={onLoginClick}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="size-4" />
          Back to log in
        </button>
      </CardFooter>
    </Card>
  );
}
