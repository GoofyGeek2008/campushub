// The ONLY data entry point for the UI.
import { mockService } from './mockService.js';
import { supabaseService } from './supabaseService.js';

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';

/** Both implementations expose identical method names and signatures (see types.js). */
export const services = USE_MOCKS ? mockService : supabaseService;
