export const BASE_URL = 'https://opensource-demo.orangehrmlive.com';
export const CREDENTIALS = { username: 'Admin', password: 'admin123' };

/** Manual cookie: set ORANGEHRM_COOKIE env var with the Cookie header from browser after logging in. */
export const MANUAL_COOKIE = process.env.ORANGEHRM_COOKIE || '';
