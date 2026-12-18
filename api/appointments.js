import {
    validateAdminRequest,
    isOriginAllowed,
    validateAndSanitizeAppointment,
    forwardToCrm,
} from './_lib/appointmentSecurity.js';

const RATE_WINDOW_MS = 15 * 60 * 1000;
const postRateStore = new Map();
const adminRateStore = new Map();

function getClientIp(req) {
    const xRealIp = req.headers['x-real-ip'];
    if (typeof xRealIp === 'string' && xRealIp.trim()) return xRealIp.trim();
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim()) {
        return xff.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(store, key, maxRequests) {
    const now = Date.now();
    // Prune stale buckets periodically
    if (store.size > 1000) {
        for (const [k, entry] of store.entries()) {
            if (entry.resetAt <= now) store.delete(k);
        }
    }
    const existing = store.get(key);
    if (!existing || existing.resetAt <= now) {
        store.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
        return false;
    }
    existing.count += 1;
    return existing.count > maxRequests;
}

export default async function handler(req, res) {
    const origin = req.headers.origin;
    const reqHost = req.headers.host;
    const originAllowed = isOriginAllowed(origin, reqHost);

    // Security headers on all API responses
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Vary', 'Origin');

    if (origin && originAllowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-api-key');
    }

    if (origin && !originAllowed) {
        return res.status(403).json({ success: false, error: 'Cross-origin request denied.' });
    }

    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }

    const clientIp = getClientIp(req);

    // Admin read endpoint
    if (req.method === 'GET') {
        if (isRateLimited(adminRateStore, clientIp, 15)) {
            return res.status(429).json({ error: 'Too many requests, please try again later.' });
        }

        if (!validateAdminRequest(req)) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Serverless deployments forward bookings to the CRM webhook rather than local disk.
        return res.status(200).json([]);
    }

    if (req.method !== 'POST') {
        return res.status(405).json({
            success: false,
            error: 'Method Not Allowed.',
        });
    }

    if (isRateLimited(postRateStore, clientIp, 10)) {
        return res.status(429).json({
            success: false,
            error: 'Too many requests, please try again later.',
        });
    }

    try {
        // Guard against oversized payloads
        const contentLength = Number(req.headers['content-length'] || 0);
        if (contentLength > 32 * 1024) {
            return res.status(413).json({
                success: false,
                error: 'Request payload too large.',
            });
        }

        const validation = validateAndSanitizeAppointment(req.body);
        if (!validation.ok) {
            return res.status(400).json({
                success: false,
                error: validation.error,
            });
        }

        const crmResult = await forwardToCrm(validation.data);
        if (crmResult.configured && !crmResult.ok) {
            return res.status(502).json({
                success: false,
                error: 'Unable to submit appointment request right now. Please try again shortly.',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Your appointment request has been received.',
        });
    } catch {
        return res.status(500).json({
            success: false,
            error: 'An internal error occurred while processing your request.',
        });
    }
}
