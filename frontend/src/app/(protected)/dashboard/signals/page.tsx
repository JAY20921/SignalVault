'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { signalsApi, SignalFilters } from '@/services/api';
import { Signal } from '@/types';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit,
  Eye,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function SignalsPage() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<SignalFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadSignals();
  }, [page, filters]);

  const loadSignals = async () => {
    setIsLoading(true);
    try {
      const { signals: data, meta } = await signalsApi.getMySignals({
        page,
        limit: 10,
        search: search || undefined,
        ...filters,
      });
      setSignals(data);
      setTotalPages(meta.totalPages);
    } catch {
      toast.error('Failed to load signals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadSignals();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await signalsApi.delete(id);
      toast.success('Signal deleted successfully');
      loadSignals();
    } catch {
      toast.error('Failed to delete signal');
    }
  };

  const getSignalTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      BUY: 'text-green-400 bg-green-400/10 border-green-400/30',
      SELL: 'text-red-400 bg-red-400/10 border-red-400/30',
      HOLD: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
      WATCH: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    };
    return colors[type] || 'text-slate-400 bg-slate-400/10';
  };

  const getRiskColor = (risk: string) => {
    const colors: Record<string, string> = {
      LOW: 'text-green-400',
      MEDIUM: 'text-yellow-400',
      HIGH: 'text-orange-400',
      EXTREME: 'text-red-400',
    };
    return colors[risk] || 'text-slate-400';
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-slate-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">My Signals</h1>
                <p className="text-sm text-slate-400">Manage your trading signals</p>
              </div>
            </div>
            <Link href="/dashboard/signals/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Signal
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search signals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </form>

          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
              <select
                value={filters.signalType || ''}
                onChange={(e) =>
                  setFilters({ ...filters, signalType: e.target.value || undefined })
                }
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Types</option>
                <option value="BUY">Buy</option>
                <option value="SELL">Sell</option>
                <option value="HOLD">Hold</option>
                <option value="WATCH">Watch</option>
              </select>
              <select
                value={filters.riskLevel || ''}
                onChange={(e) =>
                  setFilters({ ...filters, riskLevel: e.target.value || undefined })
                }
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Risk Levels</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="EXTREME">Extreme</option>
              </select>
              <select
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value || undefined })
                }
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
                <option value="EXPIRED">Expired</option>
              </select>
              <Button
                variant="ghost"
                onClick={() => {
                  setFilters({});
                  setSearch('');
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* Signals List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-900/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : signals.length === 0 ? (
          <div className="text-center py-20">
            <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No signals found</h2>
            <p className="text-slate-400 mb-6">
              {search || Object.keys(filters).length > 0
                ? 'Try adjusting your search or filters'
                : 'Create your first signal to get started'}
            </p>
            <Link href="/dashboard/signals/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Signal
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {signals.map((signal) => (
                <div
                  key={signal.id}
                  className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-5 hover:border-slate-700/50 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-medium border ${getSignalTypeColor(
                          signal.signalType
                        )}`}
                      >
                        {signal.signalType}
                      </span>
                      <div>
                        <h3 className="font-semibold text-white">{signal.title}</h3>
                        <p className="text-sm text-slate-400 mt-1">
                          {signal.asset} &bull;{' '}
                          <span className={getRiskColor(signal.riskLevel)}>
                            {signal.riskLevel} Risk
                          </span>{' '}
                          &bull; {signal.confidence}% confidence
                        </p>
                        <p className="text-sm text-slate-500 mt-2 line-clamp-1">
                          {signal.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          signal.isPublic
                            ? 'text-green-400 bg-green-400/10'
                            : 'text-slate-400 bg-slate-400/10'
                        }`}
                      >
                        {signal.isPublic ? 'Public' : 'Private'}
                      </span>
                      <Link href={`/dashboard/signals/${signal.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={`/dashboard/signals/${signal.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(signal.id, signal.title)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <span className="text-slate-400">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
