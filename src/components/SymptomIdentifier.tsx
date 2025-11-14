import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BodyModel3D from './BodyModel3D';
import SymptomDrawer from './SymptomDrawer';
import SearchBar from './SearchBar';
import BreadcrumbNav from './BreadcrumbNav';
import ReportGenerator from './ReportGenerator';
import { useSymptomContext } from '../context/SymptomContext';
import { ArrowLeft, Download, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SymptomIdentifier: React.FC = () => {
  const navigate = useNavigate();
  const { selectedRegion, selectedSymptoms, clearSelection } = useSymptomContext();
  const [showSearch, setShowSearch] = useState(false);
  const [showReport, setShowReport] = useState(false);

  return (
    <div className="h-screen bg-white overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 z-50 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Symptom Identifier</h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Search className="w-5 h-5 text-gray-600" />
            </button>
            
            {selectedSymptoms.length > 0 && (
              <button
                onClick={() => setShowReport(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Report</span>
              </button>
            )}
          </div>
        </div>

        {/* Breadcrumb Navigation */}
        <BreadcrumbNav />
      </header>

      {/* Search Bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 border-b border-gray-100 px-6 py-4"
          >
            <SearchBar onClose={() => setShowSearch(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex h-full">
        {/* 3D Model Container */}
        <div className="flex-1 relative">
          <BodyModel3D />
          
          {/* Controls Overlay */}
          <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg">
            <div className="text-sm text-gray-600 mb-2">Controls:</div>
            <div className="space-y-1 text-xs text-gray-500">
              <div>🖱️ Click & drag to rotate</div>
              <div>⚲ Scroll to zoom</div>
              <div>👆 Tap body parts to select</div>
            </div>
          </div>

          {/* Selected Symptoms Counter */}
          {selectedSymptoms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-6 left-6 bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium"
            >
              {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''} selected
            </motion.div>
          )}
        </div>

        {/* Symptom Drawer */}
        <SymptomDrawer />
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {showReport && (
          <ReportGenerator onClose={() => setShowReport(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SymptomIdentifier;