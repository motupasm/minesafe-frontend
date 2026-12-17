import { Link } from "@tanstack/react-router";
import { NAV_ITEMS } from "@/components/shell/nav-items";
import { cn } from "@/lib/utils";

type NavListProps = {
  onNavigate?: () => void;
};

export function NavList({ onNavigate }: NavListProps) {
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: true }}
            onClick={onNavigate}
            className={cn(
              "flex h-11 items-center gap-3 rounded-md px-3 text-sm text-muted",
              "hover:bg-surface-2 hover:text-fg",
            )}
            activeProps={{
              className: "bg-surface-2 text-fg",
              "aria-current": "page",
            }}
          >
            <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
