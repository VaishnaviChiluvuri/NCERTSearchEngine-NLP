import { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, CloudUpload, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UploadPage({ onBack }) {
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
    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage(error.response?.data?.detail || "System rejected document. Is the AI server ready?");
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setFile(null);
    setMessage('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold mb-6 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Search
        </button>

        <div className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(59,130,246,0.08)] border border-blue-50 overflow-hidden">
          <div className="p-8 lg:p-12">
            <div className="flex items-center gap-4 mb-10">
              <div className="bg-blue-600 p-4 rounded-3xl shadow-xl shadow-blue-200">
                <CloudUpload className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-blue-950">Upload Documents</h1>
                <p className="text-slate-500 font-medium">Add PDF textbooks to the semantic search engine</p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center py-10"
                >
                  <div className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border-2 border-emerald-100">
                    <CheckCircle className="w-12 h-12 text-emerald-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload Complete!</h2>
                  <p className="text-slate-600 font-medium mb-8 max-w-sm mx-auto">{message}</p>
                  <button 
                    onClick={resetForm}
                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
                  >
                    Upload Another
                  </button>
                </motion.div>
              ) : (
                <motion.form 
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit} 
                  className="space-y-8"
                >
                  {/* Dropzone */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-4 border-dashed rounded-[2rem] p-12 text-center transition-all cursor-pointer group ${
                      file 
                        ? 'border-blue-400 bg-blue-50/30' 
                        : 'border-blue-50 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleFileChange} />
                    
                    {file ? (
                      <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center mb-4 border-2 border-blue-200">
                          <FileText className="w-10 h-10 text-blue-600" />
                        </div>
                        <span className="font-bold text-blue-950 text-xl truncate max-w-full px-4">{file.name}</span>
                        <span className="text-blue-500 font-bold mt-2">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-slate-100 group-hover:bg-blue-100 group-hover:border-blue-200 rounded-3xl flex items-center justify-center mb-6 border-2 border-transparent transition-all">
                          <Upload className="w-10 h-10 text-slate-400 group-hover:text-blue-600" />
                        </div>
                        <span className="text-xl font-bold text-slate-700">Select PDF Document</span>
                        <p className="text-slate-400 mt-2 font-medium">Drag and drop your file here, or click to browse</p>
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">Subject</label>
                      <input 
                        type="text" 
                        required 
                        value={formData.subject} 
                        onChange={e => setFormData({...formData, subject: e.target.value})} 
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white text-slate-900 font-bold py-4 px-6 rounded-2xl transition-all outline-none" 
                        placeholder="e.g. Science"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">Class Level</label>
                      <input 
                        type="text" 
                        required 
                        value={formData.class_level} 
                        onChange={e => setFormData({...formData, class_level: e.target.value})} 
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white text-slate-900 font-bold py-4 px-6 rounded-2xl transition-all outline-none" 
                        placeholder="e.g. 10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Chapter / Document Title</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.chapter} 
                      onChange={e => setFormData({...formData, chapter: e.target.value})} 
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white text-slate-900 font-bold py-4 px-6 rounded-2xl transition-all outline-none" 
                      placeholder="e.g. Life Processes"
                    />
                  </div>

                  {/* Error */}
                  {status === 'error' && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-red-600 bg-red-50 p-5 rounded-2xl border-2 border-red-100"
                    >
                      <AlertCircle className="w-6 h-6 flex-shrink-0" />
                      <span className="font-bold">{message}</span>
                    </motion.div>
                  )}

                  <button 
                    type="submit" 
                    disabled={!file || status === 'uploading'}
                    className={`w-full py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-xl ${
                      !file || status === 'uploading'
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                        : 'bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1'
                    }`}
                  >
                    {status === 'uploading' ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Processing Knowledge...</span>
                      </>
                    ) : (
                      <>
                        <CloudUpload className="w-6 h-6" />
                        <span>Index Knowledge Base</span>
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
