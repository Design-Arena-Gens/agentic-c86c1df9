'use client';

import { useState } from 'react';

interface NewsItem {
  title: string;
  link: string;
  source: string;
  snippet?: string;
  pubDate?: string;
}

export default function Home() {
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSource, setSelectedSource] = useState('all');

  const scrapeNews = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/scrape?source=${selectedSource}`);
      const data = await response.json();

      if (data.success) {
        setArticles(data.articles);
      } else {
        setError(data.error || 'Failed to fetch news');
      }
    } catch (err) {
      setError('Error fetching news. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{
          textAlign: 'center',
          color: 'white',
          marginBottom: '40px',
          padding: '40px 20px'
        }}>
          <h1 style={{
            fontSize: '3.5rem',
            marginBottom: '10px',
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
          }}>
            📰 News Scraper
          </h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Aggregate news from multiple sources in real-time
          </p>
        </header>

        <div style={{
          background: 'white',
          borderRadius: '15px',
          padding: '30px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
        }}>
          <div style={{ marginBottom: '30px' }}>
            <label style={{
              display: 'block',
              marginBottom: '10px',
              fontSize: '1.1rem',
              fontWeight: '600',
              color: '#333'
            }}>
              Select News Source:
            </label>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                style={{
                  flex: '1',
                  minWidth: '200px',
                  padding: '12px',
                  fontSize: '1rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Sources</option>
                <option value="hackernews">Hacker News</option>
                <option value="techcrunch">TechCrunch</option>
                <option value="reddit">Reddit r/technology</option>
                <option value="bbc">BBC News</option>
              </select>

              <button
                onClick={scrapeNews}
                disabled={loading}
                style={{
                  padding: '12px 30px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: 'white',
                  background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'transform 0.2s',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                }}
                onMouseEnter={(e) => {
                  if (!loading) e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {loading ? '⏳ Scraping...' : '🔍 Scrape News'}
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              padding: '15px',
              background: '#fee',
              border: '1px solid #fcc',
              borderRadius: '8px',
              color: '#c33',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          {articles.length > 0 && (
            <div>
              <h2 style={{
                fontSize: '1.5rem',
                marginBottom: '20px',
                color: '#333',
                fontWeight: '600'
              }}>
                Found {articles.length} Articles
              </h2>

              <div style={{
                display: 'grid',
                gap: '20px'
              }}>
                {articles.map((article, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '20px',
                      background: '#f9f9f9',
                      borderRadius: '10px',
                      border: '1px solid #e0e0e0',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '15px'
                    }}>
                      <div style={{ flex: 1 }}>
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontSize: '1.2rem',
                            fontWeight: '600',
                            color: '#667eea',
                            textDecoration: 'none',
                            display: 'block',
                            marginBottom: '8px',
                            lineHeight: '1.4'
                          }}
                        >
                          {article.title}
                        </a>

                        <span style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          background: '#667eea',
                          color: 'white',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: '500',
                          marginBottom: '10px'
                        }}>
                          {article.source}
                        </span>

                        {article.snippet && (
                          <p style={{
                            color: '#666',
                            fontSize: '0.95rem',
                            lineHeight: '1.6',
                            marginTop: '10px'
                          }}>
                            {article.snippet}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && articles.length === 0 && !error && (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#999'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📱</div>
              <p style={{ fontSize: '1.2rem' }}>
                Select a source and click "Scrape News" to get started
              </p>
            </div>
          )}
        </div>

        <footer style={{
          textAlign: 'center',
          color: 'white',
          marginTop: '40px',
          opacity: 0.8,
          fontSize: '0.9rem'
        }}>
          <p>News aggregated from Hacker News, TechCrunch, Reddit, and BBC News</p>
        </footer>
      </div>
    </div>
  );
}
