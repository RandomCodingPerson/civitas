'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import '../../styles/discover/CitizenReports.scss';

export default function CitizenReports() {
  const [reports, setReports]       = useState([]);
  const [showForm, setShowForm]     = useState(false);
  const [title, setTitle]           = useState('');
  const [body, setBody]             = useState('');
  const [topic, setTopic]           = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchReports(); }, []);

  async function fetchReports() {
    const { data } = await supabase
      .from('citizen_reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6);
    setReports(data ?? []);
  }

  async function upvote(report) {
    const key = `report_upvoted_${report.id}`;
    if (localStorage.getItem(key)) return;
    await supabase
      .from('citizen_reports')
      .update({ upvotes: report.upvotes + 1 })
      .eq('id', report.id);
    localStorage.setItem(key, 'true');
    fetchReports();
  }

  async function submit() {
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    await supabase.from('citizen_reports').insert({
      title: title.trim(),
      body:  body.trim(),
      topic: topic.trim() || null,
    });
    setTitle(''); setBody(''); setTopic('');
    setSubmitting(false);
    setShowForm(false);
    fetchReports();
  }

  return (
    <div className='citizenReports'>

      {/* ── Header ── */}
      <div className='crHeader'>
        <div className='crHeaderText'>
          <h2>Citizen <span className='summ'>Reports</span></h2>
          <p className='crSubtag'>Stories written by readers, for readers</p>
        </div>
        <button className='writeBtn' onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Cancel' : 'Write a Report'}
        </button>
      </div>

      {/* ── Write form ── */}
      {showForm && (
        <div className='crForm'>
          <input
            className='crInput'
            placeholder='Headline'
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <input
            className='crInput crTopicInput'
            placeholder='Topic tag  (e.g. Politics, Tech, Local)'
            value={topic}
            onChange={e => setTopic(e.target.value)}
          />
          <textarea
            className='crTextarea'
            placeholder='Tell the story...'
            rows={6}
            value={body}
            onChange={e => setBody(e.target.value)}
          />
          <button
            className='crSubmitBtn'
            onClick={submit}
            disabled={submitting || !title.trim() || !body.trim()}
          >
            {submitting ? 'Publishing...' : 'Publish Report'}
          </button>
        </div>
      )}

      {/* ── Report cards ── */}
      {reports.length === 0 && !showForm && (
        <p className='crEmpty'>No reports yet — be the first to contribute.</p>
      )}

      <div className='crGrid'>
        {reports.map(report => {
          const voted = !!localStorage.getItem(`report_upvoted_${report.id}`);
          return (
            <div key={report.id} className='crCard'>
              {report.topic && (
                <span className='crTopic'>{report.topic}</span>
              )}
              <h3 className='crTitle'>{report.title}</h3>
              <p className='crSnippet'>
                {report.body.length > 160
                  ? report.body.slice(0, 160) + '…'
                  : report.body}
              </p>
              <div className='crMeta'>
                <span className='crAuthor'>{report.author}</span>
                <span className='crDate'>
                  {new Date(report.created_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric'
                  })}
                </span>
                <button
                  className={`crUpvote ${voted ? 'voted' : ''}`}
                  onClick={() => upvote(report)}
                  disabled={voted}
                >
                  ▲ {report.upvotes}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
