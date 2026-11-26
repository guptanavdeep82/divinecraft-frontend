"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CatalogProduct, HomeBanner, HomeReview, HomeVideo } from "@/lib/catalog";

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
};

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
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<HomeVideo | null>(null);
  const playing = open?.video ? youtubeId(open.video) : null;

  function move(direction: number) {
    const row = scroller.current;
    const card = row?.querySelector("article");
    if (!row || !card) return;
    row.scrollBy({ left: direction * (card.getBoundingClientRect().width + 8), behavior: "smooth" });
  }

  return (
    <section className="dk-v5-reel">
      <div className="dk-v5-head">
        <div>
          <h2>See the seva</h2>
          <p>Poshak, mukut, zari and the festival sets, up close.</p>
        </div>
      </div>
      <div className="dk-v5-reel-stage">
        <button type="button" className="dk-v5-reel-arrow is-prev" aria-label="Previous" onClick={() => move(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6" /></svg>
        </button>
        <div className="dk-v5-reel-row" ref={scroller}>
          {videos.map((clip) => {
            const file = clip.video && !youtubeId(clip.video) ? clip.video : null;
            const body = (
              <>
                {file ? <video src={file} poster={clip.poster} muted loop playsInline autoPlay /> : <img src={clip.poster} alt="" />}
                <b>{clip.label}</b>
              </>
            );
            return (
              <article key={clip.title}>
                {clip.video ? (
                  <button type="button" aria-label={clip.title} onClick={() => setOpen(clip)}>{body}</button>
                ) : (
                  <Link href={clip.href || "/collections"} aria-label={clip.title}>{body}</Link>
                )}
              </article>
            );
          })}
        </div>
        <button type="button" className="dk-v5-reel-arrow is-next" aria-label="Next" onClick={() => move(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6" /></svg>
        </button>
      </div>
      {open?.video ? (
        <div className="dk-v5-stage" role="dialog" aria-modal="true" aria-label={open.title}>
          <button type="button" onClick={() => setOpen(null)}>Close</button>
          {playing ? (
            <iframe src={`https://www.youtube.com/embed/${playing}?autoplay=1`} title={open.title} allow="autoplay; encrypted-media" allowFullScreen />
          ) : (
            <video src={open.video} poster={open.poster} controls autoPlay />
          )}
        </div>
      ) : null}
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
const NAMES = ["लल्ला", "कान्हा", "गोपाल", "Lalla", "Kanha"];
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

export function HomePage({ home }: { home?: HomeData | null }) {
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
  const videos = home?.videos?.length ? home.videos : home ? [] : FALLBACK_VIDEOS;
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState(0);
  const [name, setName] = useState("लल्ला");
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
            <button key={label} type="button" role="tab" aria-selected={tab === index} className={tab === index ? "is-on" : undefined} onClick={() => setTab(index)}>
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
                  {item.eta ? <em>Arrives by {item.eta}</em> : null}
                  <p><strong>{item.price}</strong><Link href={`/product/${item.slug}`}>Add name</Link></p>
                </div>
              </article>
            ))}
          </div>
          <button type="button" aria-label="Scroll right" onClick={() => rail.current?.scrollBy({ left: 280, behavior: "smooth" })}>›</button>
        </div>
      </section>

      <section className="dk-v5-name">
        <div>
          <h2>Type His name.<br />See it in zari.</h2>
          <label htmlFor="hisname">What do you call your Thakurji? Embroidered free on every poshak.</label>
          <input id="hisname" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Lalla, Kanha, गोपाल" />
          <div>
            {NAMES.map((item) => (
              <button key={item} type="button" onClick={() => setName(item)}>{item}</button>
            ))}
          </div>
          <Link href="/collections">Find a poshak for {name.trim() || "Him"} →</Link>
        </div>
        <div className="dk-v5-name-plate">
          <img src="/images/zari-detail.jpg" alt="Gold zari embroidery" />
          <strong>{name.trim() || "His name"}</strong>
        </div>
      </section>

      <section className="dk-v5-shring">
        <img src="/images/hero-thakur.jpg" alt="Thakurji dressed with mukut and poshak" />
        <div>
          <p>Complete the shringaar</p>
          <h2>Jewellery matched to His poshak</h2>
          <span>Pick a poshak and we suggest the mukut, kundal and mala that go with it, or make one to match.</span>
          <div>
            {["Mor mukut", "Kundal", "Mala & haar", "Bansuri", "Kamarbandh", "Payal & kada"].map((item) => (
              <Link key={item} href="/collections"><b>{item}</b><em>From ₹650</em></Link>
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

    </main>
  );
}
