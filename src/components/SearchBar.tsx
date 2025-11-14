import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { symptomDatabase } from '../data/symptomDatabase';
import { useSymptomContext } from '../context/SymptomContext';

interface SearchBarProps {
  onClose: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<typeof symptomDatabase>([]);
  const { selectRegion } = useSymptomContext();

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = symptomDatabase.filter(item =>
        item.symptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.possible_conditions.some(condition => 
          condition.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      setResults(filtered.slice(0, 8)); // Limit results
    } else {
      setResults([]);
    }
  }, [searchTerm]);

  const handleSelectResult = (result: typeof symptomDatabase[0]) => {
    selectRegion(result.region);
    onClose();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search symptoms, conditions, or body parts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          autoFocus
        />
        <button
          onClick={onClose}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Search Results */}
      {results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
        >
          {results.map((result, index) => (
            <button
              key={result.id}
              onClick={() => handleSelectResult(result)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
            >
              <div className="font-medium text-gray-900">{result.symptom}</div>
              <div className="text-sm text-gray-600 mt-1">
                {result.region.replace('_', ' ')} • {result.possible_conditions.slice(0, 2).join(', ')}
              </div>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default SearchBar;