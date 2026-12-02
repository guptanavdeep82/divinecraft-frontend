"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaqList } from "@/components/FaqList";
import type { BlogPost, CatalogProduct, HomeBanner, HomeReview, HomeVideo, ShopCategory, ShopFaq } from "@/lib/catalog";

type CircleCat = { name: string; href: string; image: string; badge?: string };

const CIRCLE_IMAGES: Record<string, string> = {
  "nitya-seva": "/images/211bc59b6dde1cddf12b721c44fcf19a.jpg",
  utsav: "/images/99c51cc19ef35e1464d8d2573846f133.jpg",
  heirloom: "/images/00f81a265cffcaef86d2d0fd56a349a7.jpg",
  "jugal-jodi": "/images/jugal-poshaks.jpg",
};

const CIRCLE_POOL = [
  "/images/99c51cc19ef35e1464d8d2573846f133.jpg",
  "/images/keepsake-box.jpg",
  "/images/laddu-gopal-dressed.jpg",
  "/images/099df3db2817e17bf0bce51733883d0c.jpg",
  "/images/4da02c408340cca173272c167cabc92e.jpg",
  "/images/jugal-poshaks.jpg",
  "/images/b5989acf165fdf017276f956966c1925.jpg",
  "/images/diya-marigold.jpg",
];

const FALLBACK_CIRCLES: CircleCat[] = [
  { name: "Nitya Seva", href: "/collections?category=nitya-seva", image: CIRCLE_IMAGES["nitya-seva"] },
  { name: "Utsav", href: "/collections?category=utsav", image: CIRCLE_IMAGES.utsav },
  { name: "Under ₹2,499", href: "/collections?max=2499", image: CIRCLE_POOL[2], badge: "Under ₹2,499" },
  { name: "Heirloom", href: "/collections?category=heirloom", image: CIRCLE_IMAGES.heirloom },
  { name: "Jugal Jodi", href: "/collections?category=jugal-jodi", image: CIRCLE_IMAGES["jugal-jodi"] },
  { name: "Sardi Seva", href: "/collections", image: "/images/00f81a265cffcaef86d2d0fd56a349a7.jpg" },
  { name: "Vivah Panchami", href: "/collections", image: "/images/099df3db2817e17bf0bce51733883d0c.jpg" },
  { name: "Custom Design", href: "/custom", image: "/images/6c8b5180806f0b3f31905b7b0831b0be.jpg" },
];

function buildCircles(categories: ShopCategory[]): CircleCat[] {
  const live = categories.filter((item) => item.slug);
  if (!live.length) return FALLBACK_CIRCLES;

  const fromApi = live.map((item, index) => ({
    name: item.name,
    href: `/collections?category=${encodeURIComponent(item.slug)}`,
    image: CIRCLE_IMAGES[item.slug] || CIRCLE_POOL[index % CIRCLE_POOL.length],
  }));

  const extras: CircleCat[] = [
    { name: "Under ₹2,499", href: "/collections?max=2499", image: CIRCLE_POOL[2], badge: "Under ₹2,499" },
    { name: "Sardi Seva", href: "/collections", image: "/images/00f81a265cffcaef86d2d0fd56a349a7.jpg" },
    { name: "Vivah Panchami", href: "/collections", image: "/images/099df3db2817e17bf0bce51733883d0c.jpg" },
    { name: "Custom Design", href: "/custom", image: "/images/6c8b5180806f0b3f31905b7b0831b0be.jpg" },
    { name: "Gifting", href: "/collections", image: "/images/keepsake-box.jpg" },
  ];

  return [...fromApi, ...extras].slice(0, 8);
}

type RailItem = {
  slug: string;
  name: string;
  tier: string;
  eta: string;
  badge: string;
  badgeColor: string;
  price: string;
  image: string;
};

type HomeData = {
  whatsapp: string;
  banners: HomeBanner[];
  tabs: { name: string; products: CatalogProduct[] }[];
  reviews?: HomeReview[];
  videos?: HomeVideo[];
  blogs?: BlogPost[];
  faqs?: ShopFaq[];
  categories?: ShopCategory[];
};

const FALLBACK_FAQS: ShopFaq[] = [
  { question: "How do I send His size?", answer: "Write the height from the base to the crown, the width across the shoulders, and the waist if the poshak closes at the back. A designer confirms the inches on WhatsApp before a cut." },
  { question: "When do I pay?", answer: "You pay for a ready design at checkout. A custom design is paid only after you approve the sketch." },
  { question: "Can His name be left off?", answer: "Yes. Embroidery is included when you want it, in Devanagari or English. Leaving the name off is a complete order." },
];

