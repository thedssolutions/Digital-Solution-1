"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { adsCampaigns } from "@/lib/adsCampaigns";
import PortfolioFeedback from "./PortfolioFeedback";

const tw = {
  page: "min-h-screen overflow-x-hidden bg-[var(--ds-bg)] pt-[88px] font-[family-name:var(--font-inter)] text-[var(--ds-strong)]",
  w: "mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,32px)]",
  hero: "grid grid-cols-1 items-center gap-6 py-14 min-[1061px]:grid-cols-[1fr_1.05fr] max-[700px]:flex max-[700px]:flex-col max-[700px]:items-stretch max-[700px]:gap-[18px] max-[700px]:pt-8",
  eye: "flex items-center gap-2 text-[13px] font-bold uppercase tracking-[.1em] text-[var(--ds-primary)]",
  title: "my-[22px] font-[family-name:var(--font-space-grotesk)] text-[clamp(28px,4.1vw,60px)] font-extrabold leading-none tracking-[-.045em] max-[700px]:text-[clamp(20px,8.2vw,52px)]",
  lead: "max-w-[520px] text-lg text-[var(--ds-muted)]",
  lnk: "mt-5 inline-flex items-center gap-2 font-semibold text-[var(--ds-primary)] no-underline transition-[gap] duration-300 hover:gap-3.5",
  strip: "mt-9 flex max-w-[640px] rounded-[20px] border border-[var(--ds-border)] bg-[var(--ds-surface)]/80 shadow-[0_16px_40px_-26px_var(--ds-primary)] backdrop-blur-[10px] max-[700px]:order-2 max-[700px]:mx-auto max-[700px]:mt-0 max-[700px]:w-full max-[700px]:max-w-[360px] max-[700px]:rounded-[14px]",
  cards: "mb-7 grid grid-cols-1 gap-5 min-[1061px]:grid-cols-2",
  sv: "group relative grid min-h-[228px] cursor-pointer grid-cols-[.8fr_1.2fr] items-end gap-[18px] overflow-hidden rounded-[28px] border border-[var(--ds-border)] bg-[var(--ds-surface)]/90 p-7 text-left font-[inherit] text-[var(--ds-strong)] backdrop-blur-[10px] transition duration-300 hover:-translate-y-1.5 hover:border-[var(--ds-primary)] hover:shadow-[0_24px_50px_-26px_var(--ds-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-primary)] max-[1060px]:grid-cols-1 max-[700px]:grid-cols-1",
  svOn: "border-[var(--ds-primary)] shadow-[0_24px_50px_-26px_var(--ds-primary)]",
  gn: "pointer-events-none absolute left-6 top-2 font-[family-name:var(--font-space-grotesk)] text-[68px] font-extrabold text-[var(--ds-primary)] opacity-[.12] transition duration-300 group-hover:translate-x-2 group-hover:-rotate-3 group-hover:opacity-25",
  go: "text-[15px] font-semibold text-[var(--ds-primary)]",
  mk: "relative z-[1] flex items-end justify-center gap-2.5 self-stretch transition duration-500 group-hover:-translate-y-1",
  mini: "min-w-0 flex-1 rounded-[14px] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-2 text-[10px] text-[var(--ds-muted)] shadow-[0_10px_20px_-14px_var(--ds-primary)] transition duration-300",
  in: "mb-1 h-16 rounded-lg",
  pw: "h-[140px] w-[62px] flex-none overflow-hidden rounded-[14px] border-[3px] border-[var(--ds-strong)] bg-[var(--ds-surface)] transition duration-300",
  st: "grid w-full grid-cols-2 gap-2 transition duration-300",
  bars: "flex h-[46px] items-end gap-1",
  ct: "my-7 flex flex-wrap items-center gap-6 rounded-3xl bg-gradient-to-r from-[#1668f2] to-[#0b3fb5] px-8 py-6 !text-white shadow-[0_24px_50px_-26px_#1668f2]",
  ic: "grid size-[50px] place-items-center rounded-full border border-dashed border-white",
  accent: "text-[var(--ds-primary)]",
  btn: "inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--ds-primary)] px-6 py-3 text-[15px] font-semibold !text-white no-underline shadow-[0_10px_24px_-10px_var(--ds-primary)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-10px_var(--ds-primary)]",
  pj: "pt-16",
  pjTitle: "mt-3 font-[family-name:var(--font-space-grotesk)] text-[clamp(32px,4.4vw,54px)] font-extrabold tracking-[-.02em]",
  tabs: "mt-6 flex flex-wrap gap-2.5",
  chip: "min-h-11 rounded-full border border-[var(--ds-border)] bg-[var(--ds-surface)] px-[18px] py-[9px] text-sm font-medium text-[var(--ds-strong)] transition hover:border-[var(--ds-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-primary)]",
  chipOn: "border-[var(--ds-primary)] bg-[var(--ds-primary)] !text-white",
  grid: "grid grid-cols-1 gap-x-5 gap-y-7 py-7 min-[441px]:grid-cols-2 min-[701px]:grid-cols-3",
  adsGrid: "grid-cols-1 min-[441px]:grid-cols-2 min-[701px]:grid-cols-3 min-[1061px]:grid-cols-4",
  card: "min-w-0 transition duration-300 hover:-translate-y-1",
  adsCard: "flex w-full flex-col overflow-hidden rounded-[22px] border border-[var(--ds-border)] bg-white p-0 text-center text-slate-900",
  adsHeading: "flex min-h-[76px] flex-col items-center justify-center gap-1 p-3",
  adsImage: "relative block aspect-[4/5] w-full overflow-hidden bg-slate-200",
  adsImageContent: "object-cover",
  tile: "relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl p-5 !text-white",
  no: "relative z-[1] font-[family-name:var(--font-space-grotesk)] text-xs font-semibold opacity-90",
  big: "relative z-[1] font-[family-name:var(--font-space-grotesk)] text-[clamp(26px,2.6vw,32px)] font-bold leading-[1.05]",
  meta: "flex justify-between gap-2.5 pt-3",
  nm: "font-[family-name:var(--font-space-grotesk)] text-lg font-semibold",
  tg: "text-[13px] text-[var(--ds-muted)]",
  moreBtnWrap: "text-center",
  d: "invisible fixed inset-0 z-[100] translate-y-full overflow-y-auto bg-[var(--ds-bg)] transition-[transform,visibility] duration-[600ms] ease-[cubic-bezier(.2,.8,.2,1)]",
  dOpen: "visible translate-y-0",
  close: "sticky top-3 z-[5] float-right mr-5 mt-3 grid size-12 place-items-center rounded-full bg-[var(--ds-primary)] text-xl text-white transition hover:rotate-90",
  dh: "my-[18px] font-[family-name:var(--font-space-grotesk)] text-[clamp(40px,8vw,92px)] font-extrabold leading-none tracking-[-.02em]",
  m4: "mt-8 grid grid-cols-2 gap-5 border-t border-[var(--ds-border)] pt-5 min-[701px]:grid-cols-4",
  dhero: "relative mt-8 flex h-[clamp(260px,46vw,520px)] items-end overflow-hidden rounded-[28px] p-8 text-white",
  hd: "font-[family-name:var(--font-space-grotesk)] font-bold tracking-[-.02em]",
  two: "grid grid-cols-1 gap-10 pt-14 min-[701px]:grid-cols-[1fr_2fr]",
  three: "grid grid-cols-1 gap-5 min-[441px]:grid-cols-2 min-[701px]:grid-cols-3",
  pnRow: "mt-14 flex justify-between border-t border-[var(--ds-border)] py-7",
  adsLightbox: "fixed inset-0 z-[120] grid place-items-center bg-slate-900/95 px-6 pb-6 pt-16",
  adsDialog: "relative grid h-full w-full place-items-center",
  adsClose: "fixed right-6 top-6 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-[18px] py-2 font-semibold !text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
  adsPreview: "relative h-[min(82vh,850px)] w-[min(90vw,680px)]",
  adsPreviewImage: "rounded-[20px] object-contain",
};

