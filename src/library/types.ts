export interface XRayStep {
  step_id: string;
  step_name: string;
  input: any;
  output: any;
  reasoning: string;
  status?: 'success' | 'failure' | 'warning';
  warnings?: string[];
  metadata: {
    duration_ms: number;
    timestamp: string;
    [key: string]: any;
  };
}

export interface XRayTrace {
  trace_id: string;
  workflow: string;
  started_at: string;
  ended_at: string;
  duration_ms: number;
  status: 'success' | 'failure' | 'partial';
  steps: XRayStep[];
  summary?: {
    total_steps: number;
    failed_steps: number;
    warnings: number;
  };
}

export interface StepResult {
  output: any;
  reasoning: string;
  status?: 'success' | 'failure' | 'warning';
  warnings?: string[];
  metadata?: Record<string, any>;
}