const FALLBACK_BLOGS: BlogPost[] = [
  { slug: "a-size-note-before-you-order", title: "A size note before you order", excerpt: "Three numbers are enough for the studio to cut the poshak.", image: "/images/d366a4f2ddf15f4b6365b213c0a74bab.jpg", author: "DivineKraft", published_label: null },
  { slug: "gold-zari-or-silver-zari", title: "Gold zari or silver zari", excerpt: "Match the metal already on Him, then choose the silk.", image: "/images/b5989acf165fdf017276f956966c1925.jpg", author: "DivineKraft", published_label: null },
  { slug: "what-a-shringaar-box-is-for", title: "What a shringaar box is for", excerpt: "The poshak is the garment. The box finishes Him.", image: "/images/4da02c408340cca173272c167cabc92e.jpg", author: "DivineKraft", published_label: null },
];

const FALLBACK_REVIEWS: HomeReview[] = [
  { name: "Meera Sharma", city: "Jaipur", quote: "The peela poshak arrived packed like a seva box. The mukut sits flat, and the zari has not snagged once.", rating: 5 },
  { name: "Radha Agarwal", city: "Vrindavan", quote: "We sent His inches on WhatsApp and the Janmashtami poshak came back to that size, name stitched in Devanagari.", rating: 5 },
  { name: "Ankit Mishra", city: "Lucknow", quote: "Ivory and moti for Vivah Panchami. Quiet work. The stones do not shout over the silk.", rating: 5 },
];

const FALLBACK_VIDEOS: HomeVideo[] = [
  { label: "POSHAK", title: "Mor Mukut Peela", poster: "/images/99c51cc19ef35e1464d8d2573846f133.jpg", video: null, href: "/product/mor-mukut-peela-poshak" },
  { label: "MUKUT", title: "Mayur Rang", poster: "/images/b5989acf165fdf017276f956966c1925.jpg", video: null, href: "/product/mayur-rang" },
  { label: "JODI", title: "Hans Jodi Stone", poster: "/images/d366a4f2ddf15f4b6365b213c0a74bab.jpg", video: null, href: "/product/hans-jodi-stone" },
  { label: "ZARI", title: "Mor Chakra Zardozi", poster: "/images/e05eea7b0a24cbccba1fc7ecd402ba53.jpg", video: null, href: "/product/mor-chakra-zardozi" },
  { label: "SARDI", title: "Shahi Mor Velvet", poster: "/images/00f81a265cffcaef86d2d0fd56a349a7.jpg", video: null, href: "/product/shahi-mor-velvet" },
  { label: "VIVAH", title: "Moti Hans Ivory", poster: "/images/099df3db2817e17bf0bce51733883d0c.jpg", video: null, href: "/product/moti-hans-ivory" },
];

function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/)?.[1] ?? null;
}

