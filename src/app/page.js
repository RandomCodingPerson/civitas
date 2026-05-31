"use client";

import "../styles/homepage/homepage.scss";



const SLIDES = [
  { id: "hero", type: "hero" },

  {
    id: "discover",
    type: "feature",
    number: "01",
    title: "Discover",
    subtitle: "Unified news feed",
    body:
      "Browse stories from multiple outlets and user submissions in one stream.",
    image: '/News.png',
  },

  {
    id: "compare",
    type: "feature",
    number: "02",
    title: "Compare",
    subtitle: "Same story, different framing",
    body:
      "View how reporting differs across publishers side-by-side.",
    image: "/Compare.png",
  },

  {
    id: "ai",
    type: "feature",
    number: "03",
    title: "Analyze",
    subtitle: "AI + bias context",
    body:
      "Each story includes an AI summary and structured bias indicators.",
    image: "/Summarize.png",
  },

  {
    id: "community",
    type: "feature",
    number: "04",
    title: "Annotate",
    subtitle: "Community context layer",
    body:
      "Users add corrections, clarifications, and notes directly on stories.",
    image: "/Analyze.png",
  },

  { id: "cta", type: "cta" },
];

function Hero() {
  return (
    <div className="hero">
      <h1>
        Understand the news <br />
        <em>beyond a single source</em>
      </h1>

      <p>
        Civitas reveals how stories change across outlets, with comparisons,
        AI summaries, and community context.
      </p>

      <div className="heroActions">
        <a href="/discover" className="primary">Start Exploring</a>
        <a href="/search" className="secondary">Sign Up</a>
      </div>
    </div>
  );
}

function Feature({ slide }) {
  return (
    <div className="feature">
      <div className="text">
        <div className="num">{slide.number}</div>

        <h2 className="title">{slide.title}</h2>

        <div className="subtitle">{slide.subtitle}</div>

        <p className="body">{slide.body}</p>
      </div>

      <div className="imageWrap">
        <img src={slide.image} alt={slide.title} />
      </div>
    </div>
  );
}

function CTA() {
  return (
    <div className="cta">
      <h2>
        See the full picture <br />
        <em>not just one version</em>
      </h2>

      <p>
        Explore stories, compare reporting, and understand how narratives are shaped.
      </p>

      <a href="/discover">Enter Civitas →</a>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="homeScroll">
      {SLIDES.map((s) => (
        <section key={s.id} className="slide">
          {s.type === "hero" && <Hero />}
          {s.type === "feature" && <Feature slide={s} />}
          {s.type === "cta" && <CTA />}
        </section>
      ))}

      {/* progress bar */}
      <div className="progressBar">
        <div className="progressFill" />
      </div>
    </div>
  );
}