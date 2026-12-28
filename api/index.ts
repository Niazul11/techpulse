// Vercel runs this file as a serverless function for every /api request.
import app from '../server/app.js';

// Only the public demo gets the demo accounts. Previews and other people's copies of this project do not.
if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL === 'techpulse-sooty.vercel.app') {
  process.env.DEMO = 'on';
}

export default app;
