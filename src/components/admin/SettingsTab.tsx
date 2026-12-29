import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import type { WebsiteSettings } from '../../types/infovault';

interface SettingsTabProps {
  token: string;
  settings: WebsiteSettings | null;
  onRefresh: () => void;
}

export function SettingsTab({ token, settings, onRefresh }: SettingsTabProps) {
  const [form, setForm] = useState<WebsiteSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) {
    return (
      <div className="bg-white rounded-xl border border-neutral-200 p-8 text-sm text-neutral-500">
        Loading settings…
      </div>
    );
  }

  const updateField = (key: keyof WebsiteSettings, value: string) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not save settings.');
      setSuccess('Website settings updated and live on the public portal.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-xl border border-neutral-200 p-6 space-y-6"
    >
      <div>
        <h2 className="text-lg font-bold text-[#080808]">Website Settings</h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Configure public app information, support details, App Store URL, and social links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">App Name</label>
          <input
            type="text"
            value={form.app_name}
            onChange={(e) => updateField('app_name', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => updateField('tagline', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#080808] mb-1">App Description</label>
        <textarea
          rows={3}
          value={form.app_description}
          onChange={(e) => updateField('app_description', e.target.value)}
          className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">
            Default Android Compatibility
          </label>
          <input
            type="text"
            value={form.compatibility_info}
            onChange={(e) => updateField('compatibility_info', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">
            Available Categories Count
          </label>
          <input
            type="number"
            min={1}
            max={1000}
            value={form.categories_count}
            onChange={(e) => updateField('categories_count', e.target.value)}
            className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">Support Email</label>
          <input
            type="email"
            placeholder="support@example.com"
            value={form.support_email}
            onChange={(e) => updateField('support_email', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">Support Phone</label>
          <input
            type="text"
            placeholder="+1 555 000 0000"
            value={form.support_phone}
            onChange={(e) => updateField('support_phone', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">
            iOS App Store URL
          </label>
          <input
            type="url"
            placeholder="https://apps.apple.com/..."
            value={form.app_store_url}
            onChange={(e) => updateField('app_store_url', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#080808] mb-1">
            Official Website URL
          </label>
          <input
            type="url"
            placeholder="https://..."
            value={form.website_url}
            onChange={(e) => updateField('website_url', e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-neutral-100">
        <h3 className="text-sm font-bold text-[#080808] mb-3">Social Media Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              ['social_instagram', 'Instagram URL'],
              ['social_youtube', 'YouTube URL'],
              ['social_facebook', 'Facebook URL'],
              ['social_x', 'X (Twitter) URL'],
              ['social_linkedin', 'LinkedIn URL'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-neutral-600 mb-1">{label}</label>
              <input
                type="url"
                placeholder="https://..."
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-neutral-100">
        <label className="block text-sm font-medium text-[#080808] mb-1">Footer Copyright</label>
        <input
          type="text"
          value={form.footer_copyright}
          onChange={(e) => updateField('footer_copyright', e.target.value)}
          className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
        />
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div role="status" className="flex items-start gap-2 p-3 rounded-lg bg-[#080808] text-white text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-400 rounded-lg transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving Settings…' : 'Save Settings'}</span>
      </button>
    </form>
  );
}