const CAT = {
  J: "Jewellery",
  R: "Real Estate",
  F: "Food & FMCG",
  A: "Fashion",
  W: "Wellness",
  G: "Gems & Spiritual",
  E: "Events",
  T: "Tech & Auto",
  L: "Lifestyle",
  D: "Education",
};

const COL = {
  J: "#B8872B",
  R: "#2F6FD0",
  F: "#E0662B",
  A: "#C8366F",
  W: "#14A0AE",
  G: "#7B4FD0",
  E: "#A24FC0",
  T: "#4A63C8",
  L: "#D84A62",
  D: "#2F9468",
};

const TYL = {
  web: "Website",
  app: "Mobile App",
  seo: "SEO & Growth",
  ads: "Ads",
};

const SHOWCASE = [
  [
    "w-01",
    "MN Movers",
    "Logistics Website",
    "T",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359397/digital-solution/assets/client/portfolio/website/MN-Movers-72f402ab.png",
  ],
  [
    "w-02",
    "Rai Exterior",
    "Exterior Design Website",
    "R",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359286/digital-solution/assets/client/portfolio/website/raiexterior.png",
  ],
  

  [
    "w-03",
    "Digital Solution",
    "Digital Marketing Website",
    "F",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359284/digital-solution/assets/client/portfolio/website/digitalsolution.png",
  ],
  [
    "w-04",
    "Waterh",
    "Water & Hydration Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359286/digital-solution/assets/client/portfolio/website/waterh.png",
  ],
  [
    "w-05",
    "Ouros Jewels",
    "Fine Jewellery Website",
    "J",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359286/digital-solution/assets/client/portfolio/website/ourosjewels.png",
  ],
  [
    "s-03",
    "Airfare Travel",
    "Travel SEO & Growth",
    "T",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359282/digital-solution/assets/client/portfolio/seo/Airfare-travel.png",
  ],
  
  [
    "s-04",
    "Netsmartz",
    "Technology SEO & Growth",
    "T",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359283/digital-solution/assets/client/portfolio/seo/Netsmats.png",
  ],
  [
    "s-05",
    "Trinity Graphics",
    "Graphic Design SEO & Growth",
    "T",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359283/digital-solution/assets/client/portfolio/seo/Trinity.png",
  ],
  [
    "s-06",
    "Greater Public Studio",
    "SEO & Growth",
    "T",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359282/digital-solution/assets/client/portfolio/seo/GPS.png",
  ],
  [
    "s-07",
    "Sanify Healthcare",
    "Healthcare SEO & Growth",
    "W",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359283/digital-solution/assets/client/portfolio/seo/sanifyhealthcare.png",
  ],
  
  [
    "w-07",
    "Debra's",
    "Wellness Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359284/digital-solution/assets/client/portfolio/website/debras.png",
  ],
  
  [
    "w-09",
    "Healthy Hippo",
    "Health & Wellness Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359285/digital-solution/assets/client/portfolio/website/healthyhippo.png",
  ],
  [
    "w-10",
    "My Allure Spa",
    "Beauty & Wellness Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359285/digital-solution/assets/client/portfolio/website/myallurespa.png",
  ],
  [
    "w-11",
    "Eroticgel",
    "Personal Wellness Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359284/digital-solution/assets/client/portfolio/website/eroticgel.png",
  ],
  [
    "w-12",
    "Self Made Athletes",
    "Fitness & Apparel Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359286/digital-solution/assets/client/portfolio/website/selfmadeathletes.png",
  ],
  [
    "w-13",
    "Yacht Gurus",
    "Yacht Services Website",
    "T",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359286/digital-solution/assets/client/portfolio/website/yachtgurus.png",
  ],
  [
    "w-14",
    "Carbon Factory",
    "Automotive Website",
    "T",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359284/digital-solution/assets/client/portfolio/website/carbonfactory.png",
  ],
  [
    "w-15",
    "Bulk Beef Jerky",
    "Food & FMCG Website",
    "F",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359283/digital-solution/assets/client/portfolio/website/bulkbeefjerky.png",
  ],
  [
    "w-16",
    "Hello Tushy",
    "Personal Care Website",
    "W",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359285/digital-solution/assets/client/portfolio/website/hellotushy.png",
  ],
  [
    "w-17",
    "Airfare Travel",
    "Travel & Tourism Website",
    "T",
    "web",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359282/digital-solution/assets/client/portfolio/seo/Airfare-travel.png",
  ],
    [
    "s-02",
    "Digital Solution",
    "SEO & Growth",
    "T",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359282/digital-solution/assets/client/portfolio/seo/digitalsolution.png",
  ],
  ["a-01", "FitTrack", "Fitness Tracking App", "W", "app"],
  ["a-02", "Health Companion", "Wellness App", "W", "app"],
  ["a-03", "Shopi", "Shopping App", "A", "app"],
  ["a-04", "Finwise", "Finance App", "T", "app"],

  [
    "s-01",
    "Neo Homes",
    "Local SEO & Ranking",
    "R",
    "seo",
    null,
    "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359283/digital-solution/assets/client/portfolio/seo/neo-homes.png",
  ],
].map(([id, name, summary, cat, type, , image]) => ({
  id,
  no: id.toUpperCase(),
  name,
  summary,
  cat,
  type,
  image,
}));

