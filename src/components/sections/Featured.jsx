import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ScrollReveal, { StaggerReveal, StaggerItem } from "@/components/ui/ScrollReveal";

import { WARDROBE_DATA } from "@/data/wardrobeData";
import { getPieceRoute } from "@/utils/wardrobeLookup";

const IVORY_PRODUCTS = [
    {
        id: "p1",
        name: "The Artisan Kurta Set",
        desc: "A masterful blend of traditional hand-embroidery and modern tailoring, crafted for the discerning eye.",
        tag: "Couture",
        categorySlug: "kurta-sets",
        look: WARDROBE_DATA["kurta-sets"].looks[0],
        front: WARDROBE_DATA["kurta-sets"].looks[0]?.coverImg,
        back: WARDROBE_DATA["kurta-sets"].looks[0]?.gallery?.[0] || WARDROBE_DATA["kurta-sets"].looks[0]?.coverImg,
    },
    {
        id: "p2",
        name: "Emerald Embroidered Sherwani",
        desc: "Rich, vivid silk elevated by intricate botanical motifs in an exquisite display of craftsmanship.",
        tag: "New",
        categorySlug: "bandhagala-indo-western",
        look: WARDROBE_DATA["bandhagala-indo-western"].looks[8],
        front: WARDROBE_DATA["bandhagala-indo-western"].looks[8]?.coverImg,
        back: WARDROBE_DATA["bandhagala-indo-western"].looks[8]?.gallery?.[0] || WARDROBE_DATA["bandhagala-indo-western"].looks[8]?.coverImg,
    },
    {
        id: "p3",
        name: "Classic Studio Bandhgala",
        desc: "Timeless silhouette meeting bespoke precision, finished with our signature detailing.",
        tag: null,
        categorySlug: "bandhagala-indo-western",
        look: WARDROBE_DATA["bandhagala-indo-western"].looks[1],
        front: WARDROBE_DATA["bandhagala-indo-western"].looks[1]?.coverImg,
        back: WARDROBE_DATA["bandhagala-indo-western"].looks[1]?.gallery?.[0] || WARDROBE_DATA["bandhagala-indo-western"].looks[1]?.coverImg,
    },
];

const COLORED_PRODUCTS = [
    {
        id: "p4",
        name: "The Sartorial Tailored Suit",
        desc: "Sharply cut to perfection, this ensemble balances classic menswear with a modern, confident drape.",
        tag: "New",
        categorySlug: "suits",
        look: WARDROBE_DATA.suits.looks[0],
        front: WARDROBE_DATA.suits.looks[0]?.coverImg,
        back: WARDROBE_DATA.suits.looks[0]?.gallery?.[0] || WARDROBE_DATA.suits.looks[0]?.coverImg,
    },
    {
        id: "p5",
        name: "Midnight Blue Velvet Suit",
        desc: "Luxurious velvet infused with subtle vibrancy, designed for commanding presence at any evening affair.",
        tag: null,
        categorySlug: "bandhagala-indo-western",
        look: WARDROBE_DATA["bandhagala-indo-western"].looks[2],
        front: WARDROBE_DATA["bandhagala-indo-western"].looks[2]?.coverImg,
        back: WARDROBE_DATA["bandhagala-indo-western"].looks[2]?.gallery?.[0] || WARDROBE_DATA["bandhagala-indo-western"].looks[2]?.coverImg,
    },
    {
        id: "p6",
        name: "Heritage Couture Sherwani",
        desc: "Regal elegance redefined through meticulous hand-woven textures and an uncompromising fit.",
        tag: "Couture",
        categorySlug: "bandhagala-indo-western",
        look: WARDROBE_DATA["bandhagala-indo-western"].looks[3],
        front: WARDROBE_DATA["bandhagala-indo-western"].looks[3]?.coverImg,
        back: WARDROBE_DATA["bandhagala-indo-western"].looks[3]?.gallery?.[0] || WARDROBE_DATA["bandhagala-indo-western"].looks[3]?.coverImg,
    },
];

