import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PackageSearch,
  ArrowLeftRight,
  Settings,
  ChevronRight,
  LucideIdCard,
  LucideUser2,
  LucideUserRoundCog,
  LucideBuilding2,
  LucideCog,
  LucideTruck,
  LucideBuilding,
  LucideMapPin,
  LucideAward,
  LucideTags,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { useUserContext } from '../contexts/UserContext';

interface SidebarProps {
  sidebarRef: React.RefObject<HTMLDivElement | null>;
  isSidebarExpanded: boolean;
}

export function Sidebar({ sidebarRef, isSidebarExpanded }: SidebarProps) {
  const { user } = useUserContext();
  const location = useLocation();
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const NAV_ITEMS = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
      category: 'home',
      access: true,
    },
    {
      label: 'Assets',
      to: '/assets',
      icon: PackageSearch,
      category: 'inventory',
      access: user?.role?.allowInventorySystemAccess,
    },
    {
      label: 'Transactions',
      to: '/transactions',
      icon: ArrowLeftRight,
      category: 'inventory',
      access: user?.role?.allowInventorySystemViewAuditTrail,
    },
    {
      label: 'Employees',
      to: '/um/employees',
      icon: LucideIdCard,
      category: 'user-management',
      access: user?.role?.allowUMAccess,
    },
    {
      label: 'Accounts',
      to: '/um/accounts',
      icon: LucideUser2,
      category: 'user-management',
      access: user?.role?.allowUMAccess,
    },
    {
      label: 'Departments',
      to: '/libraries/departments',
      icon: LucideBuilding2,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Categories',
      to: '/libraries/categories',
      icon: LucideTags,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Brands',
      to: '/libraries/brands',
      icon: LucideAward,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Locations',
      to: '/libraries/locations',
      icon: LucideMapPin,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Offices',
      to: '/libraries/offices',
      icon: LucideBuilding,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Suppliers',
      to: '/libraries/suppliers',
      icon: LucideTruck,
      category: 'libraries',
      access: user?.role?.allowLibrariesAccess,
    },
    {
      label: 'Roles',
      to: '/um/roles',
      icon: LucideCog,
      category: 'user-management',
      access: user?.role?.allowUMAccess,
    },
    {
      label: 'Positions',
      to: '/um/positions',
      icon: LucideUserRoundCog,
      category: 'user-management',
      access: user?.role?.allowUMAccess,
    },
  ];

  const groupedNavItems = Object.entries(
    NAV_ITEMS.reduce(
      (groups, item) => {
        const category = item.category || 'Other';

        if (!groups[category]) {
          groups[category] = [];
        }

        if (item.access) {
          groups[category].push(item);
        }

        return groups;
      },
      {} as Record<string, typeof NAV_ITEMS>
    )
  )
    .sort(([a], [b]) => {
      const priority = ['Home', 'Inventory'];

      const indexA = priority.indexOf(a);
      const indexB = priority.indexOf(b);

      if (indexA !== -1 || indexB !== -1) {
        return (indexA === -1 ? Infinity : indexA) - (indexB === -1 ? Infinity : indexB);
      }

      return a.localeCompare(b);
    })
    .filter((nav) => nav[1].length !== 0);

  return (
    <aside
      ref={sidebarRef}
      className={`sticky w-0 overflow-y-auto transition-all duration-300 ${isSidebarExpanded ? 'w-[250px]' : 'w-0'} h-fullflex-shrink-0 flex flex-col`}
    >
      {/* Logo */}
      <div
        className="flex h-16 items-center gap-3 border-b px-5 whitespace-nowrap"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            G-AMS
          </p>
          <p className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
            Gallius Shared Services, OPC
          </p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 whitespace-nowrap">
        <p
          className="mb-3 px-3 text-[10px] font-semibold tracking-widest uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Main Menu
        </p>

        {groupedNavItems.map(([category, items]) => {
          const isExpanded = expandedCategories[category] ?? true;

          return (
            <div key={category} className="mb-2">
              {/* Accordion Header */}
              <button
                onClick={() =>
                  setExpandedCategories((prev) => ({
                    ...prev,
                    [category]: !isExpanded,
                  }))
                }
                className="flex w-full cursor-pointer items-center justify-between px-3 py-2"
              >
                <span className="text-xs font-semibold tracking-wider uppercase">{category}</span>

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Accordion Content */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className={`flex flex-col gap-1 overflow-hidden`}>
                  {items.map((item) => {
                    const Icon = item.icon;

                    const isActive =
                      item.to === '/dashboard'
                        ? location.pathname === '/dashboard'
                        : location.pathname.startsWith(item.to);

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={`nav-item group ${isActive ? 'active' : ''}`}
                      >
                        <Icon size={17} className="shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        {isActive && <ChevronRight size={14} className="opacity-60" />}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="flex-shrink-0 border-t px-3 py-4" style={{ borderColor: 'var(--border)' }}>
        <button className="nav-item w-full">
          <Settings size={17} className="flex-shrink-0" />
          <span className="flex-1 text-left">Settings</span>
        </button>

        <div className="mt-3 rounded-lg p-3" style={{ backgroundColor: 'var(--accent-light)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {user?.employee?.firstName[0]}
              {user?.employee?.lastName[0]}
            </div>
            <div className="min-w-0">
              <p
                className="truncate text-xs font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {user?.employee?.firstName} {user?.employee?.lastName}
              </p>
              <p className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {user?.username}
              </p>
              <p className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {user?.role?.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
