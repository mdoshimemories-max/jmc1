import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Package, FolderTree, Tags, Boxes, ScrollText,
  LogOut, Menu, X, ExternalLink,
} from 'lucide-react';
import { useAuth, type UserRole } from '@/lib/auth';
import { useWishlistSync } from '@/lib/wishlistSync';
import Logo from '@/components/Logo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'content', 'warehouse'] },
  { to: '/admin/products', label: 'Products', icon: Package, roles: ['admin', 'content'] },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree, roles: ['admin', 'content'] },
  { to: '/admin/brands', label: 'Brands', icon: Tags, roles: ['admin', 'content'] },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes, roles: ['admin', 'warehouse'] },
  { to: '/admin/audit', label: 'Audit Log', icon: ScrollText, roles: ['admin'] },
];

export default function AdminLayout() {
  const { profile, signOut } = useAuth();
  useWishlistSync(profile?.id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const role = profile?.role;
  const items = NAV_ITEMS.filter((i) => role && i.roles.includes(role));

  const sidebar = (
    <div className="flex flex-col h-full bg-charcoal text-white w-60">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <Logo />
        <button className="lg:hidden p-1 text-white/70" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive || (item.to !== '/admin' && location.pathname.startsWith(item.to))
                  ? 'bg-primary text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4 space-y-2">
        <a href="/" className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors">
          <ExternalLink className="h-3.5 w-3.5" /> View public site
        </a>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{profile?.full_name ?? 'Staff'}</p>
            <p className="text-xs text-white/50 capitalize">{role ?? ''}</p>
          </div>
          <button onClick={() => void signOut()} className="p-2 text-white/60 hover:text-white rounded-lg hover:bg-white/10" aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40">{sidebar}</aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 lg:pl-60 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-charcoal text-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2 text-white/80" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <Logo />
            <div className="w-9" />
          </div>
        </header>
        <header className="hidden lg:flex sticky top-0 z-30 bg-white border-b border-charcoal/10 px-6 py-3 items-center justify-end">
          <span className="text-xs text-charcoal/50">Staff area — changes are logged</span>
        </header>

        <main className="p-4 lg:p-6 max-w-7xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
