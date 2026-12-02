import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Trash2, MessageSquare, AlertCircle } from 'lucide-react';

export default function AdminCommunity() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    setLoading(true);
    const { data } = await supabase
      .from('community_posts')
      .select('*, profiles(full_name, email, avatar_url)')
      .order('created_at', { ascending: false });
      
    if (data) setPosts(data);
    setLoading(false);
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return;
    
    const { error } = await supabase.from('community_posts').delete().eq('id', id);
    if (error) {
      alert("Error deleting post: " + error.message);
    } else {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Community Moderation</h1>
          <p className="text-sm text-gray-500 mt-1">Review and manage student-generated content.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading posts...</div>
      ) : posts.length > 0 ? (
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10 text-sm">
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Post</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Author</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map(post => (
                <tr key={post.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <MessageSquare size={16} className="text-amber-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">{post.title}</h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-md">{post.content}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded text-[10px] font-bold uppercase tracking-wider">
                          {post.category}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <img src={post.profiles?.avatar_url || 'https://via.placeholder.com/30'} alt="Avatar" className="w-6 h-6 rounded-full" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{post.profiles?.full_name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(post.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete Post"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-[#1a1a1a] rounded-xl border border-dashed border-gray-200 dark:border-white/10 flex flex-col items-center justify-center">
          <AlertCircle size={48} className="text-gray-300 dark:text-white/20 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No Posts Found</h3>
          <p className="text-gray-500 mt-1">The community board is currently empty.</p>
        </div>
      )}
    </div>
  );
}
