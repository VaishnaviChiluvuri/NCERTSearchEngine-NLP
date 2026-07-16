import { useState, useEffect } from 'react';
import { Search, Loader2, X, Command } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SearchBar({ onSearch, isLoading, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        {/* Search Input */}
        <motion.div
          animate={{ scale: isFocused ? 1.01 : 1 }}
          transition={{ duration: 0.2 }}
          className="relative max-w-4xl mx-auto w-full group"
        >
          <div className={`relative flex items-center w-full bg-white rounded-full transition-all duration-300 border-2 ${
            isFocused 
              ? 'border-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]' 
              : 'border-blue-100 shadow-sm group-hover:border-blue-200'
          }`}>
            <div className="pl-6 pr-3 flex-shrink-0">
              <Search 
                size={22} 
                className={`transition-colors duration-300 ${
                  isFocused ? 'text-blue-600' : 'text-slate-400'
                }`} 
              />
            </div>
            
            <input
              className="flex-1 outline-none bg-transparent text-lg font-medium text-slate-700 placeholder:text-slate-400 py-5"
              type="text"
              id="search-input"
              placeholder="Search NCERT concepts, chapters, formulas..."
              value={query}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => setQuery(e.target.value)}
            />

            <div className="flex items-center gap-2 pr-2">
              {query && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-2 text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded-full transition-all"
                >
                  <X size={18} />
                </motion.button>
              )}
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                id="search-button"
                disabled={isLoading || !query.trim()}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-full font-bold text-base shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition-all duration-300"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <span>Search</span>
                    <Search size={18} />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Quick Suggestions */}
        {!isLoading && !query && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-3 px-2"
          >
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Try:</span>
            {['Photosynthesis', 'Class 10 Maths', 'Ancient History'].map((suggestion) => (
              <motion.button
                key={suggestion}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { 
                  setQuery(suggestion); 
                  onSearch(suggestion); 
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 hover:border-blue-300 transition-all"
              >
                {suggestion}
              </motion.button>
            ))}
          </motion.div>
        )}
      </form>
    </motion.div>
  );
}