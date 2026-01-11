/**
 * Environment variable type definitions
 * 
 * These types ensure type safety when accessing environment variables throughout the application.
 * All environment variables should be validated at application startup.
 */

export interface EnvConfig {
  /** FRED (Federal Reserve Economic Data) API key
   * Get free at: https://fred.stlouisfed.org/docs/api/api_key.html
   * Used for fetching US economic indicators (GDP, unemployment, inflation rates, etc.)
   */
  FRED_API_KEY: string

  /** NewsAPI key for fetching financial and economic news
   * Get free at: https://newsapi.org/
   * Used for displaying current financial news and economic updates
   */
  NEWS_API_KEY: string

  /** Public API URL (optional, for future use)
   * Can be configured for different environments (dev, staging, production)
   * Defaults to the application's origin if not specified
   */
  NEXT_PUBLIC_API_URL?: string
}

/**
 * Validates that all required environment variables are present
 * @throws {Error} If any required environment variable is missing or empty
 */
export function validateEnv(env: NodeJS.ProcessEnv): EnvConfig {
  const errors: string[] = []

  if (!env.FRED_API_KEY || env.FRED_API_KEY.trim() === '') {
    errors.push('FRED_API_KEY is required')
  }

  if (!env.NEWS_API_KEY || env.NEWS_API_KEY.trim() === '') {
    errors.push('NEWS_API_KEY is required')
  }

  if (errors.length > 0) {
    throw new Error(`Missing required environment variables:\n${errors.join('\n')}`)
  }

  return {
    FRED_API_KEY: env.FRED_API_KEY!,
    NEWS_API_KEY: env.NEWS_API_KEY!,
    NEXT_PUBLIC_API_URL: env.NEXT_PUBLIC_API_URL,
  }
}
