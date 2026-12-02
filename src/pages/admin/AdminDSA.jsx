import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, BookOpen, Link as LinkIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDSA() {
  const [topics, setTopics] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [topicForm, setTopicForm] = useState({ name: '', description: '', order_index: 0 });
  const [noteForm, setNoteForm] = useState({ topic_id: '', title: '', content: '', difficulty: 'Beginner', estimated_time: 30 });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const [topicsRes, notesRes] = await Promise.all([
      supabase.from('dsa_topics').select('*').order('order_index', { ascending: true }),
      supabase.from('dsa_notes').select('*, dsa_topics(name)').order('created_at', { ascending: false })
    ]);
    
    if (topicsRes.data) setTopics(topicsRes.data);
    if (notesRes.data) setNotes(notesRes.data);
    setLoading(false);
  }

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from('dsa_topics').insert([topicForm]);
    if (error) {
      alert("Error saving topic: " + error.message);
    } else {
      setShowTopicModal(false);
      setTopicForm({ name: '', description: '', order_index: 0 });
      fetchData();
    }
    setIsSubmitting(false);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from('dsa_notes').insert([noteForm]);
    if (error) {
      alert("Error saving note: " + error.message);
    } else {
      setShowNoteModal(false);
      setNoteForm({ topic_id: '', title: '', content: '', difficulty: 'Beginner', estimated_time: 30 });
      fetchData();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage DSA Notes</h1>
          <p className="text-sm text-gray-500 mt-1">Organize topics and upload drive links or resources.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowTopicModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-900 dark:text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} /> Add Topic
          </button>
          <button 
            onClick={() => setShowNoteModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} /> Add Note/Link
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Topics List */}
        <div className="md:col-span-1 bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 p-4">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Topics</h2>
          {loading ? (
            <p className="px-2 text-gray-500">Loading...</p>
          ) : (
            <div className="space-y-1">
              {topics.map(t => (
                <div key={t.id} className="p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{t.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{t.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes List */}
        <div className="md:col-span-2 bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10 text-sm">
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Note Title</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Topic</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-400">Link</th>
              </tr>
            </thead>
            <tbody>
              {notes.map(n => (
                <tr key={n.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td className="p-4 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <BookOpen size={16} className="text-purple-500" /> {n.title}
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{n.dsa_topics?.name}</td>
                  <td className="p-4 text-sm">
                    {n.content.startsWith('http') ? (
                      <a href={n.content} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1">
                        <LinkIcon size={14} /> Open
                      </a>
                    ) : (
                      <span className="text-gray-500 truncate max-w-[150px] inline-block">Text Note</span>
                    )}
                  </td>
                </tr>
              ))}
              {notes.length === 0 && !loading && (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-gray-500">No notes found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Topic Modal */}
      {showTopicModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-md rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Add Topic</h2>
            <form onSubmit={handleSaveTopic} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Name</label>
                <input required type="text" value={topicForm.name} onChange={e => setTopicForm({...topicForm, name: e.target.value})} placeholder="e.g. Arrays, Dynamic Programming" className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Description</label>
                <textarea required rows={3} value={topicForm.description} onChange={e => setTopicForm({...topicForm, description: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white"></textarea>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowTopicModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700">{isSubmitting ? 'Saving...' : 'Save Topic'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Note/Link Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-[#1a1a1a] w-full max-w-lg rounded-2xl p-6 border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Add Note / Drive Link</h2>
            <form onSubmit={handleSaveNote} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Topic</label>
                <select required value={noteForm.topic_id} onChange={e => setNoteForm({...noteForm, topic_id: e.target.value})} className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white">
                  <option value="" disabled>Select a topic...</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Note Title</label>
                <input required type="text" value={noteForm.title} onChange={e => setNoteForm({...noteForm, title: e.target.value})} placeholder="e.g. Intro to Arrays" className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Content / Drive Link</label>
                <textarea required rows={4} value={noteForm.content} onChange={e => setNoteForm({...noteForm, content: e.target.value})} placeholder="Paste a Google Drive URL or write text here..." className="w-full p-2.5 rounded-lg border dark:border-white/10 dark:bg-white/5 dark:text-white"></textarea>
                <p className="text-xs text-gray-500 mt-1">If you paste a valid URL, it will be clickable by students.</p>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowNoteModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700">{isSubmitting ? 'Saving...' : 'Save Note'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