const PROJECTS = [...SHOWCASE, ...adsCampaigns];

const SERVICE_TYPES = [
  { type: "web", title: "Web", title2: "Development" },
  { type: "app", title: "App", title2: "Development" },
  { type: "seo", title: "SEO &", title2: "Growth" },
  { type: "ads", title: "Ads &", title2: "Digital Marketing" },
];

const SERVICE_COPY = {
  web: "High-performance websites built with modern technologies and user-centric design.",
  app: "Feature-rich, scalable, and intuitive mobile applications for iOS and Android.",
  seo: "Data-driven SEO strategies that improve rankings, drive traffic, and grow your business.",
  ads: "Targeted ad campaigns that increase visibility, engagement, and conversions.",
};

const TAB_LABELS = [
  ["all", "All"],
  ["web", "Websites"],
  ["app", "Apps"],
  ["seo", "SEO"],
  ["ads", "Ads & Campaigns"],
];

const PAGE_SIZE = 12;

function ServiceMock({ type }) {
  if (type === "web") {
    return (
      <>
        <div className={tw.mini}>
          <div
            className={tw.in}
            style={{ background: "linear-gradient(135deg,#F4C16A,#D98A3A)" }}
          />
          <b>MN Movers</b>
        </div>
        <div className={tw.mini}>
          <div
            className={tw.in}
            style={{ background: "linear-gradient(135deg,#8FB3E8,#4F79C7)" }}
          />
          <b>Rai Exterior</b>
        </div>
        <div className={tw.mini}>
          <div
            className={tw.in}
            style={{ background: "linear-gradient(135deg,#9BD3D8,#3F9BA8)" }}
          />
          <b>Neo Homes</b>
        </div>
      </>
    );
  }

  if (type === "app") {
    return ["#1668F2", "#19B8D6", "#7B3FE4", "#16A085"].map((color, index) => (
      <div
        className={tw.pw}
        key={color}
        style={index % 2 ? { marginBottom: 12 } : undefined}
      >
        <i className="block h-8" style={{ background: color }} />
      </div>
    ));
  }

  if (type === "seo") {
    return (
      <div className={tw.st}>
        <div className="rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 py-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
          <small className="block font-[family-name:var(--font-inter)] text-[9px] font-normal text-[var(--ds-muted)]">
            Organic Traffic
          </small>
          23.8K
        </div>
        <div className="rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 py-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
          <small className="block font-[family-name:var(--font-inter)] text-[9px] font-normal text-[var(--ds-muted)]">
            Keywords
          </small>
          12.6K
        </div>
        <div className="col-span-2 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 py-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
          <small className="block font-[family-name:var(--font-inter)] text-[9px] font-normal text-[var(--ds-muted)]">
            Organic Traffic Growth
          </small>
          <div className={tw.bars}>
            {[20, 28, 35, 32, 48, 60, 72, 85].map((height, index) => (
              <i
                key={height + index}
                style={{
                  height: `${height}%`,
                  animationDelay: `${index * 90}ms`,
                }}
                className="flex-1 origin-bottom rounded-t-[3px] bg-gradient-to-t from-[var(--ds-primary)] to-[#7fb0ff]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={tw.mini}>
        <div
          className={tw.in}
          style={{ background: "linear-gradient(135deg,#FFD9C2,#FFAF85)" }}
        />
        <b className="text-[11px] text-[var(--ds-strong)]">50% OFF</b>
      </div>
      <div className={tw.mini}>
        <div
          className={tw.in}
          style={{ background: "linear-gradient(135deg,#D6C9FF,#9B82F0)" }}
        />
        <b className="text-[11px] text-[var(--ds-strong)]">Stay Ahead</b>
      </div>
      <div className={tw.st} style={{ width: "46%" }}>
        <div className="rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 py-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
          <small className="block font-[family-name:var(--font-inter)] text-[9px] font-normal text-[var(--ds-muted)]">
            Impressions
          </small>
          1.2M
        </div>
        <div className="rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 py-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
          <small className="block font-[family-name:var(--font-inter)] text-[9px] font-normal text-[var(--ds-muted)]">
            ROAS
          </small>
          4.6x
        </div>
      </div>
    </>
  );
}

export default function PortfolioGallery() {
  const [activeType, setActiveType] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState(null);
  const drawerRef = useRef(null);

  const typeCounts = useMemo(
    () =>
      PROJECTS.reduce((counts, project) => {
        counts[project.type] = (counts[project.type] || 0) + 1;
        return counts;
      }, {}),
    [],
  );

  const filtered = useMemo(
    () => PROJECTS.filter((project) => activeType === "all" || project.type === activeType),
    [activeType],
  );

  const visible = filtered.slice(
    0,
    activeType === "ads" ? adsCampaigns.length : visibleCount,
  );
  const remaining =
    activeType === "ads" ? 0 : filtered.length - visibleCount;
  const openIndex = PROJECTS.findIndex((project) => project.id === openId);
  const current = openIndex >= 0 ? PROJECTS[openIndex] : null;
  const previous =
    openIndex >= 0
      ? PROJECTS[(openIndex + PROJECTS.length - 1) % PROJECTS.length]
      : null;
  const next =
    openIndex >= 0 ? PROJECTS[(openIndex + 1) % PROJECTS.length] : null;

  function openProject(id) {
    setOpenId(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  }

  function closeDrawer() {
    setOpenId(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  function selectType(type) {
    setActiveType((currentType) => (currentType === type ? "all" : type));
    setVisibleCount(PAGE_SIZE);
    document
      .getElementById("pj")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    const sync = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      setOpenId(PROJECTS.some((project) => project.id === id) ? id : null);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = openId ? "hidden" : "";
    if (openId && drawerRef.current) drawerRef.current.scrollTop = 0;
    return () => {
      document.body.style.overflow = "";
    };
  }, [openId]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={tw.page}>
      <div className={tw.w}>
        <section className={tw.hero}>
          <div className="max-[700px]:contents">
            <div className={tw.eye}>Selected work / Global projects</div>
            <h1 className={tw.title}>
              <span className="block overflow-hidden pb-[.08em]">
                <b className="block whitespace-nowrap">
                  Portfolio
                </b>
              </span>
              <span className="block overflow-hidden pb-[.08em]">
                <b className="block whitespace-nowrap text-[var(--ds-primary)]">
                  Your Next Big Move
                </b>
              </span>
            </h1>
            <p className={tw.lead}>
              Explore our portfolio of digital experiences crafted with
              strategy, creativity, and performance to help brands grow and
              lead.
            </p>
            <Link className={tw.lnk} href="#pj" scroll={false}>
              Explore All Projects →
            </Link>
            <div className={tw.strip}>
              <div className="flex-1 border-r border-[var(--ds-border)] px-5 py-4 last:border-0 max-[700px]:min-w-0 max-[700px]:px-2 max-[700px]:py-[9px]">
                <b className="block font-[family-name:var(--font-space-grotesk)] text-[26px] font-bold max-[700px]:text-lg">
                  15+
                </b>
                <small className="text-[var(--ds-muted)] max-[700px]:text-[10px]">
                  Featured Projects
                </small>
              </div>
              <div className="flex-1 border-r border-[var(--ds-border)] px-5 py-4 last:border-0 max-[700px]:min-w-0 max-[700px]:px-2 max-[700px]:py-[9px]">
                <b className="block font-[family-name:var(--font-space-grotesk)] text-[26px] font-bold max-[700px]:text-lg">
                  4
                </b>
                <small className="text-[var(--ds-muted)] max-[700px]:text-[10px]">
                  Core Capabilities
                </small>
              </div>
              <div className="flex-1 px-5 py-4 max-[700px]:min-w-0 max-[700px]:px-2 max-[700px]:py-[9px]">
                <b className="block font-[family-name:var(--font-space-grotesk)] text-[26px] font-bold max-[700px]:text-lg">
                  Global
                </b>
                <small className="text-[var(--ds-muted)] max-[700px]:text-[10px]">
                  Brands &amp; Clients
                </small>
              </div>
            </div>
          </div>
          <div className="relative ml-auto aspect-[1060/498] w-full max-w-[1060px] max-[700px]:order-1 max-[700px]:mx-auto">
            <Image
              src="https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359282/digital-solution/assets/client/portfolio/portfolio-hero.png"
              alt="Portfolio preview of website, app, SEO, and digital marketing work"
              fill
              priority
              sizes="(max-width: 1060px) 100vw, 1060px"
              className="object-contain"
            />
          </div>
        </section>

        <section className={tw.cards} id="svc">
          {SERVICE_TYPES.map((service, index) => (
            <button
              className={`${tw.sv} ${
                activeType === service.type ? tw.svOn : ""
              }`}
              key={service.type}
              type="button"
              aria-pressed={activeType === service.type}
              onClick={() => selectType(service.type)}
            >
              <span className={tw.gn}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="mt-11 font-[family-name:var(--font-space-grotesk)] text-[clamp(24px,2.6vw,32px)] font-extrabold uppercase leading-[1.05] text-[var(--ds-primary)]">
                  {service.title}
                  <span className="block text-[var(--ds-strong)]">
                    {service.title2}
                  </span>
                </h2>
                <p className="my-3 text-sm text-[var(--ds-muted)]">
                  {SERVICE_COPY[service.type]}
                </p>
                <span className={tw.go}>
                  Explore Projects{" "}
                  <i className="inline-block not-italic transition group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </i>
                </span>
              </div>
              <div className={tw.mk}>
                <ServiceMock type={service.type} />
              </div>
            </button>
          ))}
        </section>

        <div className={tw.ct}>
          <span className={tw.ic}>➤</span>
          <h2 className="flex-1 text-[clamp(20px,2.6vw,30px)] font-[family-name:var(--font-space-grotesk)] font-bold">
            Have a project in mind?{" "}
            <span className={tw.accent}>
              Let&rsquo;s build something that works.
            </span>
          </h2>
          <Link className={tw.btn} href="/contact">
            Start Your Project →
          </Link>
        </div>

        <section className={tw.pj} id="pj">
          <div className={tw.eye}>Browse the portfolio</div>
          <h2 className={tw.pjTitle}>
            {activeType === "all"
              ? "All projects"
              : `${TYL[activeType]} projects`}
          </h2>
          <div className={tw.tabs}>
            {TAB_LABELS.map(([value, label]) => (
              <button
                className={`${tw.chip} ${
                  activeType === value ? tw.chipOn : ""
                }`}
                key={value}
                type="button"
                aria-pressed={activeType === value}
                onClick={() => {
                  setActiveType(value);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {value === "all"
                  ? `${label} (${PROJECTS.length})`
                  : `${label} (${typeCounts[value] || 0})`}
              </button>
            ))}
          </div>
          <div
            className={`${tw.grid} ${
              activeType === "ads" ? tw.adsGrid : ""
            }`}
          >
            {visible.map((project, index) => {
              if (project.type === "ads") {
                return (
                  <div
                    className={`${tw.card} ${tw.adsCard}`}
                    key={project.id}
                    style={{ "--i": index % 12 }}
                  >
                    <span className={tw.adsHeading}>
                      <strong className="font-[family-name:var(--font-space-grotesk)] text-[clamp(14px,1.3vw,18px)] leading-tight">
                        {project.name}
                      </strong>
                      <small className="text-xs text-slate-600">
                        {project.summary}
                      </small>
                    </span>
                    <span className={tw.adsImage}>
                      <Image
                        src={project.image}
                        alt={`${project.name} advertising campaign`}
                        fill
                        sizes="(max-width: 700px) 90vw, (max-width: 1060px) 45vw, 25vw"
                        className={tw.adsImageContent}
                      />
                    </span>
                  </div>
                );
              }

              const cardContent = (
                <>
                  {project.image ? (
                    <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-slate-100">
                      <Image
                        src={project.image}
                        alt={`${project.name} ${project.type === "seo" ? "SEO results" : "website"} preview`}
                        fill
                        sizes="(max-width: 860px) 100vw, (max-width: 1060px) 90vw, 760px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={tw.tile}
                      style={{ background: COL[project.cat] }}
                    >
                      <span className={tw.no}>
                        {project.no} · {TYL[project.type]}
                      </span>
                      <span className={tw.big}>{project.name}</span>
                    </div>
                  )}
                  <div className={tw.meta}>
                    <div>
                      <div className={tw.nm}>{project.name}</div>
                      <div className={tw.tg}>{project.summary}</div>
                    </div>
                  </div>
                </>
              );
              const className = tw.card;
              const style = {
                "--i": index % 12,
                "--c": COL[project.cat],
              };

              return (
                <div
                  className={className}
                  key={project.id}
                  style={style}
                >
                  {cardContent}
                </div>
              );
            })}
          </div>
          {remaining > 0 && (
            <div className={tw.moreBtnWrap}>
              <button
                className={tw.btn}
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Load more projects ({remaining} more)
              </button>
            </div>
          )}
          <PortfolioFeedback />
        </section>
      </div>

      <aside
        className={`${tw.d} ${
          openId && current?.type !== "ads" ? tw.dOpen : ""
        }`}
        ref={drawerRef}
        aria-label="Project details"
        aria-hidden={!openId || current?.type === "ads"}
      >
        {current && current.type !== "ads" && (
          <>
            <button
              className={tw.close}
              type="button"
              aria-label="Close"
              onClick={closeDrawer}
            >
              ✕
            </button>
            <div className={tw.w}>
              <div className={tw.tg} style={{ paddingTop: 36 }}>
                ←{" "}
                <Link className={tw.accent} href="#pj" scroll={false}>
                  All projects
                </Link>{" "}
                / {TYL[current.type]} / {CAT[current.cat]}
              </div>
              <h2 className={tw.dh}>{current.name}</h2>
              <p className={tw.lead} style={{ maxWidth: 720 }}>
                {current.summary}
              </p>
              <div className={tw.m4}>
                <div>
                  <span className={tw.eye}>Client</span>
                  <b>{current.name}</b>
                </div>
                <div>
                  <span className={tw.eye}>Industry</span>
                  <b>{CAT[current.cat]}</b>
                </div>
                <div>
                  <span className={tw.eye}>Service</span>
                  <b>{TYL[current.type]}</b>
                </div>
                <div>
                  <span className={tw.eye}>Year</span>
                  <b>2026</b>
                </div>
              </div>
              <div
                className={tw.dhero}
                style={{ background: COL[current.cat] }}
              >
                <span className={tw.hd} style={{ fontSize: 18 }}>
                  {current.name} · {current.summary}
                </span>
              </div>
              <div className={tw.two}>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-[32px] font-bold">
                  The brief
                </h2>
                <p className="m-0 text-[19px] text-[var(--ds-muted)]">
                  {current.name} came to us to stand out in the{" "}
                  {CAT[current.cat]} space. We shaped a direction that pairs
                  strong storytelling with measurable performance.
                </p>
              </div>
              <div className={tw.two}>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-[32px] font-bold">
                  Our approach
                </h2>
                <div className={tw.three}>
                  <div>
                    <div className={`${tw.hd} ${tw.accent}`}>01</div>
                    <div className={tw.nm}>Strategy</div>
                    <div className={tw.tg}>
                      Research, positioning and the plan behind the work.
                    </div>
                  </div>
                  <div>
                    <div className={`${tw.hd} ${tw.accent}`}>02</div>
                    <div className={tw.nm}>Design</div>
                    <div className={tw.tg}>
                      The visual direction and craft that carried the idea.
                    </div>
                  </div>
                  <div>
                    <div className={`${tw.hd} ${tw.accent}`}>03</div>
                    <div className={tw.nm}>Results</div>
                    <div className={tw.tg}>
                      What the campaign delivered for the brand.
                    </div>
                  </div>
                </div>
              </div>
              <div className={tw.pnRow}>
                <button
                  className="cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit] text-[var(--ds-strong)] hover:text-[var(--ds-primary)]"
                  type="button"
                  onClick={() => openProject(previous.id)}
                >
                  <div className={tw.tg}>← Previous</div>
                  <div className={tw.nm}>{previous.name}</div>
                </button>
                <button
                  className="cursor-pointer border-0 bg-transparent p-0 text-right font-[inherit] text-[var(--ds-strong)] hover:text-[var(--ds-primary)]"
                  type="button"
                  onClick={() => openProject(next.id)}
                >
                  <div className={tw.tg}>Next →</div>
                  <div className={tw.nm}>{next.name}</div>
                </button>
              </div>
            </div>
            <div className={tw.w}>
              <div className={tw.ct}>
                <h2>
                  Want a result like this?{" "}
                  <span className={tw.accent}>Let&rsquo;s build it.</span>
                </h2>
                <Link className={tw.btn} href="/contact">
                  Start Your Project →
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
      {current?.type === "ads" && (
        <div
          className={tw.adsLightbox}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <div
            className={tw.adsDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ads-preview-title"
          >
            <h2 className="sr-only" id="ads-preview-title">
              {current.name} ads preview
            </h2>
            <button
              className={tw.adsClose}
              type="button"
              aria-label="Close preview"
              onClick={closeDrawer}
            >
              <span aria-hidden="true">×</span> Close
            </button>
            <div className={tw.adsPreview}>
              <Image
                src={current.image}
                alt={`${current.name} advertising campaign`}
                fill
                sizes="(max-width: 700px) 90vw, 560px"
                className={tw.adsPreviewImage}
                priority
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
