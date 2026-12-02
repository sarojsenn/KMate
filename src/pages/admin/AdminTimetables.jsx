import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Calendar, Link as LinkIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminTimetables() {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [form, setForm] = useState({ semester: 1, title: '', file_url: '', published: true });

  useEffect(() => {
    fetchTimetables();
  }, []);

  async function fetchTimetables() {
    setLoading(true);
    const { data } = await supabase.from('timetables').select('*').order('semester', { ascending: true });
    if (data) setTimetables(data);
    setLoading(false);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const { error } = await supabase.from('timetables').insert([form]);
    if (error) {
      alert("Error publishing timetable: " + error.message);
    } else {
      setShowModal(false);
      setForm({ semester: 1, title: '', file_url: '', published: true });
      fetchTimetables();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Timetables</h1>
          <p className="text-sm text-gray-500 mt-1">Upload and link semester schedules.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Add Timetable
        </button>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : timetables.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {timetables.map(t => (
            <div key={t.id} className="bg-white dark:bg-[#1a1a1a] p-5 rounded-xl border border-gray-200 dark:border-white/10 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center">
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{t.title}</h3>
                  <p className="text-sm text-gray-500">Semester {t.semester}</p>
                </div>
              </div>
              <a href={t.file_url} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 text-gray-900 dark:text-white text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1">
                <LinkIcon size={14} /> View
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white dark:bg-[#1a1a1a] rounded-xl border border-dashed border-gray-200 dark:border-white/10">
          <p className="text-gray-500">No timetables published yet.</p>
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-lg rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Add Semester Timetable</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Semester</label>
                  <input required type="number" min="1" max="8" value={form.semester} onChange={e => setForm({...form, semester: parseInt(e.target.value)})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Title</label>
                  <input required type="text" placeholder="e.g. CSE 4th Sem" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">File URL / Drive Link</label>
                <input required type="url" placeholder="https://drive.google.com/..." value={form.file_url} onChange={e => setForm({...form, file_url: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="published" checked={form.published} onChange={e => setForm({...form, published: e.target.checked})} className="rounded text-blue-600 focus:ring-blue-500" />
                <label htmlFor="published" className="text-sm font-medium dark:text-gray-300">Make visible to students immediately</label>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">{isSubmitting ? 'Saving...' : 'Save Timetable'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
