import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { MessageSquare, ThumbsUp, Filter, Plus, Clock, MessageCircle, MoreHorizontal, User } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = [
  'All', 'Interview Experience', 'Placement Journey', 
  'Internship', 'Coding', 'Academics', 'General Discussion'
];

export default function CommunityBoard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function fetchPosts() {
      try {
        let query = supabase
          .from('community_posts')
          .select(`
            *,
            profiles:author_id (full_name, avatar_url),
            post_comments (count),
            likes (count)
          `)
          .order('created_at', { ascending: false });

        if (activeCategory !== 'All') {
          query = query.eq('category', activeCategory);
        }

        const { data, error } = await query;
        if (!error && data) {
          setPosts(data);
        }
      } catch (err) {
        console.error('Error fetching community posts', err);
      } finally {
        setLoading(false);
      }
    }
    
    setLoading(true);
    fetchPosts();
  }, [activeCategory]);

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-8 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar - Categories */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-white/10 p-4 sticky top-20 shadow-sm">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2 flex items-center gap-2">
              <Filter size={14} /> Categories
            </h2>
            <div className="space-y-1">
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeCategory === category
                      ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            
            <hr className="my-6 border-gray-100 dark:border-white/5" />
            
            <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-colors">
              <Plus size={18} /> Create Post
            </button>
          </div>
        </div>

        {/* Main Feed */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {activeCategory === 'All' ? 'Community Feed' : activeCategory}
            </h1>
            <div className="flex bg-white dark:bg-[#1a1a1a] rounded-lg border border-gray-200 dark:border-white/10 p-1">
              <button className="px-4 py-1.5 text-sm font-semibold rounded-md bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white">Newest</button>
              <button className="px-4 py-1.5 text-sm font-medium rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-white">Trending</button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 dark:bg-white/5 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post, idx) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-white/10 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {post.profiles?.avatar_url ? (
                        <img src={post.profiles.avatar_url} alt="author" className="w-10 h-10 rounded-full" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                          <User size={20} />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">
                          {post.profiles?.full_name || 'Anonymous User'}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(post.created_at)}</span>
                          <span>•</span>
                          <span className="bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded font-medium">{post.category}</span>
                        </div>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{post.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6 line-clamp-3">
                    {post.content}
                  </p>
                  
                  <div className="flex items-center gap-6 border-t border-gray-100 dark:border-white/5 pt-4">
                    <button className="flex items-center gap-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium">
                      <ThumbsUp size={18} /> {post.likes?.[0]?.count || 0} Likes
                    </button>
                    <button className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-sm font-medium">
                      <MessageCircle size={18} /> {post.post_comments?.[0]?.count || 0} Comments
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-dashed border-gray-200 dark:border-white/10">
              <MessageSquare size={48} className="mx-auto text-gray-300 dark:text-white/20 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Posts Yet</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
                Be the first to share your experience or start a discussion in the {activeCategory} category.
              </p>
              <button className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-sm transition-colors">
                <Plus size={18} /> Create Post
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
