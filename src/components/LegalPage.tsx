import { ArrowLeft } from 'lucide-react';
import { INFOVAULT_LOGO_SRC } from '../lib/format';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onBack: () => void;
}

export function LegalPage({ type, onBack }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-[#080808] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to InfoVault</span>
          </button>
          <img
            src={INFOVAULT_LOGO_SRC}
            alt="InfoVault"
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain"
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <p className="text-sm font-semibold text-[#FF6500] mb-2">Legal Documentation</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808]">
          {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
        </h1>
        <p className="mt-2 text-xs text-neutral-500">Effective Date: December 2026</p>

        <div className="mt-8 space-y-8 text-sm text-neutral-700 leading-relaxed">
          {isPrivacy ? (
            <>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">1. Information We Collect</h2>
                <p>
                  When you interact with the official InfoVault website, we collect only the
                  information you voluntarily provide, such as your name and review text when
                  submitting feedback, or your name, email address, optional phone number, subject,
                  and message when using the contact form.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">
                  2. Download Statistics & Security
                </h2>
                <p>
                  To maintain accurate download statistics and prevent automated abuse, the server
                  records download events using a salted, one-way cryptographic hash of the network
                  address rather than storing raw IP addresses.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">3. How Information Is Used</h2>
                <p>
                  Submitted contact messages are used solely to respond to your inquiries. Reviews
                  are moderated prior to public publication and may be approved or rejected by an
                  administrator. We do not sell personal contact details to third parties.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">4. External Links</h2>
                <p>
                  The portal may link to third-party services such as social channels or an Apple
                  App Store listing. We are not responsible for the privacy practices of external
                  websites.
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">1. Official Downloads</h2>
                <p>
                  Android APK packages provided through this portal are published directly by the
                  InfoVault administrator. For your security, download InfoVault only from this
                  official website or an official linked app store. Do not attempt to install an
                  Android APK file on iOS devices.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">
                  2. Emergency Information Disclaimer
                </h2>
                <p>
                  The availability and accuracy of emergency listings—including hospitals,
                  ambulance services, police stations, and fire stations—depend on verified
                  information and regional coverage. Always contact your official local emergency
                  services directly during urgent situations.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">3. User Submissions</h2>
                <p>
                  By submitting a review or contact message, you agree not to submit unlawful,
                  abusive, misleading, or duplicate spam content. Administrators reserve the right
                  to moderate, reject, or delete inappropriate submissions.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-bold text-[#080808] mb-2">4. Platform Updates</h2>
                <p>
                  InfoVault may update application features, publishing requirements, and these
                  terms periodically. Continued use of the portal indicates acceptance of the
                  current terms.
                </p>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
