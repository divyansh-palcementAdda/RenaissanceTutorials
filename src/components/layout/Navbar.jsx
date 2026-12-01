import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../../services/authServices';

export default function Navbar({ onToggleSidebar }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  const user = getCurrentUser() || {
    name: 'Super Admin',
    email: 'admin@gmail.com',
    role: 'Super Admin',
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const notifications = [
    {
      id: 1,
      title: 'Student Registered',
      desc: 'Abhishek Sharma submitted registration for FUTURE UNLOCKED',
      time: '10m ago',
    },
    {
      id: 2,
      title: 'Certificate Issued',
      desc: 'Certificate CRT-2026-MP1001 dispatched via email',
      time: '15m ago',
    },
    {
      id: 3,
      title: 'Seminar Active',
      desc: 'Active seminar status confirmed with Renaissance University API',
      time: '1h ago',
    },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 shadow-xs">
      {/* Left side: Hamburger toggle + Brand pill */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="hidden sm:flex items-center space-x-2 text-xs text-gray-500">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-gray-900">Renaissance Tutorials</span>
          <span className="text-gray-400">·</span>
          <span>Certificate Issuance Control Center</span>
        </div>
      </div>

      {/* Right side: Notifications + User Dropdown */}
      <div className="flex items-center space-x-3">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            aria-label="View notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-3 shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-900">
                  Registration & Issuance Alerts
                </span>
                <span
                  onClick={() => setNotificationsOpen(false)}
                  className="text-[10px] font-semibold text-emerald-600 cursor-pointer hover:underline"
                >
                  Clear
                </span>
              </div>
              <div className="divide-y divide-gray-100 mt-1 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="py-2.5 px-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-gray-900">{n.title}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{n.desc}</p>
                    <span className="text-[10px] text-gray-400 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Button */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-2.5 rounded-xl border border-gray-200 bg-gray-50 p-1.5 pr-2.5 hover:bg-gray-100 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-gray-900 leading-tight">{user.name}</p>
              <p className="text-[10px] text-gray-500">{user.email}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </button>

          {/* Profile Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
              <div className="border-b border-gray-100 px-3 py-2">
                <p className="text-xs font-semibold text-gray-900">{user.name}</p>
                <div className="flex items-center space-x-1 text-[11px] text-emerald-600 mt-0.5">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{user.role || 'Super Admin'}</span>
                </div>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/students');
                  }}
                  className="flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                >
                  <User className="h-4 w-4 text-gray-400" />
                  <span>Student Directory</span>
                </button>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/certificates');
                  }}
                  className="flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                >
                  <Award className="h-4 w-4 text-gray-400" />
                  <span>Certificates Tracker</span>
                </button>
              </div>

              <div className="border-t border-gray-100 pt-1">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center space-x-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
