"use client";

import { useEffect, useState } from "react";

const AUTOPLAY_DELAY = 6000;
const DEFAULT_VISIBLE_COUNT = 3;

export default function PortfolioFeedback() {
  const [index, setIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(DEFAULT_VISIBLE_COUNT);
  const [paused, setPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const total = voices.length;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/testimonials", {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Testimonials API request failed.");
        return response.json();
      })
      .then((payload) => {
        const testimonials = Array.isArray(payload?.items)
          ? payload.items
              .filter((item) => item.quote)
              .map((item) => ({
                name: item.author || "Client",
                country: item.company || "",
                content: item.quote,
              }))
          : [];
        setVoices(testimonials);
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.error(error);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const updateVisibleCount = () => {
      setVisibleCount(
        window.innerWidth <= 640 ? 1 : window.innerWidth <= 960 ? 2 : 3,
      );
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  useEffect(() => {
    if (paused || total < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % total),
      AUTOPLAY_DELAY,
    );
    return () => window.clearInterval(timer);
  }, [paused, total]);

  if (!total) return null;

  const go = (delta) =>
    setIndex((current) => (current + delta + total) % total);
  const visibleVoices = Array.from(
    { length: Math.min(visibleCount, total) },
    (_, offset) => ({
      voice: voices[(index + offset) % total],
      position: (index + offset) % total,
    }),
  );

  return (
    <section
      className="my-16 border-t border-[var(--ds-border)] pb-3 pt-12"
      aria-labelledby="portfolio-feedback-title"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
    >
      <header className="mx-auto mb-7 text-center">
        <p className="text-[13px] font-bold uppercase tracking-[.1em] text-[var(--ds-primary)]">
          Client feedback
        </p>
        <h2
          className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-[clamp(26px,3.5vw,42px)] font-extrabold leading-[1.12]"
          id="portfolio-feedback-title"
        >
          What clients say about working with us
        </h2>
        <p className="mt-2.5 text-sm text-[var(--ds-muted)]">
          Feedback shared for completed projects.
        </p>
      </header>

      <div className="overflow-hidden px-0.5 pb-3 pt-[3px]">
        <div
          className="grid grid-cols-[repeat(var(--visible-count),minmax(0,1fr))] gap-5"
          key={index}
          style={{ "--visible-count": visibleVoices.length }}
        >
          {visibleVoices.map(({ voice, position }) => (
            <figure
              className="flex min-h-[320px] min-w-0 flex-col rounded-3xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-[clamp(22px,2.4vw,34px)] shadow-[0_10px_32px_-28px_var(--ds-primary)]"
              key={`${voice.name}-${position}`}
            >
              <figcaption className="flex items-center gap-4">
                <span className="min-w-0">
                  <span className="block font-[family-name:var(--font-space-grotesk)] text-[clamp(20px,2vw,28px)] font-bold text-[var(--ds-strong)]">
                    {voice.name}
                  </span>
                  {voice.country && (
                    <span className="mt-[3px] block text-sm text-[var(--ds-muted)]">
                      {voice.country}
                    </span>
                  )}
                </span>
              </figcaption>
              <blockquote className="relative mt-6 flex-1 px-12 py-4 pl-10 text-[clamp(17px,1.5vw,21px)] italic leading-[1.65] text-[var(--ds-strong)]">
                <span
                  className="absolute -left-1 -top-1 font-serif text-[72px] not-italic leading-none text-[#d8def2]"
                  aria-hidden="true"
                >
                  “
                </span>
                {voice.content}
                <span
                  className="absolute -bottom-[18px] right-0 font-serif text-[72px] not-italic leading-none text-[#d8def2]"
                  aria-hidden="true"
                >
                  ”
                </span>
              </blockquote>
            </figure>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[13px] tabular-nums text-[var(--ds-muted)]">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous feedback"
            className="grid size-[42px] cursor-pointer place-items-center rounded-full border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[25px] leading-none text-[var(--ds-strong)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ds-primary)]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next feedback"
            className="grid size-[42px] cursor-pointer place-items-center rounded-full border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[25px] leading-none text-[var(--ds-strong)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ds-primary)]"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
