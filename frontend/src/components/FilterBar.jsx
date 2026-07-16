import { ChevronDown, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FilterBar({ filters, setFilters, onApply }) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  
  const subjects = ['Science', 'Mathematics', 'History', 'Geography', 'Civics', 'English', 'Hindi'];
  const classes = ['6', '7', '8', '9', '10', '11', '12'];

  const toggleDropdown = (name) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const handleReset = () => {
    setFilters({ subject: '', class_level: '', chapter: '' });
    setActiveDropdown(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full bg-white border border-blue-100 rounded-3xl shadow-[0_8px_30px_rgb(59,130,246,0.04)] p-4 mb-10"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Subject Filter */}
        <div className="relative flex-1 min-w-[160px]">
          <button
            onClick={() => toggleDropdown('subject')}
            className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl transition-all text-left ${
              filters.subject 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-transparent hover:border-blue-200'
            }`}
          >
            <span className="text-sm font-bold">
              {filters.subject || 'All Subjects'}
            </span>
            <motion.div
              animate={{ rotate: activeDropdown === 'subject' ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown size={18} className={filters.subject ? 'text-white' : 'text-blue-500'} />
            </motion.div>
          </button>
          
          <AnimatePresence>
            {activeDropdown === 'subject' && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full left-0 right-0 mt-3 bg-white border border-blue-100 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                <div className="py-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                  {subjects.map(subject => (
                    <button
                      key={subject}
                      onClick={() => {
                        const newValue = filters.subject === subject ? '' : subject;
                        setFilters({ ...filters, subject: newValue });
                        setActiveDropdown(null);
                      }}
                      className={`w-full text-left px-5 py-3 text-sm font-semibold transition-all ${
                        filters.subject === subject
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Class Filter */}
        <div className="relative flex-1 min-w-[160px]">
          <button
            onClick={() => toggleDropdown('class')}
            className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl transition-all text-left ${
              filters.class_level 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-transparent hover:border-blue-200'
            }`}
          >
            <span className="text-sm font-bold">
              {filters.class_level ? `Class ${filters.class_level}` : 'All Classes'}
            </span>
            <motion.div
              animate={{ rotate: activeDropdown === 'class' ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown size={18} className={filters.class_level ? 'text-white' : 'text-blue-500'} />
            </motion.div>
          </button>
          
          <AnimatePresence>
            {activeDropdown === 'class' && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full left-0 right-0 mt-3 bg-white border border-blue-100 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                <div className="py-2">
                  {classes.map(cls => (
                    <button
                      key={cls}
                      onClick={() => {
                        const newValue = filters.class_level === cls ? '' : cls;
                        setFilters({ ...filters, class_level: newValue });
                        setActiveDropdown(null);
                      }}
                      className={`w-full text-left px-5 py-3 text-sm font-semibold transition-all ${
                        filters.class_level === cls
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Class {cls}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Chapter Filter */}
        <div className="flex-[2] min-w-[200px]">
          <input
            type="text"
            placeholder="Search by chapter name..."
            value={filters.chapter}
            onChange={(e) => setFilters({ ...filters, chapter: e.target.value })}
            className="w-full px-6 py-3 bg-slate-50 border border-transparent hover:border-blue-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 rounded-2xl outline-none transition-all text-sm font-semibold text-slate-700 placeholder:text-slate-400"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {(filters.subject || filters.class_level || filters.chapter) && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              className="flex items-center gap-2 px-5 py-3 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-2xl font-bold text-sm transition-all"
            >
              <RotateCcw size={16} />
              <span>Reset</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
