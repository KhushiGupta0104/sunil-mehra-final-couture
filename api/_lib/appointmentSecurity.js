import crypto from 'crypto';
import xss from 'xss';

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\"]+@[^\s@<>()[\]\\,;:\"]+\.[^\s@<>()[\]\\,;:\"]{2,}$/;
const PHONE_REGEX = /^[0-9+\s().-]{7,25}$/;
const INSTAGRAM_REGEX = /^[a-zA-Z0-9._]{1,30}$/;
const DRESS_ID_REGEX = /^[a-zA-Z0-9_-]{1,80}$/;

const MAX_LIKED_DRESSES = 50;

/**
 * Constant-time string comparison using SHA-256 digests so lengths are not leaked.
 */
export function timingSafeEqualString(provided, expected) {
    if (typeof provided !== 'string' || typeof expected !== 'string') return false;
    if (!provided || !expected || expected.length < 16) return false;
    const hashA = crypto.createHash('sha256').update(provided, 'utf8').digest();
    const hashB = crypto.createHash('sha256').update(expected, 'utf8').digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Validates the x-admin-api-key header against ADMIN_API_KEY.
 */
export function validateAdminRequest(req) {
    const rawKey = req?.headers?.['x-admin-api-key'];
    const apiKey = Array.isArray(rawKey) ? rawKey[0] : rawKey;
    const expected = process.env.ADMIN_API_KEY;
    return timingSafeEqualString(apiKey, expected);
}

/**
 * Builds the CORS origin allowlist from ALLOWED_ORIGINS and the current host.
 */
export function isOriginAllowed(origin, reqHost) {
    if (!origin) return true; // Same-origin or non-browser client

    let parsedOrigin;
    try {
        parsedOrigin = new URL(origin);
    } catch {
        return false;
    }

    if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
        return false;
    }

    // Allow same-host origin
    if (reqHost && parsedOrigin.host.toLowerCase() === String(reqHost).toLowerCase()) {
        return true;
    }

    // Explicit configured allowlist
    const configured = (process.env.ALLOWED_ORIGINS || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    if (configured.includes(parsedOrigin.origin.toLowerCase())) {
        return true;
    }

    // Local development origins
    if (process.env.NODE_ENV !== 'production') {
        const localHosts = new Set([
            'localhost:5173',
            '127.0.0.1:5173',
            'localhost:5050',
            '127.0.0.1:5050',
            'localhost:4173',
            '127.0.0.1:4173',
        ]);
        if (localHosts.has(parsedOrigin.host.toLowerCase())) {
            return true;
        }
    }

    return false;
}

/**
 * Strips control characters, trims, enforces max length, and sanitizes HTML/XSS.
 */
export function sanitizePlainText(value, maxLength = 250, { allowNewlines = false } = {}) {
    if (typeof value !== 'string') return '';
    const controlPattern = allowNewlines
        ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
        : /[\u0000-\u001F\u007F]/g;

    const normalized = value
        .replace(controlPattern, ' ')
        .trim()
        .slice(0, maxLength);

    return xss(normalized, {
        whiteList: {},
        stripIgnoreTag: true,
        stripIgnoreTagBody: ['script', 'style'],
    });
}

function sanitizeImageUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim().slice(0, 500);
    if (!trimmed) return '';
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.href;
        }
    } catch {
        return '';
    }
    return '';
}

/**
 * Strictly validates and sanitizes an incoming appointment payload.
 */
