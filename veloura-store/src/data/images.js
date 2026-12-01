// =====================================================================
//  SITE PHOTOS (hero, banners). To change one:
//    1. Put the new picture in  public/images/
//    2. Change the file name below (or replace the file, keeping the same name).
//  "public/images/hero.webp" is written as "/images/hero.webp" in code.
//
//  PRODUCT PHOTOS are NOT here: they are stored with each product.
//  Change them in the admin dashboard (Products > Edit > Photos),
//  or replace the files in public/images/products/.
// =====================================================================
export const siteImages = {
  hero: '/images/hero.webp',
  menBanner: '/images/banner-men.webp',
  womenBanner: '/images/banner-women.webp',
  wideBanner: '/images/banner-wide.webp',
}

// Shown automatically when a picture file is missing, so you never see a broken image
export const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
       <rect width="800" height="1000" fill="#e7e5e4"/>
       <text x="400" y="500" font-family="Arial" font-size="36" fill="#a8a29e" text-anchor="middle">Add photo</text>
     </svg>`
  )
