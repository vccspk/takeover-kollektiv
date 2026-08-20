/**
 * Single source of truth for the collective's public details.
 *
 * Takeover Kollektiv is a rave collective, not a venue — it throws parties at
 * changing locations. `address` is therefore the collective's home base (used
 * for the map and regional SEO), not a club anyone can turn up to. Venue-only
 * facts (opening hours, capacity, reservations) are deliberately absent.
 */
class ClubInfo {
  name = "Takeover Kollektiv";
  /** What the collective is, in one phrase. Reused across metadata. */
  descriptor = "Rave Collective";

  /** Home base — where the crew is from, not a fixed venue. */
  address = {
    street: "Hauptstraße 1",
    city: "Aschaffenburg",
    country: "Deutschland",
    region: "Bayern",
    postalCode: "63739",
    lat: 49.9745,
    lng: 9.1497,
  };
  /**
   * Google Maps link for the home base, built from `address` above. A pasted
   * maps.app.goo.gl short link is frozen to whatever place it was created for,
   * so it survives an address change and keeps sending people to the old spot.
   */
  get mapsUrl() {
    const query = `${this.address.street}, ${this.address.postalCode} ${this.address.city}, ${this.address.country}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  phone = "+49 176 41072912";
  /** Same number without spaces, for tel: links and structured data. */
  get phoneE164() {
    return this.phone.replace(/\s/g, "");
  }
  email = "info@takeover-kollektiv.com";
  website = "https://takeover-kollektiv.com";
  socialMedia = {
    instagram: "https://www.instagram.com/takeover.kollektiv_/",
    tiktok: "https://www.tiktok.com/@takeover.kollektiv",
    /** Group invite, not a profile page — kept out of the SEO `sameAs` lists. */
    whatsapp: "https://chat.whatsapp.com/EMPWHDQxMk2DRucZ0evSYQ",
    linktree: "https://linktr.ee/takeoverkollektiv",
  };
}
export const clubInfo = new ClubInfo();
