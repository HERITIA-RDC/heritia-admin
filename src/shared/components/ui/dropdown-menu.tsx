import { Check, ChevronRight } from "lucide-react";
import { DropdownMenu as Primitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export const DropdownMenu = Primitive.Root;
export const DropdownMenuTrigger = Primitive.Trigger;
export const DropdownMenuGroup = Primitive.Group;
export const DropdownMenuSub = Primitive.Sub;
export function DropdownMenuContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof Primitive.Content>) { return <Primitive.Portal><Primitive.Content sideOffset={sideOffset} className={cn("z-50 min-w-44 rounded-lg border bg-popover p-1 text-sm shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out", className)} {...props} /></Primitive.Portal>; }
export function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Primitive.Item>) { return <Primitive.Item className={cn("flex cursor-default select-none items-center gap-2 rounded-md px-2 py-2 outline-none focus:bg-secondary data-[disabled]:opacity-50", className)} {...props} />; }
export function DropdownMenuCheckboxItem({ className, children, checked, ...props }: ComponentProps<typeof Primitive.CheckboxItem>) { return <Primitive.CheckboxItem checked={checked} className={cn("relative flex cursor-default select-none items-center rounded-md py-2 pr-2 pl-8 outline-none focus:bg-secondary", className)} {...props}><span className="absolute left-2"><Primitive.ItemIndicator><Check className="size-4" /></Primitive.ItemIndicator></span>{children}</Primitive.CheckboxItem>; }
export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof Primitive.Label>) { return <Primitive.Label className={cn("px-2 py-1.5 text-xs font-semibold text-muted-foreground", className)} {...props} />; }
export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Primitive.Separator>) { return <Primitive.Separator className={cn("my-1 h-px bg-border", className)} {...props} />; }
export function DropdownMenuSubTrigger({ className, children, ...props }: ComponentProps<typeof Primitive.SubTrigger>) { return <Primitive.SubTrigger className={cn("flex items-center rounded-md px-2 py-2 outline-none focus:bg-secondary data-[state=open]:bg-secondary", className)} {...props}>{children}<ChevronRight className="ml-auto size-4" /></Primitive.SubTrigger>; }
export function DropdownMenuSubContent({ className, ...props }: ComponentProps<typeof Primitive.SubContent>) { return <Primitive.Portal><Primitive.SubContent className={cn("z-50 min-w-40 rounded-lg border bg-popover p-1 text-sm shadow-lg", className)} {...props} /></Primitive.Portal>; }
