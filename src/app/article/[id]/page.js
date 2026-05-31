'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import LinearScale from '../../../components/article/LinearScale';
import CommunityNotes from '../../../components/article/CommunityNotes';
import styles from './article.module.css';
import '../../../styles/article/article.scss';

export default function Article() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [parsed, setParsed]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`article_${id}`);
    if (!stored) { setLoading(false); return; }

    const data = JSON.parse(stored);
    setArticle(data);

    // 1. Mercury parse
    fetch(`/api/parse?url=${encodeURIComponent(data.url)}`)
      .then(r => r.json())
      .then(result => {
        if (result.error) setError(result.error);
        else setParsed(result);
      })
      .catch(() => setError('Could not load full article.'))
      .finally(() => setLoading(false));

    // 2. AI overview — runs in parallel
    fetch('/api/objectiveOverview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:       data.title,
        description: data.description,
        content:     data.content,
      }),
    })
      .then(r => r.json())
      .then(setOverview)
      .catch(console.error);

  }, [id]);

  if (!article) return <div>Loading...</div>;

  return (
    <div className={styles.layout}>

      {/* ── Left: Article ── */}
      <div className={styles.left}>
        <div className={styles.meta}>
          <span className={styles.source}>{article.source?.name}</span>
          {article.publishedAt && (
            <span className={styles.date}>
              {new Date(article.publishedAt).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric',
              })}
            </span>
          )}
        </div>

        <h1 className={styles.title}>{article.title}</h1>

        {(parsed?.lead_image_url || article.urlToImage) && (
          <img
            className={styles.heroImage}
            src={parsed?.lead_image_url || article.urlToImage}
            alt={article.title}
          />
        )}

        <div className={styles.body}>
          {loading && <p className={styles.loadingText}>Loading full article...</p>}

          {!loading && error && (
            <>
              <p className={styles.errorText}>Couldn't load the full article. Here's the preview:</p>
              <p>{article.description}</p>
              <a href={article.url} target='_blank' rel='noreferrer' className={styles.originalLink}>
                Read original ↗
              </a>
            </>
          )}

          {!loading && parsed?.content && (
            <>
              <div
                className={styles.parsedContent}
                dangerouslySetInnerHTML={{ __html: parsed.content }}
              />
              <a href={article.url} target='_blank' rel='noreferrer' className={styles.originalLink}>
                Read original at {article.source?.name} ↗
              </a>
            </>
          )}
        </div>
      </div>

      {/* ── Right: AI overview + community notes ── */}
      <div className={styles.right}>

        {/* AI Overview */}
        <div className='aiOverview'>
          {overview ? (
            <>
              <h1>Here's a <span className='summ'>Summary</span>...</h1>
              <p>{overview.summary}</p>
              <ul>
                {overview.keyFacts.map((x, i) => <li key={i}>{x}</li>)}
              </ul>

              <h1 className='bias'>Is it <span className='summ'>Biased?</span></h1>
              <div className='ratingParent'>
                <p className='ratingTag'>Bias Rating:</p>
                <p className='rating'>{overview.biasLabel}</p>
                <LinearScale value={overview.biasScore} />
              </div>

              <p style={{ fontWeight: 600, marginTop: 20 }}>
                Flagged Statements which May Have Bias
              </p>
              <ul>
                {overview.biasIndicators?.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </>
          ) : (
            <h1>Loading AI Bias Checker...</h1>
          )}
        </div>

        {/* Divider */}
        <hr className='sectionDivider' />

        {/* Community Notes */}
        <CommunityNotes
          articleId={id}
          articleTitle={article.title}
        />

      </div>
    </div>
  );
}
