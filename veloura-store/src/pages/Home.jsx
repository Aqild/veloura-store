import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import Img from '../components/Img'
import HeroCarousel from '../components/HeroCarousel'
import { useProducts } from '../context/ProductsContext'
import { siteImages } from '../data/images'

function Banner({ to, image, title, cta }) {
  return (
    <Link to={to} className="group relative block overflow-hidden bg-stone-100">
      <Img src={image} alt={title} className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6 text-white md:p-8">
        <h3 className="text-xl font-medium">{title}</h3>
        <span className="mt-2 inline-block border-b border-white pb-0.5 text-sm">{cta}</span>
      </div>
    </Link>
  )
}

export default function Home() {
  const { products } = useProducts()
  const featured = products.filter((p) => p.stock > 0).slice(0, 4)
  const others = products.filter((p) => p.category !== 'perfume').slice(0, 8)
  return (
    <>
      {/* Desktop carousel (unchanged) */}
      <div className="hidden md:block">
        <HeroCarousel />
      </div>

      {/* Mobile hero: one photo + centered button */}
      <section className="relative md:hidden">
        <Img
          src={siteImages.heroMobile}
          alt="Tender Chaos collection"
          className="block h-auto w-full"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 pb-10 text-center">
          <p className="text-sm tracking-[0.08em] text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.4)]">
            DAILY ATTENTION
          </p>
          <Link
            to="/shop"
            className="border border-[#1a2a6c] bg-white px-7 py-3 text-[13px] tracking-[0.1em] text-neutral-900"
          >
            SHOP ONLINE NOW
          </Link>
        </div>
      </section>

      <section className="mx-auto mt-4 grid max-w-[1600px] gap-4 px-4 md:grid-cols-2 md:px-8">
        <Banner to="/shop?cat=perfume&gender=men" image={siteImages.menBanner} title="My Pick" cta="Shop men" />
        <Banner to="/shop?cat=accessories" image={siteImages.womenBanner} title="Made for the everyday" cta="Shop accessories" />
      </section>

      <section className="mx-auto mt-24 max-w-[1600px] px-4 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-medium">Featured</h2>
          <Link to="/shop" className="btn-outline !px-5 !py-2.5">View all</Link>
        </div>
        <ProductGrid items={featured} />
      </section>

      <section className="mx-auto mt-24 max-w-[1600px] px-4 md:px-8">
        <Link to="/shop" className="group relative block h-[60vh] min-h-[360px] overflow-hidden bg-stone-100">
          <Img src={siteImages.wideBanner} alt="Veloura collection" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
          <div className="absolute bottom-8 left-6 text-white md:left-10">
            <h3 className="text-2xl font-medium">The full collection</h3>
            <span className="mt-2 inline-block border-b border-white pb-0.5 text-sm">Shop all</span>
          </div>
        </Link>
      </section>

      <section className="mx-auto mt-24 max-w-[1600px] px-4 md:px-8">
        <h2 className="mb-8 text-2xl font-medium">Bags, tees and accessories</h2>
        <ProductGrid items={others} />
      </section>
    </>
  )
}