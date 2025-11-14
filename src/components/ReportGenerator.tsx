import React from 'react';
import { motion } from 'framer-motion';
import { useSymptomContext } from '../context/SymptomContext';
import { X, Download, FileText, Calendar, AlertCircle } from 'lucide-react';

interface ReportGeneratorProps {
  onClose: () => void;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ onClose }) => {
  const { selectedSymptoms } = useSymptomContext();

  const generateReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      symptoms_count: selectedSymptoms.length,
      symptoms: selectedSymptoms.map(symptom => ({
        region: symptom.region,
        symptom: symptom.symptom,
        urgency: symptom.urgency_level,
        conditions: symptom.possible_conditions
      })),
      recommendations: [
        "Consult with a healthcare professional for proper diagnosis",
        "Keep track of symptom progression and severity",
        "Note any triggers or patterns related to symptoms"
      ]
    };

    const dataStr = JSON.stringify(report, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `symptom-report-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const generatePDFReport = () => {
    // Simple HTML report for printing/PDF
    const reportWindow = window.open('', '_blank');
    if (reportWindow) {
      reportWindow.document.write(`
        <html>
          <head>
            <title>Symptom Analysis Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
              .header { border-bottom: 2px solid #3B82F6; padding-bottom: 10px; margin-bottom: 20px; }
              .symptom { margin-bottom: 15px; padding: 10px; border-left: 4px solid #3B82F6; background: #f8f9fa; }
              .urgency-high { border-left-color: #EF4444; }
              .urgency-medium { border-left-color: #F59E0B; }
              .urgency-low { border-left-color: #10B981; }
              .conditions { margin-top: 8px; }
              .condition-tag { display: inline-block; background: #E5E7EB; padding: 2px 8px; margin: 2px; border-radius: 4px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Symptom Analysis Report</h1>
              <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
              <p><strong>Total Symptoms:</strong> ${selectedSymptoms.length}</p>
            </div>
            
            <h2>Selected Symptoms</h2>
            ${selectedSymptoms.map(symptom => `
              <div class="symptom urgency-${symptom.urgency_level.toLowerCase()}">
                <h3>${symptom.symptom}</h3>
                <p><strong>Region:</strong> ${symptom.region.replace('_', ' ')}</p>
                <p><strong>Urgency:</strong> ${symptom.urgency_level}</p>
                <div class="conditions">
                  <strong>Possible Conditions:</strong><br>
                  ${symptom.possible_conditions.map(condition => `
                    <span class="condition-tag">${condition}</span>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            
            <div style="margin-top: 30px; padding: 15px; background: #FEF3C7; border-radius: 8px;">
              <h3>Important Notice</h3>
              <p>This report is for informational purposes only and should not be used as a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.</p>
            </div>
          </body>
        </html>
      `);
      reportWindow.document.close();
      reportWindow.print();
    }
  };

  const urgencyStats = selectedSymptoms.reduce((acc, symptom) => {
    acc[symptom.urgency_level] = (acc[symptom.urgency_level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const allConditions = [...new Set(selectedSymptoms.flatMap(s => s.possible_conditions))];
  const mostCommonConditions = allConditions.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Symptom Report</h2>
              <p className="text-sm text-gray-600">Summary of your selected symptoms</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Report Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-2xl font-bold text-gray-900">{selectedSymptoms.length}</div>
            <div className="text-sm text-gray-600">Symptoms Selected</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-2xl font-bold text-gray-900">{allConditions.length}</div>
            <div className="text-sm text-gray-600">Possible Conditions</div>
          </div>
        </div>

        {/* Urgency Breakdown */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Urgency Breakdown</h3>
          <div className="space-y-2">
            {Object.entries(urgencyStats).map(([urgency, count]) => (
              <div key={urgency} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    urgency === 'High' ? 'bg-red-500' :
                    urgency === 'Medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`} />
                  <span className="text-sm font-medium">{urgency} Priority</span>
                </div>
                <span className="text-sm text-gray-600">{count} symptoms</span>
              </div>
            ))}
          </div>
        </div>

        {/* Most Common Conditions */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Most Common Conditions</h3>
          <div className="flex flex-wrap gap-2">
            {mostCommonConditions.map((condition) => (
              <span
                key={condition}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {condition}
              </span>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium mb-1">Medical Disclaimer</p>
              <p>This report is for informational purposes only and should not replace professional medical advice. Please consult with a healthcare provider for proper diagnosis and treatment.</p>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="flex space-x-3">
          <button
            onClick={generatePDFReport}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Print/PDF Report</span>
          </button>
          <button
            onClick={generateReport}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ReportGenerator;