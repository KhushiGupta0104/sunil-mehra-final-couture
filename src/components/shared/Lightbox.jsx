import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function Lightbox({ 
    isOpen, 
    onClose, 
    imageSrc, 
    imageAlt, 
    title, 
    subtitle, 
    onNext, 
    onPrev,
    indexInfo,
    piece,
    onSelectImage
}) {
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    const handleTouchStart = (e) => {
        touchStartX.current = e.targetTouches[0].clientX;
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (!touchStartX.current || !touchEndX.current) return;
        const diffX = touchStartX.current - touchEndX.current;
        if (diffX > 50 && onNext) {
            onNext();
        }
        if (diffX < -50 && onPrev) {
            onPrev();
        }
        touchStartX.current = 0;
        touchEndX.current = 0;
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight' && onNext) onNext();
            if (e.key === 'ArrowLeft' && onPrev) onPrev();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, onNext, onPrev]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const hasMetadata = Boolean(
        piece && (
            piece.description ||
            (piece.details && piece.details.length > 0) ||
            piece.bottom ||
            (piece.looksBreakdown && piece.looksBreakdown.length > 0) ||
            piece.modelSize ||
            piece.modelHeight
        )
    );

    const gallery = piece?.gallery && piece.gallery.length > 0
        ? piece.gallery
        : (imageSrc ? [imageSrc] : []);
    const hasMultipleImages = gallery.length > 1;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="fixed inset-0 z-[120] flex flex-col bg-[#0a0a0a]/[0.97] backdrop-blur-2xl text-[#f8f6f0] overflow-y-auto lg:overflow-hidden"
                >
                    {/* Grain overlay */}
                    <div className="fixed inset-0 grain opacity-30 pointer-events-none" />

                    {/* Top Bar */}
                    <div className="relative lg:absolute top-0 left-0 w-full px-6 py-4 md:px-10 md:py-6 flex justify-between items-center z-20 shrink-0">
                        <div className="flex flex-col gap-1">
                            {title && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="font-luxe text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-[#c9b48b]"
                                >
                                    {title}
                                </motion.span>
                            )}
                            {indexInfo && gallery.length > 0 && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.25 }}
                                    className="font-luxe text-[9px] uppercase tracking-[0.2em] text-[#f8f6f0]/70"
                                >
                                    {indexInfo}
                                </motion.span>
                            )}
                        </div>

                        <button
                            onClick={onClose}
                            className="group flex items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-black/40 hover:border-[#c9b48b]/60 hover:bg-white/10 transition-colors duration-300"
                            aria-label="Close lightbox"
                        >
                            <X size={20} strokeWidth={1.25} className="text-[#f8f6f0] group-hover:text-[#c9b48b] transition-colors duration-300" />
                        </button>
                    </div>

                    {hasMetadata ? (
                        /* ═══ EDITORIAL SPLIT-VIEW PRODUCT DETAIL MODAL ═══ */
                        <div className="relative z-10 w-full max-w-[1440px] mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 px-6 md:px-10 pb-10 lg:pt-20 lg:pb-10 lg:h-full lg:overflow-hidden">
                            {/* Left: Image Viewer */}
                            <div className="lg:col-span-7 flex flex-col items-center justify-center relative min-h-[48vh] lg:min-h-0 lg:h-full">
                                <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
                                    {hasMultipleImages && onPrev && (
                                        <button
                                            onClick={onPrev}
                                            className="absolute left-2 md:left-4 z-20 w-10 h-10 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-[#f8f6f0]/80 hover:text-[#c9b48b] hover:border-[#c9b48b]/60 transition-all"
                                            aria-label="Previous image"
                                        >
                                            <ChevronLeft size={22} strokeWidth={1.25} />
                                        </button>
                                    )}

                                    <AnimatePresence mode="wait">
                                        {imageSrc ? (
                                            <motion.div
                                                key={imageSrc}
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.98 }}
                                                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                                                className="w-full h-full flex items-center justify-center"
                                            >
                                                <img
                                                    src={imageSrc}
                                                    alt={imageAlt || piece?.name || "Garment view"}
                                                    className="max-w-full max-h-[60vh] lg:max-h-[72vh] object-contain drop-shadow-2xl select-none"
                                                />
                                            </motion.div>
                                        ) : (
                                            <div className="w-full max-w-md aspect-[3/4] border border-white/15 bg-white/[0.04] flex flex-col items-center justify-center text-center p-8 gap-3">
                                                <span className="font-luxe text-[9px] uppercase tracking-[0.35em] text-[#c9b48b]">
                                                    Sunil Mehra Atelier
                                                </span>
                                                <p className="font-display text-2xl text-[#f8f6f0]">
                                                    Visual Archive Pending
                                                </p>
                                                <p className="font-body text-xs text-[#f8f6f0]/70 max-w-xs leading-relaxed">
                                                    Full garment specifications are available alongside. Contact our flagship concierge to view fabric swatches and studio pieces in person.
                                                </p>
                                            </div>
                                        )}
                                    </AnimatePresence>

                                    {hasMultipleImages && onNext && (
                                        <button
                                            onClick={onNext}
                                            className="absolute right-2 md:right-4 z-20 w-10 h-10 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-[#f8f6f0]/80 hover:text-[#c9b48b] hover:border-[#c9b48b]/60 transition-all"
                                            aria-label="Next image"
                                        >
                                            <ChevronRight size={22} strokeWidth={1.25} />
                                        </button>
                                    )}
                                </div>

                                {/* Thumbnail Strip */}
                                {hasMultipleImages && (
                                    <div className="mt-4 flex items-center gap-2.5 overflow-x-auto max-w-full py-1 px-2">
                                        {gallery.map((thumb, idx) => {
                                            const active = thumb === imageSrc;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => onSelectImage && onSelectImage(thumb)}
                                                    className={`relative w-12 h-16 shrink-0 overflow-hidden border transition-all duration-300 ${
                                                        active
                                                            ? "border-[#c9b48b] opacity-100 scale-105"
                                                            : "border-white/20 opacity-60 hover:opacity-90"
                                                    }`}
                                                >
                                                    <img
                                                        src={thumb}
                                                        alt={`${piece?.name || "Look"} angle ${idx + 1}`}
                                                        className="w-full h-full object-cover object-top"
                                                    />
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Right: Garment Specification Panel */}
                            <div className="lg:col-span-5 flex flex-col justify-center lg:h-full lg:overflow-y-auto lg:pr-2">
                                <div className="border-t lg:border-t-0 lg:border-l border-white/15 pt-6 lg:pt-2 lg:pl-10 space-y-6">
                                    <div>
                                        {subtitle && (
                                            <span className="font-luxe text-[10px] uppercase tracking-[0.35em] text-[#c9b48b] block mb-2">
                                                {subtitle}
                                            </span>
                                        )}
                                        <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl text-[#f8f6f0] leading-tight">
                                            {piece.name}
                                        </h2>
                                    </div>

                                    {piece.description && (
                                        <p className="font-body text-sm text-[#f8f6f0]/85 leading-relaxed font-light">
                                            {piece.description}
                                        </p>
                                    )}

                                    {piece.looksBreakdown && piece.looksBreakdown.length > 0 ? (
                                        <div className="space-y-5 pt-4 border-t border-white/15">
                                            {piece.looksBreakdown.map((sub, idx) => (
                                                <div key={idx} className="space-y-2">
                                                    <h3 className="font-luxe text-[11px] uppercase tracking-[0.2em] text-[#c9b48b]">
                                                        {sub.title}
                                                    </h3>
                                                    {sub.description && (
                                                        <p className="font-body text-xs text-[#f8f6f0]/80 leading-relaxed font-light">
                                                            {sub.description}
                                                        </p>
                                                    )}
                                                    {sub.details && sub.details.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 pt-1">
                                                            {sub.details.map((d, dIdx) => (
                                                                <span
                                                                    key={dIdx}
                                                                    className="px-3 py-1 border border-white/20 text-[10px] font-luxe uppercase tracking-[0.14em] text-[#f8f6f0]/90 bg-white/[0.04]"
                                                                >
                                                                    {d}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        piece.details && piece.details.length > 0 && (
                                            <div className="space-y-3 pt-4 border-t border-white/15">
                                                <span className="font-luxe text-[10px] uppercase tracking-[0.3em] text-[#c9b48b] block">
                                                    Craft &amp; Details
                                                </span>
                                                <div className="flex flex-wrap gap-2">
                                                    {piece.details.map((detail, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-3 py-1.5 border border-white/20 text-[10px] font-luxe uppercase tracking-[0.14em] text-[#f8f6f0]/90 bg-white/[0.04]"
                                                        >
                                                            {detail}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {piece.bottom && (
                                        <div className="text-xs font-body text-[#f8f6f0]/85">
                                            <span className="font-luxe text-[10px] uppercase tracking-[0.25em] text-[#c9b48b] mr-2">
                                                Trousers / Bottom:
                                            </span>
                                            {piece.bottom}
                                        </div>
                                    )}

                                    {(piece.modelSize || piece.modelHeight) && (
                                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/15">
                                            {piece.modelSize && (
                                                <div>
                                                    <span className="font-luxe text-[9px] uppercase tracking-[0.28em] text-[#c9b48b] block mb-1">
                                                        Model Wearing Size
                                                    </span>
                                                    <span className="font-display text-base text-[#f8f6f0]">
                                                        {piece.modelSize}
                                                    </span>
                                                </div>
                                            )}
                                            {piece.modelHeight && (
                                                <div>
                                                    <span className="font-luxe text-[9px] uppercase tracking-[0.28em] text-[#c9b48b] block mb-1">
                                                        Model Height
                                                    </span>
                                                    <span className="font-display text-base text-[#f8f6f0]">
                                                        {piece.modelHeight}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="pt-4">
                                        <Link
                                            to="/appointment"
                                            onClick={onClose}
                                            className="inline-flex items-center justify-center w-full sm:w-auto px-8 py-3.5 bg-[#8b6f47] hover:bg-[#c9b48b] hover:text-[#0a0a0a] text-[#f8f6f0] font-luxe text-[10px] uppercase tracking-[0.3em] transition-all duration-300"
                                        >
                                            Request Private Fitting
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* ═══ CLASSIC CENTERED LIGHTBOX (FEATURED / ACCESSORIES / WINTER) ═══ */
                        <>
                            {onPrev && (
                                <button 
                                    onClick={onPrev}
                                    className="absolute left-0 top-0 w-[15vw] h-full z-10 flex items-center justify-start pl-4 md:pl-10 group cursor-pointer"
                                    aria-label="Previous image"
                                >
                                    <div className="flex items-center justify-center text-[#f8f6f0]/50 group-hover:text-[#c9b48b] transition-all duration-500 transform group-hover:-translate-x-2">
                                        <ChevronLeft size={40} strokeWidth={1} />
                                    </div>
                                </button>
                            )}
                            
                            {onNext && (
                                <button 
                                    onClick={onNext}
                                    className="absolute right-0 top-0 w-[15vw] h-full z-10 flex items-center justify-end pr-4 md:pr-10 group cursor-pointer"
                                    aria-label="Next image"
                                >
                                    <div className="flex items-center justify-center text-[#f8f6f0]/50 group-hover:text-[#c9b48b] transition-all duration-500 transform group-hover:translate-x-2">
                                        <ChevronRight size={40} strokeWidth={1} />
                                    </div>
                                </button>
                            )}

                            <div className="relative w-full h-full flex flex-col items-center justify-center px-4 md:px-24 pt-10 pb-10 z-0 flex-1">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={imageSrc}
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.98 }}
                                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                        className="relative max-w-full flex-shrink flex items-center justify-center"
                                    >
                                        <img
                                            src={imageSrc}
                                            alt={imageAlt || "View image"}
                                            className="max-w-full max-h-[75vh] object-contain drop-shadow-2xl select-none"
                                        />
                                    </motion.div>
                                </AnimatePresence>

                                {(piece?.name || subtitle) && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="mt-8 text-center px-6 pointer-events-none shrink-0 space-y-1"
                                    >
                                        {piece?.name && (
                                            <p className="font-display text-[#f8f6f0] text-lg md:text-xl font-light tracking-wide drop-shadow-md">
                                                {piece.name}
                                            </p>
                                        )}
                                        {subtitle && (
                                            <p className={piece?.name ? "font-luxe text-[10px] uppercase tracking-[0.25em] text-[#c9b48b]" : "font-display text-[#f8f6f0] text-lg md:text-xl font-light tracking-wide drop-shadow-md"}>
                                                {subtitle}
                                            </p>
                                        )}
                                    </motion.div>
                                )}
                            </div>
                        </>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
