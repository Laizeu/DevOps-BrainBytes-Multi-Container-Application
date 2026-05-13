const https = require('https');

// ─── API Config ───────────────────────────────────────────────────────────────
// Primary:  Groq (free, fast, reliable — sign up at console.groq.com)
// Fallback: Hugging Face (if GROQ_API_KEY not set)
// Final:    Smart local response (always works, no internet needed)

const GROQ_HOST  = 'api.groq.com';
const GROQ_PATH  = '/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant'; // free model on Groq

const HF_HOST  = 'api-inference.huggingface.co';
const HF_PATH  = '/models/HuggingFaceH4/zephyr-7b-beta';

// ─── Core HTTPS helper ────────────────────────────────────────────────────────-
function httpsPost(host, path, payload, headers) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);

    const req = https.request(
      {
        hostname: host,
        port: 443,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          ...headers
        }
      },
      (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: data
          });
        });
      }
    );

    req.on('error', (err) => {
      reject(new Error(`Network error: ${err.message}`));
    });

    req.setTimeout(25000, () => {
      req.destroy();
      reject(new Error('Request timed out after 25s'));
    });

    req.write(body);
    req.end();
  });
}

// ─── Question Type Detection ─────────────────────────────────────────────────
function detectQuestionType(message) {
  const m = message.toLowerCase();

  if (/\b(what is|what are|define|definition of|meaning of)\b/.test(m)) {
    return 'definition';
  }

  if (/\b(how|why|explain|describe|elaborate|tell me about)\b/.test(m)) {
    return 'explanation';
  }

  if (/\b(example|show me|give me an? example|demonstrate)\b/.test(m)) {
    return 'example';
  }

  return 'general';
}

// ─── Sentiment Detection ─────────────────────────────────────────────────────
function detectSentiment(message) {
  const m = message.toLowerCase();

  if (
    /\b(don'?t understand|confused|hard|difficult|frustrated|stuck|can'?t|lost)\b/.test(m) ||
    /!{2,}|\?{2,}/.test(m)
  ) {
    return 'frustrated';
  }

  if (
    /\b(thanks|got it|understand now|makes sense|great|helpful)\b/.test(m)
  ) {
    return 'positive';
  }

  if (
    /\b(interesting|curious|wonder|what if|tell me more)\b/.test(m)
  ) {
    return 'curious';
  }

  return 'neutral';
}

// ─── Subject Detection ───────────────────────────────────────────────────────
function detectSubject(message) {
  const m = message.toLowerCase();

  const subjects = {
    Mathematics: /\b(math|algebra|calculus|geometry|equation|derivative|integral|vector|probability|statistics|fraction|polynomial|quadratic)\b/,
    Physics: /\b(physics|force|gravity|velocity|acceleration|momentum|energy|wave|newton|voltage)\b/,
    Chemistry: /\b(chemistry|element|atom|molecule|reaction|periodic table|compound|acid|base|bond)\b/,
    Biology: /\b(biology|cell|dna|rna|photosynthesis|genetics|protein|enzyme|ecosystem)\b/,
    History: /\b(history|war|empire|revolution|civilization|ancient|president|king|queen)\b/,
    English: /\b(english|grammar|essay|literature|poetry|novel|verb|noun|metaphor|simile)\b/,
    Programming: /\b(programming|code|function|variable|loop|array|class|object|javascript|python|java|html|api|sql)\b/
  };

  for (const [subject, pattern] of Object.entries(subjects)) {
    if (pattern.test(m)) {
      return subject;
    }
  }

  return 'General';
}

// ─── Local Knowledge Base ────────────────────────────────────────────────────
const localKB = [
  {
    patterns: [/pythagorean theorem/i],
    response:
      "The Pythagorean theorem states:\n\na² + b² = c²\n\nIn a right triangle, c is the hypotenuse.\n\nExample:\n3² + 4² = 9 + 16 = 25\n√25 = 5"
  },

  {
    patterns: [/quadratic formula/i],
    response:
      "The quadratic formula solves:\n\nax² + bx + c = 0\n\nFormula:\n\nx = (-b ± √(b² - 4ac)) / 2a"
  },

  {
    patterns: [/what is gravity/i, /explain gravity/i],
    response:
      "Gravity is the force that pulls objects toward each other.\n\nOn Earth:\ng = 9.8 m/s²"
  },

  {
    patterns: [/photosynthesis/i],
    response:
      "Photosynthesis converts sunlight into food:\n\n6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂"
  }
];

function checkLocalKB(message) {
  for (const item of localKB) {
    if (item.patterns.some((p) => p.test(message))) {
      return item.response;
    }
  }

  return null;
}

