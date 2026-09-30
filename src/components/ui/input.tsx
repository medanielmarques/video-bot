import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "h-11 w-full rounded-xl border border-[#cad7ce] bg-white px-4 text-sm text-[#142c25] outline-none placeholder:text-[#8a9b91] focus:border-[#318a63] focus:ring-2 focus:ring-[#d9eee0]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
