import { Link } from "react-router-dom";

export default function HeroMobile() {
  return (
    <section className="hero-mobile">
      <img src="/hero-mobile.jpg" alt="Tender Chaos collection" />
      <div className="hero-mobile__content">
        <p className="hero-mobile__title">TENDER CHAOS</p>
        <Link to="/shop" className="hero-mobile__btn">
          ONLINE NOW
        </Link>
      </div>
    </section>
  );
}