// ─── Smart Fallback ──────────────────────────────────────────────────────────
function smartFallback(message, questionType, subject) {
  const context = subject !== 'General' ? subject : 'this topic';

  return {
    definition:
      `For your ${context} question:\n\n` +
      `You asked: "${message}"\n\n` +
      `A good definition should explain what it means simply and clearly.`,

    explanation:
      `Breaking down your ${context} question:\n\n` +
      `You asked: "${message}"\n\n` +
      `Step-by-step:\n1. Understand the rule\n2. Start simple\n3. Apply an example`,

    example:
      `Let's find examples for your ${context} question:\n\n` +
      `You asked: "${message}"\n\n` +
      `Start with the easiest example, then increase difficulty.`,

    general:
      `Great ${context} question!\n\n` +
      `You asked: "${message}"\n\n` +
      `Try asking one smaller specific part so I can help better.`
  }[questionType];
}

// ─── Sentiment Prefix ────────────────────────────────────────────────────────
function sentimentPrefix(sentiment) {
  const map = {
    frustrated:
      "This is tricky — completely normal! Let's solve it together 😊\n\n",

    curious:
      "Great question! Love the curiosity 🌟\n\n",

    positive:
      "Glad to hear it 😄\n\n",

    neutral: ""
  };

  return map[sentiment] || "";
}

// ─── Groq API Call ───────────────────────────────────────────────────────────
async function callGroq(message, questionType, sentiment, subject) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY not set");
  }

  const systemPrompt = `
You are BrainBytes, a helpful AI tutor for students.
Subject: ${subject}

${
  sentiment === 'frustrated'
    ? 'The student is frustrated. Be patient and explain simply.'
    : ''
}

${
  questionType === 'definition'
    ? 'Give a clear definition first, then explain simply.'
    : ''
}

${
  questionType === 'example'
    ? 'Give 2–3 examples with explanation.'
    : ''
}
`;

  const payload = {
    model: GROQ_MODEL,
    max_tokens: 400,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: message
      }
    ]
  };

  const result = await httpsPost(
    GROQ_HOST,
    GROQ_PATH,
    payload,
    {
      Authorization: `Bearer ${apiKey}`
    }
  );

  console.log("[AI] Groq status:", result.status);

  if (result.status !== 200) {
    throw new Error(`Groq failed: ${result.body}`);
  }

  const parsed = JSON.parse(result.body);

  const text =
    parsed?.choices?.[0]?.message?.content?.trim();

  if (!text) {
    throw new Error("Groq returned empty response");
  }

  return text;
}

// ─── HF Fallback ─────────────────────────────────────────────────────────────
async function callHuggingFace(message, subject) {
  const apiKey = process.env.HF_API_TOKEN;

  if (!apiKey) {
    throw new Error("HF_API_TOKEN not set");
  }

  const prompt = `
You are a helpful tutor.

Answer this ${subject} question:

${message}
`;

  const payload = {
    inputs: prompt,
    parameters: {
      max_new_tokens: 250,
      do_sample: false
    },
    options: {
      wait_for_model: true
    }
  };

  const result = await httpsPost(
    HF_HOST,
    HF_PATH,
    payload,
    {
      Authorization: `Bearer ${apiKey}`
    }
  );

  console.log("[AI] HF status:", result.status);

  if (result.status !== 200) {
    throw new Error(`HF failed: ${result.body}`);
  }

  const parsed = JSON.parse(result.body);

  const text =
    (Array.isArray(parsed)
      ? parsed[0]?.generated_text
      : parsed?.generated_text || "")
      .replace(/<\|.*?\|>/g, "")
      .trim();

  if (!text) {
    throw new Error("HF returned empty response");
  }

  return text;
}

// ─── Main Function ───────────────────────────────────────────────────────────
async function queryAI(message) {
  const questionType = detectQuestionType(message);
  const sentiment = detectSentiment(message);
  const subject = detectSubject(message);
  const prefix = sentimentPrefix(sentiment);

  // 1. Local KB
  const local = checkLocalKB(message);

  if (local) {
    console.log("[AI] Source: local-kb");

    return {
      response: prefix + local,
      questionType,
      sentiment,
      subject,
      source: "local"
    };
  }

  // 2. Groq Primary
  try {
    const text = await callGroq(
      message,
      questionType,
      sentiment,
      subject
    );

    console.log("[AI] Source: groq");

    return {
      response: prefix + text,
      questionType,
      sentiment,
      subject,
      source: "groq"
    };
  } catch (err) {
    console.warn("[AI] Groq failed:", err.message);
  }

  // 3. HF Fallback
  try {
    const text = await callHuggingFace(
      message,
      subject
    );

    console.log("[AI] Source: huggingface");

    return {
      response: prefix + text,
      questionType,
      sentiment,
      subject,
      source: "huggingface"
    };
  } catch (err) {
    console.warn("[AI] HF failed:", err.message);
  }

  // 4. Smart Fallback
  console.log("[AI] Source: smart-fallback");

  return {
    response:
      prefix +
      smartFallback(
        message,
        questionType,
        subject
      ),

    questionType,
    sentiment,
    subject,
    source: "fallback"
  };
}

module.exports = {
  queryAI,
  detectQuestionType,
  detectSentiment,
  detectSubject
};