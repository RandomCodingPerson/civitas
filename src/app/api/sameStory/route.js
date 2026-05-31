// app/api/sameStory/route.js

const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const MAX_STORIES = 4; // how many headline clusters to show

// Use Ollama to extract keywords from a headline
async function extractKeywords(title) {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3.2',
      stream: false,
      prompt: `Extract 2-3 search keywords from this news headline that would find related coverage of the same event.
Return ONLY a JSON array of strings, nothing else, no backticks.
Example output: ["Senate", "climate bill"]
Headline: "${title}"`,
    }),
  });
  const data = await response.json();
  const clean = data.response.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// Search NewsAPI for articles covering the same story, excluding the original source
async function findRelatedArticles(keywords, excludeSource, publishedAt) {
  const query = keywords.map(k => `"${k}"`).join(' ');

  const from = new Date(publishedAt);
  from.setDate(from.getDate() - 1);
  const to = new Date(publishedAt);
  to.setDate(to.getDate() + 2);

  const params = new URLSearchParams({
    q:        query,
    from:     from.toISOString(),
    to:       to.toISOString(),
    language: 'en',
    sortBy:   'relevancy',
    pageSize: '8',
    apiKey:   NEWSAPI_KEY,
  });

  const res  = await fetch(`https://newsapi.org/v2/everything?${params}`);
  const data = await res.json();

  if (!data.articles) return [];

  // Deduplicate by source, exclude the original source
  const seen = new Set([excludeSource?.toLowerCase()]);
  return data.articles.filter(a => {
    const src = a.source?.name?.toLowerCase();
    if (!src || seen.has(src)) return false;
    seen.add(src);
    return true;
  }).slice(0, 4); // max 4 different outlets per story
}

export async function GET() {
  try {
    // 1. Fetch today's top headlines
    const headlineRes = await fetch(
      `https://newsapi.org/v2/top-headlines?country=us&pageSize=10&apiKey=${NEWSAPI_KEY}`
    );
    const headlineData = await headlineRes.json();
    const headlines = headlineData.articles ?? [];

    // 2. For each headline, extract keywords + find related articles
    //    Process in parallel but limit to MAX_STORIES
    const clusters = await Promise.all(
      headlines.slice(0, MAX_STORIES).map(async (article) => {
        try {
          const keywords = await extractKeywords(article.title);
          const related  = await findRelatedArticles(
            keywords,
            article.source?.name,
            article.publishedAt
          );

          // Only return clusters where we found at least 1 other outlet
          if (related.length === 0) return null;

          return {
            topic:    keywords.join(' · '),
            original: article,
            related,
          };
        } catch (e) {
          console.warn('Cluster failed for:', article.title, e.message);
          return null;
        }
      })
    );

    // Filter out nulls (stories with no related coverage found)
    const validClusters = clusters.filter(Boolean);

    return Response.json(validClusters);
  } catch (e) {
    console.error('sameStory error:', e);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}