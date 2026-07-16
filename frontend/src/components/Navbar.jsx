import { BookOpen, Upload, Files, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar({ onUploadClick, onDocumentsClick, onSavedClick, savedCount = 0 }) {
  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 w-full z-50 bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-500 shadow-[0_2px_15px_-3px_rgba(59,130,246,0.3)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo and Title */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-200">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-white tracking-tight">NCERT Search</span>
              <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest leading-none">AI Engine</span>
            </div>
          </motion.div>
 
          {/* Right Side Navigation */}
          <div className="flex items-center gap-2 lg:gap-4">
            
            {/* Saved Results Button */}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onSavedClick}
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-white hover:text-blue-200 hover:bg-black/10 rounded-xl font-semibold text-sm transition-all duration-200 relative"
            >
              <Bookmark size={18} />
              <span>Saved</span>
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-100 text-[10px] font-black text-blue-700 shadow-sm">
                  {savedCount}
                </span>
              )}
            </motion.button>

            {/* Documents Button */}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onDocumentsClick}
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-white hover:text-blue-200 hover:bg-blue-800 rounded-xl font-semibold text-sm transition-all duration-200"
            >
              <Files size={18} />
              <span>Documents</span>
            </motion.button>

            {/* Upload Button */}
            <motion.button 
              whileHover={{ scale: 1.05, backgroundColor: '#e0f2fe' }}
              whileTap={{ scale: 0.95 }}
              onClick={onUploadClick}
              className="flex items-center gap-2 px-6 py-2.5 bg-white text-blue-600 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-blue-200"
            >
              <Upload size={18} />
              <span className="hidden xs:inline">Upload</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
