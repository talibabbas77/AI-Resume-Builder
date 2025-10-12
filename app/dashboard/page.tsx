'use client';

import { motion } from 'framer-motion';
import { FileText, Users, TrendingUp, Clock, CheckCircle, Plus, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalResumes: number;
  avgATSScore: number;
  resumesThisMonth: number;
  resumesThisWeek: number;
  plan: string;
  userName: string;
}

interface Activity {
  id: string;
  action: string;
  item: string;
  time: string;
  type: string;
  atsScore?: number;
}

const DashboardPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats');
      setStats(response.data.stats);
      setRecentActivity(response.data.recentActivity);
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status !== 401) {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { 
      title: 'Create New Resume', 
      description: 'Start building your next resume', 
      icon: Plus,
      onClick: () => router.push('/dashboard/resumes/create')
    },
    { 
      title: 'Browse Templates', 
      description: 'Choose from ATS-friendly templates', 
      icon: FileText,
      onClick: () => router.push('/dashboard/templates')
    },
    { 
      title: 'View All Resumes', 
      description: 'Manage your resume collection', 
      icon: TrendingUp,
      onClick: () => router.push('/dashboard/resumes')
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  const statsData = [
    {
      title: 'Total Resumes',
      value: stats?.totalResumes.toString() || '0',
      change: `+${stats?.resumesThisMonth || 0} this month`,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Avg ATS Score',
      value: `${stats?.avgATSScore || 0}%`,
      change: `${stats?.resumesThisWeek || 0} updated this week`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Created This Month',
      value: stats?.resumesThisMonth.toString() || '0',
      change: 'Keep building!',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Updated This Week',
      value: stats?.resumesThisWeek.toString() || '0',
      change: 'Stay current',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {stats?.userName || 'User'}!</h1>
          <p className="text-purple-100 mb-6">
            You're making great progress. Keep building amazing resumes that get you noticed.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/dashboard/resumes/create')}
            className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200"
          >
            Create New Resume
          </motion.button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                <p className="text-xs text-green-600">{stat.change}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                      onClick={() => router.push(`/dashboard/resumes/edit/${activity.id}`)}
                    >
                      <div className={`w-2 h-2 rounded-full ${activity.type === 'create' ? 'bg-green-600' : 'bg-purple-600'}`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                        <p className="text-sm text-gray-600">{activity.item}</p>
                        {activity.atsScore !== undefined && (
                          <p className="text-xs text-blue-600 mt-1">ATS Score: {activity.atsScore}%</p>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">{activity.time}</span>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>No activity yet. Create your first resume!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              <div className="space-y-4">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <motion.button
                      key={action.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={action.onClick}
                      className="w-full p-4 text-left rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Icon className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{action.title}</p>
                          <p className="text-sm text-gray-600">{action.description}</p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Plan Status */}
            <div className="bg-gradient-to-r from-purple-50 to-orange-50 rounded-xl border border-purple-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {stats?.plan ? stats.plan.charAt(0).toUpperCase() + stats.plan.slice(1) : 'Free'} Plan
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {stats?.plan === 'professional' || stats?.plan === 'enterprise'
                  ? "You have access to all premium features including AI-powered resume building."
                  : "Upgrade to access premium templates and AI features."}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Resumes created</span>
                  <span className="font-medium">
                    {stats?.totalResumes || 0} / {stats?.plan === 'free' ? '3' : 'Unlimited'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg ATS Score</span>
                  <span className="font-medium">{stats?.avgATSScore || 0}%</span>
                </div>
              </div>
              {stats?.plan === 'free' && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full mt-4 bg-gradient-to-r from-purple-600 to-orange-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-orange-600 transition-all duration-200"
                >
                  Upgrade Now
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
  );
};

export default DashboardPage;
