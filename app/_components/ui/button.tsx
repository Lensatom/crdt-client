import Link from "next/link";
import React from "react";

type Size = "sm" | "md" | "lg" | "icon";
type Variant = "primary" | "ghost";

const baseClasses =
  "inline-flex cursor-pointer items-center justify-center border font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variantClasses: Record<Variant, string> = {
  primary: "border-black bg-black text-white hover:bg-white hover:text-black",
  ghost: "border-transparent bg-transparent text-black hover:border-black",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-3 text-base",
  icon: "p-2",
};

type CommonProps = {
  size?: Size;
  variant?: Variant;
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

export function Button({
  size = "md",
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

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
