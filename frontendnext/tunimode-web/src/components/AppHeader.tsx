"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/src/context/AuthContext";
import { useSearch, SearchFilters } from "@/src/context/SearchContext";
import { useCart } from "@/src/context/CartContext";
import { MdAdd  } from "react-icons/md";

import SegmentedSearchButton from "./SegmentedSearchButton";
import SegmentedSearchFiltersButton from "./SegmentedSearchFiltersButton";
import QuickFiltersDialog from "@/src/filters/quick/QuickFiltersDialog";
import type { QuickFiltersSelection } from "@/src/filters/quick/domain/quickFilters";
import NewListingModal from "@/src/components/listings/new/NewListingModal";
import Drawer from "@/src/components/Drawer";
import { MdSearch } from "react-icons/md";

import { buildResultsUrl } from "@/src/utils/searchFilters";

import {
  MdHome,
  MdInfo,
  MdDescription,
  MdContactMail,
    MdPerson,
  MdFavorite,
  MdListAlt,
  MdAddBox,
  MdShoppingBag,
  MdShoppingCart,
  MdBarChart,
  MdSettings,
  MdLogout,
} from "react-icons/md";
import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/solid";

/* ================= HAMBURGER ICON ================= */
function HamburgerIcon() {
  return (
    <div className="flex flex-col items-center gap-[3px] text-current">
      <span className="block w-6 h-[2px] bg-current rounded-full" />
      <span className="block w-6 h-[2px] bg-current rounded-full" />
      <span className="block w-6 h-[2px] bg-current rounded-full" />
    </div>
  );
}

/* ================= MEDIA QUERY HOOK ================= */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return true; // SSR safe
    return window.matchMedia("(min-width: 768px)").matches;
  });

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(media.matches);

    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isDesktop;
}


/* ================= APP HEADER ================= */
function AppHeaderContent() {
  const isDesktop = useIsDesktop();
const inputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
const lastUrlQueryRef = useRef(urlQuery);
const iconBtn =
  "w-10 h-10 flex items-center justify-center rounded-md transition";
  const { user, logout } = useAuth();
  const { items: cartItems } = useCart();
  const { setSearch, lastSearch } = useSearch();
const isTypingRef = useRef(false);

  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);

  const [query, setQuery] = useState(
    searchParams.get("q") ?? lastSearch.query ?? ""
  );

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [listingModalOpen, setListingModalOpen] = useState(false);