export function validateAndSanitizeAppointment(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { ok: false, error: 'Invalid request payload.' };
    }

    const rawName = sanitizePlainText(body.name, 100);
    const rawEmail = sanitizePlainText(body.email, 150);

    if (!rawName || rawName.length < 2) {
        return { ok: false, error: 'Please provide a valid name (at least 2 characters).' };
    }
    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
        return { ok: false, error: 'Please provide a valid email address.' };
    }

    let safePhone = '';
    if (body.phone !== undefined && body.phone !== null && String(body.phone).trim() !== '') {
        if (typeof body.phone !== 'string') {
            return { ok: false, error: 'Invalid phone number format.' };
        }
        const trimmedPhone = body.phone.replace(/[\u0000-\u001F\u007F]/g, '').trim();
        if (!PHONE_REGEX.test(trimmedPhone)) {
            return { ok: false, error: 'Please provide a valid phone number.' };
        }
        safePhone = trimmedPhone;
    }

    let safeInstagram = '';
    if (body.instagram_handle !== undefined && body.instagram_handle !== null && String(body.instagram_handle).trim() !== '') {
        if (typeof body.instagram_handle !== 'string') {
            return { ok: false, error: 'Invalid Instagram handle.' };
        }
        const stripped = body.instagram_handle.replace(/[\u0000-\u001F\u007F]/g, '').trim().replace(/^@+/, '');
        if (stripped && !INSTAGRAM_REGEX.test(stripped)) {
            return { ok: false, error: 'Instagram handle may only contain letters, numbers, dots, and underscores.' };
        }
        safeInstagram = stripped ? `@${stripped}` : '';
    }

    const safeInterest = sanitizePlainText(body.interest, 60);
    const rawNotesInput = typeof body.notes === 'string' && body.notes.trim()
        ? body.notes
        : body.message;
    const safeNotes = sanitizePlainText(rawNotesInput, 1000, { allowNewlines: true });

    let isoDate = new Date().toISOString();
    if (body.date !== undefined && body.date !== null && String(body.date).trim() !== '') {
        if (typeof body.date !== 'string') {
            return { ok: false, error: 'Invalid appointment date.' };
        }
        const parsedDate = new Date(body.date);
        if (Number.isNaN(parsedDate.getTime())) {
            return { ok: false, error: 'Invalid appointment date.' };
        }
        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;
        const fiveYearsMs = 5 * 365 * oneDayMs;
        if (parsedDate.getTime() < now - oneDayMs || parsedDate.getTime() > now + fiveYearsMs) {
            return { ok: false, error: 'Appointment date must be between today and 5 years from now.' };
        }
        isoDate = parsedDate.toISOString();
    }

    let safeLikedDresses = [];
    if (body.liked_dresses !== undefined) {
        if (!Array.isArray(body.liked_dresses)) {
            return { ok: false, error: 'Invalid curated styles selection.' };
        }
        safeLikedDresses = body.liked_dresses
            .slice(0, MAX_LIKED_DRESSES)
            .filter((id) => typeof id === 'string' && DRESS_ID_REGEX.test(id));
    }

    let safeLikedDetails = [];
    if (Array.isArray(body.liked_dresses_details)) {
        safeLikedDetails = body.liked_dresses_details
            .slice(0, MAX_LIKED_DRESSES)
            .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
            .map((item) => ({
                id: typeof item.id === 'string' && DRESS_ID_REGEX.test(item.id) ? item.id : '',
                name: sanitizePlainText(item.name, 140),
                category: sanitizePlainText(item.category, 80),
                image_url: sanitizeImageUrl(item.image_url),
            }))
            .filter((item) => item.id && item.name);
    }

    return {
        ok: true,
        data: {
            name: rawName,
            email: rawEmail,
            phone: safePhone,
            date: isoDate,
            interest: safeInterest,
            notes: safeNotes,
            instagram_handle: safeInstagram,
            liked_dresses: safeLikedDresses,
            liked_dresses_details: safeLikedDetails,
        },
    };
}

/**
 * Validates that the configured CRM webhook URL is HTTPS (or localhost in dev)
 * and forwards the sanitized appointment payload with a strict timeout.
 */
export async function forwardToCrm(data) {
    const crmWebhookUrl = process.env.CRM_WEBHOOK_URL;
    const crmWebhookSecret = process.env.CRM_WEBHOOK_SECRET;

    if (!crmWebhookUrl || !crmWebhookSecret) {
        return { configured: false, ok: true };
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(crmWebhookUrl);
    } catch {
        return { configured: true, ok: false, error: 'Invalid CRM integration configuration.' };
    }

    const isLocal = parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';
    if (parsedUrl.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && isLocal && parsedUrl.protocol === 'http:')) {
        return { configured: true, ok: false, error: 'Insecure CRM webhook protocol.' };
    }

    const crmPayload = {
        bride_name: data.name,
        appointment_date: data.date,
        contact_email: data.email,
        contact_phone: data.phone,
        instagram_handle: data.instagram_handle,
        liked_dresses: data.liked_dresses,
        liked_dresses_details: data.liked_dresses_details,
        notes: data.interest ? `[Interest: ${data.interest}] ${data.notes}`.trim() : data.notes,
    };

    try {
        const crmResponse = await fetch(parsedUrl.href, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-webhook-secret': crmWebhookSecret,
            },
            body: JSON.stringify(crmPayload),
            signal: AbortSignal.timeout(10000),
        });

        if (crmResponse.ok) {
            return { configured: true, ok: true };
        }

        return { configured: true, ok: false, error: 'CRM webhook returned an error.' };
    } catch {
        return { configured: true, ok: false, error: 'CRM webhook request failed.' };
    }
}
