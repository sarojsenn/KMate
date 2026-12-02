import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeft, Building2, Briefcase, GraduationCap, CheckCircle2, AlertCircle, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CompanyDetails() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    async function fetchCompanyData() {
      try {
        const [compRes, quesRes] = await Promise.all([
          supabase.from('companies').select('*').eq('id', id).single(),
          supabase.from('company_questions').select('*').eq('company_id', id)
        ]);
        
        if (compRes.data) setCompany(compRes.data);
        if (quesRes.data) setQuestions(quesRes.data);
      } catch (error) {
        console.error('Error fetching company details', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCompanyData();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading company details...</div>;
  }

  if (!company) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">Company not found</h2>
        <Link to="/placements" className="text-emerald-500 hover:underline">Back to Placements</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-8 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        <Link to="/placements" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Placements
        </Link>

        {/* Hero Section */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-3xl p-8 border border-gray-200 dark:border-white/10 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            {company.logo_url ? (
              <img src={company.logo_url} alt={company.name} className="w-24 h-24 rounded-2xl object-contain bg-white border border-gray-100 shadow-sm" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-500/20 dark:to-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Building2 size={40} />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{company.name}</h1>
              <p className="text-lg text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                <Briefcase size={18} /> {company.role || 'Software Engineer'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col items-start md:items-end">
            <button className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors w-full sm:w-auto">
              <Bookmark size={18} /> Bookmark
            </button>
            <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-white/10 px-4 py-2 rounded-xl">
              CTC: {company.package || 'Not Disclosed'}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 border-b border-gray-200 dark:border-white/10 mb-8 overflow-x-auto hide-scrollbar">
          {['overview', 'process', 'questions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-white/10 shadow-sm">
          
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
                  <GraduationCap size={20} className="text-emerald-500" /> Eligibility Criteria
                </h3>
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-xl text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-medium">
                  {company.eligibility || 'No eligibility criteria specified.'}
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-gray-100 dark:border-white/5">
                  <span className="text-sm text-gray-500 block mb-1">Campus Visit Year</span>
                  <span className="font-bold text-gray-900 dark:text-white">{company.campus_visit_year || 'N/A'}</span>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 dark:border-white/5">
                  <span className="text-sm text-gray-500 block mb-1">Difficulty Level</span>
                  <span className="font-bold text-gray-900 dark:text-white">{company.difficulty_level || 'Medium'}</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'process' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h3 className="text-lg font-bold flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
                <CheckCircle2 size={20} className="text-emerald-500" /> Selection Process
              </h3>
              {company.selection_process ? (
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                  {company.selection_process}
                </div>
              ) : (
                <p className="text-gray-500">Details about the selection process have not been added yet.</p>
              )}
            </motion.div>
          )}

          {activeTab === 'questions' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h3 className="text-lg font-bold flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
                <AlertCircle size={20} className="text-emerald-500" /> Previous Questions
              </h3>
              
              {questions.length > 0 ? (
                <div className="space-y-4">
                  {questions.map((q, idx) => (
                    <div key={idx} className="p-5 rounded-xl border border-gray-200 dark:border-white/10 hover:border-emerald-500/50 transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-2.5 py-1 bg-gray-100 dark:bg-white/10 rounded text-xs font-bold uppercase tracking-wider">{q.question_type}</span>
                        {q.difficulty && (
                          <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                            q.difficulty.toLowerCase() === 'hard' ? 'bg-red-100 text-red-700' : 
                            q.difficulty.toLowerCase() === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {q.difficulty}
                          </span>
                        )}
                        {q.topic && <span className="text-xs font-semibold text-gray-500 ml-auto">{q.topic}</span>}
                      </div>
                      <p className="text-gray-800 dark:text-gray-200 font-medium whitespace-pre-wrap">{q.question_text}</p>
                      {q.solution_link && (
                        <a href={q.solution_link} target="_blank" rel="noreferrer" className="inline-block mt-3 text-sm text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                          View Solution &rarr;
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">No questions available in the question bank for this company yet.</p>
                </div>
              )}
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
