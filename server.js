import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
    validateAdminRequest,
    isOriginAllowed,
    validateAndSanitizeAppointment,
    forwardToCrm,
} from './api/_lib/appointmentSecurity.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5050;
const MAX_STORED_APPOINTMENTS = 5000;

app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1);
}

// Security Headers
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
                fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
                imgSrc: ["'self'", 'data:', 'blob:'],
                mediaSrc: ["'self'", 'blob:'],
                connectSrc: ["'self'"],
                frameAncestors: ["'self'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
                objectSrc: ["'none'"],
            },
        },
        referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
);

// Restricted CORS allowlist
app.use(
    cors({
        origin(origin, callback) {
            if (isOriginAllowed(origin, null)) {
                return callback(null, true);
            }
            return callback(new Error('CORS origin not allowed'));
        },
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'x-admin-api-key'],
    })
);

app.use(express.json({ limit: '32kb' }));

// Reject malformed JSON cleanly without exposing stack traces
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ success: false, error: 'Invalid JSON payload.' });
    }
    if (err?.message === 'CORS origin not allowed') {
        return res.status(403).json({ success: false, error: 'Cross-origin request denied.' });
    }
    return next(err);
});

// Prevent caching of API responses / PII
app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    next();
});

// Rate Limiters
const postLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests, please try again later.' },
});

const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
});

// Local Database Setup with atomic writes and sequential queue
const DB_FILE = path.join(__dirname, 'appointments.json');
let writeChain = Promise.resolve();

const readDB = () => {
    try {
        if (!fs.existsSync(DB_FILE)) return [];
        const data = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const appendAppointmentAtomic = (newRecord) => {
    writeChain = writeChain.then(() => {
        const db = readDB();
        db.push(newRecord);
        const bounded = db.length > MAX_STORED_APPOINTMENTS
            ? db.slice(db.length - MAX_STORED_APPOINTMENTS)
            : db;
        const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
        fs.writeFileSync(tmpFile, JSON.stringify(bounded, null, 2), { mode: 0o600 });
        fs.renameSync(tmpFile, DB_FILE);
    });
    return writeChain;
};

// API endpoint to fetch all appointments (Admin only)
app.get('/api/appointments', adminLimiter, (req, res) => {
    try {
        if (!validateAdminRequest(req)) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const db = readDB();
        return res.json(db);
    } catch {
        return res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// API endpoint to receive appointment requests
app.post('/api/appointments', postLimiter, async (req, res) => {
    try {
        const validation = validateAndSanitizeAppointment(req.body);
        if (!validation.ok) {
            return res.status(400).json({
                success: false,
                error: validation.error,
            });
        }

        const safeData = validation.data;
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

        const newAppointment = {
            id: Date.now().toString(),
            timestamp,
            name: safeData.name,
            email: safeData.email,
            phone: safeData.phone,
            date: safeData.date,
            interest: safeData.interest,
            notes: safeData.notes,
            instagram_handle: safeData.instagram_handle,
            liked_dresses: safeData.liked_dresses,
        };

        await appendAppointmentAtomic(newAppointment);

        const crmResult = await forwardToCrm(safeData);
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
            error: 'An internal error occurred. Please try again later.',
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`[Backend] Server listening on http://localhost:${PORT}`);
});
