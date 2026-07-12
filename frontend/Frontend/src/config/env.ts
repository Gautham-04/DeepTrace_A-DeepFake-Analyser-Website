export const ENV = {
  API_URL: import.meta.env.VITE_API_URL as string,
  APP_NAME: import.meta.env.VITE_APP_NAME as string,
  APP_VERSION: import.meta.env.VITE_APP_VERSION as string,
} as const;

// Validate at startup — fail loudly in development
if (!ENV.API_URL) {
  throw new Error('[DeepTrace] VITE_API_URL is not defined. Check your .env file.');
}