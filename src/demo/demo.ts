import { XRayTracer, traceStep } from '../library/tracer';
import { StepResult } from '../library/types';
import { Product, REFERENCE_PRODUCT, MOCK_PRODUCTS_HAPPY, MOCK_PRODUCTS_FAILURE } from './mockData';
import * as path from 'path';

/**
 * CompetitorSelector - Demonstrates multi-step decision system
 * 
 * This class simulates a competitor analysis pipeline that:
 * 1. Generates search keywords from a product title
 * 2. Searches for competing products
 * 3. Filters and selects the best match
 * 
 * Each step is traced using the @traceStep decorator to provide
 * complete transparency into the decision-making process.
 */
class CompetitorSelector {
  /**
   * Step 1: Generate keywords from product title
   * Simulates LLM-based keyword extraction
   */
  @traceStep('generate_keywords')
  generateKeywords(productTitle: string): StepResult {
    // Mock LLM response - in production this would call an actual LLM
    const keywords = [
      `${productTitle.toLowerCase()} stainless steel water bottle insulated`,
      `vacuum insulated bottle 32oz ${productTitle.split(' ')[0].toLowerCase()}`,
      `sports water bottle ${productTitle.split(' ').slice(1, 3).join(' ').toLowerCase()}`
    ];

    return {
      output: keywords,
      reasoning: `Extracted ${keywords.length} search keywords from product title "${productTitle}". Keywords focus on material (stainless steel), insulation type (vacuum insulated), size (32oz), and product category (sports water bottle).`,
      status: 'success',
      metadata: {
        keyword_count: keywords.length,
        extraction_method: 'mock_llm'
      }
    };
  }

  /**
   * Step 2: Search for products using keywords
   * Simulates product search API call
   */
  @traceStep('search_products')
  searchProducts(keyword: string, scenario: 'happy' | 'failure'): StepResult {
    // Mock search - returns different products based on scenario
    const products = scenario === 'happy' ? MOCK_PRODUCTS_HAPPY : MOCK_PRODUCTS_FAILURE;
    
    // Simulate search delay
    const searchResults = products.filter(p => 
      p.title.toLowerCase().includes(keyword.split(' ')[0].toLowerCase()) ||
      p.category?.toLowerCase().includes('sports')
    );

    return {
      output: searchResults.length > 0 ? searchResults : products, // Fallback to all if no match
      reasoning: `Searched for products matching keyword "${keyword}". Found ${products.length} candidate products in ${scenario} scenario. Results include products from similar categories with comparable specifications.`,
      status: 'success',
      metadata: {
        search_query: keyword,
        results_count: products.length,
        scenario
      }
    };
  }

