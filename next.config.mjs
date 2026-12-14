// Served at www.solarxdesigns.com/pokemon-project/ on the portfolio.
// vercel.json sends this site's own domain to the same prefix.
const basePath = '/pokemon-project';

const config = {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  outputFileTracingRoot: import.meta.dirname,
};
export default config;
