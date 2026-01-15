import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

interface NewsItem {
  title: string;
  link: string;
  source: string;
  snippet?: string;
  pubDate?: string;
}

async function scrapeHackerNews(): Promise<NewsItem[]> {
  try {
    const { data } = await axios.get('https://news.ycombinator.com/', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(data);
    const articles: NewsItem[] = [];

    $('.athing').each((i, elem) => {
      if (i < 10) {
        const title = $(elem).find('.titleline > a').text();
        const link = $(elem).find('.titleline > a').attr('href') || '';
        articles.push({
          title,
          link: link.startsWith('http') ? link : `https://news.ycombinator.com/${link}`,
          source: 'Hacker News'
        });
      }
    });

    return articles;
  } catch (error) {
    console.error('Error scraping Hacker News:', error);
    return [];
  }
}

async function scrapeTechCrunch(): Promise<NewsItem[]> {
  try {
    const { data } = await axios.get('https://techcrunch.com/', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(data);
    const articles: NewsItem[] = [];

    $('article').each((i, elem) => {
      if (i < 10) {
        const title = $(elem).find('h2, h3').first().text().trim();
        const link = $(elem).find('a').first().attr('href') || '';
        const snippet = $(elem).find('p').first().text().trim();

        if (title && link) {
          articles.push({
            title,
            link,
            source: 'TechCrunch',
            snippet: snippet.substring(0, 150)
          });
        }
      }
    });

    return articles;
  } catch (error) {
    console.error('Error scraping TechCrunch:', error);
    return [];
  }
}

async function scrapeRedditTech(): Promise<NewsItem[]> {
  try {
    const { data } = await axios.get('https://old.reddit.com/r/technology/.json', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const articles: NewsItem[] = [];
    const posts = data.data.children.slice(0, 10);

    posts.forEach((post: any) => {
      const postData = post.data;
      articles.push({
        title: postData.title,
        link: postData.url,
        source: 'Reddit r/technology',
        snippet: postData.selftext?.substring(0, 150) || ''
      });
    });

    return articles;
  } catch (error) {
    console.error('Error scraping Reddit:', error);
    return [];
  }
}

async function scrapeBBCNews(): Promise<NewsItem[]> {
  try {
    const { data } = await axios.get('https://www.bbc.com/news', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(data);
    const articles: NewsItem[] = [];

    $('a[data-testid="internal-link"]').each((i, elem) => {
      if (i < 10) {
        const title = $(elem).find('h2, h3').text().trim();
        const link = $(elem).attr('href') || '';
        const snippet = $(elem).find('p').text().trim();

        if (title && link) {
          articles.push({
            title,
            link: link.startsWith('http') ? link : `https://www.bbc.com${link}`,
            source: 'BBC News',
            snippet: snippet.substring(0, 150)
          });
        }
      }
    });

    return articles.filter(a => a.title);
  } catch (error) {
    console.error('Error scraping BBC News:', error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const source = searchParams.get('source') || 'all';

  try {
    let results: NewsItem[] = [];

    if (source === 'all') {
      const [hn, tc, reddit, bbc] = await Promise.all([
        scrapeHackerNews(),
        scrapeTechCrunch(),
        scrapeRedditTech(),
        scrapeBBCNews()
      ]);
      results = [...hn, ...tc, ...reddit, ...bbc];
    } else if (source === 'hackernews') {
      results = await scrapeHackerNews();
    } else if (source === 'techcrunch') {
      results = await scrapeTechCrunch();
    } else if (source === 'reddit') {
      results = await scrapeRedditTech();
    } else if (source === 'bbc') {
      results = await scrapeBBCNews();
    }

    return NextResponse.json({
      success: true,
      count: results.length,
      articles: results
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to scrape news',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