export default function Featured() {

    return (
        <section
            id="featured"
            className="relative bg-[var(--bone)] text-[var(--ink)] py-20 lg:py-32 w-full flex flex-col px-6 sm:px-10 lg:px-14 scroll-mt-28"
            data-testid="featured-section"
        >
            <div className="max-w-[1500px] mx-auto w-full space-y-12 sm:space-y-16">

                {/* Header Row */}
                <ScrollReveal variant="fade-up">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
                        <div>
                            <span className="font-luxe text-[10px] uppercase tracking-[0.35em] text-[var(--bronze)] block mb-3">
                                The Collection
                            </span>
                            <h2 className="h-display text-3xl sm:text-4xl lg:text-5xl uppercase tracking-[0.05em] text-[var(--ink)]">
                                Featured <span className="font-italic-serif italic">pieces.</span>
                            </h2>
                        </div>
                        <p className="font-italic-serif text-base sm:text-lg text-[var(--muted)] max-w-sm">
                            Hand-finished garments from the House of Sunil Mehra — each piece a conversation between tradition and modernity.
                        </p>
                    </div>
                </ScrollReveal>

                {/* Subchapter 1: The Ivory Chapter */}
                <div className="space-y-6">
                    <ScrollReveal variant="fade-up" delay={0.1}>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-8 h-px bg-[var(--bronze)] opacity-40" />
                            <h3 className="font-display text-xl sm:text-2xl text-[var(--ink)]">
                                The Ivory Chapter
                            </h3>
                        </div>
                        <p className="font-italic-serif text-sm text-[var(--muted)] ml-12">
                            Whispers of silk and bone — garments that hold the light.
                        </p>
                    </ScrollReveal>

                    {/* Asymmetric Editorial Grid */}
                    <StaggerReveal staggerDelay={0.15} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-16">
                        {IVORY_PRODUCTS.map((prod, idx) => (
                            <StaggerItem key={prod.id} variant="fade-up">
                                <ProductCard prod={prod} featured={idx === 0} />
                            </StaggerItem>
                        ))}
                    </StaggerReveal>
                </div>

                {/* Ornamental divider between chapters */}
                <div className="flex items-center justify-center gap-0 py-2 max-w-[400px] mx-auto">
                    <div className="flex-1 h-px" style={{ background: "linear-gradient(to right, transparent, var(--hairline))" }} />
                    <div className="w-2 h-2 rotate-45 mx-5 shrink-0 border border-[var(--bronze)]" style={{ opacity: 0.5 }} />
                    <div className="flex-1 h-px" style={{ background: "linear-gradient(to left, transparent, var(--hairline))" }} />
                </div>

                {/* Subchapter 2: The Slate & Indigo Chapters */}
                <div className="space-y-6">
                    <ScrollReveal variant="fade-up" delay={0.1}>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-8 h-px bg-[var(--bronze)] opacity-40" />
                            <h3 className="font-display text-xl sm:text-2xl text-[var(--ink)]">
                                The Slate & Indigo Chapters
                            </h3>
                        </div>
                        <p className="font-italic-serif text-sm text-[var(--muted)] ml-12">
                            Depths of midnight and stone — presence without pronouncement.
                        </p>
                    </ScrollReveal>

                    <StaggerReveal staggerDelay={0.15} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-16">
                        {COLORED_PRODUCTS.map((prod) => (
                            <StaggerItem key={prod.id} variant="fade-up">
                                <ProductCard prod={prod} />
                            </StaggerItem>
                        ))}
                    </StaggerReveal>
                </div>

            </div>
        </section>
    );
}

/** Individual product card linking directly to its piece in the Wardrobe */
function ProductCard({ prod }) {
    const to = getPieceRoute(prod.categorySlug, prod.look);
    const displayTitle = prod.look?.name || prod.name;

    return (
        <Link
            to={to}
            className="block w-full flex flex-col group text-left"
            data-testid={`product-${prod.id}`}
        >
            <div className="relative overflow-hidden border border-[var(--hairline)] aspect-[3/4] bg-[var(--bone)] shadow-sm">
                <img
                    src={prod.front}
                    alt={displayTitle}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-[2.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <img
                    src={prod.back}
                    alt={displayTitle}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                />
                {prod.tag && (
                    <span className="absolute top-5 left-5 z-10 px-3 py-1 bg-[var(--bone)] text-[9px] uppercase tracking-[0.3em] font-luxe text-[var(--ink)]">
                        {prod.tag}
                    </span>
                )}
                {/* Subtle overlay on hover */}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
            <div className="mt-4 flex items-start justify-between gap-4 w-full">
                <h4 className="font-luxe text-xs uppercase tracking-[0.1em] text-[var(--ink)] group-hover:text-[var(--bronze)] transition duration-300">
                    {displayTitle}
                </h4>
                <span className="font-luxe text-[9px] uppercase tracking-[0.2em] text-[var(--bronze)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0">
                    View →
                </span>
            </div>
        </Link>
    );
}
