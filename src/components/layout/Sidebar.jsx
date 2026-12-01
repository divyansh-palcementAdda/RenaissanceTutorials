import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import ruLogo from '../../assets/png/RU Logo.png';
import {
  GraduationCap,
  Users,
  Award,
  LayoutDashboard,
  Settings,
  LogOut,
  X,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Shield,
} from 'lucide-react';
import { getCurrentUser, logout } from '../../services/authServices';

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Keep Settings open if currently on a settings sub-route
  const [settingsOpen, setSettingsOpen] = useState(
    location.pathname.startsWith('/settings')
  );
  const currentUser = getCurrentUser() || {
    name: 'Super Admin',
    email: 'admin@gmail.com',
    role: 'Super Admin',
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'All Students',
      path: '/students',
      icon: GraduationCap,
    },
    {
      name: 'Seminars',
      path: '/seminars',
      icon: Calendar,
    },
    {
      name: 'Certificates',
      path: '/certificates',
      icon: Award,
    },
    {
      name: 'All Users',
      path: '/users',
      icon: Users,
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: Settings,
      children: [
        {
          name: 'Roles & Permissions',
          path: '/settings/roles',
          icon: Shield,
        },
      ],
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white text-gray-800 transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand Header */}
        <div className="flex h-18 items-center justify-between border-b border-gray-200 px-4 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-sm border border-gray-200">
              <img
                src={ruLogo}
                alt="Renaissance University"
                className="h-full w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-gray-900 leading-tight">
                Renaissance Univ.
              </h1>
              <p className="text-[10px] text-emerald-600 font-semibold tracking-wider uppercase">
                Admin & Certificates
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Certificate & Student Portal
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;

              // ── Item with sub-menu (e.g. Settings) ──────────────────────
              if (item.children) {
                const isParentActive = location.pathname.startsWith(item.path);
                return (
                  <div key={item.path}>
                    {/* Parent toggle button */}
                    <button
                      onClick={() => setSettingsOpen((o) => !o)}
                      className={`group w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${isParentActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon
                          className={`h-5 w-5 transition-colors ${isParentActive
                              ? 'text-emerald-600'
                              : 'text-gray-400 group-hover:text-emerald-600'
                            }`}
                        />
                        <span>{item.name}</span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 transition-transform duration-200 ${settingsOpen ? 'rotate-90 text-emerald-600' : 'text-gray-400'
                          }`}
                      />
                    </button>

                    {/* Sub-items */}
                    {settingsOpen && (
                      <div className="mt-1 ml-4 pl-3 border-l border-gray-200 space-y-1">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              onClick={() => {
                                if (window.innerWidth < 768) onClose();
                              }}
                              className={({ isActive }) =>
                                `group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 ${isActive
                                  ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <div className="flex items-center space-x-2.5">
                                    <ChildIcon
                                      className={`h-4 w-4 transition-colors ${isActive
                                          ? 'text-white'
                                          : 'text-gray-400 group-hover:text-emerald-600'
                                        }`}
                                    />
                                    <span>{child.name}</span>
                                  </div>
                                  <ChevronRight
                                    className={`h-3.5 w-3.5 opacity-0 transition-opacity ${isActive ? 'opacity-100 text-white' : 'group-hover:opacity-75'
                                      }`}
                                  />
                                </>
                              )}
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // ── Regular nav item ─────────────────────────────────────────
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      onClose();
                    }
                  }}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${isActive
                      ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center space-x-3">
                        <Icon
                          className={`h-5 w-5 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-emerald-600'
                            }`}
                        />
                        <span>{item.name}</span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 opacity-0 transition-opacity ${isActive ? 'opacity-100 text-white' : 'group-hover:opacity-75'
                          }`}
                      />
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Active Seminar Card in Sidebar */}
          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold mb-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Live Seminar Active</span>
            </div>
            <p className="font-bold text-gray-900 leading-tight">FUTURE UNLOCKED</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Indore Campus Seminar</p>
          </div>
        </div>

        {/* User Card & Logout Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center space-x-3 mb-3 px-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-gray-900 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{currentUser.role || 'Admin'}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center space-x-2 rounded-xl border border-gray-200 bg-white py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
