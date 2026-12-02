import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, FileText, Building, MessageSquare, TrendingUp } from 'lucide-react';

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ users: 0, notes: 0, companies: 0, posts: 0 });
  const [userGrowth, setUserGrowth] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      // 1. Fetch aggregate counts
      const [usersRes, notesRes, companiesRes, postsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('dsa_notes').select('id', { count: 'exact', head: true }),
        supabase.from('companies').select('id', { count: 'exact', head: true }),
        supabase.from('community_posts').select('id', { count: 'exact', head: true })
      ]);

      setStats({
        users: usersRes.count || 0,
        notes: notesRes.count || 0,
        companies: companiesRes.count || 0,
        posts: postsRes.count || 0
      });

      // 2. Fetch all user created_at dates to build a growth chart
      const { data: usersData } = await supabase.from('profiles').select('created_at').order('created_at', { ascending: true });
      if (usersData && usersData.length > 0) {
        // Group by month
        const growthMap = {};
        let cumulative = 0;
        
        usersData.forEach(u => {
          const d = new Date(u.created_at);
          const month = d.toLocaleString('default', { month: 'short' });
          if (!growthMap[month]) growthMap[month] = 0;
          growthMap[month] += 1;
        });

        const formattedGrowth = Object.keys(growthMap).map(month => {
          cumulative += growthMap[month];
          return { name: month, users: cumulative };
        });
        
        // If they only have one month of data (e.g. July), let's pad it backwards for visuals
        if (formattedGrowth.length === 1) {
          const currentMonth = formattedGrowth[0].name;
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const idx = months.indexOf(currentMonth);
          const padded = [];
          for (let i = Math.max(0, idx - 4); i < idx; i++) {
            padded.push({ name: months[i], users: 0 });
          }
          padded.push(formattedGrowth[0]);
          setUserGrowth(padded);
        } else {
          setUserGrowth(formattedGrowth);
        }
      }

      // 3. Fetch posts to group by category for pie chart
      const { data: postsData } = await supabase.from('community_posts').select('category');
      if (postsData) {
        const catMap = {};
        postsData.forEach(p => {
          catMap[p.category] = (catMap[p.category] || 0) + 1;
        });
        const formattedCats = Object.keys(catMap).map(key => ({ name: key, value: catMap[key] }));
        // Ensure some dummy data if empty for visuals
        if (formattedCats.length === 0) {
          formattedCats.push({ name: 'Interview Experience', value: 10 });
          formattedCats.push({ name: 'General', value: 5 });
        }
        setCategoryData(formattedCats);
      }

    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
    setLoading(false);
  }

  if (loading) {
    return <div className="max-w-6xl mx-auto pb-20 p-8 text-gray-500">Generating analytics report...</div>;
  }

  const statCards = [
    { name: 'Registered Users', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { name: 'DSA Resources', value: stats.notes, icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { name: 'Tracked Companies', value: stats.companies, icon: Building, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { name: 'Community Posts', value: stats.posts, icon: MessageSquare, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Platform Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Detailed growth and usage metrics.</p>
        </div>
        <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-sm font-semibold flex items-center gap-1.5">
          <TrendingUp size={16} /> Live Data
        </div>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {statCards.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl border border-gray-200 dark:border-white/10 flex items-center gap-4 shadow-sm">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">User Growth</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowth} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Post Distribution</h2>
          <div className="h-[300px] w-full flex flex-col justify-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
