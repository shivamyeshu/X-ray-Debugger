# X-Ray Debugger - Complete Setup & Run Guide

## Table of Contents
1. [First Time Setup](#first-time-setup)
2. [Running the Project](#running-the-project)
3. [What Each Component Does](#what-each-component-does)
4. [Step-by-Step Execution Flow](#step-by-step-execution-flow)
5. [Troubleshooting](#troubleshooting)

---

## First Time Setup

### Step 1: Install Root Dependencies
```bash
npm install
```
### Step 2: Install Dashboard Dependencies
```bash
cd dashboard
npm install
cd ..
```

---

## Running the Project

### Option 1: Run Everything at Once (Recommended)
```bash
npm start
```
1. Runs both demos (happy + failure scenarios)
2. Copies generated traces to dashboard
3. Starts the React dashboard on http://localhost:3000

### Option 2: Run Step by Step

#### Step 1: Build the Library
```bash
npm run build
```
**what??**
- Compiles TypeScript code to JavaScript
- Creates `dist/` folder with compiled code
- Required before running demos

#### Step 2: Run Happy Path Demo
```bash
npm .run demo:happy
```
**What??**
- Simulates a successful workflow
- Creates a trace file: `traces/trace-happy-{timestamp}.json`
- Shows console output with ✓ success indicators

#### Step 3: Run Failure Demo
```bash
npm run demo:failure
```
**What??**
- Simulates a failed workflow
- Creates a trace file: `traces/trace-failure-{timestamp}.json`
- Shows console output with ✗ failure indicators and rejection reasons

#### Step 4: Copy Traces to Dashboard
```bash
npm run copy-traces
```
**What??**
- Copies all trace JSON files from `traces/` to `dashboard/public/traces/`
- Creates `list.json` file with all trace filenames
- Dashboard needs traces in `public/traces/` to load them

#### Step 5: Start Dashboard
```bash
npm run dashboard
```
**What??**
- Starts React development server
- Opens dashboard at http://localhost:3000
- Shows all traces in a beautiful UI

---

## What Each Component Does

### 1. **Library (`src/library/`)**

#### `types.ts`
**!** TypeScript interfaces/definitions
- `XRayStep`: Defines structure of a single step (input, output, reasoning, status)
- `XRayTrace`: Defines structure of complete trace (all steps + metadata)
- `StepResult`: Return type for traced methods

#### `tracer.ts`
**!** Core tracing engine
- `XRayTracer` class: Manages trace lifecycle
  - Creates unique trace IDs
  - Collects steps
  - Calculates summary statistics
  - Saves to JSON files
- `@traceStep` decorator: Automatically traces method execution
  - Captures input arguments
  - Measures execution time
  - Captures output and reasoning
  - Handles errors gracefully

#### `index.ts`
**!** Public API exports
- Exports everything other code needs to import

### 2. **Demo (`src/demo/`)**

#### `mockData.ts`
**!** Mock product data
- `REFERENCE_PRODUCT`: The product we're analyzing
- `MOCK_PRODUCTS_HAPPY`: 5 good products (will pass filters)
- `MOCK_PRODUCTS_FAILURE`: 5 bad products (will fail filters)

#### `demo.ts`
**!** Example workflow demonstrating X-Ray
- `CompetitorSelector` class with 3 traced methods:
  1. `generate_keywords`: Extracts search keywords (simulates LLM)
  2. `search_products`: Finds competing products (simulates search API)
  3. `filter_and_select`: Filters and selects best match (business logic)
- Main function: Runs the workflow and saves trace

### 3. **Dashboard (`dashboard/`)**

#### `src/App.tsx`
**!** Main dashboard component
- Loads traces from `/traces/list.json`
- Shows sidebar with all traces
- Displays selected trace details
- Shows step-by-step execution

#### `src/components/StepView.tsx`
**!** Individual step visualization
- Shows step name, status, duration
- Displays reasoning prominently
- Shows warnings in yellow box
- Expandable to see input/output/metadata
- Color-coded by status (green=success, red=failure, yellow=warning)

#### `src/types.ts`
**!** TypeScript types for dashboard
- Same as library types (copied for dashboard)

---

## Step-by-Step Execution Flow

### When you run `npm run demo:happy`:

```
1. TypeScript compiles (npm run build)
   ↓
2. demo.ts starts executing
   ↓
3. XRayTracer created with workflow name "competitor_selection"
   ↓
4. Step 1: generate_keywords() called
   - @traceStep decorator intercepts
   - Captures input: product title
   - Executes method
   - Captures output: keywords array
   - Adds step to tracer
   ↓
5. Step 2: search_products() called
   - @traceStep decorator intercepts
   - Captures input: keyword, scenario
   - Executes method (returns mock products)
   - Captures output: products array
   - Adds step to tracer
   ↓
6. Step 3: filter_and_select() called
   - @traceStep decorator intercepts
   - Captures input: products, filters
   - Executes method (filters products)
   - All products pass! ✓
   - Selects best product
   - Captures output: selected product
   - Adds step to tracer
   ↓
7. tracer.saveToFile() called
   - Calculates summary (total steps, failed steps, warnings)
   - Saves complete trace to JSON file
   ↓
8. Console shows results
```

### When you open Dashboard:

```
1. Dashboard loads (http://localhost:3000)
   ↓
2. Fetches /traces/list.json
   ↓
3. For each trace file in list:
   - Fetches /traces/{filename}.json
   - Parses JSON
   - Adds to traces array
   ↓
4. Displays traces in sidebar
   - Shows workflow name
   - Shows status badge (✓/✗/⚠)
   - Shows timestamp
   ↓
5. When you click a trace:
   - Shows trace summary (duration, steps, status)
   - Shows all steps with StepView components
   - Each step shows reasoning, warnings, metadata
   ↓
6. You can expand steps to see:
   - Input (what went in)
   - Output (what came out)
   - Metadata (duration, timestamps, etc.)
```

---

##  Real Example: What Happens in Each Step

### Happy Path Example:

**Step 1: generate_keywords**
- Input: `"ProBrand Steel Bottle 32oz Insulated"`
- Output: `["stainless steel water bottle insulated", "vacuum insulated bottle 32oz", ...]`
- Reasoning: "Extracted 3 search keywords focusing on material, insulation, and size"
- Status: ✓ success
- Duration: ~2ms

**Step 2: search_products**
- Input: `keyword="stainless steel...", scenario="happy"`
- Output: Array of 5 products (HydroFlask, Yeti, Stanley, etc.)
- Reasoning: "Found 5 candidate products with similar specifications"
- Status: ✓ success
- Duration: ~5ms

**Step 3: filter_and_select**
- Input: `products=[...], minPrice=14.99, maxPrice=59.98, minRating=3.8, minReviews=100`
- Processing:
  - Checks each product against filters
  - All 5 products pass! ✓
  - Selects HydroFlask (highest review count: 8932)
- Output: Selected product object
- Reasoning: "Selected HydroFlask from 5 passing candidates"
- Status: ✓ success
- Metadata: `{candidates_evaluated: 5, candidates_passed: 5, candidates_failed: 0}`
- Duration: ~3ms

**Final Trace:**
- Status: ✓ success
- Total Steps: 3
- Failed Steps: 0
- Warnings: 0
- Total Duration: ~10ms

### Failure Path Example:

**Step 1 & 2:** Same as happy path

**Step 3: filter_and_select**
- Input: Same filters
- Processing:
  - Checks each product:
    - Product 1: ✗ Price $5.99 too low, Rating 3.0 too low, Reviews 12 too few
    - Product 2: ✗ Rating 3.2 too low
    - Product 3: ✗ Price $150.00 too high
    - Product 4: ✗ Price $8.99 too low
    - Product 5: ✗ Price $6.99 too low
  - All products failed!
- Output: `null`
- Reasoning: "No products passed the filters. All 5 candidates were rejected."
- Status: ✗ failure
- Warnings: Detailed list of why each product failed
- Metadata: `{candidates_evaluated: 5, candidates_passed: 0, candidates_failed: 5}`

**Final Trace:**
- Status: ✗ failure
- Total Steps: 3
- Failed Steps: 1
- Warnings: 5 (one per rejected product)
- Total Duration: ~10ms

---

## Troubleshooting

### Problem: "Cannot find module 'path'"
**Solution:** Already fixed! Make sure `@types/node` is installed:
```bash
npm install
```

### Problem: Dashboard shows "No Traces Found"
**Solution:** 
1. Run demos first: `npm run demo:all`
2. Copy traces: `npm run copy-traces`
3. Refresh dashboard

### Problem: "bash: copy-traces.sh: command not found" (Windows)
**Solution:** The `copy-traces` script now uses Node.js, so it works on all platforms!

### Problem: Dashboard doesn't load traces
**Solution:**
1. Check if files exist: `dashboard/public/traces/*.json`
2. Check if `list.json` exists and has correct format
3. Open browser console (F12) to see fetch errors

### Problem: TypeScript compilation errors
**Solution:**
```bash
# Clean and rebuild
rm -rf dist
npm run build
```

---

## Quick Reference

| Command | What It Does | Output |
|---------|-------------|--------|
| `npm install` | Install root dependencies | `node_modules/` |
| `cd dashboard && npm install` | Install dashboard deps | `dashboard/node_modules/` |
| `npm run build` | Compile TypeScript | `dist/` folder |
| `npm run demo:happy` | Run successful scenario | `traces/trace-happy-*.json` |
| `npm run demo:failure` | Run failure scenario | `traces/trace-failure-*.json` |
| `npm run copy-traces` | Copy traces to dashboard | `dashboard/public/traces/` |
| `npm run dashboard` | Start React app | http://localhost:3000 |
| `npm start` | Run everything | All of the above |

---

## Key Concepts

### What is a Trace?
A trace is a complete record of a workflow execution:
- When it started/ended
- How long it took
- What steps were executed
- Input/output for each step
- Why decisions were made (reasoning)
- What went wrong (if anything)

### What is a Step?
A step is a single operation in your workflow:
- Has a name (e.g., "generate_keywords")
- Takes input
- Produces output
- Has reasoning (explains what it did)
- Has a status (success/failure/warning)
- Has metadata (duration, timestamps, etc.)

### What is the Decorator?
`@traceStep` is a TypeScript decorator that:
- Automatically wraps your method
- Captures everything (input, output, timing)
- Adds it to the current tracer
- Works transparently - you don't change your code!

---

## Verification Checklist

After setup, verify everything works:

- [ ] `npm run build` completes without errors
- [ ] `npm run demo:happy` creates a trace file
- [ ] `npm run demo:failure` creates a trace file
- [ ] `npm run copy-traces` copies files to dashboard
- [ ] `npm run dashboard` starts and shows traces
- [ ] Dashboard displays both happy and failure traces
- [ ] You can expand/collapse steps
- [ ] Failure trace shows red indicators and warnings

---

**Happy Debugging!** 