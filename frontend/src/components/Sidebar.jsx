import { Filter, BookOpen, RotateCcw, ChevronRight } from 'lucide-react';

export default function Sidebar({ filters, setFilters, onApply }) {
  const subjects = ['Science', 'Mathematics', 'History', 'Geography', 'Civics'];
  const classes = [6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="w-80 flex-shrink-0 bg-white border-r border-slate-100 h-[calc(100vh-5rem)] p-8 overflow-y-auto sticky top-20 z-0">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-50 p-2 rounded-xl border border-indigo-100">
            <Filter size={18} className="text-indigo-600" />
          </div>
          <h2 className="text-lg font-black tracking-tight text-slate-900">Filters</h2>
        </div>
        {(filters.subject || filters.class_level || filters.chapter) && (
          <button 
            onClick={() => setFilters({ subject: '', class_level: '', chapter: '' })}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Reset All"
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      <div className="space-y-10">
        {/* Subject Filter */}
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.15em] mb-5">
            Subject
          </label>
          <div className="space-y-2">
            {subjects.map((sub) => (
              <label 
                key={sub} 
                className={`flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer transition-all border ${
                  filters.subject === sub 
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'bg-slate-50 border-slate-50 text-slate-600 hover:bg-slate-100 hover:border-slate-200'
                }`}
              >
                <span className="text-sm font-bold">{sub}</span>
                {filters.subject === sub && <ChevronRight size={14} className="animate-pulse" />}
                <input 
                  type="radio" 
                  className="hidden" 
                  name="subject" 
                  value={sub}
                  checked={filters.subject === sub}
                  onChange={(e) => setFilters({...filters, subject: e.target.value})}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Class Filter */}
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.15em] mb-5">
            Class Level
          </label>
          <div className="grid grid-cols-4 gap-2">
            {classes.map(c => (
              <button
                key={c}
                onClick={() => setFilters({...filters, class_level: filters.class_level === String(c) ? '' : String(c)})}
                className={`h-11 flex items-center justify-center text-sm font-bold rounded-xl transition-all border ${
                  filters.class_level === String(c) 
                  ? 'bg-slate-900 border-slate-900 text-white shadow-lg' 
                  : 'bg-slate-50 border-slate-50 text-slate-600 hover:bg-slate-100 hover:border-slate-200 shadow-sm'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Chapter Filter */}
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.15em] mb-5">
            Chapter
          </label>
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
               <BookOpen size={16} />
            </div>
            <input 
              type="text"
              placeholder="e.g. Life Processes"
              className="w-full bg-slate-50 border border-slate-50 group-hover:border-slate-200 text-slate-800 py-4 pl-11 pr-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all text-sm font-bold placeholder:text-slate-400 placeholder:font-medium"
              value={filters.chapter}
              onChange={(e) => setFilters({...filters, chapter: e.target.value})}
            />
          </div>
        </div>

        {/* Apply Button */}
        {onApply && (
          <div className="pt-4 animate-slide-up">
            <button
              onClick={onApply}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-2xl transition-all shadow-xl shadow-indigo-100 hover:shadow-indigo-200 active:scale-95"
            >
              Update Search Results
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
