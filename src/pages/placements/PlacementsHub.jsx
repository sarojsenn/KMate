import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Search, Briefcase, ChevronRight, Building2, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function PlacementsHub() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (!error && data) {
          setCompanies(data);
        }
      } catch (err) {
        console.error('Error fetching companies', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter(company => 
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    company.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-10 pb-20">
      
      {/* Header section */}
      <div className="bg-emerald-600 dark:bg-emerald-900/40 border-b border-emerald-700 dark:border-emerald-500/20 py-16 px-4 sm:px-6 mb-10 text-center">
        <div className="max-w-3xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-white mb-6"
          >
            Placement Hub
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-emerald-100 mb-8"
          >
            Discover top companies, practice previously asked questions, and read interview experiences from KIIT alumni.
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
              placeholder="Search companies or roles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-11 pr-4 py-4 rounded-xl border-none bg-white text-gray-900 shadow-lg focus:ring-4 focus:ring-emerald-500/30 transition-all text-base font-medium"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Top Companies</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 dark:bg-white/5 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company, idx) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link to={`/placements/${company.id}`} className="block h-full">
                  <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-white/10 p-6 hover:shadow-xl hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all group h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        {company.logo_url ? (
                          <img src={company.logo_url} alt={company.name} className="w-14 h-14 rounded-xl object-contain bg-white border border-gray-100" />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-500/20 dark:to-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                            <Building2 size={24} />
                          </div>
                        )}
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {company.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10 px-2 py-1 rounded-md mt-1">
                            {company.hiring_status || 'Hiring'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mt-4 flex-grow">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Briefcase size={16} className="mr-2 opacity-70" />
                        {company.role || 'Software Engineer'}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-mono bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded text-xs font-semibold mr-2 text-gray-800 dark:text-gray-200">CTC</span>
                        {company.package || 'Not disclosed'}
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/5 flex items-center justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">View details</span>
                      <ChevronRight size={18} className="text-gray-400 group-hover:text-emerald-500 transform group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-dashed border-gray-200 dark:border-white/10">
            <Building2 size={48} className="mx-auto text-gray-300 dark:text-white/20 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Companies Found</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {searchQuery ? "We couldn't find any companies matching your search." : "Companies will appear here once the admin adds them to the platform."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
