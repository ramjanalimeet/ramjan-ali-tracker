"use client";

import { useEffect, useRef } from "react";
import { QuoteForm, type QuoteServiceId } from "@/components/QuoteForm";
import { RatingLink } from "@/components/Rating";
import { AVATAR } from "@/lib/site";

/**
 * "Hire Ramjan Ali" popup: the quote form in a dialog. Prices are not published,
 * so hiring starts with the visitor's contact details. Submissions go to /api/lead
 * and show up in the /admin Inbox.
 */
export function HirePopup({ onClose, initialService }: { onClose: () => void; initialService?: QuoteServiceId }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.classList.add("booking-open");
    return () => document.body.classList.remove("booking-open");
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="hire"
      aria-label="Hire Ramjan Ali"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="hire-box">
        <header className="hire-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={AVATAR} alt="" width={44} height={44} />
          <div>
            <b>Get a free quote</b>
            <span>
              <i aria-hidden="true" /> Usually replies within 24 hours
            </span>
            <RatingLink />
          </div>
          <button type="button" className="hire-x" onClick={close} aria-label="Close">
            ×
          </button>
        </header>
        <QuoteForm formName="Hire request" initialService={initialService} onBook={close} />
      </div>
    </dialog>
  );
}
