'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { signalsApi } from '@/services/api';
import { Signal } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Calendar,
  User,
  Globe,
  Lock,
} from 'lucide-react';
import Button from '@/components/ui/Button';

export default function SignalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [signal, setSignal] = useState<Signal | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const signalId = params.id as string;

  useEffect(() => {
    loadSignal();
  }, [signalId]);

  const loadSignal = async () => {
    try {
      const data = await signalsApi.getById(signalId);
      setSignal(data);
    } catch {
      toast.error('Signal not found');
      router.push('/dashboard/signals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!signal) return;
    if (!confirm(`Are you sure you want to delete "${signal.title}"?`)) return;

    try {
      await signalsApi.delete(signal.id);
      toast.success('Signal deleted');
      router.push('/dashboard/signals');
    } catch {
      toast.error('Failed to delete signal');
    }
  };

  const getSignalTypeIcon = (type: string) => {
    switch (type) {
      case 'BUY':
        return <TrendingUp className="w-6 h-6" />;
      case 'SELL':
        return <TrendingDown className="w-6 h-6" />;
      default:
        return <Target className="w-6 h-6" />;
    }
  };

  const getSignalTypeStyle = (type: string) => {
    const styles: Record<string, string> = {
      BUY: 'text-green-400 bg-green-400/10 border-green-400/30',
      SELL: 'text-red-400 bg-red-400/10 border-red-400/30',
      HOLD: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
      WATCH: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    };
    return styles[type] || 'text-slate-400 bg-slate-400/10';
  };

  const getRiskStyle = (risk: string) => {
    const styles: Record<string, string> = {
      LOW: 'text-green-400 bg-green-400/10',
      MEDIUM: 'text-yellow-400 bg-yellow-400/10',
      HIGH: 'text-orange-400 bg-orange-400/10',
      EXTREME: 'text-red-400 bg-red-400/10',
    };
    return styles[risk] || 'text-slate-400 bg-slate-400/10';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!signal) return null;

  const isOwner = user?.id === signal.authorId || user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard/signals" className="text-slate-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">{signal.title}</h1>
                <p className="text-sm text-slate-400">{signal.asset}</p>
              </div>
            </div>
            {isOwner && (
              <div className="flex items-center gap-2">
                <Link href={`/dashboard/signals/${signal.id}/edit`}>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </Link>
                <Button variant="danger" size="sm" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-6">
          {/* Signal Overview */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-lg font-semibold border ${getSignalTypeStyle(
                  signal.signalType
                )}`}
              >
                {getSignalTypeIcon(signal.signalType)}
                {signal.signalType}
              </span>
              <span className={`px-3 py-1 rounded-lg text-sm ${getRiskStyle(signal.riskLevel)}`}>
                <AlertTriangle className="w-4 h-4 inline mr-1" />
                {signal.riskLevel} Risk
              </span>
              <span className="px-3 py-1 rounded-lg text-sm bg-slate-800 text-slate-300">
                {signal.isPublic ? (
                  <>
                    <Globe className="w-4 h-4 inline mr-1" />
                    Public
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 inline mr-1" />
                    Private
                  </>
                )}
              </span>
            </div>

            <p className="text-slate-300 text-lg">{signal.description}</p>

            {signal.tags && signal.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {signal.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 rounded bg-slate-800 text-slate-400 text-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Price Targets */}
          {(signal.entryPrice || signal.targetPrice || signal.stopLoss) && (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Price Targets</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-slate-800/50">
                  <p className="text-sm text-slate-400 mb-1">Entry</p>
                  <p className="text-xl font-bold text-white">
                    {signal.entryPrice ? `$${Number(signal.entryPrice).toLocaleString()}` : '-'}
                  </p>
                </div>
                <div className="text-center p-4 rounded-lg bg-green-400/10">
                  <p className="text-sm text-green-400 mb-1">Target</p>
                  <p className="text-xl font-bold text-green-400">
                    {signal.targetPrice ? `$${Number(signal.targetPrice).toLocaleString()}` : '-'}
                  </p>
                </div>
                <div className="text-center p-4 rounded-lg bg-red-400/10">
                  <p className="text-sm text-red-400 mb-1">Stop Loss</p>
                  <p className="text-xl font-bold text-red-400">
                    {signal.stopLoss ? `$${Number(signal.stopLoss).toLocaleString()}` : '-'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Confidence & Stats */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Confidence</h2>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all"
                      style={{ width: `${signal.confidence}%` }}
                    />
                  </div>
                </div>
                <span className="text-2xl font-bold text-white">{signal.confidence}%</span>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Stats</h2>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-sm text-slate-400">Views</p>
                  <p className="text-xl font-bold text-white flex items-center">
                    <Eye className="w-5 h-5 mr-2 text-slate-400" />
                    {signal.viewCount}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Status</p>
                  <p className="text-xl font-bold text-white">{signal.status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Reasoning */}
          {signal.reasoning && (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Analysis & Reasoning</h2>
              <p className="text-slate-300 whitespace-pre-wrap">{signal.reasoning}</p>
            </div>
          )}

          {/* Meta Info */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6">
            <div className="flex flex-wrap gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Created by {signal.author?.username || 'Unknown'}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(signal.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
