import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Symptom {
  id: string;
  region: string;
  symptom: string;
  possible_conditions: string[];
  urgency_level: string;
  probability?: number;
}

interface SymptomContextType {
  selectedRegion: string | null;
  selectedSymptoms: Symptom[];
  selectRegion: (region: string) => void;
  clearSelection: () => void;
  toggleSymptom: (symptom: Symptom) => void;
  clearSymptoms: () => void;
}

const SymptomContext = createContext<SymptomContextType | undefined>(undefined);

export const useSymptomContext = () => {
  const context = useContext(SymptomContext);
  if (!context) {
    throw new Error('useSymptomContext must be used within a SymptomProvider');
  }
  return context;
};

interface SymptomProviderProps {
  children: ReactNode;
}

export const SymptomProvider: React.FC<SymptomProviderProps> = ({ children }) => {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<Symptom[]>([]);

  const selectRegion = (region: string) => {
    setSelectedRegion(region);
  };

  const clearSelection = () => {
    setSelectedRegion(null);
  };

  const toggleSymptom = (symptom: Symptom) => {
    setSelectedSymptoms(prev => {
      const exists = prev.find(s => s.id === symptom.id);
      if (exists) {
        return prev.filter(s => s.id !== symptom.id);
      } else {
        return [...prev, symptom];
      }
    });
  };

  const clearSymptoms = () => {
    setSelectedSymptoms([]);
  };

  const value = {
    selectedRegion,
    selectedSymptoms,
    selectRegion,
    clearSelection,
    toggleSymptom,
    clearSymptoms
  };

  return (
    <SymptomContext.Provider value={value}>
      {children}
    </SymptomContext.Provider>
  );
};