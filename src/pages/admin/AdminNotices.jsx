import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [form, setForm] = useState({ title: '', category: 'Academic', content: '', is_pinned: false });

  useEffect(() => {
    fetchNotices();
  }, []);

  async function fetchNotices() {
    setLoading(true);
    const { data } = await supabase.from('notices').select('*').order('created_at', { ascending: false });
    if (data) setNotices(data);
    setLoading(false);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('notices').insert([{ ...form, author_id: user.id }]);
    if (error) {
      alert("Error publishing notice: " + error.message);
    } else {
      setShowModal(false);
      setForm({ title: '', category: 'Academic', content: '', is_pinned: false });
      fetchNotices();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Notices</h1>
          <p className="text-sm text-gray-500 mt-1">Publish and manage campus announcements.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> New Notice
        </button>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading notices...</div>
      ) : notices.length > 0 ? (
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10 text-sm">
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Title</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Category</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {notices.map(n => (
                <tr key={n.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td className="p-4 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <Bell size={16} className={n.is_pinned ? "text-amber-500" : "text-gray-400"} />
                    {n.title}
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-white/10 rounded-md text-xs font-semibold">{n.category}</span>
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(n.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 bg-white dark:bg-[#1a1a1a] rounded-xl border border-dashed border-gray-200 dark:border-white/10">
          <p className="text-gray-500">No notices published yet.</p>
        </div>
      )}

      {/* Add Notice Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-lg rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Create Notice</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Title</label>
                <input required type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white">
                  <option>Academic</option><option>Placement</option><option>Examination</option><option>Events</option><option>General</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Content</label>
                <textarea required rows={5} value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white"></textarea>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="pinned" checked={form.is_pinned} onChange={e => setForm({...form, is_pinned: e.target.checked})} className="rounded text-blue-600 focus:ring-blue-500" />
                <label htmlFor="pinned" className="text-sm font-medium dark:text-gray-300">Pin this notice to the top</label>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">{isSubmitting ? 'Publishing...' : 'Publish Notice'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
