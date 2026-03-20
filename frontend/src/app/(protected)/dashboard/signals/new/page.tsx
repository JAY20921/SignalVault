'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { signalsApi } from '@/services/api';
import { SignalType, RiskLevel } from '@/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const signalSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  asset: z.string().min(1, 'Asset is required').max(20),
  signalType: z.enum(['BUY', 'SELL', 'HOLD', 'WATCH']),
  entryPrice: z.coerce.number().positive().optional().or(z.literal('')),
  targetPrice: z.coerce.number().positive().optional().or(z.literal('')),
  stopLoss: z.coerce.number().positive().optional().or(z.literal('')),
  confidence: z.coerce.number().min(0).max(100).default(50),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'EXTREME']).default('MEDIUM'),
  reasoning: z.string().max(5000).optional(),
  tags: z.string().optional(),
  isPublic: z.boolean().default(false),
});

type SignalForm = z.infer<typeof signalSchema>;

export default function NewSignalPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignalForm>({
    resolver: zodResolver(signalSchema),
    defaultValues: {
      confidence: 50,
      riskLevel: 'MEDIUM',
      signalType: 'BUY',
      isPublic: false,
    },
  });

  const watchedConfidence = watch('confidence', 50);

  const onSubmit = async (data: SignalForm) => {
    setIsLoading(true);
    try {
      const payload = {
        title: data.title,
        description: data.description,
        asset: data.asset.toUpperCase(),
        signalType: data.signalType as SignalType,
        entryPrice: data.entryPrice ? Number(data.entryPrice) : undefined,
        targetPrice: data.targetPrice ? Number(data.targetPrice) : undefined,
        stopLoss: data.stopLoss ? Number(data.stopLoss) : undefined,
        confidence: data.confidence,
        riskLevel: data.riskLevel as RiskLevel,
        reasoning: data.reasoning || undefined,
        tags: data.tags
          ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
          : undefined,
        isPublic: data.isPublic,
      };

      await signalsApi.create(payload);
      toast.success('Signal created successfully!');
      router.push('/dashboard');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to create signal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/signals" className="text-slate-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Create New Signal</h1>
              <p className="text-sm text-slate-400">Add a new trading signal to your vault</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Info */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white mb-4">Basic Information</h2>

            <Input
              id="title"
              label="Signal Title"
              placeholder="e.g., BTC Bullish Breakout"
              error={errors.title?.message}
              {...register('title')}
            />

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">Description</label>
              <textarea
                {...register('description')}
                placeholder="Describe your trading signal..."
                rows={4}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
              {errors.description?.message && (
                <p className="text-sm text-red-400 mt-1">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                id="asset"
                label="Asset Symbol"
                placeholder="e.g., BTC, ETH, AAPL"
                error={errors.asset?.message}
                {...register('asset')}
              />

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">Signal Type</label>
                <select
                  {...register('signalType')}
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="BUY">Buy</option>
                  <option value="SELL">Sell</option>
                  <option value="HOLD">Hold</option>
                  <option value="WATCH">Watch</option>
                </select>
              </div>
            </div>
          </div>

          {/* Price Targets */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white mb-4">Price Targets (Optional)</h2>

            <div className="grid grid-cols-3 gap-4">
              <Input
                id="entryPrice"
                type="number"
                step="any"
                label="Entry Price"
                placeholder="0.00"
                {...register('entryPrice')}
              />
              <Input
                id="targetPrice"
                type="number"
                step="any"
                label="Target Price"
                placeholder="0.00"
                {...register('targetPrice')}
              />
              <Input
                id="stopLoss"
                type="number"
                step="any"
                label="Stop Loss"
                placeholder="0.00"
                {...register('stopLoss')}
              />
            </div>
          </div>

          {/* Risk & Confidence */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white mb-4">Risk Assessment</h2>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">Risk Level</label>
                <select
                  {...register('riskLevel')}
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="LOW">Low Risk</option>
                  <option value="MEDIUM">Medium Risk</option>
                  <option value="HIGH">High Risk</option>
                  <option value="EXTREME">Extreme Risk</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">
                  Confidence: {watchedConfidence}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  {...register('confidence')}
                  className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Reasoning (Optional)
              </label>
              <textarea
                {...register('reasoning')}
                placeholder="Explain your analysis..."
                rows={3}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Settings */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white mb-4">Settings</h2>

            <Input
              id="tags"
              label="Tags (comma-separated)"
              placeholder="crypto, bitcoin, breakout"
              {...register('tags')}
            />

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isPublic"
                {...register('isPublic')}
                className="w-4 h-4 rounded border-dark-600 text-primary-500 focus:ring-primary-500 bg-dark-800"
              />
              <label htmlFor="isPublic" className="text-sm text-slate-200">
                Make this signal public (visible to all users)
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-4">
            <Link href="/dashboard/signals">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" isLoading={isLoading}>
              Create Signal
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
