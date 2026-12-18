import React from "react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ui/ScrollReveal";

import { WARDROBE_DATA } from "@/data/wardrobeData";
import { getPieceRoute } from "@/utils/wardrobeLookup";

const galleryImages = [
    {
        id: 1,
        categorySlug: "suits",
        look: WARDROBE_DATA["suits"]?.looks?.[6],
        title: "The Sartorial Eye",
        desc: "Precision tailoring in motion."
    },
    {
        id: 2,
        categorySlug: "bandhagala-indo-western",
        look: WARDROBE_DATA["bandhagala-indo-western"]?.looks?.[6],
        title: "Modern Heritage",
        desc: "Classic lines, contemporary fabric."
    },
    {
        id: 3,
        categorySlug: "jawahar-jackets",
        look: WARDROBE_DATA["jawahar-jackets"]?.looks?.[0],
        title: "Bespoke Details",
        desc: "Every stitch tells a story."
    },
    {
        id: 4,
        categorySlug: "kurta-sets",
        look: WARDROBE_DATA["kurta-sets"]?.looks?.[4],
        title: "Evening Silhouette",
        desc: "Elegance for the golden hour."
    },
    {
        id: 5,
        categorySlug: "winter-collection",
        look: WARDROBE_DATA["winter-collection"]?.looks?.[1],
        title: "The Artisan Touch",
        desc: "Hand-finished perfection."
    },
    {
        id: 6,
        categorySlug: "accessories",
        look: WARDROBE_DATA["accessories"]?.looks?.[0],
        title: "Quiet Luxury",
        desc: "Subtle mastery of form."
    }
];

export default function HorizontalMediaScroll() {
    return (
        <section className="relative bg-[var(--section-dark-bg)] text-[var(--section-dark-text)] py-20 lg:py-32">
            <ScrollReveal variant="fade-up" className="px-6 sm:px-10 lg:px-14 mb-16 lg:mb-24">
                <span className="font-luxe text-[10px] uppercase tracking-[0.3em] opacity-70 mb-2 block">
                    The Visual Archive
                </span>
                <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase tracking-wider">
                    Editorial <span className="font-italic-serif italic opacity-80">Moments</span>
                </h2>
            </ScrollReveal>
            
            <div className="flex flex-row overflow-x-auto snap-x snap-mandatory gap-8 lg:gap-12 px-6 sm:px-10 lg:px-14 pb-12 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {galleryImages.map((item, index) => (
                    <ScrollReveal 
                        key={item.id} 
                        variant="fade-up" 
                        delay={index * 0.1}
                        className="relative group shrink-0 w-[85vw] sm:w-[60vw] md:w-[45vw] lg:w-[30vw] snap-center"
                    >
                        <Link to={getPieceRoute(item.categorySlug, item.look)} className="block">
                            <div className="w-full aspect-[4/5] overflow-hidden border border-white/10">
                                <img 
                                    src={item.look?.coverImg} 
                                    alt={item.look?.name || item.title} 
                                    className="w-full h-full object-cover object-top transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                                />
                            </div>
                            <div className="mt-6 flex flex-col">
                                <h3 className="font-luxe text-xs uppercase tracking-[0.2em] group-hover:text-[#c9b48b] transition-colors">{item.look?.name || item.title}</h3>
                                <p className="font-italic-serif text-[12px] text-white/60 mt-1">{item.desc}</p>
                            </div>
                        </Link>
                    </ScrollReveal>
                ))}
            </div>
        </section>
    );
}
