import React, { useState } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({
  variant = 'subtle',
  className = '',
}: {
  variant?: 'primary' | 'subtle';
  className?: string;
}) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClasses =
    variant === 'primary'
      ? `inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`
      : `inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-800 bg-neutral-100 border border-neutral-200 rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`;

  async function handleClick() {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white border border-neutral-200 p-6 shadow-xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="pwa-install-title"
                className="font-display text-lg font-semibold text-neutral-950"
              >
                Install Growth Point Media9054
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="mt-4 p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-2.5">
                <p className="leading-relaxed">
                  You are currently viewing this app inside an embedded preview frame. Browsers only
                  allow app installation when opened in its own full browser tab.
                </p>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  <span>Open App in New Tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <div className="mt-4 space-y-3 text-sm text-neutral-700 leading-relaxed">
              {isIOS ? (
                <div className="space-y-1.5">
                  <p className="font-medium text-neutral-900">On iPhone or iPad (Safari):</p>
                  <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                    <li>
                      Tap the <strong>Share</strong> button in the Safari toolbar.
                    </li>
                    <li>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </li>
                    <li>
                      Tap <strong>Add</strong> in the top-right corner.
                    </li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-neutral-900 uppercase tracking-wide">
                      Desktop (Chrome or Edge)
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-600">
                      Open the app in a full tab, then click the <strong>Install</strong> icon in
                      the right side of the address bar—or open the browser menu (⋮) and choose{' '}
                      <strong>Install Growth Point Media9054</strong>.
                    </p>
                  </div>
                  <div className="space-y-1 pt-2 border-t border-neutral-100">
                    <p className="text-xs font-semibold text-neutral-900 uppercase tracking-wide">
                      Android (Chrome)
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-600">
                      Tap the browser menu (⋮) in the top-right and select{' '}
                      <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                    </p>
                  </div>
                  <div className="space-y-1 pt-2 border-t border-neutral-100">
                    <p className="text-xs font-semibold text-neutral-900 uppercase tracking-wide">
                      iPhone / iPad (Safari)
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-600">
                      Tap <strong>Share</strong> at the bottom of Safari, then select{' '}
                      <strong>Add to Home Screen</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-neutral-100 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
