import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSymptomContext } from '../context/SymptomContext';
import { symptomDatabase } from '../data/symptomDatabase';
import { X, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const SymptomDrawer: React.FC = () => {
  const { selectedRegion, selectedSymptoms, clearSelection, toggleSymptom } = useSymptomContext();

  const regionSymptoms = selectedRegion 
    ? symptomDatabase.filter(item => item.region === selectedRegion)
    : [];

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high':
        return 'bg-red-50 border-red-200';
      case 'medium':
        return 'bg-yellow-50 border-yellow-200';
      case 'low':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <AnimatePresence>
      {selectedRegion && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-96 bg-white border-l border-gray-200 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gray-50 p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {selectedRegion.replace('_', ' ')} Symptoms
              </h2>
              <button
                onClick={clearSelection}
                className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              Select symptoms you're experiencing in this region
            </p>
          </div>

          {/* Symptoms List */}
          <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
            {regionSymptoms.length > 0 ? (
              <div className="space-y-3">
                {regionSymptoms.map((symptom) => {
                  const isSelected = selectedSymptoms.some(s => s.id === symptom.id);
                  
                  return (
                    <motion.div
                      key={symptom.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-blue-200 bg-blue-50' 
                          : `hover:border-gray-300 ${getUrgencyColor(symptom.urgency_level)}`
                      }`}
                      onClick={() => toggleSymptom(symptom)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-gray-900 flex-1">
                          {symptom.symptom}
                        </h3>
                        <div className="flex items-center space-x-2">
                          {getUrgencyIcon(symptom.urgency_level)}
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-blue-500" />
                          )}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Possible conditions:</span>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {symptom.possible_conditions.slice(0, 3).map((condition) => (
                            <span
                              key={condition}
                              className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
                            >
                              {condition}
                            </span>
                          ))}
                          {symptom.possible_conditions.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                              +{symptom.possible_conditions.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className={`px-2 py-1 rounded-md font-medium ${
                          symptom.urgency_level.toLowerCase() === 'high' ? 'bg-red-100 text-red-700' :
                          symptom.urgency_level.toLowerCase() === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {symptom.urgency_level} Priority
                        </span>
                        {symptom.probability && (
                          <span className="text-gray-500">
                            {symptom.probability}% match
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">No symptoms found for this region</p>
                <p className="text-sm text-gray-400 mt-1">Try selecting a different body part</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {selectedSymptoms.length > 0 && (
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              <div className="text-sm text-gray-600 mb-2">
                {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''} selected
              </div>
              <div className="text-xs text-gray-500">
                Continue selecting symptoms or export your report
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SymptomDrawer;