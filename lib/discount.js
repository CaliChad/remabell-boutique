// Discount campaign configuration and utilities

export const DISCOUNT_PERCENT = 10;
export const DISCOUNT_START_DATE = '2026-12-01T00:00:00+01:00';
export const DISCOUNT_END_DATE = '2026-12-04T00:00:00+01:00';
export const DISCOUNT_LABEL = 'December Glow Sale';

/**
 * Get the campaign status at a specific instant. Dates use Nigeria time (WAT).
 * @param {Date} now
 * @returns {'upcoming' | 'active' | 'ended'}
 */
export function getDiscountCampaignStatus(now = new Date()) {
    if (now < new Date(DISCOUNT_START_DATE)) return 'upcoming';
    if (now < new Date(DISCOUNT_END_DATE)) return 'active';
    return 'ended';
}

/**
 * Check if the discount campaign is currently active
 * @param {Date} now
 * @returns {boolean}
 */
export function isDiscountActive(now = new Date()) {
    return getDiscountCampaignStatus(now) === 'active';
}

/**
 * Parse a price string like "₦12,500" to a number (12500)
 * @param {string} priceString
 * @returns {number}
 */
function parsePriceToNumber(priceString) {
    if (typeof priceString === 'number') return priceString;
    return parseInt(priceString.replace(/[₦,\s]/g, ''), 10) || 0;
}

/**
 * Get the discounted price as a formatted string (e.g. "₦12,000")
 * @param {string} priceString - Original price like "₦12,500"
 * @returns {string} Discounted price string
 */
export function getDiscountedPrice(priceString) {
    const original = parsePriceToNumber(priceString);
    const discounted = getDiscountedPriceNumber(original);
    return `₦${discounted.toLocaleString('en-NG')}`;
}

/**
 * Get the discounted price as a number (in Naira)
 * @param {string} priceString - Original price like "₦12,500"
 * @returns {number} Discounted price in Naira
 */
export function getDiscountedPriceNumber(priceString) {
    const original = parsePriceToNumber(priceString);
    return Math.max(0, Math.round(original * (1 - DISCOUNT_PERCENT / 100)));
}

/**
 * Get the savings for a price in Naira
 * @param {string|number} priceString
 * @returns {number}
 */
export function getDiscountAmountNumber(priceString) {
    const original = parsePriceToNumber(priceString);
    return original - getDiscountedPriceNumber(original);
}

/**
 * Get time remaining until the discount ends
 * @returns {{ days: number, hours: number, minutes: number, seconds: number, expired: boolean, upcoming?: boolean }}
 */
export function getTimeRemaining(now = new Date()) {
    const status = getDiscountCampaignStatus(now);
    if (status === 'ended') {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    const target = new Date(status === 'upcoming' ? DISCOUNT_START_DATE : DISCOUNT_END_DATE);
    const diff = target - now;

    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: status === 'ended' };
    }

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        expired: false,
        upcoming: status === 'upcoming'
    };
}
