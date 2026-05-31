// app/api/summary/route.js
const MAX_RETRIES = 5;

function validateSummary(obj) {
  if (typeof obj.summary !== 'string') return false;
  if (!Array.isArray(obj.keyFacts)) return false;
  if (!Array.isArray(obj.biasIndicators)) return false;
  if (typeof obj.biasScore !== 'number') return false;
  if (!['Far Left', 'Left', 'Center', 'Right', 'Far Right'].includes(obj.biasLabel)) return false;
  return true;
}

async function callOllama(prompt) {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama3.2', prompt, stream: false }),
  });
  const data = await response.json();
  const clean = data.response.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

export async function POST(request) {
  const { title, content, description } = await request.json();

  const prompt = `You are a neutral news analyst. Analyze this article and respond ONLY with a JSON object, no markdown, no backticks.

Article title: ${title}
Article content: ${content || description}

Return this exact JSON structure:
{
  "summary": "2-3 sentence factual summary with zero opinion or framing",
  "keyFacts": ["fact 1", "fact 2", "fact 3"],
  "biasIndicators": ["word/phrase: why it's biased", "another word/phrase: how it may show bias"],
  "biasScore": 0,
  "biasLabel": "Center"
}

For biasScore: -2 = far left, -1 = left, 0 = center, 1 = right, 2 = far right. The 0 should be reserved for only articles with almost NO biased language.
For biasLabel: one of "Far Left", "Left", "Center", "Right", "Far Right".
For biasIndicators: 2-3 quote exact words/phrases from the article that reveal framing. Only flag them if they are evidently biased, and include a brief explanation of why they are biased.`;

  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`Summary attempt ${attempt}/${MAX_RETRIES}`);
      const parsed = await callOllama(prompt);

      if (!validateSummary(parsed)) {
        throw new Error(`Invalid shape: ${JSON.stringify(parsed)}`);
      }

      console.log(`Succeeded on attempt ${attempt}`);
      return Response.json(parsed);

    } catch (e) {
      lastError = e;
      console.warn(`Attempt ${attempt} failed: ${e.message}`);
    }
  }

  console.error('All attempts failed:', lastError);
  return Response.json({ error: 'Failed to generate summary' }, { status: 500 });
}