/* ---------------- URL → QUERY SYNC (SAFE) ---------------- */
useEffect(() => {
  // Only sync when navigation happens (not while typing)
  if (!isTypingRef.current && lastUrlQueryRef.current !== urlQuery) {
    lastUrlQueryRef.current = urlQuery;
    setQuery(urlQuery);
  }
}, [urlQuery]);
useEffect(() => {
  if (document.activeElement !== inputRef.current) {
    inputRef.current?.focus();
  }
}, [query]);

  const canCreateListing = user?.role?.toLowerCase() === "seller";
  const isClient = user?.role?.toLowerCase() === "client";
  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );
  const cartCountLabel = cartCount > 99 ? "99+" : cartCount.toString();

  /* ---------------- FILTER NORMALIZATION ---------------- */
  const normalizeSelection = (): QuickFiltersSelection => ({
    cityId: lastSearch.cityId ?? null,
    minPrice: lastSearch.minPrice ?? null,
    maxPrice: lastSearch.maxPrice ?? null,
    categoryId: lastSearch.categoryId ?? null,
    sizes: lastSearch.sizes ?? [],
    colors: lastSearch.colors ?? [],
    deliveryAvailable: lastSearch.deliveryAvailable ?? null,
  });

  const normalizedSelection = useMemo(normalizeSelection, [lastSearch]);
  const [lastFilters, setLastFilters] =
    useState<QuickFiltersSelection>(normalizedSelection);

  useEffect(() => {
    setLastFilters(normalizedSelection);
  }, [normalizedSelection]);

  /* ---------------- SEARCH ---------------- */
  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const filters: SearchFilters = {
      ...lastSearch,
      query: trimmed,
    };

    setSearch(filters);
    router.push(buildResultsUrl(filters));
  };

  const handleApplyFilters = (selection: QuickFiltersSelection) => {
    const filters: SearchFilters = {
      ...lastSearch,
      query: query.trim(),
      cityId: selection.cityId ?? undefined,
      minPrice: selection.minPrice ?? undefined,
      maxPrice: selection.maxPrice ?? undefined,
      categoryId: selection.categoryId ?? undefined,
      sizes: selection.sizes,
      colors: selection.colors,
      deliveryAvailable: selection.deliveryAvailable ?? undefined,
    };

    setSearch(filters);
    router.push(buildResultsUrl(filters));
  };

  const handleResetFilters = () => {
    const filters: SearchFilters = {
      ...lastSearch,
      query: query.trim(),
    };

    setSearch(filters);
  };

  const drawerLinks = [
    { href: "/", label: "Accueil", Icon: MdHome  },
    { href: "/about", label: "À propos", Icon: MdInfo },
    { href: "/terms", label: "Conditions d'utilisation", Icon: MdDescription },
    { href: "/contact", label: "Contact", Icon: MdContactMail },
  ];

  /* ================= DESKTOP HEADER (ORIGINAL) ================= */
  const DesktopHeader = () => (
<header className="relative z-50 bg-primary text-white shadow-md shadow-[#5A0F1B]/30">
      {/* LEFT BURGER */}
      <button
        onClick={() => setNavDrawerOpen(true)}
        className="absolute left-6 top-1/2 -translate-y-1/2 p-3 hover:opacity-70 transition"
        aria-label="Menu"
      >
        <HamburgerIcon />
      </button>

      {/* RIGHT BURGER */}
      {user && (
        <button
          onClick={() => setUserDrawerOpen(true)}
          className="absolute right-6 top-1/2 -translate-y-1/2 p-3 hover:opacity-70 transition"
          aria-label="Menu utilisateur"
        >
          <HamburgerIcon />
        </button>
      )}

      <div className="max-w-9xl mx-auto px-4 py-2 pl-24 pr-24 flex items-center justify-center gap-3">
        <Link href="/" className="flex items-center">
          <img src="/tunimode_logo.svg" alt="TuniMode" className="h-8 w-auto" />
        </Link>

 <div className="flex items-stretch h-8">
  {/* INPUT + LOUPE */}
<div className="relative flex items-center bg-white rounded-l-sm overflow-hidden h-full focus-within:ring-1 focus-within:ring-[#5A1620]">
  {/* INPUT */}
  <input
    ref={inputRef}
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
    placeholder="Recherche…"
    className="
      h-full
      w-[360px]
      pl-3 pr-14
      text-sm
      text-black
      outline-none
    "
  />

  {/* SEARCH ICON */}
  <button
    type="button"
    onClick={handleSearch}
    className="
      absolute right-0 top-0
      h-full w-10
      flex items-center justify-center
      text-[#5A1620]
      hover:bg-[#FAF6F4]
      transition
      cursor-pointer
    "
    aria-label="Rechercher"
  >
    <MdSearch className="text-lg" />
  </button>
</div>



  {/* FILTRES */}
  <SegmentedSearchFiltersButton
    onOpenFilters={() => setFiltersOpen(true)}
  />
</div>
{user && (
<div className="flex items-center rounded-md  px-3">
  {/* FAVORIS */}
  <Link
    href="/favorites"
    className="
	h-[40px]
	px-4
      flex items-center gap-1.5
      text-md 
	  rounded-md 
      !text-white
	  hover:bg-[#4A121A]
      transition
    "
  >
    <MdFavorite className="text-lg" />
    <span>Favoris</span>
  </Link>

  {/* SEPARATOR */}
  <span className="mx-3 h-4 w-px bg-white" />

  {isClient && (
    <>
      <Link
        href="/cart"
        className="
	  h-[40px]
	  px-4
        relative flex items-center gap-1.5
        text-md
	    rounded-md
        !text-white
	    hover:bg-[#4A121A]
        transition
      "
      >
        <MdShoppingCart className="text-lg" />
        {cartCount > 0 && (
          <span className="absolute -top-2 -right-2 rounded-full bg-[#FFC107] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A121A]">
            {cartCountLabel}
          </span>
        )}
        <span>Panier</span>
      </Link>

      <span className="mx-3 h-4 w-px bg-white" />
    </>
  )}

  {/* COMMANDES */}
  <Link
    href="/orders"
    className="
	h-[40px]
	px-4
      flex items-center gap-1.5
      text-md
      !text-white
	  rounded-md 
	  hover:bg-[#4A121A]
      transition
    "
  >
    <MdShoppingBag className="text-lg" />
    <span>Commandes</span>
  </Link>
</div>
)}



        {canCreateListing && isDesktop && (
          <button
            onClick={() => setListingModalOpen(true)}
            className="ml-2 hidden lg:inline-flex items-center gap-1.5
                       px-3 py-1.5 rounded-md
                       bg-[#FAF6F4] hover:bg-[#4A121A]
                       text-[#4A121A] hover:text-white
					   text-sm font-semibold
                       transition"
          >
            <MdAdd className="text-base" />
            Ajouter un article
          </button>
        )}
      </div>

      {!user && (
<Link
  href="/auth/login"
  className="
    absolute right-16 top-1/2 -translate-y-1/2
    flex items-center gap-1
    text-md
    !text-white
    transition
    hover:!text-white
  "
>
  <ArrowRightOnRectangleIcon className="w-6 h-5" />
  <span>Se connecter</span>
</Link>
      )}
    </header>
  );

  /* ================= MOBILE HEADER ================= */
const MobileHeader = () => (
  <header className="relative z-50 bg-primary text-white">
    {/* ===== ROW 1 : TOP BAR ===== */}
    <div className="flex items-center px-4 py-2">
      {/* LEFT : NAV DRAWER */}
      <button
        onClick={() => setNavDrawerOpen(true)}
        aria-label="Menu"
        className="p-2 hover:opacity-70 transition mr-2"
      >
        <HamburgerIcon />
      </button>

      {/* LOGO */}
      <Link href="/" className="flex items-center">
        <img
          src="/tunimode_logo.svg"
          alt="TuniMode"
          className="h-6 w-auto"
        />
      </Link>

      {/* RIGHT SIDE */}
      <div className="ml-auto flex items-center gap-1">
        {/* CONNECTED USER */}
        {user && (
          <>
            <Link
              href="/favorites"
              className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
            >
              <MdFavorite className="text-xl text-white" />
            </Link>

            {isClient && (
              <Link
                href="/cart"
                className="relative w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
              >
                <MdShoppingCart className="text-xl text-white" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 rounded-full bg-[#FFC107] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A121A]">
                    {cartCountLabel}
                  </span>
                )}
              </Link>
            )}

            <Link
              href="/orders"
              className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
            >
              <MdShoppingBag className="text-xl text-white" />
            </Link>
			
			    {/* ➕ ADD LISTING (CLIENT ONLY) */}
    {canCreateListing  && (
      <button
        onClick={() => setListingModalOpen(true)}
        aria-label="Ajouter un article"
        className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
      >
        <MdAddBox className="text-xl text-white" />
      </button>
    )}

            <button
              onClick={() => setUserDrawerOpen(true)}
              aria-label="Menu utilisateur"
              className="p-2 hover:opacity-70 transition"
            >
              <HamburgerIcon />
            </button>
          </>
        )}

        {/* NOT CONNECTED */}
        {!user && (
          <Link
            href="/auth/login"
            className="flex items-center gap-1 px-2 text-sm font-medium !text-white"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            <span>Se connecter</span>
          </Link>
        )}
      </div>
    </div>

    {/* ===== ROW 2 : SEARCH BAR ===== */}
    <div className="px-4 pb-3">
      <div className="flex items-stretch h-8">
        <div className="relative flex items-center bg-white rounded-l-sm overflow-hidden h-full w-full focus-within:ring-1 focus-within:ring-[#5A1620]">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Recherche…"
            className="h-full w-full pl-3 pr-14 text-sm text-black outline-none"
          />

          <button
            type="button"
            onClick={handleSearch}
            className="absolute right-0 top-0 h-full w-10 flex items-center justify-center text-[#5A1620] hover:bg-[#FAF6F4] transition"
            aria-label="Rechercher"
          >
            <MdSearch className="text-lg" />
          </button>
        </div>

        <SegmentedSearchFiltersButton
          onOpenFilters={() => setFiltersOpen(true)}
        />
      </div>
    </div>
  </header>
);



  return (
    <>
      {isDesktop ? <DesktopHeader /> : <MobileHeader />}

      {/* NAV DRAWER */}
{navDrawerOpen && (
  <Drawer
    open
    onClose={() => setNavDrawerOpen(false)}
    side="left"
    title="Menu"
  >
        <nav className="py-4">
          <ul className="space-y-1">
            {drawerLinks.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setNavDrawerOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
                >
                  <Icon className="text-xl text-current" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
</Drawer>)}

      {/* ================= USER DRAWER ================= */}
{user && (
  <Drawer
    open={userDrawerOpen}
    onClose={() => setUserDrawerOpen(false)}
    side="right"
    title="Mon compte"

  >
    <nav className="py-4">
      <ul className="space-y-1">
 
        <li>
          <Link
href={`/profile/${user.id}`}
            onClick={() => setUserDrawerOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
          >
            <MdPerson className="text-xl" />
            Mon profil
          </Link>
        </li>

        <li>
          <Link
            href="/favorites"
            onClick={() => setUserDrawerOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
          >
            <MdFavorite className="text-xl" />
            Mes favoris
          </Link>
        </li>

        {canCreateListing && (
          <>
            <li>
              <Link
                href="/dashboard/listings"
                onClick={() => setUserDrawerOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
          >
            <MdListAlt className="text-xl" />
            Mes annonces
          </Link>
        </li>

            <li>
              <Link
                href="/dashboard/stats"
                onClick={() => setUserDrawerOpen(false)}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <MdBarChart className="text-xl" />
                Statistiques
              </Link>
            </li>

          </>
        )}

        <li>
          <Link
            href="/orders"
            onClick={() => setUserDrawerOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
          >
            <MdShoppingBag className="text-xl" />
            Mes commandes
          </Link>
        </li>

        <li>
          <Link
            href="/account/settings"
            onClick={() => setUserDrawerOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
          >
            <MdSettings className="text-xl" />
            Paramètres
          </Link>
        </li>

        <li className="border-t mt-2 pt-2">
          <button
            onClick={async () => {
              await logout();
              setUserDrawerOpen(false);
              router.push("/");
            }}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-neutral-100"
          >
            <MdLogout className="text-xl" />
            Se déconnecter
          </button>
        </li>

      </ul>
    </nav>
  </Drawer>
)}



      {/* MODALS */}
      {filtersOpen && (
        <QuickFiltersDialog
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          initialSelection={lastFilters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />
      )}

      <NewListingModal
        open={listingModalOpen}
        onClose={() => setListingModalOpen(false)}
      />
    </>
  );
}

export default function AppHeader() {
  return (
    <Suspense fallback={null}>
      <AppHeaderContent />
    </Suspense>
  );
}
