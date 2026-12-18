import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useSearchParams, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ScrollReveal, { StaggerReveal, StaggerItem } from "@/components/ui/ScrollReveal";
import Lightbox from "@/components/shared/Lightbox";

import { WARDROBE_DATA } from "@/data/wardrobeData";

export default function WardrobeCategoryDetail() {
    const { categorySlug, subCategorySlug } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const { hash } = useLocation();
    const category = WARDROBE_DATA[categorySlug];
    const [selectedPiece, setSelectedPiece] = useState(null);

    const ITEMS_PER_PAGE = 21; // Multiple of 7 for grid layout
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

    // Reset visible count when navigating between categories
    useEffect(() => {
        setSelectedPiece(null);
        setVisibleCount(ITEMS_PER_PAGE);
    }, [categorySlug, subCategorySlug]);

    // Auto-open & scroll to deep-linked piece (?piece=<id> or #<id>)
    useEffect(() => {
        if (!category) return;
        const targetId = searchParams.get("piece") || (hash ? decodeURIComponent(hash.replace(/^#/, "")) : "");
        if (!targetId) return;

        const targetList = (categorySlug === "accessories" && subCategorySlug)
            ? category.looks.filter(p => p.subcat === subCategorySlug)
            : category.looks;

        const idx = targetList.findIndex(p => p.id === targetId);
        if (idx === -1) return;

        if (idx >= visibleCount) {
            setVisibleCount(Math.ceil((idx + 1) / ITEMS_PER_PAGE) * ITEMS_PER_PAGE);
        }

        const matched = targetList[idx];
        setSelectedPiece({
            ...matched,
            src: matched.coverImg || matched.gallery?.[0] || null
        });

        const timer = setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
        return () => clearTimeout(timer);
    }, [category, categorySlug, subCategorySlug, searchParams, hash]);

    // Lock body scroll when lightbox is open
    useEffect(() => {
        if (selectedPiece) {
            document.body.classList.add("no-scroll");
        } else {
            document.body.classList.remove("no-scroll");
        }
        return () => document.body.classList.remove("no-scroll");
    }, [selectedPiece]);

    // 404 guards
    if (!category) {
        return (
            <div className="relative bg-[var(--bone)] text-[var(--ink)] min-h-[80vh] w-full flex flex-col items-center justify-center p-8">
                <h2 className="font-display text-3xl mb-4">Category Not Found</h2>
                <p className="text-sm text-[var(--muted)] mb-6">The wardrobe selection you are looking for does not exist.</p>
                <Link to="/wardrobe" className="hairline-link">
                    ← Back to Wardrobe
                </Link>
            </div>
        );
    }

    // Context flags
    const isAccessoriesHub = categorySlug === "accessories" && !subCategorySlug;
    const isSubcategoryDetail = categorySlug === "accessories" && subCategorySlug;

    const subcatInfo = isSubcategoryDetail
        ? category.subcategories.find(s => s.id === subCategorySlug)
        : null;

    if (isSubcategoryDetail && !subcatInfo) {
        return (
            <div className="relative bg-[var(--bone)] text-[var(--ink)] min-h-[80vh] w-full flex flex-col items-center justify-center p-8">
                <h2 className="font-display text-3xl mb-4">Subcategory Not Found</h2>
                <p className="text-sm text-[var(--muted)] mb-6">The accessories group you are looking for does not exist.</p>
                <Link to="/wardrobe/accessories" className="hairline-link">
                    ← Back to Accessories
                </Link>
            </div>
        );
    }

    // Displayed items
    const allPieces = isSubcategoryDetail
        ? category.looks.filter(p => p.subcat === subCategorySlug)
        : category.looks;

    const displayedPieces = allPieces.slice(0, visibleCount);
    const hasMore = visibleCount < allPieces.length;
    const remaining = allPieces.length - visibleCount;

    // Get images for the currently selected outfit
    const activeOutfitImages = useMemo(() => {
        if (!selectedPiece) return [];
        const piece = allPieces.find(p => p.id === selectedPiece.id);
        if (!piece) return [];
        const gallery = piece.gallery && piece.gallery.length > 0
            ? piece.gallery
            : (piece.coverImg ? [piece.coverImg] : []);
        return gallery.map(imgSrc => ({
            ...piece,
            src: imgSrc
        }));
    }, [selectedPiece, allPieces]);

    // Lightbox navigation
    const handlePrev = useCallback((e) => {
        if (e) e.stopPropagation();
        if (!selectedPiece || activeOutfitImages.length === 0) return;
        const currentSrc = selectedPiece.src || selectedPiece.coverImg;
        const currentIndex = activeOutfitImages.findIndex(img => img.src === currentSrc);
        if (currentIndex > -1) {
            const prevIndex = (currentIndex - 1 + activeOutfitImages.length) % activeOutfitImages.length;
            setSelectedPiece(activeOutfitImages[prevIndex]);
        }
    }, [selectedPiece, activeOutfitImages]);

    const handleNext = useCallback((e) => {
        if (e) e.stopPropagation();
        if (!selectedPiece || activeOutfitImages.length === 0) return;
        const currentSrc = selectedPiece.src || selectedPiece.coverImg;
        const currentIndex = activeOutfitImages.findIndex(img => img.src === currentSrc);
        if (currentIndex > -1) {
            const nextIndex = (currentIndex + 1) % activeOutfitImages.length;
            setSelectedPiece(activeOutfitImages[nextIndex]);
        }
    }, [selectedPiece, activeOutfitImages]);

    const closeLightbox = useCallback(() => {
        setSelectedPiece(null);
        if (searchParams.has("piece")) {
            const next = new URLSearchParams(searchParams);
            next.delete("piece");
            setSearchParams(next, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    // Title & breadcrumb
    const pageTitle = isSubcategoryDetail ? subcatInfo.name : category.name;
    const pageEdit = isSubcategoryDetail ? "Studio Accessories" : category.edit;
    const pageDesc = isSubcategoryDetail ? subcatInfo.desc : category.description;
    const coverImage = isSubcategoryDetail
        ? subcatInfo.img
        : (allPieces[0]?.coverImg || null);

    // ─────────────── ACCESSORIES HUB ───────────────
    // ─────────────── ACCESSORIES HUB ───────────────
    if (isAccessoriesHub) {
        const subcatDescriptions = {
            "bags": "Bespoke leather travel luggage, portfolios, and daily document cases.",
            "broach": "Intricately detailed gold crests, silver pins, and maison emblems.",
            "brooks-lace-up": "Hand-crafted formal oxfords and derbies built from premium skins.",
            "loafers": "Sophisticated suede slip-ons, tassel loafers, and penny cuts.",
            "monks": "Classic single and double strap burnished leather monk shoes.",
            "ostrich-leather-wallet": "Bespoke ostrich leather billfolds, cardholders, and travel organizers.",
            "sneakers": "Minimalist calfskin, textured suede, and premium sport runners."
        };

        return (
            <div className="relative bg-[var(--bone)] text-[var(--ink)] min-h-screen w-full flex flex-col" data-testid="wardrobe-accessories-hub">
                {/* Hero */}
                <HeroHeader title={category.name} edit={category.edit} description={category.description} image={allPieces[0]?.coverImg || allPieces[0]?.img} />

                <div className="max-w-[1500px] mx-auto w-full px-6 sm:px-10 lg:px-14 py-16 lg:py-24">

                    {/* Breadcrumb */}
                    <Breadcrumb to="/wardrobe" label="Wardrobe" />

                    {/* Subcategories Grid */}
                    <StaggerReveal staggerDelay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-14 sm:gap-x-8">
                        {category.subcategories.map((subcat) => {
                            const subcatLooks = category.looks.filter(l => l.subcat === subcat.id);
                            const count = subcatLooks.length;
                            const img = subcatLooks[0]?.coverImg || "";
                            const desc = subcatDescriptions[subcat.id] || subcat.desc || "Curated accessory essentials.";

                            return (
                                <StaggerItem key={subcat.id} variant="fade-up">
                                    <Link
                                        to={`/wardrobe/accessories/${subcat.id}`}
                                        className="group cursor-pointer flex flex-col w-full"
                                    >
                                        <div className="relative overflow-hidden border border-[var(--hairline)] aspect-[3/4] bg-[var(--bone)] shadow-sm">
                                            {img ? (
                                                <img
                                                    src={img}
                                                    alt={subcat.name}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-[var(--bone-dark)] flex items-center justify-center text-[10px] tracking-[0.2em] uppercase opacity-40">
                                                    No Image
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <span className="bg-[var(--bone)] text-[var(--ink)] text-[9px] uppercase tracking-[0.25em] font-luxe px-5 py-2.5 border border-[var(--hairline)]">
                                                    Explore
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mt-5 flex flex-col w-full">
                                            <div className="flex justify-between items-baseline w-full">
                                                <h3 className="font-luxe text-sm uppercase tracking-[0.15em] text-[var(--ink)] group-hover:text-[var(--bronze)] transition duration-300">
                                                    {subcat.name}
                                                </h3>
                                                <span className="font-display text-[10px] tracking-[0.1em] text-[var(--bronze)] font-semibold uppercase">
                                                    {count} {count === 1 ? 'Item' : 'Items'}
                                                </span>
                                            </div>
                                            <p className="text-[11px] sm:text-xs text-[var(--ink-soft)] leading-relaxed font-light font-body mt-2">
                                                {desc}
                                            </p>
                                        </div>
                                    </Link>
                                </StaggerItem>
                            );
                        })}
                    </StaggerReveal>

                    {/* Bottom CTA */}
                    <BottomCTA />
                </div>
            </div>
        );
    }

    // ─────────────── STANDARD / SUBCATEGORY GRID ───────────────
    return (
        <div className="relative bg-[var(--bone)] text-[var(--ink)] min-h-screen w-full flex flex-col" data-testid="wardrobe-category-page">
            {/* Hero */}
            <HeroHeader
                title={pageTitle}
                edit={pageEdit}
                description={pageDesc}
                image={coverImage}
                count={allPieces.length}
            />

            <div className="max-w-[1500px] mx-auto w-full px-6 sm:px-10 lg:px-14 py-16 lg:py-24">

                {/* Breadcrumb */}
                {isSubcategoryDetail ? (
                    <Breadcrumb to="/wardrobe/accessories" label="Accessories" />
                ) : (
                    <Breadcrumb to="/wardrobe" label="Wardrobe" />
                )}

                {/* Piece count indicator */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--hairline)]">
                    <span className="font-luxe text-[10px] uppercase tracking-[0.25em] text-[var(--muted)]">
                        Showing all {allPieces.length} pieces
                    </span>
                    {hasMore && (
                        <span className="font-italic-serif text-sm text-[var(--bronze)] opacity-70">
                            {remaining} more below
                        </span>
                    )}
                </div>

                {/* ═══ IMAGE GRID — 1 Tile per Shoot (Carousel) ═══ */}
                <StaggerReveal staggerDelay={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
                    {displayedPieces.map((piece, pieceIndex) => {
                        const images = piece.gallery && piece.gallery.length > 0
                            ? piece.gallery
                            : (piece.coverImg ? [piece.coverImg] : []);
                        const originalIndex = category.looks.indexOf(piece);
                        const pieceId = piece.id || `${category.id || categorySlug}-${originalIndex}`;
                        
                        return (
                            <StaggerItem
                                id={pieceId}
                                key={pieceId}
                                variant="fade-up"
                                className="flex flex-col group"
                            >
                                <div className="relative w-full aspect-[3/4] overflow-hidden bg-[var(--bone)] border border-[var(--hairline)] mb-5">
                                    {images.length > 0 ? (
                                        <div className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
                                            {images.map((imgSrc, imgIndex) => (
                                                <div 
                                                    key={imgIndex}
                                                    className="relative flex-shrink-0 w-full h-full snap-center cursor-pointer"
                                                    onClick={() => setSelectedPiece({ ...piece, src: imgSrc })}
                                                >
                                                    <img
                                                        src={imgSrc}
                                                        alt={`${piece.name} - ${imgIndex + 1}`}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover object-top transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => setSelectedPiece({ ...piece, src: null })}
                                            className="w-full h-full bg-[var(--bone)] flex flex-col items-center justify-center text-center p-6 cursor-pointer gap-2"
                                        >
                                            <span className="font-luxe text-[9px] uppercase tracking-[0.3em] text-[var(--bronze)]">
                                                Atelier Archive
                                            </span>
                                            <span className="font-italic-serif text-sm text-[var(--muted)]">
                                                Visual Coming Soon
                                            </span>
                                        </div>
                                    )}

                                    {/* Hover overlay (disabled pointer events so we can click/slide underneath) */}
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500 pointer-events-none" />
                                    
                                    {/* Indicator for multiple images */}
                                    {images.length > 1 && (
                                        <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full pointer-events-none">
                                            <span className="font-luxe text-[9px] uppercase tracking-[0.2em] text-white">
                                                {images.length} Images
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div
                                    onClick={() => setSelectedPiece({ ...piece, src: images[0] || null })}
                                    className="flex justify-between items-baseline gap-4 px-1 cursor-pointer"
                                >
                                    <h3 className="font-luxe text-sm uppercase tracking-[0.16em] text-[var(--ink)] group-hover:text-[var(--bronze)] transition-colors duration-300">
                                        {piece.name}
                                    </h3>
                                    {images.length > 1 ? (
                                        <span className="font-italic-serif text-xs text-[var(--muted)] opacity-80 shrink-0">
                                            Slide →
                                        </span>
                                    ) : (
                                        <span className="font-luxe text-[9px] uppercase tracking-[0.2em] text-[var(--muted)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0">
                                            Details
                                        </span>
                                    )}
                                </div>
                            </StaggerItem>
                        );
                    })}
                </StaggerReveal>

                {/* ═══ LOAD MORE BUTTON ═══ */}
                {hasMore && (
                    <div className="mt-14 sm:mt-20 flex flex-col items-center gap-4">
                        <button
                            onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
                            className="bg-transparent border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bone)] px-12 py-4 text-[10px] tracking-[0.3em] font-luxe uppercase transition-all duration-300"
                        >
                            Show More Pieces
                        </button>
                        <span className="font-italic-serif text-xs text-[var(--muted)]">
                            {remaining} more {remaining === 1 ? "piece" : "pieces"} remaining
                        </span>
                    </div>
                )}

                {/* ═══ ALL LOADED INDICATOR ═══ */}
                {!hasMore && allPieces.length > ITEMS_PER_PAGE && (
                    <div className="mt-14 flex items-center justify-center gap-4">
                        <span className="w-10 h-px bg-[var(--hairline)]" />
                        <span className="font-luxe text-[9px] uppercase tracking-[0.3em] text-[var(--muted)]">
                            All {allPieces.length} pieces shown
                        </span>
                        <span className="w-10 h-px bg-[var(--hairline)]" />
                    </div>
                )}
                {/* Premium Shared Lightbox */}
                <Lightbox 
                    isOpen={!!selectedPiece}
                    onClose={closeLightbox}
                    imageSrc={selectedPiece?.src || selectedPiece?.coverImg}
                    imageAlt={selectedPiece?.name}
                    title={pageTitle}
                    indexInfo={selectedPiece && activeOutfitImages.length > 0 ? `${activeOutfitImages.findIndex(img => img.src === (selectedPiece.src || selectedPiece.coverImg)) + 1} / ${activeOutfitImages.length}` : ""}
                    onNext={activeOutfitImages.length > 1 ? handleNext : undefined}
                    onPrev={activeOutfitImages.length > 1 ? handlePrev : undefined}
                    subtitle={pageEdit}
                    piece={selectedPiece}
                    onSelectImage={(imgSrc) => setSelectedPiece(prev => prev ? ({ ...prev, src: imgSrc }) : null)}
                />

                {/* Bottom CTA */}
                <BottomCTA />
            </div>

        </div>
    );
}


// ═══════════════════════════════════════════════
// SUBCOMPONENTS
// ═══════════════════════════════════════════════

function HeroHeader({ title, edit, description, image, count }) {
    return (
        <section className="relative bg-black text-[var(--bone)] h-[50vh] sm:h-[55vh] w-full flex flex-col overflow-hidden">
            {image && (
                <div className="absolute inset-0">
                    <img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover object-top ken-burns-slow"
                    />
                </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25 z-[1]" />
            <div className="grain z-[2]" />

            <div className="relative z-10 flex flex-col items-center justify-end h-full text-center px-6 pb-12 sm:pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center gap-3"
                >
                    <span className="font-luxe text-[10px] uppercase tracking-[0.4em] text-[var(--champagne)] opacity-80">
                        {edit}
                    </span>
                    <h1 className="h-display text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-none">
                        {title}
                    </h1>
                    {description && (
                        <p className="font-italic-serif text-sm sm:text-base text-[var(--bone)] opacity-50 max-w-md mt-1">
                            {description}
                        </p>
                    )}
                    {count && (
                        <span className="font-luxe text-[9px] uppercase tracking-[0.3em] text-[var(--bone)] opacity-30 mt-2">
                            {count} pieces
                        </span>
                    )}
                </motion.div>
            </div>
        </section>
    );
}

function Breadcrumb({ to, label }) {
    return (
        <div className="mb-10 lg:mb-14">
            <Link to={to} className="font-luxe text-[10px] tracking-[0.25em] uppercase text-[var(--muted)] hover:text-[var(--ink)] transition flex items-center gap-2 group">
                <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
                {label}
            </Link>
        </div>
    );
}

function BottomCTA() {
    return (
        <div className="mt-20 sm:mt-28 lg:mt-36 border-t border-[var(--hairline)] pt-14 text-center max-w-xl mx-auto space-y-5">
            <h3 className="font-display text-xl sm:text-2xl text-[var(--ink)]">
                Tailored for your presence.
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed font-light font-body max-w-md mx-auto">
                Experience our signature fits and consult fabric swatches directly with our tailoring concierges at our GK 1 Flagship Store.
            </p>
            <div className="pt-3">
                <Link
                    to="/appointment"
                    className="bg-[var(--bronze)] text-[var(--bone)] hover:bg-[var(--ink)] px-10 py-4 text-[10px] tracking-[0.3em] font-luxe uppercase transition-all duration-300 inline-block"
                >
                    Request Fitting Appointment
                </Link>
            </div>
        </div>
    );
}
