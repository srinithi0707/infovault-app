import { useState } from 'react';
import { Mail, MailOpen, Phone, Trash2 } from 'lucide-react';
import { formatDateTime } from '../../lib/format';
import type { AdminContactMessage } from '../../types/infovault';

interface MessagesTabProps {
  token: string;
  messages: AdminContactMessage[];
  onRefresh: () => void;
}

export function MessagesTab({ token, messages, onRefresh }: MessagesTabProps) {
  const [selectedId, setSelectedId] = useState<number | null>(messages[0]?.id ?? null);
  const [busy, setBusy] = useState(false);

  const selected = messages.find((m) => m.id === selectedId) ?? messages[0] ?? null;

  const toggleRead = async (msg: AdminContactMessage) => {
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const deleteMessage = async (id: number) => {
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (selectedId === id) setSelectedId(null);
      onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#080808]">Contact Messages</h2>
        <p className="text-xs text-neutral-500">
          Messages submitted through the public Contact Us form.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
          No contact messages received yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Message list */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden">
            {messages.map((msg) => {
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelectedId(msg.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    active ? 'bg-[#F7F7F8]' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm truncate ${
                        msg.isRead ? 'font-medium text-neutral-700' : 'font-bold text-[#080808]'
                      }`}
                    >
                      {msg.name}
                    </span>
                    {!msg.isRead && (
                      <span className="text-[11px] font-semibold text-[#FF6500] shrink-0">
                        Unread
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-medium text-neutral-800 truncate mt-0.5">
                    {msg.subject}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    {formatDateTime(msg.createdAt)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Message Reader */}
          {selected && (
            <div className="lg:col-span-7 bg-white rounded-xl border border-neutral-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-neutral-100">
                <div>
                  <h3 className="text-lg font-bold text-[#080808]">{selected.subject}</h3>
                  <div className="mt-1.5 text-sm text-neutral-700 font-medium">{selected.name}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
                    <a
                      href={`mailto:${selected.email}`}
                      className="inline-flex items-center gap-1 hover:text-[#FF6500]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{selected.email}</span>
                    </a>
                    {selected.phone && (
                      <a
                        href={`tel:${selected.phone}`}
                        className="inline-flex items-center gap-1 hover:text-[#FF6500]"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{selected.phone}</span>
                      </a>
                    )}
                    <span>{formatDateTime(selected.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleRead(selected)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors disabled:opacity-50"
                  >
                    {selected.isRead ? (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteMessage(selected.id)}
                    className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                    title="Delete message"
                    aria-label="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-sm text-neutral-800 leading-relaxed whitespace-pre-line">
                {selected.message}
              </div>

              <div className="pt-4 border-t border-neutral-100">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#080808] hover:bg-[#FF6500] rounded-lg transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reply via Email</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
