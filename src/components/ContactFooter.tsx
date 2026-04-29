"use client";

import { useEffect, useState } from "react";
import { useScrollStore } from "@/stores/scroll-store";

const SHOW_AT = 0.85;

export default function ContactFooter() {
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const apply = (p: number) => setVisible(p > SHOW_AT);
    apply(useScrollStore.getState().scrollProgress);
    const unsubscribe = useScrollStore.subscribe((state, prev) => {
      if (state.scrollProgress === prev.scrollProgress) return;
      apply(state.scrollProgress);
    });
    return unsubscribe;
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none transition-opacity duration-500 ease-out"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div className="pointer-events-auto px-12 pt-16 pb-6 text-[#FCF9F3] font-serif">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-10">
          <section aria-labelledby="contact-general">
            <h3 id="contact-general" className="text-xs uppercase tracking-widest opacity-60 mb-3">
              General Enquiries
            </h3>
            <ul className="space-y-1.5 text-base">
              <li>
                <a href="mailto:hello@shader.se" className="underline underline-offset-4 decoration-[1px] hover:opacity-80">
                  hello@shader.se
                </a>
              </li>
              <li>
                <a
                  href="https://cal.com/simon-hedlund-kglzne"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 decoration-[1px] hover:opacity-80"
                >
                  Book a call
                </a>
              </li>
            </ul>

            <h3 className="text-xs uppercase tracking-widest opacity-60 mt-6 mb-3">
              Visit us
            </h3>
            <address className="not-italic text-base leading-relaxed opacity-80">
              Laxholmstorget 3<br />
              602 21 Norrköping
              <br />
              Sweden
            </address>
          </section>

          <section aria-labelledby="contact-social">
            <h3 id="contact-social" className="text-xs uppercase tracking-widest opacity-60 mb-3">
              Social
            </h3>
            <ul className="space-y-1.5 text-base">
              <li>
                <a href="#" className="underline underline-offset-4 decoration-[1px] hover:opacity-80">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="#" className="underline underline-offset-4 decoration-[1px] hover:opacity-80">
                  Instagram
                </a>
              </li>
              <li>
                <a href="#" className="underline underline-offset-4 decoration-[1px] hover:opacity-80">
                  X (Twitter)
                </a>
              </li>
            </ul>
          </section>

          <section aria-labelledby="contact-business">
            <h3 id="contact-business" className="text-xs uppercase tracking-widest opacity-60 mb-3">
              New business
            </h3>
            <p className="text-base leading-relaxed opacity-80">
              Reach out today to our CEO for new business enquiries at{" "}
              <a
                href="mailto:ceo@shader.se"
                className="underline underline-offset-4 decoration-[1px] hover:opacity-80"
              >
                ceo@shader.se
              </a>
            </p>
          </section>
        </div>

        <footer className="border-t border-[#FCF9F3]/15 pt-5 flex items-center justify-between text-xs opacity-70">
          <span>© Shader Development Studio</span>
          <a href="#" className="underline underline-offset-4 decoration-[1px] hover:opacity-100">
            Accessibility Statement
          </a>
        </footer>
      </div>
    </div>
  );
}
