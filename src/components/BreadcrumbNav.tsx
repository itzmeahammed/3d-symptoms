import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useSymptomContext } from '../context/SymptomContext';

const BreadcrumbNav: React.FC = () => {
  const { selectedRegion, clearSelection } = useSymptomContext();

  const breadcrumbs = [
    { label: 'Body', action: clearSelection },
    ...(selectedRegion ? [{ 
      label: selectedRegion.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()), 
      action: () => {} 
    }] : [])
  ];

  return (
    <nav className="flex items-center space-x-2 mt-3 text-sm">
      <Home className="w-4 h-4 text-gray-400" />
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={index}>
          {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
          <button
            onClick={crumb.action}
            className={`${
              index === breadcrumbs.length - 1 
                ? 'text-blue-600 font-medium' 
                : 'text-gray-600 hover:text-gray-900'
            } transition-colors`}
          >
            {crumb.label}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default BreadcrumbNav;