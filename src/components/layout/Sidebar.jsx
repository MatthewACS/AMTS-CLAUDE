"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store";
import { useSidebarStore } from "@/store";
import Link from "next/link";
import { cn } from "@/lib/utils";

import {
  LayoutDashboard,
  MapPin,
  Building2,
  Users,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    submenu: null,
  },
  {
    title: "Master Location",
    href: "#",
    icon: MapPin,
    submenu: [
      { title: "Area", href: "/master-location/area" },
      { title: "Building", href: "/master-location/building" },
      { title: "Floor", href: "/master-location/floor" },
      { title: "Room", href: "/master-location/room" },
    ],
  },
  {
    title: "Master Vendor",
    href: "/master-vendor",
    icon: Users,
    submenu: null,
  },
  {
    title: "Master Asset Class",
    href: "#",
    icon: Building2,
    submenu: [
      { title: "Group", href: "/master-asset-class/group" },
      { title: "Sub Group", href: "/master-asset-class/sub-group" },
      { title: "Category", href: "/master-asset-class/category" },
      { title: "Class", href: "/master-asset-class/class" },
      { title: "Sub Class", href: "/master-asset-class/sub-class" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { collapsed, toggle, open, close } = useSidebarStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
        open();
      } else {
        close();
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [open, close]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-gray-200">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <div className="flex items-center gap-2 font-semibold text-lg text-gray-900">
          <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">MD</span>
          </div>
          {!collapsed && (
            <span className="hidden md:block">
              Master Data Management
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href ||
              (item.submenu &&
                item.submenu.some((subItem) =>
                  pathname.startsWith(subItem.href)
                ));

            if (!item.submenu) {
              return (
                <li key={item.title}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span>{item.title}</span>}
                  </Link>
                </li>
              );
            }

            return (
              <li key={item.title}>
                <MenuWithSubmenu
                  item={item}
                  isActive={isActive}
                  collapsed={collapsed}
                />
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
            <span className="text-xs font-medium text-gray-600">
              {user?.full_name?.charAt(0) || "U"}
            </span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.full_name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );

  if (mobileMenuOpen) {
    return (
      <>
        <div
          className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className="fixed left-0 top-0 z-50 h-full w-80">
          <SidebarContent />
        </div>
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="fixed left-4 top-4 z-40 lg:hidden p-2 bg-white rounded-lg shadow-md border border-gray-200"
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      <div className={cn(
        "fixed left-0 top-0 z-40 h-full transition-all duration-300 ease-in-out lg:translate-x-0",
        !collapsed ? "w-64" : "w-20"
      )}>
        <SidebarContent />
      </div>
    </>
  );
}

function MenuWithSubmenu({ item, isActive, collapsed }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const hasActiveSubmenu = item.submenu?.some((subItem) =>
    pathname.startsWith(subItem.href)
  );

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive || hasActiveSubmenu
            ? "bg-indigo-50 text-indigo-600"
            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        )}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {!collapsed && <span>{item.title}</span>}
        {!collapsed && (
          <ChevronDown
            className={cn(
              "ml-auto h-4 w-4 transition-transform",
              isOpen ? "rotate-180" : ""
            )}
          />
        )}
      </button>

      {isOpen && !collapsed && (
        <ul className="mt-1 space-y-1 border-l-2 border-indigo-100 pl-8">
          {item.submenu?.map((subItem) => {
            const isSubActive = pathname === subItem.href;
            return (
              <li key={subItem.title}>
                <Link
                  href={subItem.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isSubActive
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  {subItem.title}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
