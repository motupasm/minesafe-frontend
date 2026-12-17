import {
  Bell,
  ChartLine,
  LayoutDashboard,
  Map,
  Radio,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  to: "/" | "/dashboard" | "/sensors" | "/alerts" | "/analytics" | "/settings";
  label: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/", label: "Mine Map", icon: Map },
  { to: "/sensors", label: "Sensors", icon: Radio },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/analytics", label: "Analytics", icon: ChartLine },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const PAGE_TITLES: Record<NavItem["to"], string> = {
  "/": "Mine map",
  "/dashboard": "Dashboard",
  "/sensors": "Sensors",
  "/alerts": "Alerts",
  "/analytics": "Analytics",
  "/settings": "Settings",
};