function Filmstrip({ videos }: { videos: HomeVideo[] }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    videoRefs.current.forEach((video) => {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;

      const ensurePlay = () => {
        if (video.paused) {
          void video.play().catch(() => {});
        }
      };

      ensurePlay();
      video.addEventListener("loadeddata", ensurePlay);
      video.addEventListener("canplay", ensurePlay);
      video.addEventListener("ended", ensurePlay);

      const onVisible = () => {
        if (document.visibilityState === "visible") ensurePlay();
      };
      document.addEventListener("visibilitychange", onVisible);

      cleanups.push(() => {
        video.removeEventListener("loadeddata", ensurePlay);
        video.removeEventListener("canplay", ensurePlay);
        video.removeEventListener("ended", ensurePlay);
        document.removeEventListener("visibilitychange", onVisible);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [videos]);

  const scrollBy = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector("article");
    const amount = card ? card.getBoundingClientRect().width + 12 : 220;
    row.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="dk-v5-reel">
      <div className="dk-v5-head">
        <div>
          <h2>See the seva</h2>
          <p>Every clip plays together. Tap one to open the poshak.</p>
        </div>
      </div>
      <div className="dk-v5-reel-stage">
        <button type="button" className="dk-v5-reel-arrow is-prev" aria-label="Previous clips" onClick={() => scrollBy(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div className="dk-v5-reel-row" ref={rowRef}>
          {videos.map((clip, index) => {
            const youtube = clip.video ? youtubeId(clip.video) : null;
            return (
              <article key={`${clip.href}-${clip.title}-${index}`}>
                <Link href={clip.href || "/collections"} aria-label={clip.title}>
                  {youtube ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${youtube}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${youtube}&modestbranding=1&rel=0`}
                      title={clip.title}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      loading="eager"
                    />
                  ) : clip.video ? (
                    <video
                      ref={(node) => {
                        videoRefs.current[index] = node;
                      }}
                      src={clip.video}
                      poster={clip.poster || undefined}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="auto"
                    />
                  ) : (
                    <img src={clip.poster} alt="" />
                  )}
                  <b>{clip.label}</b>
                </Link>
              </article>
            );
          })}
        </div>
        <button type="button" className="dk-v5-reel-arrow is-next" aria-label="Next clips" onClick={() => scrollBy(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}

const SLIDES = [
  {
    eyebrow: "Sardi Seva · Nov to Feb",
    title: "Keep Him warm this winter",
    sub: "Velvet poshaks, woollen sets, topi, shawl and razai, hand-embroidered in Vrindavan with His name.",
    cta: "Shop Sardi Seva",
    cta2: "Browse all poshaks",
    note: "Order today, arrives by 29 Nov",
    img: "/images/00f81a265cffcaef86d2d0fd56a349a7.jpg",
    img2: "/images/211bc59b6dde1cddf12b721c44fcf19a.jpg",
    alt: "Shahi Mor Velvet Poshak",
    chipTop: "Winter favourite",
    chip: "Velvet + stones",
    bg: "#5A1220",
  },
  {
    eyebrow: "Vivah Panchami · Mon, 14 Dec",
    title: "Ivory & pearl for the divine wedding",
    sub: "Moti, hans and stone-work poshaks for Ram-Sita vivah utsav, with matching shringaar.",
    cta: "Shop Vivah Panchami",
    cta2: "See festival store",
    note: "Order by 28 Nov for on-time delivery",
    img: "/images/099df3db2817e17bf0bce51733883d0c.jpg",
    img2: "/images/d366a4f2ddf15f4b6365b213c0a74bab.jpg",
    alt: "Moti Hans Ivory Poshak",
    chipTop: "27 days to go",
    chip: "Order by 28 Nov",
    bg: "#8E1F4A",
  },
  {
    eyebrow: "Custom design",
    title: "Your design, in His size",
    sub: "Send a photo of any poshak you love. Our designers plan it with you. Nothing to pay until you approve.",
    cta: "Start a custom design",
    href: "/custom",
    cta2: "How it works",
    note: "Free design consult on WhatsApp",
    img: "/images/6c8b5180806f0b3f31905b7b0831b0be.jpg",
    img2: "/images/dcf20fc07739ccbd76b2a14b3ca33edd.jpg",
    alt: "Rangeela Kamal Resham Poshak",
    chipTop: "Name included",
    chip: "लल्ला",
    bg: "#123F6B",
  },
];

const LISTS = [
  [
    ["99c51cc19ef35e1464d8d2573846f133", "Mor Mukut Peela", "Utsav · Zardozi, stones", "4 Dec", "Bestseller", "#7A1E2C", "₹4,850"],
    ["b5989acf165fdf017276f956966c1925", "Mayur Rang", "Utsav · Zardozi, stones", "4 Dec", "Bestseller", "#7A1E2C", "₹5,400"],
    ["d366a4f2ddf15f4b6365b213c0a74bab", "Hans Jodi Stone", "Heirloom · Stone work", "19 Dec", "Bestseller", "#7A1E2C", "₹12,400"],
    ["934c7631087da1ca07df879df48b1149", "Nritya Mor Peela", "Utsav · Resham, zardozi", "4 Dec", "Bestseller", "#7A1E2C", "₹3,200"],
    ["e05eea7b0a24cbccba1fc7ecd402ba53", "Mor Chakra Zardozi", "Heirloom · Zardozi collar", "19 Dec", "Bestseller", "#7A1E2C", "₹9,700"],
  ],
  [
    ["6c8b5180806f0b3f31905b7b0831b0be", "Rangeela Kamal", "Utsav · Resham", "4 Dec", "New", "#1F5E45", "₹4,200"],
    ["b91ce095858e92b7e07c2cf71b5b8a85", "Kairi Mor Pankh", "Utsav · Sequins, stones", "4 Dec", "New", "#1F5E45", "₹4,850"],
    ["211bc59b6dde1cddf12b721c44fcf19a", "Neelkamal Resham", "Nitya Seva · Resham", "29 Nov", "New", "#1F5E45", "₹2,450"],
    ["4da02c408340cca173272c167cabc92e", "Van Mor Gota", "Utsav · Gota, fringe", "4 Dec", "New", "#1F5E45", "₹7,200"],
  ],
  [
    ["211bc59b6dde1cddf12b721c44fcf19a", "Neelkamal Resham", "Nitya Seva · Resham", "29 Nov", "7–10 days", "#123F6B", "₹2,450"],
    ["99c51cc19ef35e1464d8d2573846f133", "Mor Mukut Peela", "Utsav · Zardozi, stones", "4 Dec", "12–15 days", "#123F6B", "₹4,850"],
    ["b91ce095858e92b7e07c2cf71b5b8a85", "Kairi Mor Pankh", "Utsav · Sequins, stones", "4 Dec", "12–15 days", "#123F6B", "₹4,850"],
  ],
  [
    ["00f81a265cffcaef86d2d0fd56a349a7", "Shahi Mor Velvet", "Heirloom · Velvet, stones", "19 Dec", "Sardi", "#0F4D3A", "₹8,600"],
    ["e05eea7b0a24cbccba1fc7ecd402ba53", "Mor Chakra Zardozi", "Heirloom · Zardozi collar", "19 Dec", "Sardi", "#0F4D3A", "₹9,700"],
    ["4da02c408340cca173272c167cabc92e", "Van Mor Gota", "Utsav · Gota, fringe", "4 Dec", "Sardi", "#0F4D3A", "₹7,200"],
  ],
  [
    ["099df3db2817e17bf0bce51733883d0c", "Moti Hans Ivory", "Heirloom · Moti, stones", "19 Dec", "Vivah Panchami", "#8E1F4A", "₹6,400"],
    ["d366a4f2ddf15f4b6365b213c0a74bab", "Hans Jodi Stone", "Heirloom · Stone work", "19 Dec", "Vivah Panchami", "#8E1F4A", "₹12,400"],
    ["dcf20fc07739ccbd76b2a14b3ca33edd", "Neel Moti Kairi", "Utsav · Moti, sequins", "4 Dec", "Vivah Panchami", "#8E1F4A", "₹6,800"],
  ],
] as const;

function toRail(product: CatalogProduct): RailItem {
  return {
    slug: product.slug,
    name: product.name,
    tier: product.tier ?? "",
    eta: product.eta ?? "",
    badge: product.badge ?? "",
    badgeColor: product.badge_color,
    price: product.price_label,
    image: product.image,
  };
}

const TABS = ["Bestsellers", "New arrivals", "Fastest delivery", "Sardi Seva", "Vivah Panchami picks"];
const COLOURS = [
  ["#F2C81B", "Peela"],
  ["#123F6B", "Peacock blue"],
  ["#C2185B", "Rani pink"],
  ["#F3EEE4", "Ivory"],
  ["#2E8B57", "Tota green"],
  ["#E07B22", "Kesari"],
  ["#2AA9C9", "Firozi"],
  ["#7A1E2C", "Maroon"],
];

export function HomePage({ home, categories = [] }: { home?: HomeData | null; categories?: ShopCategory[] }) {
  const slides = home?.banners?.length ? home.banners : SLIDES;
  const tabNames = home?.tabs?.length ? home.tabs.map((tab) => tab.name) : [...TABS];
  const lists: RailItem[][] = home?.tabs?.length
    ? home.tabs.map((tab) => tab.products.map(toRail))
    : LISTS.map((list) =>
        list.map((item) => ({
          slug: "mor-mukut-peela-poshak",
          name: item[1],
          tier: item[2],
          eta: item[3],
          badge: item[4],
          badgeColor: item[5],
          price: item[6],
          image: `/images/${item[0]}.jpg`,
        })),
      );
  const whatsapp = home?.whatsapp || "918285003300";
  const reviews = home ? home.reviews ?? [] : FALLBACK_REVIEWS;
  const blogs = home?.blogs?.length ? home.blogs : FALLBACK_BLOGS;
  const faqs = home?.faqs?.length ? home.faqs : FALLBACK_FAQS;
  const videos = home?.videos?.length ? home.videos : home ? [] : FALLBACK_VIDEOS;
  const circles = buildCircles(home?.categories?.length ? home.categories : categories);
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const safeSlide = slide % slides.length;
  const current = slides[safeSlide];
  const railItems = lists[tab] ?? lists[0] ?? [];

  return (
    <main className="dk-v5">
      <section className="dk-v5-hero" style={{ background: current.bg }}>
        <div className="dk-v5-hero-copy">
          <span>{current.eyebrow}</span>
          <h1>{current.title}</h1>
          <p>{current.sub}</p>
          <div>
            <Link className="dk-v5-gold" href={current.href ?? "/collections"}>{current.cta}</Link>
            <Link className="dk-v5-line" href="/collections">{current.cta2}</Link>
          </div>
          <em>{current.note}</em>
          <ul className="dk-v5-facts">
            <li><b>Handmade</b><span>In Vrindavan</span></li>
            <li><b>His name</b><span>Embroidered free</span></li>
            <li><b>Made to order</b><span>Stitched to His size</span></li>
          </ul>
          <div className="dk-v5-dots">
            <button type="button" aria-label="Previous slide" onClick={() => setSlide((safeSlide + slides.length - 1) % slides.length)}>‹</button>
            {slides.map((item, index) => (
              <button key={item.title} type="button" aria-label={`Show slide ${index + 1}`} onClick={() => setSlide(index)}>
                <i className={index === safeSlide ? "is-on" : undefined} />
              </button>
            ))}
            <button type="button" aria-label="Next slide" onClick={() => setSlide((safeSlide + 1) % slides.length)}>›</button>
          </div>
        </div>
        <div className="dk-v5-hero-art">
          <span className="dk-v5-chip"><small>{current.chipTop}</small>{current.chip}</span>
          <div className="dk-v5-orb">
            <img src={current.img} alt={current.alt} />
          </div>
          <div className="dk-v5-orb dk-v5-orb-sm">
            <img src={current.img2 || current.img} alt="" />
          </div>
        </div>
      </section>

      <nav className="dk-v5-circles" aria-label="Shop categories">
        {circles.map((item) => (
          <Link key={item.name} href={item.href} className="dk-v5-circle">
            <span className="dk-v5-circle-media">
              <img src={item.image} alt="" />
              {item.badge ? <b>{item.badge}</b> : null}
            </span>
            <em>{item.name}</em>
          </Link>
        ))}
      </nav>

      <section className="dk-v5-deity">
        <div className="dk-v5-head">
          <div>
            <h2>Shop by deity</h2>
            <p>Choose your Thakurji. Every design is stitched to His size, with His name.</p>
          </div>
          <Link href="/collections">All deities →</Link>
        </div>
        <div className="dk-v5-deity-grid">
          <Link href="/collections" className="dk-v5-lead">
            <span>
              <i>Most loved</i>
              <strong>Laddu Gopal</strong>
              <em>Poshaks in sizes 0–6, from daily seva to heavy festival zardozi. His name embroidered free.</em>
            </span>
            <span className="dk-v5-lead-meta">
              <b>8 designs</b>
              <b>Sizes 0–6</b>
              <u>Shop Laddu Gopal →</u>
            </span>
            <img src="/images/laddu-gopal-dressed.jpg" alt="Laddu Gopal in a yellow poshak" />
          </Link>
          <div>
            {[
              ["#8E1F4A", "Radha Krishna", "Jugal sets, matched pair", "/images/jugal-poshaks.jpg"],
              ["#B5541B", "Nitai Gaur", "Gaur-Nitai pair poshaks", "/images/6c8b5180806f0b3f31905b7b0831b0be.jpg"],
              ["#9E1B32", "Mata Rani", "Chunri, lehenga & shringaar", "/images/dcf20fc07739ccbd76b2a14b3ca33edd.jpg"],
              ["#1F5E45", "Ram Darbar", "Ram, Sita, Lakshman & Hanuman", "/images/099df3db2817e17bf0bce51733883d0c.jpg"],
            ].map(([color, title, note, image]) => (
              <Link key={title} href="/collections" style={{ background: color }}>
                <strong>{title}</strong>
                <em>{note}</em>
                <b>Shop →</b>
                <img src={image} alt="" />
              </Link>
            ))}
          </div>
        </div>
        <p className="dk-v5-also">
          <span>Also for:</span>
          {["Banke Bihari ji", "Shrinathji", "Hanuman ji", "Ganesh ji", "Shiv Parivar"].map((item) => (
            <Link key={item} href="/collections">{item}</Link>
          ))}
        </p>
      </section>

      <section className="dk-v5-loved">
        <div className="dk-v5-head">
          <h2>Loved by devotees</h2>
          <Link href="/collections">See all →</Link>
        </div>
        <div className="dk-v5-tabs" role="tablist">
          {tabNames.map((label, index) => (
            <button key={label} type="button" role="tab" aria-selected={tab === index} className={tab === index ? "is-on" : undefined} onClick={() => { setTab(index); if (rail.current) rail.current.scrollLeft = 0; }}>
              {label}
            </button>
          ))}
        </div>
        <div className="dk-v5-rail-wrap">
          <button type="button" aria-label="Scroll left" onClick={() => rail.current?.scrollBy({ left: -280, behavior: "smooth" })}>‹</button>
          <div className="dk-v5-rail" ref={rail}>
            {railItems.map((item) => (
              <article key={item.slug + item.name}>
                <Link href={`/product/${item.slug}`}>
                  <img src={item.image} alt={item.name} />
                  {item.badge ? <i style={{ background: item.badgeColor }}>{item.badge}</i> : null}
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`}>{item.name}</Link>
                  <span>{item.tier}</span>
                  <p><strong>{item.price}</strong></p>
                </div>
              </article>
            ))}
          </div>
          <button type="button" aria-label="Scroll right" onClick={() => rail.current?.scrollBy({ left: 280, behavior: "smooth" })}>›</button>
        </div>
      </section>

      <section className="dk-v5-promise">
        <div className="dk-v5-head">
          <div>
            <h2>Why families order here</h2>
            <p>A small studio in Vrindavan. The poshak is cut after you tell us His inches.</p>
          </div>
        </div>
        <div>
          {[
            ["01", "Measured for Him", "Height, shoulder and waist. Two vigrahas called the same size are rarely the same.", "/images/laddu-gopal-portrait.jpg", "Measuring Laddu Gopal for a custom poshak"],
            ["02", "You approve first", "Nothing is cut until the design and the price are clear on WhatsApp.", "/images/6c8b5180806f0b3f31905b7b0831b0be.jpg", "Design sketch approved before stitching"],
            ["03", "Stitched after payment", "Zardozi, stones and His name, photographed before it leaves the studio.", "/images/karigar-hands.jpg", "Studio hands stitching zardozi"],
            ["04", "Packed as seva", "The poshak, mukut and note travel together, ready for the mandir.", "/images/keepsake-box.jpg", "Poshak packed as a seva box"],
          ].map(([step, title, copy, image, alt]) => (
            <article key={step}>
              <div className="dk-v5-promise-copy">
                <b>{step}</b>
                <strong>{title}</strong>
                <p>{copy}</p>
              </div>
              <figure className="dk-v5-promise-shot">
                <img src={image} alt={alt} />
              </figure>
            </article>
          ))}
        </div>
      </section>

      <section className="dk-v5-shring">
        <img src="/images/hero-thakur.jpg" alt="Thakurji dressed with mukut and poshak" />
        <div>
          <p>Complete the shringaar</p>
          <h2>Jewellery matched to His poshak</h2>
          <span>Pick a poshak and we suggest the mukut, kundal and mala that go with it, or make one to match.</span>
          <div className="dk-jewels">
            {[
              ["#7A1E2C", "Mor mukut", "Crown"],
              ["#123F6B", "Kundal", "Ear"],
              ["#8E1F4A", "Mala & haar", "Mala"],
              ["#1F5E45", "Bansuri", "Flute"],
              ["#B5541B", "Kamarbandh", "Band"],
              ["#8A6416", "Payal & kada", "Anklet"],
            ].map(([color, title]) => (
              <Link key={title} href="/collections">
                <i style={{ background: color }} aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></svg>
                </i>
                <b>{title}</b>
                <em>From ₹650</em>
              </Link>
            ))}
          </div>
          <p className="dk-v5-actions">
            <Link className="dk-btn" href="/collections">Shop shringaar</Link>
            <Link className="dk-btn dk-btn-ghost" href="/custom">Match my poshak</Link>
          </p>
        </div>
      </section>

      <section className="dk-v5-custom">
        <p>Custom design</p>
        <h2>Have a design? We’ll make it.</h2>
        <span>4 simple stages · free consult · pay only after you approve</span>
        <ol>
          {[
            ["#7A1E2C", "Share your idea", "Send a photo, link or voice note", "2 min"],
            ["#123F6B", "Free design call", "We plan colours, motifs & His name", "Within 24 hrs"],
            ["#1F5E45", "Approve & pay", "See the sketch and price. Pay 50% only if you like it", "Within 48 hrs"],
            ["#B5541B", "Handmade for Him", "Stitched in Vrindavan, photos on WhatsApp", "12–30 days"],
          ].map(([color, title, copy, time], index) => (
            <li key={title} style={{ background: color }}>
              <b>{index + 1}</b>
              <strong>{title}</strong>
              <em>{copy}</em>
              <i>{time}</i>
            </li>
          ))}
        </ol>
        <p className="dk-v5-actions">
          <a className="dk-v5-wa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">Start on WhatsApp</a>
          <Link className="dk-btn dk-btn-ghost" href="/custom">Fill the design brief</Link>
        </p>
      </section>

      <section className="dk-v5-colour">
        <h2>Shop by colour</h2>
        <div>
          {COLOURS.map(([color, label]) => (
            <Link key={label} href={`/collections?colour=${encodeURIComponent(label)}`}>
              <i style={{ background: color }} />
              {label}
            </Link>
          ))}
        </div>
      </section>

      {videos.length ? <Filmstrip videos={videos} /> : null}

      <section className="dk-v5-perks">
        {[
          ["Free name", "Embroidery in Devanagari or English, included.", "name"],
          ["Pan-India", "Packed and shipped from Vrindavan.", "ship"],
          ["WhatsApp", "Size confirmed before a single cut.", "chat"],
          ["Festival dates", "Tell us the utsav. The queue can see it.", "date"],
        ].map(([title, copy, icon]) => (
          <article key={title}>
            <i aria-hidden="true">
              {icon === "name" ? (
                <svg viewBox="0 0 24 24"><path d="M4 19l4.2-1.1L19 7.1 16.9 5 6.1 15.8z" /><path d="M13.8 7.2l3 3" /></svg>
              ) : icon === "ship" ? (
                <svg viewBox="0 0 24 24"><path d="M3 16l9 4 9-4" /><path d="M3 12l9 4 9-4" /><path d="M3 8l9-4 9 4-9 4z" /></svg>
              ) : icon === "chat" ? (
                <svg viewBox="0 0 24 24"><path d="M5 6h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
              )}
            </i>
            <strong>{title}</strong>
            <p>{copy}</p>
          </article>
        ))}
      </section>

      <section className="dk-v5-edit">
        <div>
          <p>This week in the studio</p>
          <h2>Peela, ivory and the winter velvet.</h2>
          <span>Three poshaks the bench is stitching now. Each one can take His name.</span>
          <Link className="dk-btn" href="/collections">Shop the edit</Link>
        </div>
        <img src="/images/zari-detail.jpg" alt="Gold zari on silk" />
      </section>

      {reviews.length ? (
        <section className="dk-v5-reviews">
          <div className="dk-v5-head">
            <div>
              <h2>From the mandir</h2>
              <p>Notes from homes that dress Him in DivineKraft.</p>
            </div>
          </div>
          <div>
            {reviews.map((review) => (
              <article key={review.quote}>
                <span>{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span>
                <p>{review.quote}</p>
                <strong>{review.name}</strong>
                {review.city ? <em>{review.city}</em> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {blogs.length ? (
        <section className="dk-v5-journal">
          <div className="dk-v5-head">
            <div>
              <h2>From the journal</h2>
              <p>Notes on size, zari and dressing Him for the utsav.</p>
            </div>
            <Link href="/journal">All stories →</Link>
          </div>
          <div>
            {blogs.slice(0, 3).map((story) => (
              <Link key={story.slug} href={`/journal/${story.slug}`}>
                {story.image ? <img src={story.image} alt="" /> : null}
                <strong>{story.title}</strong>
                <span>{story.excerpt}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {faqs.length ? (
        <section className="dk-v5-home-faq">
          <div className="dk-v5-head">
            <div>
              <h2>Questions before you order</h2>
              <p>Size, payment, festivals and what happens after you pay.</p>
            </div>
            <Link href="/faq">All questions →</Link>
          </div>
          <FaqList faqs={faqs.slice(0, 4)} />
        </section>
      ) : null}

    </main>
  );
}
