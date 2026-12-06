import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const buttonVariants = cva("button", {
  variants: { variant: { primary: "button-primary", outline: "button-outline", light: "button-light" } },
  defaultVariants: { variant: "primary" },
});

export function Button({ className, variant, asChild = false, ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component data-slot="button" className={buttonVariants({ variant, className })} {...props} />;
}

export function Action({ href, children, variant, className }: {
  href: string; children: ReactNode; variant?: VariantProps<typeof buttonVariants>["variant"]; className?: string;
}) {
  return <Button asChild variant={variant} className={className}>
    {href.startsWith("/") && !href.startsWith("//")
      ? <Link href={href}>{children}</Link>
      : <a href={href} rel="noopener noreferrer">{children}</a>}
  </Button>;
}
