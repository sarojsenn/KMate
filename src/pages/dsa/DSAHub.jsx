import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { BookOpen, Search, PlayCircle, Code, Star, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DSAHub() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchTopics() {
      try {
        const { data, error } = await supabase
          .from('dsa_topics')
          .select('*, dsa_notes(count)')
          .order('order_index', { ascending: true });
        
        if (!error && data) {
          setTopics(data);
        }
      } catch (err) {
        console.error('Error fetching DSA topics', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTopics();
  }, []);

  const filteredTopics = topics.filter(topic => 
    topic.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-10 pb-20">
      
      {/* Header section */}
      <div className="bg-purple-600 dark:bg-purple-900/40 border-b border-purple-700 dark:border-purple-500/20 py-16 px-4 sm:px-6 mb-10 text-center">
        <div className="max-w-3xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-white mb-6"
          >
            DSA Learning Hub
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-purple-100 mb-8"
          >
            Master Data Structures and Algorithms with curated theory, visual explanations, and top company interview questions.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto"
          >
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search topics (e.g., Arrays, Dynamic Programming)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-11 pr-4 py-4 rounded-xl border-none bg-white text-gray-900 shadow-lg focus:ring-4 focus:ring-purple-500/30 transition-all text-base font-medium"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Curated Topics</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-40 bg-gray-200 dark:bg-white/5 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : filteredTopics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTopics.map((topic, idx) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <button className="w-full text-left bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-white/10 p-6 hover:shadow-xl hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-all group h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Code size={24} />
                    </div>
                    <ArrowRight size={20} className="text-gray-300 dark:text-white/20 group-hover:text-purple-500 transform group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 flex-grow">
                    {topic.description || 'Learn the fundamental concepts and master problem-solving techniques.'}
                  </p>
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-100 dark:border-white/5">
                    <span className="flex items-center gap-1">
                      <BookOpen size={14} /> {topic.dsa_notes?.[0]?.count || 0} Notes
                    </span>
                    <span className="flex items-center gap-1 text-amber-500">
                      <Star size={14} /> Important
                    </span>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-dashed border-gray-200 dark:border-white/10">
            <BookOpen size={48} className="mx-auto text-gray-300 dark:text-white/20 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Topics Found</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {searchQuery ? "We couldn't find any topics matching your search." : "DSA topics will appear here once the admin curates them."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
