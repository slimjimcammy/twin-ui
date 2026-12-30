import { cn } from "../cn";
import { cva, type VariantProps } from "class-variance-authority";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
  className?: string;
}

const primary = "bg-primary hover:bg-secondary hover:border-transparent transition-all duration-150";
const secondary = "bg-light text-dark border-transparent hover:bg-subtitle hover:text-light";

const buttonVariants = cva("hover:cursor-pointer", {
  variants: {
    variant: {
      primary,
      secondary,
      outline: [
        primary, "text-light border border-line",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary",
      ],
      muted: [primary, "text-subtitle hover:text-light"],
      prominent: [
        secondary, "font-header font-bold",
        "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-light disabled:hover:text-dark",
      ],
      disabled: ["bg-primary", "text-subtitle", "hover:cursor-not-alowed", "opacity-50"],
    },
    width: {
      default: "w-fit",
      stretch: "w-full",
    },
    rounded: {
      none: "",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      circle: "rounded-full",
    },
    size: {
      default: "px-md py-sm text-md",
      sm: "px-sm py-xs text-sm",
      md: "px-md py-sm text-md",
      lg: "px-lg py-md text-lg",
      centeredSm: "p-sm text-sm",
      centeredMd: "p-md text-md",
      centeredLg: "p-lg text-lg",
    },
    align: {
      none: "",
      center: "mx-auto",
    },
    shape: {
      default: " ",
      circle: " rounded-full aspect-square",
    },
  },
  defaultVariants: {
    variant: "primary",
    width: "default",
    size: "default",
    rounded: "md",
    align: "center",
  },
});

export default function Button({
  children,
  className,
  variant,
  width,
  size,
  rounded,
  align,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        buttonVariants({ variant, width, size, rounded, align }),
        className
      )}
    >
      {children}
    </button>
  );
}
