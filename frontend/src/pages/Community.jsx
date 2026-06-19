import { useState } from 'react';

const POSTS = [
  { id: 1, title: 'Best street food spots in Bangkok', author: 'Sarah K.', date: '2026-05-01', body: 'After 3 weeks in Bangkok I found the best spots near Chatuchak market...' },
  { id: 2, title: 'Budget Europe trip under $2000', author: 'Marco R.', date: '2026-04-28', body: 'Visited 6 countries in 3 weeks staying in hostels and using rail passes...' },
  { id: 3, title: 'Hidden gems in Bali you must visit', author: 'Priya M.', date: '2026-04-20', body: 'Skip the tourist traps — here are the real hidden temples and rice fields...' },
  { id: 4, title: 'Tokyo in cherry blossom season', author: 'James L.', date: '2026-04-10', body: 'Timing your visit to Japan in late March is absolutely worth it...' },
  { id: 5, title: 'Solo travel safety tips for women', author: 'Aisha T.', date: '2026-04-05', body: 'After solo trips to 12 countries here are my top safety tips...' },
  { id: 6, title: 'Best apps for travel planning 2026', author: 'Dev P.', date: '2026-03-30', body: 'From offline maps to currency converters, these apps saved my trips...' },
];

export default function Community() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');

  const filtered = POSTS.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'budget') return p.title.toLowerCase().includes('budget') || p.title.toLowerCase().includes('cheap');
    if (filter === 'tips') return p.title.toLowerCase().includes('tip') || p.title.toLowerCase().includes('safety');
    return true;
  });

  return (
    <div className="wf-page">
      {/* Description panel */}
      <div className="wf-comm-desc">
        <p>Community section where all the users can share their experience about a certain trip or activity.</p>
        <p style={{ marginTop: '0.4rem' }}>Using the search, grouping or filter and sorting option, the user can narrow down the result that he is looking for.</p>
      </div>

      <div className="wf-comm-layout">
        {/* Left: posts list */}
        <div className="wf-comm-list-col">
          <div className="wf-section-label">Community tab</div>

          {/* Filter radio buttons */}
          <div className="wf-comm-filters">
            {[['all', 'All Posts'], ['budget', 'Budget Travel'], ['tips', 'Travel Tips']].map(([val, label]) => (
              <label key={val} className="wf-comm-radio">
                <input type="radio" name="filter" value={val} checked={filter === val} onChange={() => setFilter(val)} />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {filtered.map(post => (
            <div key={post.id} className={`wf-comm-row ${selected === post.id ? 'active' : ''}`}
              onClick={() => setSelected(selected === post.id ? null : post.id)}>
              <label className="wf-comm-row-radio" onClick={e => e.stopPropagation()}>
                <input type="radio" name="post" checked={selected === post.id}
                  onChange={() => setSelected(post.id)} />
              </label>
              <div className="wf-comm-row-body">
                <div className="wf-comm-row-title">{post.title}</div>
                <div className="wf-comm-row-meta">{post.author} · {post.date}</div>
                {selected === post.id && (
                  <p className="wf-comm-row-text">{post.body}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
