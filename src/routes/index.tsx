import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PRODUCTS, type Product } from "@/lib/products";
import { CategoryDrawer } from "@/components/category-drawer";
import {
  Search,
  ShoppingCart,
  MapPin,
  User,
  Heart,
  Menu,
  Clock,
  Truck,
  ShieldCheck,
  Percent,
  Apple,
  Milk,
  Beef,
  Fish,
  Cookie,
  Coffee,
  Carrot,
  Sandwich,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Smartphone,
  Store,
  Headset,
  Zap,
  LayoutGrid,
  PackageSearch,
  RotateCcw,
  HandCoins,
  BadgePercent,
  Eye,
  Flame,
  Sparkles,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import heroImage from "@/assets/hero-groceries.jpg";
import banner1 from "@/assets/slider-1.jpg";
import banner2 from "@/assets/slider-2.jpg";
import banner3 from "@/assets/slider-3.jpg";
import catBev from "@/assets/categories/beverages.png";
import catFruit from "@/assets/categories/c2.jpeg";
import catVeg from "@/assets/categories/c3.jpeg";
import catRice from "@/assets/categories/rice.jpg";
import catDairy from "@/assets/categories/c5.jpeg";
import catBakery from "@/assets/categories/c6.jpg";
import catMeatFish from "@/assets/categories/meatfish.jpeg";
import catVouchers from "@/assets/categories/cat-vouchers.jpg";
import catMens from "@/assets/categories/cat-mens.jpg";
import catWomens from "@/assets/categories/cat-womens.jpg";
import catBeauty from "@/assets/categories/cat-beauty.jpg";
import catKids from "@/assets/categories/cat-kids.jpg";
import catBaby from "@/assets/categories/cat-baby.jpg";
import catAccessories from "@/assets/categories/cat-accessories.jpg";
import catInnerwear from "@/assets/categories/cat-innerwear.jpg";
import catGirls from "@/assets/categories/cat-girls.jpg";
import catPants from "@/assets/categories/cat-pants.jpg";
import bkashLogo from "@/assets/payments/bkash.svg";
import nagadLogo from "@/assets/payments/nagad.svg";

export const Route = createFileRoute("/")({
  component: Home,
});

const categories = [
  { name: "Fresh Fruits", image: catFruit },
  { name: "Vegetables", image: catVeg },
  { name: "Dairy & Eggs", image: catDairy },
  { name: "Meat", image: catMeatFish },
  { name: "Seafood", image: catMeatFish },
  { name: "Bakery", image: catBakery },
  { name: "Snacks", image: catRice },
  { name: "Beverages", image: catBev },
];

const products = PRODUCTS.slice(0, 8);

const brands = [
  { name: "Nestlé", logo: "https://icons.duckduckgo.com/ip3/nestle.com.ico" },
  { name: "Kellogg's", logo: "https://icons.duckduckgo.com/ip3/kelloggs.com.ico" },
  { name: "Coca-Cola", logo: "https://icons.duckduckgo.com/ip3/coca-cola.com.ico" },
  { name: "Pepsi", logo: "https://icons.duckduckgo.com/ip3/pepsi.com.ico" },
  { name: "Heinz", logo: "https://icons.duckduckgo.com/ip3/heinz.com.ico" },
  { name: "Kraft", logo: "https://icons.duckduckgo.com/ip3/kraftheinzcompany.com.ico" },
  { name: "Danone", logo: "https://icons.duckduckgo.com/ip3/danone.com.ico" },
  { name: "Barilla", logo: "https://icons.duckduckgo.com/ip3/barilla.com.ico" },
  { name: "Nescafé", logo: "https://icons.duckduckgo.com/ip3/nescafe.com.ico" },
  { name: "Oreo", logo: "https://icons.duckduckgo.com/ip3/oreo.com.ico" },
  { name: "Lay's", logo: "https://icons.duckduckgo.com/ip3/lays.com.ico" },
  { name: "Ferrero", logo: "https://icons.duckduckgo.com/ip3/ferrero.com.ico" },
];

function useCountdown(hours: number) {
  const initialMs = hours * 3600 * 1000;
  const [left, setLeft] = useState(initialMs);
  useEffect(() => {
    const target = Date.now() + initialMs;
    const i = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(i);
  }, [initialMs]);
  const s = Math.max(0, Math.floor(left / 1000));
  return {
    h: String(Math.floor(s / 3600)).padStart(2, "0"),
    m: String(Math.floor((s % 3600) / 60)).padStart(2, "0"),
    s: String(s % 60).padStart(2, "0"),
  };
}

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <CategoryHighlights />
        <TrustStrip />
        <FlashSale />
        <ProductGrid
          id="best-sellers"
          title="Best Sellers"
          subtitle="Most loved everyday picks by Ecovely shoppers"
          badge="Best"
          icon="best"
          items={PRODUCTS.slice(12, 24)}
        />
        <ProductGrid
          id="new-arrivals"
          title="New Arrivals"
          subtitle="Freshly stocked items added this week"
          badge="New"
          icon="new"
          items={[...PRODUCTS].reverse().slice(0, 12)}
        />
        <Brands />
      </main>
      <Footer />
    </div>
  );
}

