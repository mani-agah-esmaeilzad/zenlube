"use client";

import type { SVGProps } from "react";
import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { addToCartAction } from "@/actions/cart";
import { useToast } from "@/components/ui/toast-provider";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  productId: string;
  variantId?: string | null;
  className?: string;
  disabled?: boolean;
  quantity?: number;
  size?: "sm" | "md" | "lg";
};

const sizeStyles = {
  sm: "min-h-11 rounded-lg px-4 py-2 text-[13px] md:min-h-10",
  md: "min-h-11 rounded-lg px-5 py-2.5 text-sm",
  lg: "min-h-[48px] rounded-lg px-6 py-3 text-sm sm:text-base",
} as const;

export function AddToCartButton({
  productId,
  variantId,
  className,
  disabled = false,
  quantity = 1,
  size = "md",
}: AddToCartButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error">("success");
  const { showToast } = useToast();
  const isDisabled = disabled || isPending;

  const handleAdd = () => {
    if (isDisabled) {
      return;
    }
    startTransition(async () => {
      setFeedback(null);
      let result = await addToCartAction({ productId, variantId, quantity });
      if (result?.code === "AUTH_REQUIRED") {
        // Shoppers don't need to sign up first: a silent guest account holds their cart.
        const guest = await signIn("guest", { redirect: false });
        if (guest?.ok) result = await addToCartAction({ productId, variantId, quantity });
      }
      if (!result?.success) {
        const message = result?.message ?? "افزودن به سبد با خطا مواجه شد.";
        setFeedbackTone("error");
        setFeedback(message);
        showToast(message, "error");
      } else {
        const message = quantity > 1 ? `${quantity.toLocaleString("fa-IR")} عدد به سبد اضافه شد.` : "محصول به سبد اضافه شد.";
        setFeedbackTone("success");
        setFeedback(message);
        showToast(message, "success");
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleAdd}
        className={cn(
          "btn-primary inline-flex items-center justify-center gap-2 font-extrabold",
          sizeStyles[size],
          className,
        )}
        disabled={isDisabled}
      >
        {disabled ? (
          "ناموجود"
        ) : isPending ? (
          <>
            <SpinnerIcon className="h-4 w-4 animate-spin" />
            در حال افزودن...
          </>
        ) : (
          <>
            <CartIcon className="h-4 w-4" />
            افزودن به سبد
          </>
        )}
      </button>
      <span
        aria-live="polite"
        className={cn(
          "sr-only",
          feedback ? (feedbackTone === "success" ? "text-success" : "text-danger") : "text-transparent",
        )}
      >
        {feedback ?? ""}
      </span>
    </div>
  );
}

function CartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx={9} cy={20} r={1} />
      <circle cx={17} cy={20} r={1} />
      <path d="M3 4h2l2.4 12.2a1 1 0 001 .8h9.5a1 1 0 00.98-.8L21 8H7" />
    </svg>
  );
}

function SpinnerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 2v4" />
      <path d="M12 18v4" />
      <path d="M4.93 4.93l2.83 2.83" />
      <path d="M16.24 16.24l2.83 2.83" />
      <path d="M2 12h4" />
      <path d="M18 12h4" />
      <path d="M4.93 19.07l2.83-2.83" />
      <path d="M16.24 7.76l2.83-2.83" />
    </svg>
  );
}
