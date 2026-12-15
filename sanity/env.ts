// Project id and dataset are public (they're in every image address), so they have safe defaults. Tokens never do.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'zscdiv6r';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2023-10-01';
export const siteUrl = process.env.NEXT_PUBLIC_URL || 'https://www.stargazingotw.online';
