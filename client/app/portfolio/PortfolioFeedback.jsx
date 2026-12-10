"use client";

import { useEffect, useState } from "react";
import styles from "./PortfolioFeedback.module.css";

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
      className={styles.section}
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
      <header className={styles.header}>
        <p className={styles.eyebrow}>Client feedback</p>
        <h2 className={styles.title} id="portfolio-feedback-title">
          What clients say about working with us
        </h2>
        <p className={styles.note}>
          Feedback shared for completed projects.
        </p>
      </header>

      <div className={styles.viewport}>
        <div
          className={styles.cards}
          key={index}
          style={{ "--visible-count": visibleVoices.length }}
        >
          {visibleVoices.map(({ voice, position }) => (
            <figure className={styles.card} key={`${voice.name}-${position}`}>
              <figcaption className={styles.client}>
                <span className={styles.clientInfo}>
                  <span className={styles.name}>{voice.name}</span>
                  {voice.country && (
                    <span className={styles.location}>{voice.country}</span>
                  )}
                </span>
              </figcaption>
              <blockquote className={styles.quote}>
                {voice.content}
              </blockquote>
            </figure>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <span className={styles.counter}>
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>
        <div className={styles.buttons}>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous feedback"
            className={styles.button}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next feedback"
            className={styles.button}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
