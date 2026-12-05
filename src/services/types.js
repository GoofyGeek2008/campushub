/**
 * The data contract shared by mockService and supabaseService.
 *
 * @typedef {Object} Profile
 * @property {string} id
 * @property {string} username
 * @property {string} email
 * @property {string} full_name
 * @property {number|null} age
 * @property {string} course
 * @property {string} semester
 * @property {string} long_term_goal
 * @property {string[]} interests        Interest groups: cultural | technical | sports | recruitment
 * @property {string[]} interest_tags    Free-text interests
 * @property {boolean} discoverable
 * @property {string|null} contact_link
 * @property {string|null} linkedin_url
 * @property {string|null} instagram_url
 * @property {'student'|'admin'} role
 *
 * @typedef {Object} Opportunity
 * @property {string} id
 * @property {string} title
 * @property {string} org
 * @property {'internship'|'hackathon'|'scholarship'|'event'} type
 * @property {string[]} niche
 * @property {'on'|'off'} campus
 * @property {string} description
 * @property {string[]} required_skills
 * @property {string} application_link   May be empty when apply_method explains how to apply
 * @property {string} apply_method
 * @property {string} prize_pool
 * @property {string} starts_at          ISO date
 * @property {string} ends_at            ISO date
 * @property {string} deadline           ISO date
 * @property {string} posted_by
 * @property {number[]|null} embedding
 * @property {string|null} image_url       Public JPEG URL for an opportunity
 * @property {string|null} image_path      Supabase Storage path for the opportunity image
 *
 * @typedef {Object} Match
 * @property {string} opportunity_id
 * @property {number} match_percent
 * @property {string[]} matched_skills
 * @property {string[]} missing_skills
 * @property {number} urgency_days
 *
 * @typedef {Object} Explanation
 * @property {string} why_it_fits
 * @property {string[]} missing_skills
 * @property {string[]} prep_checklist   Exactly 7 items
 *
 * @typedef {Object} Participation
 * @property {string} opportunity_id
 * @property {'interested'|'applied'|'participated'} status
 *
 * @typedef {Object} HypeState
 * @property {Object<string, number>} counts  opportunity id -> total hypes (public)
 * @property {string[]} mine                  ids the current user has hyped
 *
 * @typedef {Object} Person
 * @property {string} id
 * @property {string} full_name
 * @property {string} course
 * @property {string} semester
 * @property {string[]} groups
 * @property {string|null} contact_link
 * @property {string|null} linkedin_url
 * @property {string|null} instagram_url
 */
export {};
