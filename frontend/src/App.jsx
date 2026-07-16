import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import SearchResults from './components/SearchResults';
import UploadPage from './components/UploadPage';
import DocumentsPanel from './components/DocumentsPanel';
import SavedPanel from './components/SavedPanel';

const API_URL = 'http://localhost:8000/api/v1';

function App() {
  const [view, setView] = useState('search'); // 'search' or 'upload'
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [savedResults, setSavedResults] = useState(() => {
    const saved = localStorage.getItem('ncert_saved_results');
    return saved ? JSON.parse(saved) : [];
  });

  const [filters, setFilters] = useState({
    subject: '',
    class_level: '',
    chapter: ''
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('ncert_saved_results', JSON.stringify(savedResults));
  }, [savedResults]);

  const handleSaveResult = (result) => {
    const isAlreadySaved = savedResults.some(item => (item.id || item._id) === (result.id || result._id));
    if (!isAlreadySaved) {
      setSavedResults(prev => [...prev, result]);
    } else {
      // Toggle off if already saved (optional)
      setSavedResults(prev => prev.filter(item => (item.id || item._id) !== (result.id || result._id)));
    }
  };

  const handleRemoveSaved = (id) => {
    setSavedResults(prev => prev.filter(item => (item.id || item._id) !== id));
  };

  const handleSearch = async (queryText) => {
    if (!queryText.trim()) return;

    setIsLoading(true);
    setSearched(true);
    setCurrentQuery(queryText);

    console.log('Searching for:', queryText);

    const queryObject = {
      query: queryText,
      ...filters,
      page: 1,
      page_size: 10
    };

    try {
      const response = await axios.post(`${API_URL}/search`, queryObject);
      const searchResults = response.data.results || [];
      console.log('Search Results from API:', searchResults);
      setResults(searchResults);
      setTotalResults(response.data.total || 0);
    } catch (error) {
      console.error('API Search failed, using mock data for testing:', error);

      // Temporary mock results for testing if API is down
      const mockResults = [
        {
          id: 1,
          chapter: "Plant Kingdom",
          subject: "Biology",
          class_level: "11",
          score: 0.96,
          text: "Plants are multicellular organisms that perform photosynthesis using chlorophyll in chloroplasts."
        },
        {
          id: 2,
          chapter: "Photosynthesis",
          subject: "Biology",
          class_level: "11",
          score: 0.91,
          text: "Photosynthesis is the process by which plants prepare food from carbon dioxide and water."
        }
      ];

      console.log('Mock Results:', mockResults);
      setResults(mockResults);
      setTotalResults(mockResults.length);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset search state when switching views
  useEffect(() => {
    if (view === 'upload') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <Navbar
        onUploadClick={() => setView('upload')}
        onDocumentsClick={() => setIsDocsOpen(true)}
        onSavedClick={() => setIsSavedOpen(true)}
        savedCount={savedResults.length}
      />

      {/* Main Content */}
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          <AnimatePresence mode="wait">
            {view === 'search' ? (
              <motion.div
                key="search-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* ... (Hero section omitted for brevity) ... */}
                {!searched && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12 mt-12"
                  >
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-bold tracking-widest uppercase mb-8 border border-blue-100">
                      <Sparkles size={14} className="animate-pulse" />
                      Next Generation NCERT Search
                    </div>

                    {/* Main Heading */}
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 mb-8 leading-[1.1] tracking-tight">
                      Search NCERT <br />
                      <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Textbooks Intelligently</span>
                    </h1>

                    {/* Subtitle */}
                    <p className="max-w-2xl mx-auto text-lg sm:text-2xl text-slate-500 leading-relaxed font-medium mb-12">
                      Find concepts, formulas, and questions instantly using AI-powered semantic search.
                    </p>
                  </motion.div>
                )}

                {/* Pre-Search Filters */}
                <FilterBar filters={filters} setFilters={setFilters} onApply={() => { }} />

                {/* Search Bar */}
                <div className={`transition-all duration-700 ease-in-out ${!searched ? 'mb-16' : 'mb-8'}`}>
                  <SearchBar
                    onSearch={handleSearch}
                    isLoading={isLoading}
                    initialQuery={currentQuery}
                  />
                </div>

                {/* Results Area */}
                <div className="mt-6">
                  {searched && !isLoading && (
                    <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                      <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                        Found <span className="text-blue-600">{totalResults}</span> matches for "{currentQuery}"
                      </p>
                    </div>
                  )}

                  <SearchResults
                    results={results}
                    isLoading={isLoading}
                    query={currentQuery}
                    onSave={handleSaveResult}
                    savedIds={savedResults.map(r => r.id || r._id)}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="upload-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <UploadPage onBack={() => setView('search')} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Panels */}
      <DocumentsPanel isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />
      <SavedPanel
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        savedItems={savedResults}
        onRemove={handleRemoveSaved}
      />

      {/* Footer Decoration */}
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 z-50"></div>
    </div>
  );
}
export default App;
