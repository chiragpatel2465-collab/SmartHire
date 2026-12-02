import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  GitPullRequest,
  Calendar,
  BarChart3,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  ChevronsUpDown,
  Check,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    title: 'RECRUITMENT',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'jobs', label: 'Jobs', icon: Briefcase, badge: '12' },
      { id: 'candidates', label: 'Candidates', icon: Users, badge: '148' },
      { id: 'pipeline', label: 'Talent Pipeline', icon: GitPullRequest },
    ],
  },
  {
    title: 'COORDINATION',
    items: [
      { id: 'interviews', label: 'Interviews', icon: Calendar, badge: '4' },
      { id: 'messages', label: 'Messages', icon: MessageSquare, badge: '7', unread: true },
    ],
  },
  {
    title: 'INSIGHTS',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const WORKSPACES = [
  { id: 'eng', name: 'Engineering Hiring', role: '18 Open Roles', color: 'bg-indigo-600' },
  { id: 'exec', name: 'Executive Search', role: '4 Open Roles', color: 'bg-emerald-600' },
  { id: 'campus', name: 'Campus Recruiting', role: '32 Open Roles', color: 'bg-amber-600' },
];

const NavItem = ({ item, isActive, isCollapsed, onSelect }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = item.icon;

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        className={`group relative flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
          isActive
            ? 'text-indigo-600 dark:text-indigo-400'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
        } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
      >
        {/* Sliding active background */}
        {isActive && (
          <motion.div
            layoutId="activeSidebarPill"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute inset-0 rounded-xl bg-indigo-50/90 ring-1 ring-indigo-500/15 dark:bg-indigo-500/15 dark:ring-indigo-400/20"
          />
        )}

        {/* Left active accent indicator */}
        {isActive && (
          <motion.span
            layoutId="activeSidebarBar"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-600 dark:bg-indigo-400"
          />
        )}

        <div className="relative z-10 flex items-center gap-3 overflow-hidden">
          <div className="relative flex-shrink-0">
            <Icon
              className={`h-5 w-5 transition-transform duration-200 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 group-hover:scale-105 group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200'
              }`}
            />
            {isCollapsed && item.badge && (
              <span
                className={`absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                  item.unread ? 'bg-rose-500' : 'bg-indigo-500'
                }`}
              />
            )}
          </div>

          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.18 }}
                className="truncate whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Badge when expanded */}
        {!isCollapsed && item.badge && (
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`relative z-10 ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              item.unread
                ? 'bg-rose-500 text-white'
                : isActive
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {item.badge}
          </motion.span>
        )}
      </button>

      {/* Floating Tooltip when collapsed */}
      <AnimatePresence>
        {isCollapsed && isHovered && (
          <motion.div
            initial={{ opacity: 0, x: -6, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -6, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none fixed left-[88px] z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-slate-800 dark:ring-1 dark:ring-slate-700"
            style={{ marginTop: '-34px' }}
          >
            <span>{item.label}</span>
            {item.badge && (
              <span className="rounded bg-indigo-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                {item.badge}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function RecruiterSidebar({
  activeTab = 'overview',
  onTabChange = () => {},
  onPostJob = () => {},
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState(WORKSPACES[0]);

  const SidebarContent = ({ collapsed = false, isMobile = false }) => (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Top Section: Brand + Workspace Switcher + CTA */}
      <div className="space-y-4">
        {/* Brand Header */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  <span className="text-base font-bold tracking-tight">TalentPulse</span>
                  <span className="ml-1.5 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    ATS
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => !collapsed && setWorkspaceOpen((prev) => !prev)}
            className={`flex w-full items-center rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 text-left transition hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800 ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span
                className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${selectedWorkspace.color}`}
              >
                {selectedWorkspace.name.charAt(0)}
              </span>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {selectedWorkspace.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedWorkspace.role}
                  </p>
                </div>
              )}
            </div>
            {!collapsed && <ChevronsUpDown className="h-4 w-4 flex-shrink-0 text-slate-400" />}
          </button>

          {/* Workspace Dropdown */}
          <AnimatePresence>
            {workspaceOpen && !collapsed && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800"
              >
                {WORKSPACES.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      setSelectedWorkspace(ws);
                      setWorkspaceOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-700/70"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${ws.color}`} />
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">{ws.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{ws.role}</p>
                      </div>
                    </div>
                    {selectedWorkspace.id === ws.id && (
                      <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Primary Action Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          onClick={onPostJob}
          className={`flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 ${
            collapsed ? 'px-0' : 'px-3'
          }`}
        >
          <Plus className="h-4 w-4 flex-shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">Post New Job</span>}
        </motion.button>

        {/* Navigation Sections */}
        <nav className="space-y-5 pt-1">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsed ? (
                <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500">
                  {section.title}
                </p>
              ) : (
                <div className="mx-auto my-2 h-px w-6 bg-slate-200 dark:bg-slate-800" />
              )}

              {section.items.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  isActive={activeTab === item.id}
                  isCollapsed={collapsed}
                  onSelect={(id) => {
                    onTabChange(id);
                    if (isMobile) setMobileOpen(false);
                  }}
                />
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Recruiter Profile */}
      <div className="border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <div
          className={`flex items-center rounded-xl p-2 transition hover:bg-slate-100/80 dark:hover:bg-slate-800/70 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="relative flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80"
                alt="Sarah Jenkins"
                className="h-9 w-9 rounded-full object-cover ring-2 ring-indigo-500/20"
              />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Sarah Jenkins
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  Lead Tech Recruiter
                </p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Hamburger Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="fixed left-4 top-4 z-30 flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-sm lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 shadow-2xl lg:hidden dark:border-slate-800"
            >
              <SidebarContent collapsed={false} isMobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 264 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative hidden h-screen flex-shrink-0 border-r border-slate-200/90 lg:block dark:border-slate-800"
      >
        <SidebarContent collapsed={isCollapsed} />

        {/* Collapse / Expand Floating Toggle */}
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-7 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:scale-110 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          {isCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </motion.aside>
    </>
  );
}








