import { useState, useRef } from 'react';
import axios from 'axios';
import { X, Upload, FileText, CheckCircle, AlertCircle, Loader2, CloudUpload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UploadModal({ isOpen, onClose }) {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({ subject: 'Science', class_level: '10', chapter: 'Chapter 1' });
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [message, setMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setStatus('uploading');
    
    const data = new FormData();
    data.append('file', file);
    data.append('subject', formData.subject);
    data.append('class_level', formData.class_level);
    data.append('chapter', formData.chapter);

    try {
      const response = await axios.post('http://localhost:8000/api/v1/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus('success');
      setMessage(`Successfully indexed ${response.data.chunks_processed} knowledge chunks.`);
      setTimeout(() => {
        onClose();
        setStatus('idle');
        setFile(null);
      }, 3000);
    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage(error.response?.data?.detail || "System rejected document. Is the AI server ready?");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white rounded-3xl shadow-2xl shadow-blue-300/30 overflow-hidden w-full max-w-lg border border-blue-100"
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-blue-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-white">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2.5 rounded-2xl shadow-lg shadow-blue-200/50">
                  <CloudUpload className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Add Documents</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Expand your knowledge base</p>
                </div>
              </div>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose} 
                className="p-2 hover:bg-blue-100 rounded-lg text-slate-400 hover:text-slate-700 transition-all"
              >
                <X size={20} />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-8">
              {status === 'success' ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-24 h-24 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 border-2 border-emerald-200"
                  >
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Document Processed!</h3>
                  <p className="text-slate-600 font-medium max-w-xs mx-auto">{message}</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* File Upload Area */}
                  <motion.div
                    whileHover={{ borderColor: '#2563eb' }}
                    className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                      file 
                        ? 'border-blue-400 bg-blue-50/50' 
                        : 'border-blue-200 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-200/30'
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleFileChange} />
                    
                    {file ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center"
                      >
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 border-2 border-blue-200">
                          <FileText className="w-8 h-8 text-blue-600" />
                        </div>
                        <span className="font-bold text-slate-900 text-lg truncate max-w-[280px]">{file.name}</span>
                        <span className="text-sm text-blue-600 font-semibold mt-2 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="flex flex-col items-center"
                      >
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 border-2 border-blue-200">
                          <Upload className="w-8 h-8 text-blue-600" />
                        </div>
                        <span className="font-bold text-slate-900 text-lg">Upload a PDF</span>
                        <span className="text-sm text-slate-500 mt-1">Drag & drop or click to select</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Metadata Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wide ml-1">Subject</label>
                      <input 
                        type="text" 
                        required 
                        value={formData.subject} 
                        onChange={e => setFormData({...formData, subject: e.target.value})} 
                        className="w-full bg-slate-50 border border-blue-200 focus:border-blue-400 text-slate-900 font-semibold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm transition-all" 
                        placeholder="Science"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wide ml-1">Class</label>
                      <input 
                        type="text" 
                        required 
                        value={formData.class_level} 
                        onChange={e => setFormData({...formData, class_level: e.target.value})} 
                        className="w-full bg-slate-50 border border-blue-200 focus:border-blue-400 text-slate-900 font-semibold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm transition-all" 
                        placeholder="10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide ml-1">Chapter Title</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.chapter} 
                      onChange={e => setFormData({...formData, chapter: e.target.value})} 
                      className="w-full bg-slate-50 border border-blue-200 focus:border-blue-400 text-slate-900 font-semibold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm transition-all" 
                      placeholder="Chapter 1"
                    />
                  </div>

                  {/* Error Message */}
                  {status === 'error' && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-red-700 bg-red-50 p-4 rounded-lg text-sm font-semibold border border-red-200"
                    >
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span>{message}</span>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    disabled={!file || status === 'uploading'}
                    className={`w-full py-4 rounded-lg font-bold text-base transition-all flex items-center justify-center gap-2 shadow-lg ${
                      !file || status === 'uploading'
                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-blue-300/50'
                    }`}
                  >
                    {status === 'uploading' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <CloudUpload className="w-5 h-5" />
                        <span>Upload Document</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
