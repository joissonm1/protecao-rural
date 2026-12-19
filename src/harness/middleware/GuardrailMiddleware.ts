import type { LanguageModelV4Middleware } from '@ai-sdk/provider';

type Pattern = {
    name: string;
    regex: RegExp;
    replacement: string;
};

const PII_PATTERNS: Pattern[] = [
    // =========================
    // E-MAIL
    // =========================
    {
        name: 'email',
        regex:
            /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
        replacement: '<EMAIL_REDACTED>',
    },

    // =========================
    // TELEFONE
    // =========================
    {
        name: 'phone',
        regex:
            /(?<!\d)(?:\+?244[\s.-]?)?(?:9[1-9][\s.-]?\d{3}[\s.-]?\d{3}[\s.-]?\d{3})(?!\d)/g,
        replacement: '<PHONE_REDACTED>',
    },

    // =========================
    // CARTÃO
    // =========================
    {
        name: 'credit-card',
        regex:
            /\b(?:\d[ -]*?){13,19}\b/g,
        replacement: '<CARD_REDACTED>',
    },

    // =========================
    // NIF
    // =========================
    {
        name: 'nif',
        regex:
            /\b(?:NIF|NUIT|tax\s*id)\s*[:#-]?\s*\d{9,14}\b/gi,
        replacement: '<NIF_REDACTED>',
    },

    // =========================
    // BI / PASSAPORTE
    // =========================
    {
        name: 'identity-document',
        regex:
            /\b(?:BI|bilhete\s+de\s+identidade|passaporte|passport)\s*(?:n[ºo°.]*)?\s*[:#-]?\s*[A-Z0-9]{6,20}\b/gi,
        replacement: '<ID_REDACTED>',
    },

    // =========================
    // PASSWORD / SENHA
    // =========================
    {
        name: 'password',
        regex:
            /\b(?:password|senha|pass|passwd|pwd)\s*[:=]\s*["']?[^\s"',;]+["']?/gi,
        replacement: '<PASSWORD_REDACTED>',
    },

    // =========================
    // API KEY
    // =========================
    {
        name: 'api-key',
        regex:
            /\b(?:api[_-]?key|apikey)\s*[:=]\s*["']?[A-Za-z0-9_\-.]{16,}["']?/gi,
        replacement: '<API_KEY_REDACTED>',
    },

    // =========================
    // ACCESS TOKEN
    // =========================
    {
        name: 'access-token',
        regex:
            /\b(?:access[_-]?token|refresh[_-]?token|bearer)\s*[:=]?\s*["']?[A-Za-z0-9._~+/=-]{20,}["']?/gi,
        replacement: '<TOKEN_REDACTED>',
    },

    // =========================
    // JWT
    // =========================
    {
        name: 'jwt',
        regex:
            /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
        replacement: '<JWT_REDACTED>',
    },

    // =========================
    // PRIVATE KEY
    // =========================
    {
        name: 'private-key',
        regex:
            /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
        replacement: '<PRIVATE_KEY_REDACTED>',
    },

    // =========================
    // AWS ACCESS KEY
    // =========================
    {
        name: 'aws-access-key',
        regex:
            /\bAKIA[0-9A-Z]{16}\b/g,
        replacement: '<AWS_KEY_REDACTED>',
    },

    // =========================
    // DATABASE URL COM PASSWORD
    // =========================
    {
        name: 'database-url',
        regex:
            /\b(?:postgres|postgresql|mysql|mongodb(?:\+srv)?):\/\/([^:\s]+):([^@\s]+)@/gi,
        replacement: '<DATABASE_CREDENTIALS_REDACTED>@',
    },
];

function redactSensitiveData(text: string) {
    let result = text;

    const detected: string[] = [];

    for (const pattern of PII_PATTERNS) {
        const before = result;

        result = result.replace(
            pattern.regex,
            () => {
                detected.push(pattern.name);
                return pattern.replacement;
            },
        );

        if (before !== result) {
            console.log(
                `[GUARDRAIL] ${pattern.name} detected`,
            );
        }
    }

    return {
        text: result,
        detected: [...new Set(detected)],
    };
}

export const GuardrailMiddleware: LanguageModelV4Middleware = {
    specificationVersion: 'v4',

    wrapGenerate: async ({ doGenerate }) => {
        const result = await doGenerate();

        const content = result.content.map((part) => {
            if (part.type !== 'text') {
                return part;
            }

            const { text } = redactSensitiveData(part.text);

            return {
                ...part,
                text,
            };
        });

        return {
            ...result,
            content,
        };
    },
};