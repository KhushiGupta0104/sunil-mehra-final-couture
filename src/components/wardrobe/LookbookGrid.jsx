import React from "react";
import { Link } from "react-router-dom";
import ScrollReveal, { StaggerReveal, StaggerItem } from "@/components/ui/ScrollReveal";

import { WARDROBE_DATA } from "@/data/wardrobeData";
import { getPieceRoute } from "@/utils/wardrobeLookup";

const LOOKBOOK_ITEMS = [
    { id: 1, categorySlug: "suits", look: WARDROBE_DATA.suits.looks[1], span: "row-span-2 col-span-1" },
    { id: 2, categorySlug: "kurta-sets", look: WARDROBE_DATA["kurta-sets"].looks[1], span: "row-span-1 col-span-1" },
    { id: 3, categorySlug: "suits", look: WARDROBE_DATA.suits.looks[2], span: "row-span-1 col-span-1" },
    { id: 4, categorySlug: "bandhagala-indo-western", look: WARDROBE_DATA["bandhagala-indo-western"].looks[4], span: "row-span-2 col-span-1" },
    { id: 5, categorySlug: "kurta-sets", look: WARDROBE_DATA["kurta-sets"].looks[5], span: "row-span-1 col-span-1" },
    { id: 6, categorySlug: "suits", look: WARDROBE_DATA.suits.looks[3], span: "row-span-1 col-span-1" },
    { id: 7, categorySlug: "bandhagala-indo-western", look: WARDROBE_DATA["bandhagala-indo-western"].looks[5], span: "row-span-1 col-span-1" },
    { id: 8, categorySlug: "suits", look: WARDROBE_DATA.suits.looks[4], span: "row-span-1 col-span-1" },
    { id: 9, categorySlug: "winter-collection", look: WARDROBE_DATA["winter-collection"].looks[0], span: "row-span-1 col-span-1" },
    { id: 10, categorySlug: "suits", look: WARDROBE_DATA.suits.looks[5], span: "row-span-1 col-span-1" },
];

export default function LookbookGrid() {
    return (
        <section
            id="lookbook-gallery"
            className="w-full bg-[var(--bone)] py-20 lg:py-32 px-6 sm:px-10 lg:px-14 border-t border-[var(--hairline)]"
        >
            <div className="max-w-[1500px] mx-auto w-full space-y-12">
                {/* Section Header */}
                <ScrollReveal variant="fade-up">
                    <div className="text-center md:text-left pb-4 border-b border-[var(--hairline)]">
                        <span className="font-luxe text-[10px] sm:text-[11px] uppercase tracking-[0.35em] text-[var(--bronze)] block mb-2">
                            Maison Lookbook
                        </span>
                        <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.05em] text-[var(--ink)]">
                            The <span className="font-italic-serif italic">Display Gallery.</span>
                        </h2>
                        <p className="font-italic-serif text-sm text-[var(--muted)] mt-2">
                            A curated look at our signature silhouettes, fabric details, and seasonal inspirations.
                        </p>
                    </div>
                </ScrollReveal>

                {/* High Density Masonry Grid */}
                <StaggerReveal staggerDelay={0.08} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[300px] sm:auto-rows-[350px]">
                    {LOOKBOOK_ITEMS.map((item) => {
                        const look = item.look;
                        const to = getPieceRoute(item.categorySlug, look);
                        return (
                            <StaggerItem key={item.id} variant="fade-up" className={`${item.span} group relative overflow-hidden bg-[var(--bone)] border border-[var(--hairline)] shadow-sm`}>
                                <Link to={to} className="block w-full h-full">
                                    <img
                                        src={look?.coverImg}
                                        alt={look?.name}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover object-top transition-transform duration-[2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                                    />
                                    {/* Hover info overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6 pointer-events-none">
                                        <span className="font-luxe text-[8px] uppercase tracking-[0.3em] text-[#c9b48b] mb-1">
                                            {WARDROBE_DATA[item.categorySlug]?.name || "Couture Lookbook"}
                                        </span>
                                        <h4 className="font-display text-white text-base tracking-wide leading-tight">
                                            {look?.name}
                                        </h4>
                                        {look?.details?.length > 0 && (
                                            <p className="font-italic-serif text-xs text-white/80 mt-1 line-clamp-1">
                                                {look.details.slice(0, 3).join(" · ")}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            </StaggerItem>
                        );
                    })}
                </StaggerReveal>
            </div>
        </section>
    );
}
