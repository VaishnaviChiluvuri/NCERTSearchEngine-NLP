import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Trash2, RefreshCw, BookOpen, Layers, AlertCircle, Loader2, Database, X, LayoutGrid } from 'lucide-react';

const API_URL = 'http://localhost:8000/api/v1';

export default function DocumentsPanel({ isOpen, onClose }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [editForm, setEditForm] = useState({ subject: '', class_level: '', chapter: '' });
  const [error, setError] = useState('');

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_URL}/documents`);
      setDocuments(res.data.documents || []);
    } catch {
      setError('System communication failure. Is the API server active?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) fetchDocuments();
  }, [isOpen, fetchDocuments]);

  const startEditing = (doc) => {
    setEditingId(doc.id);
    setEditForm({
      subject: doc.subject,
      class_level: doc.class_level,
      chapter: doc.chapter
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({ subject: '', class_level: '', chapter: '' });
  };

  const handleUpdate = async (docId) => {
    if (!editForm.chapter.trim() || !editForm.subject.trim() || !editForm.class_level.trim()) {
      alert('All metadata fields must be filled.');
      return;
    }

    setUpdatingId(docId);
    try {
      await axios.put(`${API_URL}/documents/${docId}`, editForm);
      setDocuments(prev => prev.map(doc => 
        doc.id === docId ? { ...doc, ...editForm } : doc
      ));
      setEditingId(null);
    } catch (err) {
      setError('Failed to update document metadata.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Delete index for "${doc.filename}"? This will remove all ${doc.chunks} knowledge fragments.`)) return;
    setDeletingId(doc.id);
    try {
      await axios.delete(`${API_URL}/documents/${doc.id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
    } catch {
      setError(`Failed to purge "${doc.filename}".`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white rounded-[40px] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.3)] w-full max-w-2xl border border-white/20 overflow-hidden"
          >
            {/* Header */}
            <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
                  <Database size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Knowledge Base</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">{documents.length} Source Documents</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchDocuments}
                  disabled={loading}
                  className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-2xl transition-all active:scale-95 border border-transparent hover:border-indigo-100 shadow-none hover:shadow-sm"
                >
                  <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
                <button
                  onClick={onClose}
                  className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl transition-all active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-10 max-h-[60vh] overflow-y-auto">
              {error && (
                <div className="flex items-center gap-3 text-red-600 bg-red-50 p-5 rounded-[24px] border border-red-100 text-sm font-bold mb-6 animate-slide-up">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  {error}
                </div>
              )}

              {loading && documents.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                  <Loader2 size={40} className="animate-spin mb-4 text-indigo-500" />
                  <p className="text-sm font-black uppercase tracking-widest">Scanning Repository…</p>
                </div>
              )}

              {!loading && documents.length === 0 && !error && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 animate-slide-up">
                  <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center mb-6">
                    <BookOpen size={42} className="text-slate-200" />
                  </div>
                  <p className="font-black text-slate-500 text-xl tracking-tight">Empty Database</p>
                  <p className="text-sm text-slate-400 mt-2 font-medium">Index a PDF to populate knowledge</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence>
                  {documents.map((doc, idx) => (
                    <motion.div
                      key={doc.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="group flex items-center gap-5 p-5 bg-slate-50 hover:bg-white border border-slate-50 hover:border-indigo-100 rounded-[28px] transition-all hover:shadow-xl hover:shadow-indigo-100/50"
                    >
                      <div className="w-14 h-14 bg-white border border-slate-100 group-hover:border-indigo-100 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-all">
                        <FileText size={24} className="text-indigo-600" />
                      </div>

                      <div className="flex-1 min-w-0">
                        {editingId === doc.id ? (
                          <div className="space-y-3 p-1">
                            <input
                              type="text"
                              value={editForm.chapter}
                              onChange={(e) => setEditForm({ ...editForm, chapter: e.target.value })}
                              className="w-full px-4 py-2 bg-white border border-indigo-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                              placeholder="Chapter Name"
                            />
                            <div className="flex gap-2">
                              <select
                                value={editForm.subject}
                                onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-4 focus:ring-slate-100 outline-none"
                              >
                                <option value="Science">Science</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="History">History</option>
                                <option value="Geography">Geography</option>
                                <option value="Civics">Civics</option>
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                              </select>
                              <select
                                value={editForm.class_level}
                                onChange={(e) => setEditForm({ ...editForm, class_level: e.target.value })}
                                className="w-24 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-4 focus:ring-slate-100 outline-none"
                              >
                                {[6, 7, 8, 9, 10, 11, 12].map(num => (
                                  <option key={num} value={num}>Class {num}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="font-black text-slate-800 truncate text-base mb-1.5">{doc.filename}</p>
                            <div className="flex flex-wrap gap-4 items-center">
                              <div className="flex items-center gap-1.5 text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm border border-indigo-100/50">
                                {doc.subject}
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">
                                <Layers size={12} /> {doc.chapter || 'No Chapter'}
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">
                                <BookOpen size={12} /> Class {doc.class_level}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {editingId === doc.id ? (
                          <>
                            <button
                              onClick={() => handleUpdate(doc.id)}
                              disabled={updatingId === doc.id}
                              className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all"
                              title="Save Changes"
                            >
                              {updatingId === doc.id ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                            </button>
                            <button
                              onClick={cancelEditing}
                              className="p-3 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-2xl transition-all"
                              title="Cancel"
                            >
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(doc)}
                              className="p-3 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all opacity-0 group-hover:opacity-100"
                              title="Edit Metadata"
                            >
                              <RefreshCw size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(doc)}
                              disabled={deletingId === doc.id}
                              className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all opacity-0 group-hover:opacity-100 active:scale-90"
                              title="Delete Document"
                            >
                              {deletingId === doc.id ? (
                                <Loader2 size={18} className="animate-spin text-red-400" />
                              ) : (
                                <Trash2 size={18} />
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
