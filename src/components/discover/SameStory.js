'use client';
import { useEffect, useState, useRef } from 'react';
import {useRouter} from 'next/navigation'
import '../../styles/discover/SameStory.scss';

// Reuse your existing articleId utility
function getArticleId(article) {
  return btoa(article.url).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
}

function ArticleCard({ article, isOriginal, onNavigate }) {
    const router = useRouter();
  return (
    <div
      className={`ssCard ${isOriginal ? 'ssCardOriginal' : ''}`}
      onClick={() => onNavigate(article)}
    >
      {article.urlToImage && (
        <img
          className='ssCardImg'
          src={article.urlToImage}
          alt={article.title}
        />
      )}
      <div className='ssCardBody'>
        <div className='ssCardSource'>
          {isOriginal && <span className='ssOriginalBadge'>Original</span>}
          {article.source?.name}
        </div>
        <p className='ssCardTitle'>{article.title}</p>
        {article.description && (
          <p className='ssCardDesc'>
            {article.description.length > 100
              ? article.description.slice(0, 100) + '…'
              : article.description}
          </p>
        )}
      </div>
    </div>
  );
}

function StoryCluster({ cluster, onNavigate }) {
  const scrollRef = useRef();

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  const allArticles = [cluster.original, ...cluster.related];

  return (
    <div className='ssCluster'>
      <div className='ssClusterHeader'>
        <span className='ssTopic'>{cluster.topic}</span>
        <span className='ssCount'>{allArticles.length} outlets</span>
      </div>

      <div className='ssScrollWrapper'>
        <div className='ssScroll' ref={scrollRef}>
          {allArticles.map((article, i) => (
            <ArticleCard
              key={i}
              article={article}
              isOriginal={i === 0}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SameStory({ onNavigate }) {
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    fetch('/api/sameStory')
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setClusters(data);
      })
      .catch(() => setError('Could not load stories.'))
      .finally(() => setLoading(false));
  }, []);

  function handleNavigate(article) {
    const id = getArticleId(article);
    sessionStorage.setItem(`article_${id}`, JSON.stringify(article));
    router.push(`/article/${id}`);
  }

  if (loading) return (
    <div className='sameStory'>
      <div className='ssHeader'>
        <h2>Same Story, <span className='summ'>Different Angle</span></h2>
      </div>
      <p className='ssLoading'>Finding stories across outlets...</p>
    </div>
  );

  if (error || clusters.length === 0) return null;

  return (
    <div className='sameStory'>
      <div className='ssHeader'>
        <h2>Same Story, <span className='summ'>Different Angle</span></h2>
        <p className='ssSubtag'>See how different outlets frame the same event</p>
      </div>

      <div className='ssClusters'>
        {clusters.map((cluster, i) => (
          <StoryCluster
            key={i}
            cluster={cluster}
            onNavigate={handleNavigate}
          />
        ))}
      </div>
    </div>
  );
}
