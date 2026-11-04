import Link from "next/link";
import React from "react";

type Size = "md" | "lg";

const baseClasses =
  "inline-flex cursor-pointer items-center justify-center border border-black bg-black text-base font-semibold text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-60";

const sizeClasses: Record<Size, string> = {
  md: "px-6 py-3",
  lg: "px-8 py-3",
};

type CommonProps = {
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  Omit<React.ComponentProps<typeof Link>, keyof CommonProps> & {
    href: React.ComponentProps<typeof Link>["href"];
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button({ size = "md", className = "", children, ...props }: ButtonProps) {
  const classes = `${baseClasses} ${sizeClasses[size]} ${className}`.trim();

  // Pass `href` to render a link that looks like a button.
  if (props.href !== undefined) {
    return (
      <Link {...(props as ButtonAsLink)} className={classes}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = props as ButtonAsButton;
  return (
    <button type={type} {...buttonProps} className={classes}>
      {children}
    </button>
  );
}
