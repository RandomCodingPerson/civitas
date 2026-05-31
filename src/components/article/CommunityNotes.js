'use client';
import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import '../../styles/article/communityNotes.scss';

const UPVOTE_THRESHOLD = 1;

export default function CommunityNotes({ articleId, articleTitle }) {
  const [notes, setNotes]             = useState([]);
  const [mode, setMode]               = useState('text'); // 'text' | 'image'
  const [text, setText]               = useState('');
  const [image, setImage]             = useState(null);
  const [preview, setPreview]         = useState(null);
  const [submitting, setSubmitting]   = useState(false);
  const [showPending, setShowPending] = useState(false);
  const fileRef = useRef();

  useEffect(() => { fetchNotes(); }, [articleId]);

  async function fetchNotes() {
    const { data } = await supabase
      .from('community_notes')
      .select('*')
      .eq('article_id', articleId)
      .order('upvotes', { ascending: false });
    setNotes(data ?? []);
  }

  // ── Upvote with localStorage guard (one vote per note per browser) ──
  async function upvote(note) {
    const key = `upvoted_${note.id}`;
    if (localStorage.getItem(key)) return;

    await supabase
      .from('community_notes')
      .update({ upvotes: note.upvotes + 1 })
      .eq('id', note.id);

    localStorage.setItem(key, 'true');
    fetchNotes();
  }

  // ── Submit a new note ───────────────────────────────────────────────
  async function submit() {
    if (mode === 'text' && !text.trim()) return;
    if (mode === 'image' && !image) return;
    setSubmitting(true);

    let image_url = null;

    if (mode === 'image' && image) {
      image_url = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload  = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.readAsDataURL(image);
      });
    }

    await supabase.from('community_notes').insert({
      article_id:    articleId,
      article_title: articleTitle,
      text:          mode === 'text' ? text.trim() : null,
      image_url,
    });

    setText(''); setImage(null); setPreview(null);
    setSubmitting(false);
    fetchNotes();
  }

  const visibleNotes = notes.filter(n => n.upvotes >= UPVOTE_THRESHOLD);
  const pendingNotes = notes.filter(n => n.upvotes < UPVOTE_THRESHOLD);

  return (
    <div className='communityNotes'>
      <h2>Community <span className='summ'>Notes</span></h2>

      {/* ── Verified notes ── */}
      {visibleNotes.length === 0 && (
        <p className='emptyState'>No verified notes yet.</p>
      )}

      {visibleNotes.filter((note) => (note.article_id == articleId)).map(note => {
        const voted = !!localStorage.getItem(`upvoted_${note.id}`);
        return (
          <div key={note.id} className='note'>
            {note.text      && <p className='noteText'>{note.text}</p>}
            {note.image_url && <img src={note.image_url} alt='Community note' className='noteImage' />}
            <div className='noteMeta'>
              <span className='noteAuthor'>{note.author ?? 'Anonymous'}</span>
              <span className='noteDate'>{new Date(note.created_at).toLocaleDateString()}</span>
              <button
                className={`upvoteBtn ${voted ? 'voted' : ''}`}
                onClick={() => upvote(note)}
                disabled={voted}
              >
                ▲ {note.upvotes}
              </button>
            </div>
          </div>
        );
      })}

      {/* ── Pending notes (below threshold) ── */}
      {pendingNotes.length > 0 && (
        <div className='pendingSection'>
          <button
            className='pendingToggle'
            onClick={() => setShowPending(p => !p)}
          >
            {showPending ? '▲' : '▼'}&nbsp;
            {pendingNotes.length} note{pendingNotes.length !== 1 ? 's' : ''} awaiting community review
          </button>

          {showPending && pendingNotes.map(note => {
            const voted = !!localStorage.getItem(`upvoted_${note.id}`);
            return (
              <div key={note.id} className='note pending'>
                {note.text      && <p className='noteText'>{note.text}</p>}
                {note.image_url && <img src={note.image_url} alt='Community note' className='noteImage' />}
                <div className='noteMeta'>
                  <span className='pendingLabel'>
                    Needs {UPVOTE_THRESHOLD - note.upvotes} more upvote{UPVOTE_THRESHOLD - note.upvotes !== 1 ? 's' : ''} to show
                  </span>
                  <button
                    className={`upvoteBtn ${voted ? 'voted' : ''}`}
                    onClick={() => upvote(note)}
                    disabled={voted}
                  >
                    ▲ {note.upvotes}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add a note ── */}
      <div className='addNote'>
        <h3>Add Context</h3>

        {/* Mode toggle */}
        <div className='modeToggle'>
          <button
            className={mode === 'text' ? 'active' : ''}
            onClick={() => { setMode('text'); setImage(null); setPreview(null); }}
          >
            Text
          </button>
          <button
            className={mode === 'image' ? 'active' : ''}
            onClick={() => { setMode('image'); setText(''); }}
          >
            Image
          </button>
        </div>

        {/* Text input */}
        {mode === 'text' && (
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder='Add a clarification, correction, or extra context...'
            rows={4}
            className='noteInput'
          />
        )}

        {/* Image input */}
        {mode === 'image' && (
          <div className='imageUpload'>
            {preview ? (
              <div className='imagePreview'>
                <img src={preview} alt='Preview' />
                <button
                  className='removeImg'
                  onClick={() => { setImage(null); setPreview(null); }}
                >
                  ✕ Remove
                </button>
              </div>
            ) : (
              <button className='chooseImg' onClick={() => fileRef.current.click()}>
                📎 Choose image
              </button>
            )}
            <input
              ref={fileRef}
              type='file'
              accept='image/*'
              style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files[0];
                if (!file) return;
                setImage(file);
                setPreview(URL.createObjectURL(file));
              }}
            />
          </div>
        )}

        <button
          className='submitBtn'
          onClick={submit}
          disabled={submitting || (mode === 'text' ? !text.trim() : !image)}
        >
          {submitting ? 'Posting...' : 'Post note'}
        </button>
      </div>
    </div>
  );
}