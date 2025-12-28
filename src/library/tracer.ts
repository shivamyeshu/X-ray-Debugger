import * as fs from 'fs';
import * as path from 'path';
import { XRayTrace, XRayStep, StepResult } from './types';

// Global tracer management - allows decorator to access current tracer
let currentTracer: XRayTracer | null = null;

export function getCurrentTracer(): XRayTracer | null {
  return currentTracer;
}

export function setCurrentTracer(tracer: XRayTracer | null): void {
  currentTracer = tracer;
}

/**
 * XRayTracer - Core class for tracking multi-step workflows
 * 
 * Captures each step's input, output, reasoning, and metadata to provide
 * complete transparency into decision-making processes.
 */
export class XRayTracer {
  private steps: XRayStep[] = [];
  private startTime: number;
  private endTime?: number;
  public readonly trace_id: string;
  public readonly workflow: string;

  constructor(workflow: string) {
    this.workflow = workflow;
    this.startTime = Date.now();
    // Generate unique trace_id: trace-{timestamp}-{random}
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    this.trace_id = `trace-${timestamp}-${random}`;
    
    // Set this tracer as the current one for decorator access
    setCurrentTracer(this);
    
    console.log(`\n Starting Xray trace: ${this.trace_id}`);
    console.log(`   Workflow: ${this.workflow}`);
  }

  /**
   * Add a step to the trace
   */
  addStep(step: XRayStep): void {
    this.steps.push(step);
    const statusIcon = step.status === 'success' ? '' : step.status === 'failure' ? '✗' : '⚠';
    console.log(`   ${statusIcon} ${step.step_name} (${step.metadata.duration_ms}ms)`);
    if (step.warnings && step.warnings.length > 0) {
      step.warnings.forEach(warning => {
        console.log(`       Warning: ${warning}`);
      });
    }
  }

  /**
   * Finish the trace and calculate summary statistics
   */
  finish(status?: 'success' | 'failure' | 'partial'): XRayTrace {
    this.endTime = Date.now();
    const duration_ms = this.endTime - this.startTime;

    // Calculate summary
    const failed_steps = this.steps.filter(s => s.status === 'failure').length;
    const warnings = this.steps.reduce((sum, s) => sum + (s.warnings?.length || 0), 0);
    
    // Auto-determine status if not provided
    let finalStatus: 'success' | 'failure' | 'partial' = status || 'success';
    if (!status) {
      if (failed_steps > 0) {
        finalStatus = failed_steps === this.steps.length ? 'failure' : 'partial';
      }
    }

    const trace: XRayTrace = {
      trace_id: this.trace_id,
      workflow: this.workflow,
      started_at: new Date(this.startTime).toISOString(),
      ended_at: new Date(this.endTime).toISOString(),
      duration_ms,
      status: finalStatus,
      steps: this.steps,
      summary: {
        total_steps: this.steps.length,
        failed_steps,
        warnings
      }
    };

    const statusIcon = finalStatus === 'success' ? '' : finalStatus === 'failure' ? '' : '⚠';
    console.log(`\n${statusIcon} Trace completed: ${this.trace_id} (${duration_ms}ms, ${this.steps.length} steps)`);
    
    // Clear current tracer
    setCurrentTracer(null);
    
    return trace;
  }

  /**
   * Save trace to JSON file with pretty printing
   */
  saveToFile(filepath: string): void {
    const trace = this.finish();
    const dir = path.dirname(filepath);
    
    // Ensure directory exists
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Write with pretty printing (2-space indent)
    fs.writeFileSync(filepath, JSON.stringify(trace, null, 2), 'utf-8');
    console.log(` Trace saved to: ${filepath}`);
  }
}

/**
 * Decorator function that automatically traces method execution
 * 
 * Usage:
 * @traceStep('step_name')
 * async myMethod(input: string): Promise<StepResult> {
 *   // method implementation
 * }
 * 
 * The decorator will:
 * - Capture input arguments
 * - Measure execution time
 * - Handle StepResult return type (with output, reasoning, status, warnings)
 * - Also handle simple return values (non-StepResult)
 * - Add step to current tracer
 * - Handle errors gracefully
 */
export function traceStep(stepName: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
      const tracer = getCurrentTracer();
      
      if (!tracer) {
        console.warn(` No active tracer found for step "${stepName}". Skipping trace.`);
        return originalMethod.apply(this, args);
      }

      const step_id = `step-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const startTime = Date.now();
      const timestamp = new Date().toISOString();
      
      try {
        const result = originalMethod.apply(this, args);
        
        // Handle both Promise and synchronous returns
        if (result instanceof Promise) {
          return result.then((resolvedResult) => {
            const duration_ms = Date.now() - startTime;
            const step = createStepFromResult(step_id, stepName, args, resolvedResult, duration_ms, timestamp);
            tracer.addStep(step);
            return resolvedResult;
          }).catch((error) => {
            const duration_ms = Date.now() - startTime;
            const step: XRayStep = {
              step_id,
              step_name: stepName,
              input: args,
              output: null,
              reasoning: `Error: ${error.message}`,
              status: 'failure',
              warnings: [error.stack || error.toString()],
              metadata: {
                duration_ms,
                timestamp,
                error: error.message
              }
            };
            tracer.addStep(step);
            throw error;
          });
        } else {
          // Synchronous return
          const duration_ms = Date.now() - startTime;
          const step = createStepFromResult(step_id, stepName, args, result, duration_ms, timestamp);
          tracer.addStep(step);
          return result;
        }
      } catch (error: any) {
        const duration_ms = Date.now() - startTime;
        const step: XRayStep = {
          step_id,
          step_name: stepName,
          input: args,
          output: null,
          reasoning: `Error: ${error.message}`,
          status: 'failure',
          warnings: [error.stack || error.toString()],
          metadata: {
            duration_ms,
            timestamp,
            error: error.message
          }
        };
        tracer.addStep(step);
        throw error;
      }
    };

    return descriptor;
  };
}

/**
 * Helper function to create XRayStep from method result
 * Handles both StepResult objects and simple return values
 */
function createStepFromResult(
  step_id: string,
  step_name: string,
  input: any[],
  result: any,
  duration_ms: number,
  timestamp: string
): XRayStep {
  // Check if result is a StepResult object
  if (result && typeof result === 'object' && 'output' in result && 'reasoning' in result) {
    const stepResult = result as StepResult;
    return {
      step_id,
      step_name,
      input: input.length === 1 ? input[0] : input, // Simplify single-arg inputs
      output: stepResult.output,
      reasoning: stepResult.reasoning,
      status: stepResult.status || 'success',
      warnings: stepResult.warnings,
      metadata: {
        duration_ms,
        timestamp,
        ...stepResult.metadata
      }
    };
  } else {
    // Simple return value - wrap it
    return {
      step_id,
      step_name,
      input: input.length === 1 ? input[0] : input,
      output: result,
      reasoning: `Step completed successfully`,
      status: 'success',
      metadata: {
        duration_ms,
        timestamp
      }
    };
  }
}

