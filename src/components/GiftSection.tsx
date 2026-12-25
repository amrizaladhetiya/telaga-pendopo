import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { weddingConfig } from '../config/wedding';

/**
 * Optional wedding gift section.
 * Disabled by default via weddingConfig.gift.enabled = false.
 * Contains zero real financial account details.
 */
export function GiftSection() {
  const { gift } = weddingConfig;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!gift.enabled) {
    return null;
  }

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ''));
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2400);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section
      id="section-gift"
      data-scene-section="gift"
      className="editorial-section editorial-section--ivory"
      aria-labelledby="heading-gift"
    >
      <div className="editorial-container editorial-container--narrow">
        <header className="section-header section-header--left">
          <p className="eyebrow">{gift.eyebrow}</p>
          <h2 id="heading-gift" className="section-heading">
            {gift.heading}
          </h2>
          <p className="section-lead">{gift.lead}</p>
        </header>

        <div className="gift-list">
          {gift.accounts.map((acc) => {
            const key = `${acc.bankName}-${acc.accountNumber}`;
            const isCopied = copiedKey === key;
            return (
              <div key={key} className="gift-entry">
                <div>
                  <p className="gift-entry__bank">{acc.bankName}</p>
                  <p className="gift-entry__number">{acc.accountNumber}</p>
                  <p className="gift-entry__holder">a.n. {acc.accountHolder}</p>
                  {acc.branchNote && <p className="gift-entry__note">{acc.branchNote}</p>}
                </div>
                <button
                  type="button"
                  className="btn-editorial btn-editorial--outline"
                  onClick={() => handleCopy(key, acc.accountNumber)}
                >
                  {isCopied ? (
                    <>
                      <Check size={14} strokeWidth={1.7} aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} strokeWidth={1.6} aria-hidden="true" />
                      <span>Salin Nomor</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          {gift.shippingAddress && (
            <div className="gift-entry">
              <div>
                <p className="gift-entry__bank">Alamat Pengiriman Hadiah</p>
                <p className="gift-entry__holder">{gift.shippingAddress.recipient}</p>
                <p className="gift-entry__note">{gift.shippingAddress.address}</p>
              </div>
              <button
                type="button"
                className="btn-editorial btn-editorial--outline"
                onClick={() =>
                  handleCopy('address', gift.shippingAddress?.address ?? '')
                }
              >
                {copiedKey === 'address' ? (
                  <>
                    <Check size={14} strokeWidth={1.7} aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Salin Alamat</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
