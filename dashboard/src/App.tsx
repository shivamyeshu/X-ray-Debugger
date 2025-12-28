import React, { useState, useEffect } from 'react';
import StepView from './components/StepView';
import { XRayTrace } from './types';
import './App.css';

function App() {
  const [traces, setTraces] = useState<XRayTrace[]>([]);
  const [selectedTrace, setSelectedTrace] = useState<XRayTrace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTraces = async () => {
      try {
        setLoading(true);
        // Load list of trace files
        const listResponse = await fetch('/traces/list.json');
        if (!listResponse.ok) {
          throw new Error('Failed to load trace list');
        }
        const traceFiles: string[] = await listResponse.json();

        // Load each trace file
        const loadedTraces = await Promise.all(
          traceFiles.map(async (filename) => {
            const response = await fetch(`/traces/${filename}`);
            if (!response.ok) {
              console.warn(`Failed to load trace: ${filename}`);
              return null;
            }
            return await response.json();
          })
        );

        const validTraces = loadedTraces.filter((t): t is XRayTrace => t !== null);
        validTraces.sort((a, b) => 
          new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
        );

        setTraces(validTraces);
        if (validTraces.length > 0) {
          setSelectedTrace(validTraces[0]);
        }
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to load traces');
        console.error('Error loading traces:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTraces();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'failure':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return '✓';
      case 'failure':
        return '✗';
      case 'partial':
        return '⚠';
      default:
        return '○';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading traces...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-bold text-lg mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
          <p className="text-sm text-red-500 mt-2">
            Make sure you've run the demos and copied traces to dashboard/public/traces/
          </p>
        </div>
      </div>
    );
  }

  if (traces.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Traces Found</h2>
          <p className="text-gray-600 mb-4">
            Run the demos to generate traces:
          </p>
          <code className="bg-gray-800 text-green-400 px-4 py-2 rounded block">
            npm run demo:all
          </code>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">X-Ray Debugger</h1>
          <p className="text-sm text-gray-600">Decision Transparency for Multi-Step Systems</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-3">
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="font-semibold text-lg mb-3">Traces ({traces.length})</h2>
              <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                {traces.map((trace) => (
                  <button
                    key={trace.trace_id}
                    onClick={() => setSelectedTrace(trace)}
                    className={`w-full text-left p-3 rounded border-2 transition-colors ${
                      selectedTrace?.trace_id === trace.trace_id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{trace.workflow}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${getStatusColor(trace.status)}`}>
                        {getStatusIcon(trace.status)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(trace.started_at).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {trace.steps.length} steps • {trace.duration_ms}ms
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-span-9">
            {selectedTrace ? (
              <div className="space-y-4">
                {/* Trace Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedTrace.workflow}</h2>
                      <p className="text-sm text-gray-500 mt-1">Trace ID: {selectedTrace.trace_id}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-lg font-semibold ${getStatusColor(selectedTrace.status)}`}>
                      {getStatusIcon(selectedTrace.status)} {selectedTrace.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-gray-500">Duration</p>
                      <p className="text-lg font-semibold">{selectedTrace.duration_ms}ms</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Steps</p>
                      <p className="text-lg font-semibold">{selectedTrace.steps.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Started</p>
                      <p className="text-sm font-medium">
                        {new Date(selectedTrace.started_at).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Ended</p>
                      <p className="text-sm font-medium">
                        {new Date(selectedTrace.ended_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {selectedTrace.summary && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex space-x-6">
                        <div>
                          <span className="text-sm text-gray-600">Total Steps: </span>
                          <span className="font-semibold">{selectedTrace.summary.total_steps}</span>
                        </div>
                        {selectedTrace.summary.failed_steps > 0 && (
                          <div>
                            <span className="text-sm text-red-600">Failed: </span>
                            <span className="font-semibold text-red-700">{selectedTrace.summary.failed_steps}</span>
                          </div>
                        )}
                        {selectedTrace.summary.warnings > 0 && (
                          <div>
                            <span className="text-sm text-yellow-600">Warnings: </span>
                            <span className="font-semibold text-yellow-700">{selectedTrace.summary.warnings}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Steps */}
                <div>
                  <h3 className="text-xl font-semibold mb-4 text-gray-900">Execution Steps</h3>
                  {selectedTrace.steps.map((step, index) => (
                    <StepView key={step.step_id} step={step} index={index} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-600">Select a trace from the sidebar to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
