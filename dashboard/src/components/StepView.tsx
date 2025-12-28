import React, { useState } from 'react';
import { XRayStep } from '../types';

interface StepViewProps {
  step: XRayStep;
  index: number;
}

const StepView: React.FC<StepViewProps> = ({ step, index }) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'failure':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'success':
        return '✓';
      case 'failure':
        return '✗';
      case 'warning':
        return '⚠';
      default:
        return '○';
    }
  };

  return (
    <div className={`border rounded-lg mb-4 ${getStatusColor(step.status)}`}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-bold text-lg">#{index + 1}</span>
            <h3 className="font-semibold text-lg">{step.step_name}</h3>
            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(step.status)}`}>
              {getStatusIcon(step.status)} {step.status || 'unknown'}
            </span>
            <span className="text-sm text-gray-600">
              {step.metadata.duration_ms}ms
            </span>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-3 py-1 bg-white rounded hover:bg-gray-50 text-sm font-medium"
          >
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>

        <div className="mt-3">
          <div className="bg-white rounded p-3 mb-2">
            <p className="text-sm font-medium text-gray-700 mb-1">Reasoning:</p>
            <p className="text-sm text-gray-900">{step.reasoning}</p>
          </div>

          {step.warnings && step.warnings.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-2">
              <p className="text-sm font-medium text-yellow-800 mb-1">⚠ Warnings:</p>
              <ul className="list-disc list-inside text-sm text-yellow-900">
                {step.warnings.map((warning, idx) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          {step.metadata.candidates_evaluated !== undefined && (
            <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-2">
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <span className="font-medium text-blue-800">Evaluated:</span>{' '}
                  <span className="text-blue-900">{step.metadata.candidates_evaluated}</span>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Passed:</span>{' '}
                  <span className="text-green-700">{step.metadata.candidates_passed || 0}</span>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Failed:</span>{' '}
                  <span className="text-red-700">{step.metadata.candidates_failed || 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {expanded && (
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-sm font-medium mb-1">Input:</p>
              <pre className="bg-gray-800 text-gray-100 p-3 rounded text-xs overflow-x-auto">
                {JSON.stringify(step.input, null, 2)}
              </pre>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Output:</p>
              <pre className="bg-gray-800 text-gray-100 p-3 rounded text-xs overflow-x-auto">
                {JSON.stringify(step.output, null, 2)}
              </pre>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Metadata:</p>
              <pre className="bg-gray-800 text-gray-100 p-3 rounded text-xs overflow-x-auto">
                {JSON.stringify(step.metadata, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StepView;

