import React, { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Mic, MicOff, PhoneCall, PhoneOff, Send, Video, VideoOff, Paperclip } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch, getActiveBearerToken } from '../lib/authClient';

interface ChatMessage {
  id: string;
  senderUid: string;
  senderRole: string;
  text: string;
  attachmentName?: string;
  serverTimestampMs: number;
  status: 'sent' | 'delivered' | 'read';
}

export const ConsultationRoomPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const {
    userDoc,
    isAuthenticated,
    isProfileComplete,
    openAuthModal,
    astrologers,
    settings,
    debitWalletAtomic,
    notify,
  } = useApp();

  const qs = new URLSearchParams(window.location.search);
  const initialAstroId = qs.get('astrologer') || astrologers[0]?.id || 'ms-bala';
  const initialChannel = (qs.get('channel') as 'chat' | 'voice' | 'video') || 'chat';
  const existingSessionId = qs.get('sessionId') || '';

  const [selectedAstroId, setSelectedAstroId] = useState(initialAstroId);
  const [channel, setChannel] = useState<'chat' | 'voice' | 'video'>(initialChannel);
  const [sessionId, setSessionId] = useState(existingSessionId);
  const [sessionActive, setSessionActive] = useState(Boolean(existingSessionId));

  // Real-time Socket.IO & Billing Timer State
  const socketRef = useRef<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [peerPresent, setPeerPresent] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [billedPaise, setBilledPaise] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [msgText, setMsgText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');

  // Real WebRTC Voice / Video State
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const [turnConfigured, setTurnConfigured] = useState<boolean | null>(null);
  const [rtcStatus, setRtcStatus] = useState<'idle' | 'calling' | 'ringing' | 'connected'>('idle');
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  const selectedAstro = astrologers.find((a) => a.id === selectedAstroId) || astrologers[0];
  const rateInr =
    channel === 'chat'
      ? selectedAstro?.chatPricePerMin ?? 25
      : channel === 'voice'
      ? selectedAstro?.callPricePerMin ?? 30
      : selectedAstro?.videoPricePerMin ?? 45;

  useEffect(() => {
    fetch('/api/rtc/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setTurnConfigured(Boolean(d.turnConfigured));
      })
      .catch(() => {});
  }, []);

  // Connect Socket.IO with active Bearer Token (Server Session Token)
  const currentUid = userDoc?.uid || '';

  useEffect(() => {
    if (!isAuthenticated || !sessionId) return;
    let mounted = true;

    (async () => {
      const token = await getActiveBearerToken();
      if (!mounted || !token) return;

      const socket = io({
        auth: { token },
        transports: ['websocket', 'polling'],
      });
      socketRef.current = socket;

      socket.on('connect', () => {
        setSocketConnected(true);
        socket.emit('session:join', {
          sessionId,
          astrologerId: selectedAstro?.id,
          astrologerName: selectedAstro?.displayName,
          channel,
          ratePerMinPaise: rateInr * 100,
          freeIntroSeconds: settings.freeIntroMinutes * 60,
        });
        if (!existingSessionId) {
          socket.emit('session:start-timer', {
            sessionId,
            ratePerMinPaise: rateInr * 100,
            freeIntroSeconds: settings.freeIntroMinutes * 60,
          });
        }
      });

      socket.on('disconnect', () => {
        setSocketConnected(false);
      });

      socket.on('session:peer-joined', () => {
        setPeerPresent(true);
      });

      socket.on('chat:typing', (payload: { isTyping: boolean }) => {
        setPeerTyping(Boolean(payload.isTyping));
      });

      socket.on('chat:message', (msg: ChatMessage) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) {
            return prev.map((m) => (m.id === msg.id ? { ...m, status: 'delivered' } : m));
          }
          return [...prev, msg];
        });
        if (msg.senderUid !== currentUid) {
          socket.emit('chat:read', { sessionId, messageId: msg.id });
        }
      });

      socket.on('chat:read', ({ messageId }: { messageId: string }) => {
        setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status: 'read' } : m)));
      });

      socket.on('session:timer-tick', (tick: { elapsedSeconds: number; totalChargedPaise: number }) => {
        setElapsedSec(tick.elapsedSeconds);
        setBilledPaise(tick.totalChargedPaise);
      });

      socket.on('session:ended', async (summary: { elapsedSeconds: number; totalChargedPaise: number }) => {
        setSessionActive(false);
        if (summary.totalChargedPaise > 0) {
          try {
            await debitWalletAtomic({
              amountPaise: summary.totalChargedPaise,
              type: channel === 'chat' ? 'chat_debit' : channel === 'voice' ? 'call_debit' : 'video_debit',
              referenceId: sessionId,
              description: `${channel.toUpperCase()} consultation with ${selectedAstro?.displayName} (${Math.ceil(summary.elapsedSeconds / 60)}m)`,
            });
            notify(`Session settled: ₹${(summary.totalChargedPaise / 100).toFixed(2)} deducted from wallet.`, 'success');
          } catch (err) {
            notify(err instanceof Error ? err.message : 'Wallet settlement pending.', 'error');
          }
        }
      });

      // WebRTC Signaling Handlers
      socket.on('rtc:signal', async (sig: { fromUid: string; type: string; data: unknown }) => {
        if (sig.type === 'call-end') {
          teardownWebRtc();
          return;
        }
        if (sig.type === 'offer' && sig.data) {
          await handleIncomingOffer(sig.data as RTCSessionDescriptionInit);
        } else if (sig.type === 'answer' && sig.data && pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(sig.data as RTCSessionDescriptionInit));
          setRtcStatus('connected');
        } else if (sig.type === 'ice-candidate' && sig.data && pcRef.current) {
          try {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(sig.data as RTCIceCandidateInit));
          } catch {
            // Ignore stale ICE
          }
        }
      });
    })();

    return () => {
      mounted = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
      teardownWebRtc();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, sessionId]);

  const getMediaErrorMessage = (err: unknown, withVideo: boolean) => {
    const mediaLabel = withVideo ? 'microphone and camera' : 'microphone';
    if (err instanceof DOMException) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        return `Please allow ${mediaLabel} access when prompted by your browser to join the live ${withVideo ? 'video' : 'voice'} call.`;
      }
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        return `No ${mediaLabel} device was detected on this device.`;
      }
      if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        return `Your ${mediaLabel} is currently in use by another app or tab.`;
      }
    }
    return err instanceof Error ? err.message : `Unable to access ${mediaLabel}.`;
  };

  const createPeerConnection = async (withVideo: boolean) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microphone and camera access requires a supported browser over HTTPS.');
    }
    const cfgRes = await fetch('/api/rtc/config');
    const cfg = await cfgRes.json();
    const pc = new RTCPeerConnection({ iceServers: cfg.iceServers || [] });
    pcRef.current = pc;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo });
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
      setRtcStatus('connected');
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('rtc:signal', {
          sessionId,
          type: 'ice-candidate',
          data: event.candidate.toJSON(),
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setRtcStatus('connected');
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') setRtcStatus('idle');
    };

    return pc;
  };

  const startWebRtcCall = async () => {
    if (!sessionId || !socketRef.current) return;
    if (!peerPresent) {
      notify('Waiting for the astrologer or second participant to join this session room before media handshake.', 'info');
    }
    try {
      setRtcStatus('calling');
      const pc = await createPeerConnection(channel === 'video');
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current.emit('rtc:signal', { sessionId, type: 'offer', data: offer });
    } catch (err) {
      teardownWebRtc();
      notify(getMediaErrorMessage(err, channel === 'video'), 'error');
    }
  };

  const handleIncomingOffer = async (offer: RTCSessionDescriptionInit) => {
    try {
      setRtcStatus('ringing');
      const pc = await createPeerConnection(channel === 'video');
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current?.emit('rtc:signal', { sessionId, type: 'answer', data: answer });
      setRtcStatus('connected');
    } catch (err) {
      teardownWebRtc();
      notify(getMediaErrorMessage(err, channel === 'video'), 'error');
    }
  };

  const teardownWebRtc = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    setRtcStatus('idle');
  };

  const handleStartSession = async () => {
    if (!isProfileComplete) {
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      notify('Please complete registration with your Phone Number before entering a consultation room.', 'info');
      return;
    }
    const minReq = settings.minWalletBalancePaise;
    if ((userDoc?.walletBalancePaise ?? 0) < minReq && settings.freeIntroMinutes === 0) {
      notify(`Minimum wallet balance of ₹${(minReq / 100).toFixed(0)} required. Please recharge in My Account.`, 'error');
      navigate('/dashboard');
      return;
    }

    let newSid = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      const res = await authFetch('/api/account/sessions', {
        method: 'POST',
        body: JSON.stringify({
          astrologerId: selectedAstro.id,
          channel,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.session?.id) newSid = d.session.id;
      }
    } catch {
      // Session still initializes cleanly via Socket.IO
    }
    setSessionId(newSid);
    setSessionActive(true);
    notify(`Connected to ${selectedAstro.displayName} session room.`, 'success');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() || !socketRef.current || !isAuthenticated || !sessionId) return;
    const msgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      sessionId,
      id: msgId,
      text: msgText.trim(),
      senderRole: userDoc?.role === 'astrologer' ? 'astrologer' : 'customer',
      attachmentName: attachmentName || undefined,
    };
    socketRef.current.emit('chat:message', payload);
    socketRef.current.emit('chat:typing', { sessionId, isTyping: false });
    setMsgText('');
    setAttachmentName('');
  };

  const handleEndSession = () => {
    teardownWebRtc();
    socketRef.current?.emit('session:end', { sessionId });
    setSessionActive(false);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            Real-Time Socket.IO Chat & WebRTC Calling · Server-Authoritative Billing
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Live Consultation Room</h1>
        </div>
        {isAuthenticated && (
          <div className="text-sm font-mono tabular-nums bg-white border border-[#E5D5B8] px-4 py-2 rounded-xl">
            Wallet: <strong className="text-[#641E16]">₹{((userDoc?.walletBalancePaise ?? 0) / 100).toFixed(2)}</strong>
          </div>
        )}
      </div>

      {!sessionId ? (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 sm:p-8 max-w-2xl space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Start a Live Consultation Session</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Choose Astrologer</label>
              <select
                value={selectedAstroId}
                onChange={(e) => setSelectedAstroId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4C3A8] rounded-lg bg-white"
              >
                {astrologers.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.displayName} ({a.isOnline ? 'Online' : 'By Schedule'}) — Chat ₹{a.chatPricePerMin}/m
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Channel</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {(['chat', 'voice', 'video'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setChannel(c)}
                    className={`min-h-[44px] py-2.5 text-xs font-semibold rounded-lg border capitalize ${
                      channel === c
                        ? 'bg-[#641E16] text-white border-[#641E16]'
                        : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl text-xs text-[#4B3F36] space-y-1">
              <div>
                Rate: <strong className="text-[#641E16]">₹{rateInr}/minute</strong> · Free introductory allowance:{' '}
                <strong>{settings.freeIntroMinutes} minutes</strong>
              </div>
              <div>
                {turnConfigured === false
                  ? 'WebRTC Signaling Ready (STUN active; configure TURN_SERVER_URL in environment secrets for strict enterprise firewalls).'
                  : 'WebRTC Signaling & ICE infrastructure ready.'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartSession}
              className="w-full py-3 bg-[#D35400] hover:bg-[#641E16] text-white font-semibold rounded-lg text-sm"
            >
              {isProfileComplete ? `Enter Live ${channel.toUpperCase()} Room` : 'Register / Complete Profile to Consult'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Session Controls & WebRTC Media */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-2xl font-bold text-[#641E16] truncate">{selectedAstro?.displayName}</div>
                  <div className="text-xs text-[#6B5E54]">
                    {socketConnected ? 'Socket Connected' : 'Connecting...'} · {peerPresent ? 'Peer Joined' : 'Waiting for Peer'}
                  </div>
                </div>
                <span className="font-mono text-lg font-bold text-[#D35400] tabular-nums shrink-0">
                  {formatTimer(elapsedSec)}
                </span>
              </div>

              <div className="text-xs text-[#4B3F36] flex justify-between border-y border-[#F2E6D0] py-2.5">
                <span>Session Charges</span>
                <span className="font-mono font-bold text-[#641E16]">₹{(billedPaise / 100).toFixed(2)}</span>
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
                {channel !== 'chat' && (
                  <button
                    type="button"
                    onClick={rtcStatus === 'idle' ? startWebRtcCall : teardownWebRtc}
                    className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold rounded-lg ${
                      rtcStatus === 'idle' ? 'bg-[#1E6B3A] text-white' : 'bg-[#B03A2E] text-white'
                    }`}
                  >
                    {rtcStatus === 'idle' ? <PhoneCall className="w-4 h-4" /> : <PhoneOff className="w-4 h-4" />}
                    <span>{rtcStatus === 'idle' ? `Connect ${channel === 'video' ? 'Video' : 'Voice'}` : 'Hang Up Media'}</span>
                  </button>
                )}
                {sessionActive && (
                  <button
                    type="button"
                    onClick={handleEndSession}
                    className="flex-1 min-h-[44px] py-2.5 px-3 text-xs font-semibold bg-[#641E16] text-white rounded-lg"
                  >
                    End & Settle Session
                  </button>
                )}
              </div>
            </div>

            {channel !== 'chat' && (
              <div className="bg-[#29231F] text-white rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#E8DAC3]">
                  <span>WebRTC Status: {rtcStatus}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = micMuted));
                        setMicMuted((m) => !m);
                      }}
                      className="p-1.5 rounded bg-white/10"
                      aria-label="Toggle Mute"
                    >
                      {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                    {channel === 'video' && (
                      <button
                        type="button"
                        onClick={() => {
                          localStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = camOff));
                          setCamOff((c) => !c);
                        }}
                        className="p-1.5 rounded bg-white/10"
                        aria-label="Toggle Camera"
                      >
                        {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-44 bg-black rounded-xl object-cover"
                />
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-28 h-20 bg-black rounded-lg object-cover border border-white/20"
                />
              </div>
            )}
          </div>

          {/* Right: Real-Time Socket.IO Chat */}
          <div className="lg:col-span-8 bg-white border border-[#E5D5B8] rounded-2xl flex flex-col h-[65dvh] min-h-[380px] max-h-[560px]">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#E8DAC3] flex flex-wrap items-center justify-between gap-1.5 text-xs text-[#6B5E54]">
              <span className="truncate">Session ID: <strong className="font-mono text-[#641E16]">{sessionId}</strong></span>
              <span>{peerTyping ? 'Peer is typing...' : 'Encrypted WebSocket Channel'}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#FFFDF9]">
              {messages.length === 0 && (
                <p className="text-xs text-[#8A7B6D] text-center py-8">
                  Send your birth date, time, birthplace, or specific question to begin the live consultation.
                </p>
              )}
              {messages.map((m) => {
                const mine = m.senderUid === currentUid;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] sm:max-w-[78%] break-words rounded-xl px-4 py-2.5 text-sm space-y-1 ${
                        mine ? 'bg-[#641E16] text-white' : 'bg-white border border-[#E5D5B8] text-[#29231F]'
                      }`}
                    >
                      {m.attachmentName && (
                        <div className="text-[11px] opacity-80 underline">Attachment: {m.attachmentName}</div>
                      )}
                      <div>{m.text}</div>
                      <div className="text-[10px] opacity-75 text-right font-mono">
                        {new Date(m.serverTimestampMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {mine ? ` · ${m.status}` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t border-[#E8DAC3] flex items-center gap-2">
              <label className="p-2 text-[#6B5E54] hover:text-[#D35400] cursor-pointer shrink-0" title="Attach Kundli PDF or file name">
                <Paperclip className="w-4 h-4" />
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
                />
              </label>
              <input
                type="text"
                value={msgText}
                onChange={(e) => {
                  setMsgText(e.target.value);
                  socketRef.current?.emit('chat:typing', { sessionId, isTyping: Boolean(e.target.value) });
                }}
                placeholder={attachmentName ? `Attached: ${attachmentName} — type your message...` : 'Type your message...'}
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
              />
              <button
                type="submit"
                disabled={!sessionActive}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-4 py-2 bg-[#D35400] hover:bg-[#641E16] text-white text-sm font-semibold rounded-lg disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
