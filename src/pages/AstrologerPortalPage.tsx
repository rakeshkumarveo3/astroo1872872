import React, { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';

export const AstrologerPortalPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { isAuthenticated, userDoc, isAstrologer, astrologers, setAstrologers, notify } = useApp();

  const myAstro =
    astrologers.find((a) => a.ownerUid && a.ownerUid === userDoc?.uid) || astrologers[0];

  const [bio, setBio] = useState(myAstro?.bio || '');
  const [isOnline, setIsOnline] = useState(myAstro?.isOnline ?? true);
  const [questions, setQuestions] = useState<Array<{ id: string; category: string; questionText: string; birthSummary?: string; status: string; answerText?: string }>>([]);
  const [sessions, setSessions] = useState<Array<{ id: string; channel: string; status: string; billedSeconds: number; totalChargedPaise: number }>>([]);
  const [answersDraft, setAnswersDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isAuthenticated || !isAstrologer) return;
    (async () => {
      try {
        const res = await authFetch('/api/astrologer/portal');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.paidQuestions)) setQuestions(data.paidQuestions);
          if (Array.isArray(data.sessions)) setSessions(data.sessions);
        }
      } catch {
        // Requires astrologer or admin access
      }
    })();
  }, [isAuthenticated, isAstrologer, myAstro?.id]);

  if (!isAuthenticated || !isAstrologer) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#641E16]">Astrologer Portal Access Restricted</h1>
        <p className="text-sm text-[#4B3F36]">
          Sign in with an account assigned to Ms. Bala, Mr. Rajesh Kaushik, or an administrator.
        </p>
      </div>
    );
  }

  const handleUpdateAvailability = async () => {
    if (!myAstro) return;
    try {
      const res = await authFetch('/api/astrologer/portal/availability', {
        method: 'PATCH',
        body: JSON.stringify({
          astrologerId: myAstro.id,
          isOnline,
          bio,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed to update availability.');
      }
      setAstrologers((prev) => prev.map((a) => (a.id === myAstro.id ? { ...a, isOnline, bio } : a)));
      notify('Availability & bio updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update availability.', 'error');
    }
  };

  const handleAnswerQuestion = async (qId: string) => {
    const ans = (answersDraft[qId] || '').trim();
    if (!ans) return;
    try {
      const res = await authFetch(`/api/astrologer/portal/questions/${encodeURIComponent(qId)}/answer`, {
        method: 'POST',
        body: JSON.stringify({ answerText: ans }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed to publish answer.');
      }
      setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, answerText: ans, status: 'answered' } : q)));
      notify('Answer published to customer dashboard.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to publish answer.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">Practitioner Workspace</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
          Astrologer Portal — {myAstro?.displayName}
        </h1>
      </div>

      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Availability & Bio</h2>
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={isOnline}
              onChange={(e) => setIsOnline(e.target.checked)}
              className="rounded border-[#D4C3A8]"
            />
            <span>{isOnline ? 'Online for Live Consultations' : 'Offline / Scheduled Only'}</span>
          </label>
        </div>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
        />
        <button
          type="button"
          onClick={handleUpdateAvailability}
          className="px-5 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
        >
          Save Availability
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Live Consultation Queue</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-[#6B5E54]">No live sessions in queue yet.</p>
          ) : (
            sessions.map((s) => (
              <div key={s.id} className="p-4 border border-[#F0E3CC] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-mono font-bold text-[#641E16] truncate">{s.id}</div>
                  <div className="text-[#6B5E54]">
                    {s.channel.toUpperCase()} · {s.status} · ₹{(s.totalChargedPaise / 100).toFixed(2)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/consultations?sessionId=${s.id}&channel=${s.channel}`)}
                  className="w-full sm:w-auto min-h-[40px] px-3.5 py-2 bg-[#D35400] text-white font-semibold rounded-lg shrink-0"
                >
                  Join Room
                </button>
              </div>
            ))
          )}
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Paid Questions Queue</h2>
          {questions.length === 0 ? (
            <p className="text-sm text-[#6B5E54]">No paid questions awaiting reply.</p>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="p-4 border border-[#F0E3CC] rounded-xl space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-[#641E16]">
                  <span>{q.category}</span>
                  <span className="uppercase">{q.status}</span>
                </div>
                {q.birthSummary && <div className="text-[#6B5E54]">Birth Info: {q.birthSummary}</div>}
                <div className="text-[#29231F]">{q.questionText}</div>
                {q.answerText ? (
                  <div className="p-2 bg-[#FFFDF9] border border-[#E5D5B8] rounded">{q.answerText}</div>
                ) : (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={answersDraft[q.id] || ''}
                      onChange={(e) => setAnswersDraft({ ...answersDraft, [q.id]: e.target.value })}
                      placeholder="Write detailed Jyotish response..."
                      className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleAnswerQuestion(q.id)}
                      className="px-3 py-1.5 bg-[#641E16] text-white font-semibold rounded"
                    >
                      Publish Answer
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
