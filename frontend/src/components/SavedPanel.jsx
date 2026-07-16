import { motion, AnimatePresence } from 'framer-motion';
import { X, Bookmark, Trash2, FileText, ExternalLink, Hash, Layers } from 'lucide-react';

export default function SavedPanel({ isOpen, onClose, savedItems, onRemove }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[101] flex flex-col border-l border-blue-50"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
                  <Bookmark className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 leading-tight">Saved Insights</h2>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{savedItems.length} Bookmarks</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-900 transition-all shadow-sm border border-transparent hover:border-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {savedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mb-6 border-2 border-dashed border-slate-200">
                    <Bookmark className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No bookmarks yet</h3>
                  <p className="text-sm text-slate-500 font-medium">Click "Save Result" on search matches to keep track of important concepts here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedItems.map((item) => (
                    <motion.div
                      layout
                      key={item.id || item._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group bg-white border border-slate-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all relative"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="text-base font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
                            {item.chapter || "NCERT Concept"}
                          </h4>
                        </div>
                        
                        <p className="text-sm text-slate-500 line-clamp-3 font-medium">
                          {item.text || item.snippet}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-blue-100">
                            <Layers size={10} />
                            {item.class_level || item.className}
                          </span>
                          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-blue-100">
                            <Hash size={10} />
                            {item.subject}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                          <button className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline">
                            <ExternalLink size={14} />
                            View Source
                          </button>
                          <button 
                            onClick={() => onRemove(item.id || item._id)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Remove from saved"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {savedItems.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                  <FileText size={18} />
                  Export All as Notes
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