  /**
   * Step 3: Filter and select best product
   * Applies business logic filters and selects winner
   */
  @traceStep('filter_and_select')
  filterAndSelect(
    products: Product[],
    referenceProduct: Product,
    minPrice: number,
    maxPrice: number,
    minRating: number,
    minReviews: number
  ): StepResult {
    const passed: Array<{ product: Product; reason: string }> = [];
    const failed: Array<{ product: Product; reasons: string[] }> = [];

    // Evaluate each product against filters
    for (const product of products) {
      const rejectionReasons: string[] = [];

      if (product.price < minPrice) {
        rejectionReasons.push(`Price $${product.price} below minimum $${minPrice}`);
      }
      if (product.price > maxPrice) {
        rejectionReasons.push(`Price $${product.price} above maximum $${maxPrice}`);
      }
      if (product.rating < minRating) {
        rejectionReasons.push(`Rating ${product.rating} below minimum ${minRating}`);
      }
      if (product.reviews < minReviews) {
        rejectionReasons.push(`Reviews ${product.reviews} below minimum ${minReviews}`);
      }

      if (rejectionReasons.length === 0) {
        passed.push({
          product,
          reason: `Meets all criteria: price $${product.price}, rating ${product.rating}, ${product.reviews} reviews`
        });
      } else {
        failed.push({ product, reasons: rejectionReasons });
      }
    }

    // Select best product from passed candidates
    if (passed.length === 0) {
      return {
        output: null,
        reasoning: `No products passed the filters. Evaluated ${products.length} candidates, all were rejected. This indicates the search criteria may be too strict or the product category has limited options.`,
        status: 'failure',
        warnings: [
          `All ${products.length} products failed filtering`,
          ...failed.map(f => `${f.product.title}: ${f.reasons.join(', ')}`)
        ],
        metadata: {
          candidates_evaluated: products.length,
          candidates_passed: 0,
          candidates_failed: failed.length,
          failed_details: failed.map(f => ({
            product_id: f.product.id,
            product_title: f.product.title,
            rejection_reasons: f.reasons
          }))
        }
      };
    }

    // Select product with highest review count (most popular)
    const selected = passed.reduce((best, current) => 
      current.product.reviews > best.product.reviews ? current : best
    );

    return {
      output: selected.product,
      reasoning: `Selected "${selected.product.title}" from ${passed.length} passing candidates. This product has the highest review count (${selected.product.reviews} reviews), indicating strong market validation. It meets all filter criteria: price $${selected.product.price} (within $${minPrice}-$${maxPrice}), rating ${selected.product.rating} (≥${minRating}), and ${selected.product.reviews} reviews (≥${minReviews}).`,
      status: 'success',
      metadata: {
        candidates_evaluated: products.length,
        candidates_passed: passed.length,
        candidates_failed: failed.length,
        selection_criteria: 'highest_review_count',
        selected_product_id: selected.product.id
      }
    };
  }
}

/**
 * Main execution function
 */
function main() {
  const scenario = (process.argv[2] || 'happy') as 'happy' | 'failure';
  
  console.log('\n' + '='.repeat(60));
  console.log(` Xray Debugger Demo - ${scenario.toUpperCase()} Scenario`);
  console.log('='.repeat(60));

  // Create tracer for this workflow execution
  const tracer = new XRayTracer('competitor_selection');
  const selector = new CompetitorSelector();

  try {
    // Step 1: Generate keywords
    const keywordsResult = selector.generateKeywords(REFERENCE_PRODUCT.title);
    const keywords = keywordsResult.output as string[];

    // Step 2: Search products (use first keyword)
    const searchResult = selector.searchProducts(keywords[0], scenario);
    const products = searchResult.output as Product[];

    // Step 3: Filter and select
    const filterResult = selector.filterAndSelect(
      products,
      REFERENCE_PRODUCT,
      14.99,  // minPrice
      59.98,  // maxPrice (2x reference price)
      3.8,    // minRating
      100     // minReviews
    );

    // Save trace to file
    const timestamp = Date.now();
    const traceFile = path.join(__dirname, '../../traces', `trace-${scenario}-${timestamp}.json`);
    tracer.saveToFile(traceFile);

    // Display results
    console.log('\n' + '='.repeat(60));
    console.log(' Result Summary');
    console.log('='.repeat(60));
    
    if (filterResult.status === 'success' && filterResult.output) {
      const selected = filterResult.output as Product;
      console.log(`\n Selected Product:`);
      console.log(`  ID: ${selected.id}`);
      console.log(`  Title: ${selected.title}`);
      console.log(`  Price: $${selected.price}`);
      console.log(`  Rating: ${selected.rating}★`);
      console.log(`  Reviews: ${selected.reviews}`);
    } else {
      console.log(`\n No product selected - all candidates failed filters`);
      if (filterResult.warnings) {
        console.log(`\n  Rejection Details:`);
        filterResult.warnings.slice(1).forEach(warning => {
          console.log(`    - ${warning}`);
        });
      }
    }

    console.log(`\n Trace saved to: ${traceFile}`);
    console.log('='.repeat(60) + '\n');

  } catch (error: any) {
    console.error(`\n Error during execution: ${error.message}`);
    tracer.finish('failure');
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