const SEARCH_HINTS = [
  "Fresh Fruits & Snacks",
  "Organic Vegetables",
  "Halal Beef & Poultry",
  "Dairy, Milk & Eggs",
  "Artisan Bakery & Coffee",
];

function useTypewriterPlaceholder(words: string[], paused: boolean) {
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (paused) return;
    const current = words[wordIdx % words.length];
    const delay = deleting ? 45 : charIdx === current.length ? 1500 : 85;
    const timer = setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setCharIdx((c) => c + 1);
      } else if (!deleting && charIdx === current.length) {
        setDeleting(true);
      } else if (deleting && charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setDeleting(false);
        setWordIdx((w) => (w + 1) % words.length);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [words, wordIdx, charIdx, deleting, paused]);

  const current = words[wordIdx % words.length];
  return `Search "${current.slice(0, charIdx)}"`;
}

function Header() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const animatedPlaceholder = useTypewriterPlaceholder(SEARCH_HINTS, searchQuery.length > 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/shop", search: { q: searchQuery.trim() } });
  };

  return (
    <>
      <div className="hidden bg-white md:block">
        <div className="mx-auto max-w-7xl px-4 pt-2 pb-1.5">
          <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-[#fff1ee] via-[#fff6f4] to-[#fff1ee] px-5 py-2.5 text-[13px] text-foreground/85">
            <Link
              to="/addresses"
              className="inline-flex items-center gap-2 font-medium transition hover:text-primary"
            >
              <MapPin className="h-4 w-4 text-primary" />
              <span>Add Delivery Address</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <div className="flex items-center divide-x divide-border/70 text-xs font-medium tracking-wide uppercase">
              <span className="inline-flex items-center gap-2 pr-3.5">
                <Smartphone className="h-4 w-4 text-primary" />
                SAVE MORE ON APP
              </span>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-3.5 transition hover:text-primary"
              >
                <Store className="h-4 w-4 text-primary" />
                SELL ON ECOVELY
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-3.5 transition hover:text-primary"
              >
                <Headset className="h-4 w-4 text-primary" />
                CUSTOMER CARE
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 pl-3.5 transition hover:text-primary"
              >
                <Truck className="h-4 w-4 text-primary" />
                TRACK MY ORDER
              </Link>
            </div>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 pt-2 pb-3 lg:gap-6">
          <CategoryDrawer
            trigger={
              <button className="lg:hidden" aria-label="Open categories">
                <Menu className="h-6 w-6" />
              </button>
            }
          />
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] text-white shadow-sm shadow-[#f53d2d]/25">
              <Carrot className="h-5 w-5" />
            </div>
            <span className="bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] bg-clip-text text-2xl font-bold tracking-tight text-transparent">
              Ecovely
            </span>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 lg:block">
            <div className="mx-auto flex h-[52px] max-w-[820px] items-center overflow-hidden rounded-md border border-border bg-[#F7F7F8] transition focus-within:border-[#f53d2d] focus-within:ring-1 focus-within:ring-[#f53d2d]">
              <Search className="ml-4 h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={animatedPlaceholder}
                className="h-full flex-1 bg-transparent px-3 text-[15px] font-medium outline-none placeholder:text-[15px] placeholder:font-semibold placeholder:text-muted-foreground/85"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex h-full w-14 shrink-0 items-center justify-center bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] text-white transition hover:brightness-105"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-5 lg:gap-7">
            <Link
              to="/shop"
              className="hidden flex-col items-center gap-1 text-[13px] font-medium text-foreground/85 transition hover:text-primary md:flex"
            >
              <Heart className="h-[22px] w-[22px]" />
              <span>Wishlist</span>
            </Link>
            <Link
              to="/shop"
              className="relative flex flex-col items-center gap-1 text-[13px] font-medium text-foreground/85 transition hover:text-primary"
            >
              <div className="relative">
                <ShoppingCart className="h-[22px] w-[22px]" />
                <Badge className="absolute -right-2.5 -top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full p-0 text-[10px]">
                  3
                </Badge>
              </div>
              <span className="hidden sm:inline">Cart</span>
            </Link>
            <Link
              to="/profile"
              className="hidden flex-col items-center gap-1 text-[13px] font-medium text-foreground/85 transition hover:text-primary md:flex"
            >
              <User className="h-[22px] w-[22px]" />
              <span>Profile</span>
            </Link>
          </div>
        </div>

        <div className="border-t bg-white px-4 py-2 lg:hidden">
          <form onSubmit={handleSearch} className="flex h-12 items-center overflow-hidden rounded-md border border-border bg-[#F7F7F8]">
            <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={animatedPlaceholder}
              className="h-full flex-1 bg-transparent px-2.5 text-[15px] font-medium outline-none placeholder:text-[15px] placeholder:font-semibold placeholder:text-muted-foreground/85"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-full w-11 shrink-0 items-center justify-center bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      </header>

      <nav className="hidden border-b border-border/60 bg-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 text-sm">
          <div className="flex items-center gap-5 xl:gap-6">
            <CategoryDrawer
              trigger={
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-[#f53d2d]/25 transition hover:brightness-105"
                >
                  <LayoutGrid className="h-4 w-4 text-white" />
                  <span>All Categories</span>
                  <ChevronDown className="h-4 w-4 text-white/85" />
                </button>
              }
            />
            <a
              href="#new-arrivals"
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              New Arrivals
            </a>
            <a
              href="#best-sellers"
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              Best Sellers
            </a>
            <Link
              to="/shop"
              search={{ sort: "popular" }}
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              Trending Now
            </Link>
            <a
              href="#flash-sale"
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              Special Offers
            </a>
            <Link
              to="/shop"
              search={{ sort: "rating" }}
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              Top Rated
            </Link>
            <Link
              to="/shop"
              className="whitespace-nowrap font-medium text-foreground/85 transition hover:text-primary"
            >
              Recommended
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <a
              href="#flash-sale"
              className="inline-flex items-center gap-1.5 font-semibold text-[#f53d2d] transition hover:opacity-80"
            >
              <Zap className="h-4 w-4 fill-[#f53d2d] text-[#f53d2d]" />
              Flash Deals
            </a>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3.5 py-1.5 text-sm font-medium text-foreground shadow-2xs transition hover:border-[#f53d2d]/40 hover:bg-[#fff6f4]"
            >
              <PackageSearch className="h-4 w-4 text-[#f53d2d]" />
              <span>Track order</span>
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}

const HERO_SLIDES = [
  {
    src: banner1,
    tab: "FRESH PRODUCE",
    badge: "FARM TO KITCHEN",
    title: "Fresh stock for every season",
    subtitle: "Crisp fruits, organic vegetables, and daily harvests sourced from trusted growers.",
    primaryLabel: "Shop produce",
    primaryCategory: "Fresh Fruits",
    secondaryLabel: "Vegetables",
    secondaryCategory: "Vegetables",
  },
  {
    src: banner2,
    tab: "HALAL MEATS & DAIRY",
    badge: "100% CERTIFIED HALAL",
    title: "Premium cuts & daily dairy",
    subtitle: "Chilled halal beef, poultry, seafood, and farm-fresh milk delivered in minutes.",
    primaryLabel: "Shop meats",
    primaryCategory: "Meat",
    secondaryLabel: "Dairy & Eggs",
    secondaryCategory: "Dairy & Eggs",
  },
  {
    src: banner3,
    tab: "PANTRY & SNACKS",
    badge: "WEEKLY ESSENTIALS",
    title: "Stock up your pantry effortlessly",
    subtitle: "Artisan bakery, roasted coffee, snacks, and beverages at everyday great value.",
    primaryLabel: "Shop pantry",
    primaryCategory: "Bakery",
    secondaryLabel: "Beverages",
    secondaryCategory: "Beverages",
  },
];

function Hero() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % HERO_SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4">
      <div className="flex gap-4">
        <aside className="hidden w-64 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-white shadow-2xs lg:flex">
          <div className="divide-y divide-border/40 py-1">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to="/shop"
                search={{ category: cat.name }}
                className="group flex items-center justify-between px-3.5 py-2.5 text-sm text-foreground/85 transition hover:bg-[#fff2ef]/80 hover:text-foreground"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-6 w-6 shrink-0 rounded-md object-cover"
                  />
                  <span className="truncate font-medium">{cat.name}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70 transition group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            ))}
          </div>
          <Link
            to="/shop"
            className="flex items-center justify-between border-t border-[#f53d2d]/10 bg-gradient-to-r from-[#fff1ee] to-[#fff6f4] px-4 py-3 text-sm font-semibold text-[#f53d2d] transition hover:from-[#ffe5df] hover:to-[#ffede9]"
          >
            <span className="inline-flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-[#f53d2d]" />
              All categories
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>

        <div className="relative flex-1 overflow-hidden rounded-2xl bg-muted shadow-sm">
          <div
            className="flex h-full transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${idx * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, i) => (
              <div key={slide.tab} className="min-w-full h-[320px] sm:h-[380px] lg:h-[430px]">
                <img
                  src={slide.src}
                  alt={slide.title}
                  width={1600}
                  height={600}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: Truck, title: "Free delivery", desc: "On orders over $30" },
    { icon: Clock, title: "30-min delivery", desc: "Lightning fast" },
    { icon: ShieldCheck, title: "Fresh guarantee", desc: "Or full refund" },
    { icon: Percent, title: "Daily deals", desc: "Up to 50% off" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-5">
      <div className="grid gap-4 md:grid-cols-4">
        {items.map((f) => (
          <div key={f.title} className="flex items-center gap-4 rounded-2xl border bg-card p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <f.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="font-semibold text-foreground">{f.title}</div>
              <div className="text-sm text-muted-foreground">{f.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const HIGHLIGHT_CATEGORIES = [
  { name: "Vouchers", image: catVouchers },
  { name: "Men's Clothing", image: catMens },
  { name: "Women's Clothing", image: catWomens },
  { name: "Health & Beauty", image: catBeauty },
  { name: "Kids", image: catKids },
  { name: "Mother & Baby", image: catBaby },
  { name: "Fashion Accessories", image: catAccessories },
  { name: "Innerwear", image: catInnerwear },
  { name: "Kids Girls Clothing", image: catGirls },
  { name: "Women's Bottoms", image: catPants },
];

function CategoryHighlights() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-2">
      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-10 lg:gap-3 lg:overflow-visible lg:pb-0">
        {HIGHLIGHT_CATEGORIES.map((c) => (
          <Link
            key={c.name}
            to="/shop"
            search={{ category: c.name }}
            className="group flex w-20 shrink-0 flex-col items-center text-center lg:w-auto"
          >
            <div className="h-20 w-20 overflow-hidden rounded-full border border-border/60 bg-white shadow-xs transition duration-300 group-hover:-translate-y-1 group-hover:border-[#f53d2d]/40 group-hover:shadow-md sm:h-[88px] sm:w-[88px]">
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <span className="mt-2.5 line-clamp-2 text-xs font-medium leading-snug text-foreground/90 transition group-hover:text-[#f53d2d] sm:text-[13px]">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-4">
      <div className="grid grid-cols-1 divide-y divide-[#f53d2d]/15 rounded-xl border border-[#f53d2d]/20 bg-gradient-to-r from-[#fff5f3] via-[#fff9f8] to-[#fff5f3] py-3.5 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="flex items-center justify-center gap-2.5 px-4 py-2 lg:py-0.5">
          <RotateCcw className="h-5 w-5 shrink-0 text-[#f53d2d]" />
          <span className="text-sm font-medium text-foreground">Instant Return</span>
        </div>
        <div className="flex items-center justify-center gap-2.5 px-4 py-2 lg:py-0.5">
          <HandCoins className="h-5 w-5 shrink-0 text-[#f53d2d]" />
          <span className="text-sm font-medium text-foreground">Cash on Delivery</span>
        </div>
        <div className="flex items-center justify-center gap-2.5 px-4 py-2 lg:py-0.5">
          <Truck className="h-5 w-5 shrink-0 text-[#f53d2d]" />
          <span className="text-sm font-medium text-foreground">
            Delivery Within <strong className="font-semibold text-[#f53d2d]">48 hours</strong>
          </span>
        </div>
        <div className="flex items-center justify-center gap-2.5 px-4 py-2 lg:py-0.5">
          <BadgePercent className="h-5 w-5 shrink-0 text-[#f53d2d]" />
          <span className="text-sm font-medium text-foreground">Best Price Deal</span>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const perView = 4;
  const pages = Math.ceil(categories.length / perView);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % pages), 3000);
    return () => clearInterval(t);
  }, [pages]);
  return (
    <section className="mx-auto max-w-7xl px-4 py-5">
      <SectionHeading title="Category" />
      <div className="mt-5 overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {Array.from({ length: pages }).map((_, p) => (
            <div key={p} className="grid min-w-full grid-cols-4 gap-2 sm:gap-4">
              {categories.slice(p * perView, p * perView + perView).map((c) => (
                <Link
                  key={c.name}
                  to="/category/$name"
                  params={{ name: c.name }}
                  className="group flex min-w-0 flex-col items-center rounded-2xl border bg-card p-2 text-center transition hover:-translate-y-1 hover:shadow-[var(--shadow-card)] sm:p-4"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-secondary/40 sm:h-16 sm:w-16">
                    <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <div className="mt-2 w-full truncate text-xs font-medium sm:mt-3 sm:text-sm">{c.name}</div>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCarousel({ items }: { items: Product[] }) {
  return (
    <div className="mt-6 -mx-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex snap-x snap-mandatory gap-2 sm:gap-4">
        {items.map((prod) => (
          <div
            key={prod.id}
            className="w-[calc((100%-1rem)/3)] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)]"
          >
            <ProductCard product={prod} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ShowcaseProductCard({
  prod,
  index,
  badge = "New",
  showFlashMeta = true,
}: {
  prod: Product;
  index: number;
  badge?: string;
  showFlashMeta?: boolean;
}) {
  const discount = prod.old ? Math.round(((prod.old - prod.price) / prod.old) * 100) : 0;
  const soldCount = 10 + index * 3;
  const totalStock = 20 + index * 12;
  const soldPct = Math.min(92, Math.round((soldCount / totalStock) * 100));

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border/80 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#f53d2d]/30 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-[#F7F7F8]">
        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
            -{discount}%
          </span>
        )}
        <button
          type="button"
          aria-label={`Add ${prod.name} to wishlist`}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-foreground/70 shadow-sm transition hover:text-[#f53d2d]"
        >
          <Heart className="h-4 w-4" />
        </button>

        <Link
          to="/products/$productId"
          params={{ productId: prod.id }}
          className="block h-full w-full"
        >
          <img
            src={prod.img}
            alt={prod.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 flex translate-y-2 items-center gap-1.5 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
          <Link
            to="/products/$productId"
            params={{ productId: prod.id }}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-900/90 px-2.5 text-xs font-semibold text-white shadow-sm backdrop-blur-xs transition hover:bg-neutral-900"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </Link>
          <Link
            to="/products/$productId"
            params={{ productId: prod.id }}
            aria-label={`Quick view ${prod.name}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/95 text-neutral-800 shadow-sm transition hover:bg-white hover:text-[#f53d2d]"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <Link
          to="/products/$productId"
          params={{ productId: prod.id }}
          className="line-clamp-2 text-[13px] font-normal leading-snug text-foreground/90 transition hover:text-[#f53d2d]"
        >
          {prod.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[15px] font-bold text-foreground">
            ${prod.price.toFixed(2)}
          </span>
          {prod.old && (
            <span className="text-xs text-muted-foreground line-through">
              ${prod.old.toFixed(2)}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded bg-[#fff0ed] px-1.5 py-0.5 text-[11px] font-semibold text-[#f53d2d]">
              -{discount}%
            </span>
          )}
        </div>

        {showFlashMeta && (
          <>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                {badge}
              </span>
              <span className="font-medium text-muted-foreground">
                {soldCount} sold
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-2 border-t border-border/50 pt-2 text-[11px]">
              <span className="shrink-0 text-muted-foreground">Selling fast</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff7a3d] to-[#f53d2d]"
                  style={{ width: `${soldPct}%` }}
                />
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-[#f53d2d]">
                {soldCount}/{totalStock}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FlashSale() {
  const { h, m, s } = useCountdown(8);
  const perSlide = 6;
  const flashPool = PRODUCTS.slice(0, 18);
  const totalSlides = Math.ceil(flashPool.length / perSlide);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % totalSlides), 4000);
    return () => clearInterval(t);
  }, [paused, totalSlides]);

  const prevSlide = () => setSlideIdx((i) => (i - 1 + totalSlides) % totalSlides);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % totalSlides);

  return (
    <section
      id="flash-sale"
      className="mx-auto max-w-7xl px-4 py-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="rounded-2xl border border-[#f53d2d]/20 bg-gradient-to-br from-[#fff3f0] via-white to-[#fff8f6] p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2.5">
              <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] text-white shadow-sm shadow-[#f53d2d]/30">
                <span className="absolute inset-0 animate-ping rounded-xl bg-[#f53d2d]/35 [animation-duration:2s]" />
                <Zap className="relative h-5 w-5 animate-pulse fill-white [animation-duration:1.4s]" />
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Flash Sale
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-[#f53d2d]/15 bg-white/90 px-3 py-1.5 shadow-2xs">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Ending in
              </span>
              <div className="flex items-center gap-1 tabular-nums">
                <span className="inline-flex min-w-[26px] items-center justify-center rounded-md bg-gradient-to-b from-[#f53d2d] to-[#df2c1c] px-1.5 py-0.5 text-xs font-bold text-white">
                  {h}
                </span>
                <span className="text-xs font-bold text-[#f53d2d]">:</span>
                <span className="inline-flex min-w-[26px] items-center justify-center rounded-md bg-gradient-to-b from-[#f53d2d] to-[#df2c1c] px-1.5 py-0.5 text-xs font-bold text-white">
                  {m}
                </span>
                <span className="text-xs font-bold text-[#f53d2d]">:</span>
                <span className="inline-flex min-w-[26px] items-center justify-center rounded-md bg-gradient-to-b from-[#f53d2d] to-[#df2c1c] px-1.5 py-0.5 text-xs font-bold text-white">
                  {s}
                </span>
              </div>
            </div>
          </div>

          {/* Smart Slide Indicator */}
          <div className="flex items-center gap-2 rounded-full border border-[#f53d2d]/15 bg-white/95 px-2.5 py-1.5 shadow-2xs">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous flash sale slide"
              className="flex h-6 w-6 items-center justify-center rounded-full text-foreground/70 transition hover:bg-[#fff0ed] hover:text-[#f53d2d]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Go to flash sale slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === slideIdx
                      ? "w-6 bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d]"
                      : "w-2 bg-[#f53d2d]/25 hover:bg-[#f53d2d]/50"
                  }`}
                />
              ))}
            </div>

            <span className="px-1 text-[11px] font-semibold tabular-nums text-muted-foreground">
              {String(slideIdx + 1).padStart(2, "0")}/{String(totalSlides).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next flash sale slide"
              className="flex h-6 w-6 items-center justify-center rounded-full text-foreground/70 transition hover:bg-[#fff0ed] hover:text-[#f53d2d]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 overflow-hidden">
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${slideIdx * 100}%)` }}
          >
            {Array.from({ length: totalSlides }).map((_, pageIdx) => {
              const slideItems = flashPool.slice(pageIdx * perSlide, pageIdx * perSlide + perSlide);
              return (
                <div
                  key={pageIdx}
                  className="grid min-w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
                >
                  {slideItems.map((prod, idx) => (
                    <ShowcaseProductCard key={prod.id} prod={prod} index={pageIdx * perSlide + idx} />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductGrid({
  id,
  title,
  subtitle,
  badge = "New",
  icon = "best",
  items = products,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: "best" | "new";
  items?: Product[];
}) {
  const perSlide = 6;
  const totalSlides = Math.max(1, Math.ceil(items.length / perSlide));
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || totalSlides <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % totalSlides), 4500);
    return () => clearInterval(t);
  }, [paused, totalSlides]);

  const IconComp = icon === "best" ? Flame : Sparkles;

  return (
    <section
      id={id}
      className="mx-auto max-w-7xl px-4 py-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="rounded-2xl border border-border/75 bg-white p-4 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fff0ed] to-[#ffe4de] text-[#f53d2d] border border-[#f53d2d]/15">
              <IconComp className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {title}
              </h2>
              {subtitle && <p className="text-xs text-muted-foreground sm:text-sm">{subtitle}</p>}
            </div>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f53d2d]/20 bg-[#fff2ef] px-4 py-1.5 text-sm font-semibold text-[#f53d2d] transition hover:bg-[#ffe4de]"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 overflow-hidden">
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${slideIdx * 100}%)` }}
          >
            {Array.from({ length: totalSlides }).map((_, pageIdx) => {
              const slideItems = items.slice(pageIdx * perSlide, pageIdx * perSlide + perSlide);
              return (
                <div
                  key={pageIdx}
                  className="grid min-w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
                >
                  {slideItems.map((prod, idx) => (
                    <ShowcaseProductCard
                      key={prod.id}
                      prod={prod}
                      index={pageIdx * perSlide + idx}
                      badge={badge}
                      showFlashMeta={false}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product; flash?: boolean }) {
  const discount = product.old ? Math.round(((product.old - product.price) / product.old) * 100) : 0;
  return (
    <div className="group relative flex h-full min-w-0 flex-col overflow-hidden border bg-card transition hover:shadow-[var(--shadow-card)]">
      {discount > 0 && (
        <Badge className="absolute left-2 top-2 z-10 h-5 px-1.5 text-[10px] bg-destructive text-destructive-foreground hover:bg-destructive">
          -{discount}%
        </Badge>
      )}
      <Button size="icon" variant="ghost" className="absolute right-1.5 top-1.5 z-10 h-7 w-7 rounded-full bg-background/80 backdrop-blur">
        <Heart className="h-3.5 w-3.5" />
      </Button>
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        className="block aspect-[4/3] overflow-hidden bg-secondary/40"
      >
        <img src={product.img} alt={product.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-2 sm:p-3">
        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          className="block truncate text-xs font-medium leading-snug hover:text-primary sm:text-sm"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="text-sm font-bold text-foreground sm:text-base">${product.price.toFixed(2)}</span>
          {product.old && (
            <span className="text-[11px] text-muted-foreground line-through">${product.old.toFixed(2)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function PromoBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] p-8 text-white">
          <div className="max-w-xs">
            <div className="text-xs uppercase tracking-widest opacity-80">Weekend Special</div>
            <h3 className="mt-2 text-3xl font-bold leading-tight">Save 30% on fresh produce</h3>
            <Button variant="secondary" className="mt-6 rounded-full">Shop produce</Button>
          </div>
          <div className="absolute -bottom-6 -right-6 text-[10rem] opacity-20">🥦</div>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-accent p-8 text-accent-foreground">
          <div className="max-w-xs">
            <div className="text-xs uppercase tracking-widest opacity-80">Combo Deal</div>
            <h3 className="mt-2 text-3xl font-bold leading-tight">Breakfast bundle from $9.99</h3>
            <Button className="mt-6 rounded-full">Grab combo</Button>
          </div>
          <div className="absolute -bottom-6 -right-6 text-[10rem] opacity-20">🥐</div>
        </div>
      </div>
    </section>
  );
}

function Brands() {
  const perView = 6;
  const pages = Math.ceil(brands.length / perView);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || pages <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % pages), 3500);
    return () => clearInterval(t);
  }, [pages, paused]);

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="rounded-2xl border border-border/75 bg-white p-4 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#f53d2d]/15 bg-gradient-to-br from-[#fff0ed] to-[#ffe4de] text-[#f53d2d]">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Top Brands
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Trusted official brands & quality partners
              </p>
            </div>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f53d2d]/20 bg-[#fff2ef] px-4 py-1.5 text-sm font-semibold text-[#f53d2d] transition hover:bg-[#ffe4de]"
          >
            All Brands <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 overflow-hidden">
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${idx * 100}%)` }}
          >
            {Array.from({ length: pages }).map((_, p) => (
              <div key={p} className="grid min-w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {brands.slice(p * perView, p * perView + perView).map((b) => (
                  <Link
                    key={b.name}
                    to="/shop"
                    search={{ brand: b.name }}
                    className="group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border/80 bg-[#F7F7F8]/60 p-4 text-center transition duration-200 hover:-translate-y-0.5 hover:border-[#f53d2d]/30 hover:bg-white hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border/60 bg-white p-2 shadow-2xs transition group-hover:scale-105">
                      <img
                        src={b.logo}
                        alt={b.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground transition group-hover:text-[#f53d2d]">
                        {b.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">Official Store</div>
                    </div>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ title }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{title}</h2>
    </div>
  );
}

function Footer() {
  const cols = [
    {
      title: "Shop",
      links: [
        { label: "Men's Clothing", to: "/shop" },
        { label: "Women's Clothing", to: "/shop" },
        { label: "Health & Beauty", to: "/shop" },
        { label: "Mother & Baby", to: "/shop" },
        { label: "Kids", to: "/shop" },
        { label: "Fashion Accessories", to: "/shop" },
        { label: "Flash Deals", to: "/#flash-sale" },
      ],
    },
    {
      title: "Customer Care",
      links: [
        { label: "Help Center", to: "/profile" },
        { label: "Delivery Information", to: "/orders" },
        { label: "Returns & Refunds", to: "/orders" },
        { label: "Exchange Policy", to: "/orders" },
        { label: "Cancellation Policy", to: "/orders" },
        { label: "Track Your Order", to: "/orders" },
      ],
    },
    {
      title: "About Ecovely",
      links: [
        { label: "Sell on Ecovely", to: "/shop" },
        { label: "Seller Policy", to: "/" },
        { label: "Product Policy", to: "/" },
        { label: "Pickup & Delivery Policy", to: "/" },
        { label: "Seller Exchange & Return Policy", to: "/" },
        { label: "Terms & Conditions", to: "/" },
        { label: "Privacy Policy", to: "/" },
      ],
    },
  ];

  return (
    <footer className="mt-10 border-t border-border/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-12">
        <div className="grid grid-cols-1 gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Mobile App */}
          <div className="space-y-5 lg:col-span-3">
            <div className="flex items-start gap-3">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] text-white shadow-sm shadow-[#f53d2d]/25">
                <Carrot className="h-7 w-7" />
              </div>
              <div className="leading-tight">
                <span className="text-2xl font-bold tracking-tight text-foreground">Ecovely</span>
                <p className="mt-1 text-xs text-muted-foreground">
                  Bangladesh&apos;s Favorite Online Mall
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-foreground/80">
                  Trusted Everyday Essentials
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-foreground">
                Download <span className="font-semibold text-[#f53d2d]">Ecovely</span> Mobile App
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#"
                  aria-label="Get it on Google Play"
                  className="flex items-center gap-2 rounded-lg bg-neutral-900 px-3 py-1.5 text-white transition hover:bg-neutral-800"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path fill="#EA4335" d="M3.6 2.3c-.4.4-.6 1-.6 1.8v15.8c0 .8.2 1.4.6 1.8l12-11.7-12-7.7z" />
                    <path fill="#FBBC04" d="M17.6 14.2l3.2-1.8c1-.6 1-2.2 0-2.8l-3.2-1.8-3.5 3.2 3.5 3.2z" />
                    <path fill="#4285F4" d="M15.6 10l-12-7.7 12 11.7 3.5-3.2-3.5-.8z" />
                    <path fill="#34A853" d="M3.6 21.7l12-7.7-3.5-3.2-8.5 10.9z" />
                  </svg>
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9px] uppercase text-white/75 leading-none">Get it on</span>
                    <span className="text-xs font-semibold">Google Play</span>
                  </div>
                </a>
                <a
                  href="#"
                  aria-label="Download on the App Store"
                  className="flex items-center gap-2 rounded-lg bg-neutral-900 px-3 py-1.5 text-white transition hover:bg-neutral-800"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.42 2.22-1.11 3.03-.75.87-1.98 1.55-3.18 1.46-.15-1.12.42-2.28 1.1-3.03.77-.86 2.07-1.5 3.19-1.46zM20.5 17.36c-.55 1.27-.81 1.83-1.52 2.95-.99 1.56-2.39 3.5-4.12 3.52-1.54.02-1.94-1-4.03-.99-2.09.01-2.53 1.01-4.07.99-1.73-.02-3.06-1.77-4.05-3.33-2.77-4.36-3.06-9.48-1.35-12.2 1.21-1.93 3.13-3.06 4.93-3.06 1.83 0 2.98 1.01 4.49 1.01 1.47 0 2.36-1.01 4.48-1.01 1.6 0 3.29.87 4.49 2.37-3.95 2.17-3.31 7.82.75 8.75z" />
                  </svg>
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9px] text-white/75 leading-none">Download on the</span>
                    <span className="text-xs font-semibold">App Store</span>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* 3 Link Columns */}
          {cols.map((c) => (
            <div key={c.title} className="space-y-3.5 lg:col-span-2">
              <h4 className="text-sm font-semibold text-foreground">{c.title}</h4>
              <ul className="space-y-2 text-[13px] text-muted-foreground">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="transition-colors hover:text-[#f53d2d]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Follow Us & Need Help */}
          <div className="space-y-4 lg:col-span-3">
            <h4 className="text-sm font-semibold text-foreground">Follow Us</h4>
            <div className="flex items-center gap-2.5">
              <a
                href="#"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-white transition hover:opacity-90"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white transition hover:opacity-90"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF0000] text-white transition hover:opacity-90"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
              <a
                href="#"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white transition hover:opacity-90"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
              </a>
              <a
                href="#"
                aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:opacity-90"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.328.031.531-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.297 1.688 2.109 1.156 1.031 2.141 1.344 2.438 1.5.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.703.813 2 1.047.297.234.484.344.563.531.078.188.078 1.094-.172 1.797z"/></svg>
              </a>
            </div>

            <div className="border-t border-border/60 pt-4">
              <div className="flex items-center gap-3">
                <Headset className="h-7 w-7 shrink-0 text-foreground/75" />
                <div>
                  <div className="text-xs text-muted-foreground">Need help?</div>
                  <a
                    href="tel:+818094223527"
                    className="block text-base font-bold tracking-tight text-foreground transition hover:text-[#f53d2d]"
                  >
                    +81 80-9422-3527
                  </a>
                  <div className="text-xs text-muted-foreground">support@ecovely.com</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pay With Row */}
        <div className="flex flex-wrap items-center gap-3 border-y border-border/70 py-4">
          <span className="border-r border-border pr-4 text-sm font-semibold text-foreground">
            Pay With
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-9 items-center justify-center rounded-lg border border-border/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-2xs">
              <HandCoins className="mr-1.5 h-4 w-4 text-emerald-600" />
              Cash on Delivery
            </span>
            <span className="inline-flex h-9 items-center justify-center rounded-lg border border-border/80 bg-white px-3.5 py-1.5 shadow-2xs">
              <img src={bkashLogo} alt="bKash" className="h-6 w-auto object-contain" />
            </span>
            <span className="inline-flex h-9 items-center justify-center rounded-lg border border-border/80 bg-white px-3.5 py-1.5 shadow-2xs">
              <img src={nagadLogo} alt="Nagad" className="h-6 w-auto object-contain" />
            </span>
            <span className="inline-flex h-9 items-center justify-center rounded-lg border border-border/80 bg-white px-4 py-1.5 text-sm font-extrabold italic tracking-tight text-[#1A1F71] shadow-2xs">
              VISA
            </span>
            <span className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-border/80 bg-white px-3.5 py-1.5 shadow-2xs">
              <span className="h-4 w-4 rounded-full bg-[#EB001B]" />
              <span className="-ml-2 h-4 w-4 rounded-full bg-[#F79E1B]/90" />
            </span>
          </div>
        </div>

        {/* Copyright */}
        <div className="py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Ecovely Limited. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
