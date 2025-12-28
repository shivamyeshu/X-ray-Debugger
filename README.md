# X-Ray Debugger - Decision Transparency for Multi-Step Systems 

X-Ray Debugger provides complete transparency into multi-step, non-deterministic algorithmic systems (like AI pipelines). When a system makes wrong decisions, X-Ray shows exactly which step failed and why.

## Problem It Solves

Multi-step decision systems (AI pipelines, recommendation engines, data processing workflows) often fail silently or provide opaque error messages. When something goes wrong, debugging becomes a nightmare:

- Which step failed?
- What was the input to that step?
- What was the reasoning behind the decision?
- Why did it fail?

X-Ray Debugger solves this by automatically tracing every step, capturing inputs, outputs, reasoning, and metadata, then presenting it in a beautiful dashboard for instant debugging.

## Quick Start

### 1. Install Dependencies

```bash
npm install
cd dashboard && npm install && cd ..
```

### 2. Run Demos

Generate example traces:

```bash
# Run happy path scenario
npm run demo:happy

# Run failure scenario
npm run demo:failure

# Run both
npm run demo:all
```

### 3. View Dashboard

```bash
# Copy traces to dashboard and start
npm run copy-traces
npm run dashboard
```

The dashboard will open at `http://localhost:3000`

## Usage

### Basic Example

```typescript
import { XRayTracer, traceStep } from './library';
import { StepResult } from './library/types';

// Create a tracer for your workflow
const tracer = new XRayTracer('my_workflow');

class MyPipeline {
  @traceStep('step_1')
  async step1(input: string): Promise<StepResult> {
    // Your logic here
    return {
      output: processedData,
      reasoning: 'Processed input by applying transformation X',
      status: 'success'
    };
  }

  @traceStep('step_2')
  async step2(data: any): Promise<StepResult> {
    // More logic
    return {
      output: result,
      reasoning: 'Filtered data based on criteria Y',
      status: 'success',
      warnings: ['Some items were filtered out']
    };
  }
}

// Execute workflow
const pipeline = new MyPipeline();
const result1 = await pipeline.step1('input');
const result2 = await pipeline.step2(result1.output);

// Save trace
tracer.saveToFile('./traces/my-trace.json');
```

### Handling Failures

```typescript
@traceStep('risky_operation')
async riskyStep(input: any): Promise<StepResult> {
  try {
    const result = await someOperation(input);
    return {
      output: result,
      reasoning: 'Operation completed successfully',
      status: 'success'
    };
  } catch (error) {
    return {
      output: null,
      reasoning: `Operation failed: ${error.message}`,
      status: 'failure',
      warnings: [error.stack]
    };
  }
}
```

## Architecture

```
┌─────────────────┐
│  Your Pipeline  │
│  (Decorated)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  @traceStep     │  Captures: input, output, reasoning, duration
│  Decorator      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  XRayTracer     │  Manages trace lifecycle
│  (Global State) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  JSON Trace     │  Saved to ./traces/
│  File           │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Dashboard      │  Visualizes traces
│  (React)        │
└─────────────────┘
```

## Design Decisions

### Why No Real LLM Integration?

- **Deterministic Testing**: Mock responses allow reproducible demos
- **Fast Execution**: No API calls means instant feedback
- **Self-Contained**: Works offline, no API keys needed
- **Easy to Extend**: Simply replace mock functions with real API calls

### Why No Database?

- **JSON is Sufficient**: For a prototype, file-based storage is perfect
- **Easy to Inspect**: Traces are human-readable JSON files
- **No Setup Required**: No database installation or configuration
- **Easy to Extend**: Can easily add database support later

### Why TypeScript Decorators?

- **Cleanest API**: Decorators provide the most elegant syntax
- **Non-Invasive**: Add tracing without changing function signatures
- **Type-Safe**: Full TypeScript support with proper types
- **Familiar Pattern**: Similar to logging frameworks like Winston

## Project Structure

```
xray-debugger/
├── package.json              # Root package with scripts
├── tsconfig.json             # TypeScript configuration
├── .gitignore
├── README.md                 # This file
├── copy-traces.sh            # Script to copy traces to dashboard
├── src/
│   ├── library/              # Core X-Ray library
│   │   ├── types.ts          # TypeScript interfaces
│   │   ├── tracer.ts         # XRayTracer class and @traceStep decorator
│   │   └── index.ts          # Public exports
│   └── demo/                 # Example usage
│       ├── mockData.ts       # Mock product data
│       └── demo.ts            # CompetitorSelector demo
├── traces/                   # Generated trace files (gitignored)
│   └── .gitkeep
└── dashboard/                # React dashboard
    ├── src/
    │   ├── App.tsx           # Main dashboard component
    │   ├── types.ts          # Shared types
    │   ├── components/
    │   │   └── StepView.tsx  # Step visualization component
    │   └── index.css         # Tailwind CSS
    └── public/
        └── traces/           # Traces copied here for dashboard
```

## Demo Scenarios

### Happy Path (`npm run demo:happy`)

Demonstrates a successful competitor selection workflow:
1. **generate_keywords**: Extracts search keywords from product title
2. **search_products**: Finds 5 high-quality competing products
3. **filter_and_select**: All products pass filters, selects best match

Result: ✓ Success - Product selected with highest review count

### Failure Path (`npm run demo:failure`)

Demonstrates debugging a failed workflow:
1. **generate_keywords**: Same keyword extraction
2. **search_products**: Finds 5 products that will fail filters
3. **filter_and_select**: All products rejected with detailed reasons

Result: ✗ Failure - Shows exactly why each product was rejected:
- Price too low/high
- Rating below threshold
- Review count insufficient

## What I'd Add With More Time

- **Search & Filter**: Search traces by workflow, date, status in dashboard
- **Step Comparison**: Compare the same step across multiple traces
- **Performance Metrics**: Aggregate statistics (avg duration, failure rates)
- **Real-time Streaming**: Live trace updates as workflow executes
- **Export Functionality**: Export traces as PDF, CSV, or shareable links
- **Nested Steps**: Support for sub-steps within a step
- **Trace Diffing**: Compare two traces side-by-side
- **Alerting**: Notify on failures or performance degradation
- **Trace Retention**: Automatic cleanup of old traces
- **API Server**: REST API to query traces programmatically

## Commands

```bash
# Build TypeScript
npm run build

# Run happy path demo
npm run demo:happy

# Run failure scenario demo
npm run demo:failure

# Run both demos
npm run demo:all

# Copy traces to dashboard
npm run copy-traces

# Start dashboard (requires traces to be copied first)
npm run dashboard

# Full workflow: run demos, copy traces, start dashboard
npm start
```

## License

MIT

---

