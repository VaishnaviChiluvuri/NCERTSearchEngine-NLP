import { motion, AnimatePresence } from 'framer-motion';
import { FileText, BookOpen, Layers, Target, ChevronRight, Hash } from 'lucide-react';

export default function SearchResults({ results, isLoading, query, onSave, savedIds = [] }) {
  const handleDownloadDocument = async (documentId, filename) => {
    try {
      const response = await fetch(`http://localhost:8000/api/v1/documents/${documentId}/download`);
      if (!response.ok) {
        throw new Error('Failed to download document');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
    }
  };

  // Highlight function
  const highlightText = (text, query) => {
    if (!text) return ""; 
    if (!query) return text;
    
    const words = query.split(' ').filter(w => w.length > 2);
    if (words.length === 0) return text;

    try {
      const regex = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
      const parts = text.split(regex);

      return parts.map((part, i) => {
        if (new RegExp(regex.source, 'i').test(part)) {
          return <mark key={i} className="bg-blue-100 text-blue-700 rounded-md px-1.5 py-0.5 font-bold">{part}</mark>;
        }
        return part;
      });
    } catch (e) {
      return text;
    }
  };

  const toPercent = (score) => Math.round(Math.min(100, Math.max(0, score * 100)));

  if (isLoading) {
    return (
      <div className="w-full mt-6 space-y-5 pb-24">
        {[1, 2, 3].map((i) => (
          <motion.div 
            key={i} 
            className="bg-white rounded-2xl p-8 lg:p-10 space-y-6 border border-blue-100 shadow-lg shadow-blue-100/30"
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-wrap gap-3 gap-y-2">
              <div className="h-7 animate-pulse rounded-full w-28 bg-gradient-to-r from-blue-200 to-blue-100"></div>
              <div className="h-7 animate-pulse rounded-full w-24 bg-gradient-to-r from-blue-200 to-blue-100 ml-auto"></div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  const safeResults = Array.isArray(results) ? results : [];

  return (
    <div className="w-full mt-8 space-y-6 lg:space-y-8 pb-24">
      {safeResults.length > 0 ? (
        safeResults.map((result, index) => {
          const id = result?.id || result?._id || index;
          const chapter = result?.chapter || "NCERT Concept";
          const subject = result?.subject || "Core Subject";
          const classLevel = result?.class_level || result?.className || "X";
          const text = result?.text || result?.snippet || "No snippet available for this result.";
          const score = typeof result?.score === 'number' ? result.score : 0;
          const isSaved = savedIds.includes(id);

          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
              whileHover={{ scale: 1.01, translateY: -4 }}
              className="bg-white rounded-3xl overflow-hidden border border-blue-100 shadow-[0_10px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_60px_rgba(59,130,246,0.1)] transition-all duration-300"
            >
              <div className="p-8 lg:p-10">
                <h3 className="text-2xl font-bold text-blue-950 mb-4 group-hover:text-blue-700 transition-colors">
                  {chapter}
                </h3>

                <p className="text-slate-600 leading-relaxed text-lg mb-8 font-medium">
                  {highlightText(text, query)}
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-8">
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-bold border border-blue-100">
                    <Layers size={14} />
                    <span>Class {classLevel}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-bold border border-blue-100">
                    <Hash size={14} />
                    <span>{subject}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-bold border border-blue-100">
                    <FileText size={14} />
                    <span>Page {result?.page_num || "-"}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold border border-indigo-100 ml-auto">
                    <Target size={14} />
                    <span>{toPercent(score)}% Match</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onSave(result)}
                    className={`px-6 py-2.5 font-bold text-sm rounded-xl transition-all border ${
                      isSaved 
                        ? 'bg-blue-50 text-blue-600 border-blue-200' 
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isSaved ? 'Bookmarked' : 'Save Result'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDownloadDocument(result?.document_id, `${subject}_Class${classLevel}_${chapter}.pdf`)}
                    className="px-8 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
                  >
                    View More
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })
      ) : (
        <AnimatePresence>
          {!isLoading && (
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200"
            >
              <p className="text-slate-500 font-bold text-lg">No results found for your query.</p>
              <p className="text-slate-400 text-sm mt-2">Try adjusting your keywords or filters.</p>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
