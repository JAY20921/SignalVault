'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { signalsApi } from '@/services/api';
import { Signal, UserStats } from '@/types';
import toast from 'react-hot-toast';
import {
  TrendingUp,
  Plus,
  LogOut,
  BarChart3,
  Eye,
  Target,
  Activity,
  User,
  Settings,
  ChevronRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [recentSignals, setRecentSignals] = useState<Signal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Only load data when user is available (authentication handled by layout)
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  // Refresh data when the page gets focus (user returns from other tabs/pages)
  useEffect(() => {
    const handleFocus = () => {
      if (user && !isLoading) {
        loadDashboardData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user, isLoading]);

  const loadDashboardData = async () => {
    try {
      const [statsData, signalsData] = await Promise.all([
        signalsApi.getStats(),
        signalsApi.getMySignals({ limit: 5 }),
      ]);
      setStats(statsData);
      setRecentSignals(signalsData.signals);
    } catch (error: unknown) {
      console.error('Failed to load dashboard data:', error);
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        router.push('/auth/login');
      } else {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      router.push('/');
    } catch {
      toast.error('Failed to logout');
    }
  };

  const getSignalTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      BUY: 'text-green-400 bg-green-400/10',
      SELL: 'text-red-400 bg-red-400/10',
      HOLD: 'text-yellow-400 bg-yellow-400/10',
      WATCH: 'text-blue-400 bg-blue-400/10',
    };
    return colors[type] || 'text-slate-400 bg-slate-400/10';
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900/50 border-r border-slate-800/50 p-4 hidden lg:block">
        <div className="flex items-center space-x-2 mb-8">
          <TrendingUp className="w-8 h-8 text-primary-500" />
          <span className="text-xl font-bold text-white">SignalVault</span>
        </div>

        <nav className="space-y-2">
          <NavItem href="/dashboard" icon={<BarChart3 className="w-5 h-5" />} active>
            Dashboard
          </NavItem>
          <NavItem href="/dashboard/signals" icon={<Activity className="w-5 h-5" />}>
            My Signals
          </NavItem>
          <NavItem href="/dashboard/signals/new" icon={<Plus className="w-5 h-5" />}>
            New Signal
          </NavItem>
          {user?.role === 'ADMIN' && (
            <NavItem href="/dashboard/admin" icon={<Settings className="w-5 h-5" />}>
              Admin Panel
            </NavItem>
          )}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="p-3 rounded-lg bg-slate-800/50 mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                <User className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.firstName || user?.username}
                </p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="w-full justify-start">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-6 h-6 text-primary-500" />
              <span className="font-bold text-white">SignalVault</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome back, {user?.firstName || user?.username}!
              </h1>
              <p className="text-slate-400 mt-1">Here&apos;s your trading overview</p>
            </div>
            <div className="flex items-center gap-4 mt-4 sm:mt-0">
              <Button
                variant="outline"
                onClick={loadDashboardData}
                disabled={isLoading}
                size="sm"
              >
                {isLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Link href="/dashboard/signals/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Signal
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-900/50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                label="Total Signals"
                value={stats?.totalSignals || 0}
                icon={<Activity className="w-5 h-5" />}
                color="primary"
              />
              <StatCard
                label="Active Signals"
                value={stats?.activeSignals || 0}
                icon={<Target className="w-5 h-5" />}
                color="green"
              />
              <StatCard
                label="Total Views"
                value={stats?.totalViews || 0}
                icon={<Eye className="w-5 h-5" />}
                color="blue"
              />
              <StatCard
                label="Avg. Confidence"
                value={`${stats?.avgConfidence || 0}%`}
                icon={<BarChart3 className="w-5 h-5" />}
                color="purple"
              />
            </div>
          )}

          {/* Recent Signals */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Recent Signals</h2>
              <Link
                href="/dashboard/signals"
                className="text-sm text-primary-400 hover:text-primary-300 flex items-center"
              >
                View all
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-800/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recentSignals.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No signals yet</p>
                <Link href="/dashboard/signals/new" className="mt-4 inline-block">
                  <Button size="sm">Create your first signal</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSignals.map((signal) => (
                  <Link
                    key={signal.id}
                    href={`/dashboard/signals/${signal.id}`}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getSignalTypeColor(
                          signal.signalType
                        )}`}
                      >
                        {signal.signalType}
                      </span>
                      <div>
                        <p className="font-medium text-white">{signal.title}</p>
                        <p className="text-sm text-slate-400">{signal.asset}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-300">{signal.confidence}%</p>
                      <p className="text-xs text-slate-500">confidence</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({
  href,
  icon,
  children,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
        active
          ? 'bg-primary-500/10 text-primary-400'
          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
      }`}
    >
      {icon}
      <span className="font-medium">{children}</span>
    </Link>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: 'primary' | 'green' | 'blue' | 'purple';
}) {
  const colors = {
    primary: 'text-primary-400 bg-primary-500/10',
    green: 'text-green-400 bg-green-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
      <div className={`w-10 h-10 rounded-lg ${colors[color]} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
