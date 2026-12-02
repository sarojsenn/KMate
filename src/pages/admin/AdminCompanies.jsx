import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Edit2, Search, Building2, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  // Form states
  const [companyForm, setCompanyForm] = useState({ name: '', role: '', package: '', eligibility: '', selection_process: '' });
  const [questionForm, setQuestionForm] = useState({ question_type: 'Coding', topic: '', difficulty: 'Medium', question_text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  async function fetchCompanies() {
    setLoading(true);
    const { data } = await supabase.from('companies').select('*').order('created_at', { ascending: false });
    if (data) setCompanies(data);
    setLoading(false);
  }

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from('companies').insert([companyForm]);
    if (error) {
      alert("Error adding company: " + error.message);
    } else {
      setShowCompanyModal(false);
      setCompanyForm({ name: '', role: '', package: '', eligibility: '', selection_process: '' });
      fetchCompanies();
    }
    setIsSubmitting(false);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from('company_questions').insert([{ ...questionForm, company_id: selectedCompanyId }]);
    if (error) {
      alert("Error adding question: " + error.message);
    } else {
      setShowQuestionModal(false);
      setQuestionForm({ question_type: 'Coding', topic: '', difficulty: 'Medium', question_text: '' });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Companies</h1>
          <p className="text-sm text-gray-500 mt-1">Add and edit placement companies and their question banks.</p>
        </div>
        <button 
          onClick={() => setShowCompanyModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Add Company
        </button>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading companies...</div>
      ) : (
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10 text-sm">
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Company Name</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Role</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Package</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td className="p-4 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <Building2 size={16} className="text-gray-400" /> {c.name}
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{c.role || '-'}</td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{c.package || '-'}</td>
                  <td className="p-4 text-right space-x-2">
                    <button 
                      onClick={() => { setSelectedCompanyId(c.id); setShowQuestionModal(true); }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-md text-xs font-semibold transition-colors"
                    >
                      <HelpCircle size={14} /> Add Q's
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Company Modal */}
      {showCompanyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-md rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Add New Company</h2>
            <form onSubmit={handleSaveCompany} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Company Name</label>
                <input required type="text" value={companyForm.name} onChange={e => setCompanyForm({...companyForm, name: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Role</label>
                  <input type="text" value={companyForm.role} onChange={e => setCompanyForm({...companyForm, role: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Package (CTC)</label>
                  <input type="text" value={companyForm.package} onChange={e => setCompanyForm({...companyForm, package: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowCompanyModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700">{isSubmitting ? 'Saving...' : 'Save Company'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Question Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-lg rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Add Interview Question</h2>
            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Type</label>
                  <select value={questionForm.question_type} onChange={e => setQuestionForm({...questionForm, question_type: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option>Coding</option><option>Aptitude</option><option>Core</option><option>HR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Difficulty</label>
                  <select value={questionForm.difficulty} onChange={e => setQuestionForm({...questionForm, difficulty: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Topic (e.g. Arrays, OS)</label>
                <input type="text" value={questionForm.topic} onChange={e => setQuestionForm({...questionForm, topic: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Question Text</label>
                <textarea required rows={4} value={questionForm.question_text} onChange={e => setQuestionForm({...questionForm, question_text: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white"></textarea>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowQuestionModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">{isSubmitting ? 'Saving...' : 'Save Question'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
