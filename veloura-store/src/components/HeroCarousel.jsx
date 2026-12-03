import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Img from './Img'
import { siteImages } from '../data/images'

// Change the images, text, and links here
const slides = [
  {
    image: '/images/perfume-hero-1.webp',
    title: 'More than a fragrance, a feeling.',
    button: 'Shop perfume',
    to: '/shop?cat=perfume',
  },
  {
    image: siteImages.heroBags,
    title: 'Carry the Veloura look.',
    button: 'Shop bags',
    to: '/shop?cat=bags',
  },
  {
    image: siteImages.heroTees,
    title: 'Wear it. Live in it.',
    button: 'Shop tees',
    to: '/shop?cat=t-shirts',
  },
]

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)

  const next = () => setCurrent((c) => (c + 1) % slides.length)
  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length)

  // Go to the next slide every 5 seconds (unless the mouse is over the banner)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length)
    }, 5000)
    return () => clearInterval(id)
  }, [paused, current])

  // Swipe support for phones
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (diff < -50) next()
    if (diff > 50) prev()
    touchStartX.current = null
  }

  return (
    <section
      className="relative h-[calc(100svh-4rem)] min-h-[520px] overflow-hidden bg-stone-100"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.title}
          aria-hidden={i !== current}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === current ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <Img
            src={slide.image}
            alt={slide.title}
            loading={i === 0 ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10" />

          <div className="absolute bottom-10 left-4 text-white md:bottom-14 md:left-8">
            <h2 className="text-2xl font-medium md:text-3xl">{slide.title}</h2>
            <Link
              to={slide.to}
              className="mt-4 inline-flex bg-white px-7 py-3 text-sm font-medium text-black transition hover:bg-black hover:text-white"
            >
              {slide.button}
            </Link>
          </div>
        </div>
      ))}

      {/* Arrows (hidden on phones) */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/70 p-2 transition hover:bg-white md:block"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/70 p-2 transition hover:bg-white md:block"
      >
        <ChevronRight size={22} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 right-4 flex gap-2 md:bottom-14 md:right-8">
        {slides.map((slide, i) => (
          <button
            key={slide.title}
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full bg-white transition-all ${
              i === current ? 'w-6' : 'w-2 opacity-50'
            }`}
          />
        ))}
      </div>
    </section>
  )
}