import { WARDROBE_DATA } from "@/data/wardrobeData";

/**
 * Returns the canonical Wardrobe route that lands directly on the piece
 * and opens its full detail view.
 */
export function getPieceRoute(categorySlug, piece) {
    if (!categorySlug || !piece) return "/wardrobe";
    const pieceId = encodeURIComponent(piece.id || "");
    if (categorySlug === "accessories" && piece.subcat) {
        return `/wardrobe/accessories/${piece.subcat}?piece=${pieceId}`;
    }
    return `/wardrobe/${categorySlug}?piece=${pieceId}`;
}

/**
 * Finds the matching { categorySlug, category, piece } in WARDROBE_DATA
 * for a given image asset URL.
 */
export function findWardrobeMatchByImage(imgSrc) {
    if (!imgSrc) return null;
    for (const [categorySlug, category] of Object.entries(WARDROBE_DATA)) {
        for (const piece of category.looks || []) {
            if (piece.coverImg === imgSrc || (piece.gallery && piece.gallery.includes(imgSrc))) {
                return { categorySlug, category, piece };
            }
        }
    }
    return null;
}

/**
 * Finds a piece by categorySlug and pieceId.
 */
export function getPieceById(categorySlug, pieceId) {
    const category = WARDROBE_DATA[categorySlug];
    if (!category || !pieceId) return null;
    const piece = (category.looks || []).find((l) => l.id === pieceId);
    return piece ? { categorySlug, category, piece } : null;
}
