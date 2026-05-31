'use client';

import { useState } from 'react';
import '../../styles/search/search.scss';

const NEWSAPI_KEY = "f4d16bc5afe14e8ea938e02c6f2259c7";

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const url =
        `https://newsapi.org/v2/everything` +
        `?q=${encodeURIComponent(query)}` +
        `&language=en` +
        `&sortBy=publishedAt` +
        `&pageSize=20` +
        `&apiKey=${NEWSAPI_KEY}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.status !== 'ok') {
        throw new Error(data.message || 'Search failed');
      }

      setArticles(data.articles || []);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function openArticle(article) {
    const id = btoa(article.url).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
    sessionStorage.setItem(`article_${id}`, JSON.stringify(article));
    window.location.href = `/article/${id}`;
  }

  return (
    <div className='searchPage'>

      <div className='searchHeader'>
        <h1>Search</h1>
        <p className='subtag'>Find stories across global outlets</p>

        <form onSubmit={handleSearch} className='searchForm'>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search news, topics, events...'
          />
          <button type='submit'>Search</button>
        </form>
      </div>

      {loading && <p className='stateText'>Searching articles...</p>}
      {error && <p className='stateText error'>{error}</p>}

      <div className='resultsRail'>
        {articles.map((a, i) => (
          <div className='headline' key={i} onClick={() => openArticle(a)}>
            {a.urlToImage && (
              <img className='headlineImg' src={a.urlToImage} alt={a.title} />
            )}

            <p className='headlineText'>{a.title}</p>

            <p className='content'>
              {a.description
                ? a.description.slice(0, 140)
                : 'No description available'}
            </p>

            <button>Read</button>
          </div>
        ))}
      </div>

    </div>
  );
}