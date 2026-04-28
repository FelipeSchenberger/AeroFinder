import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="hero" id="hero">
      <div class="hero-bg">
        <div class="hero-grid"></div>
        <div class="hero-orb orb-1"></div>
        <div class="hero-orb orb-2"></div>
      </div>

      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">AeroFinder</span>
        </h1>
        <p class="hero-subtitle">
          Descubre aeropuertos cerca de tu ubicacion<br>
          Define el radio y encuentra los aeropuertos mas visitados
        </p>
        <button class="hero-cta" id="explore-btn" (click)="scrollToMap()">
          <span>Explorar el mapa</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="2.5"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7"/>
          </svg>
        </button>
      </div>

      <div class="hero-plane" aria-hidden="true">✈</div>
      <div class="hero-stats">
        <div class="stat">
          <span class="stat-num">7,000+</span>
          <span class="stat-label">Aeropuertos</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat">
          <span class="stat-num">Real-time</span>
          <span class="stat-label">Busqueda por ubicacion</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat">
          <span class="stat-num">Redis</span>
          <span class="stat-label">Popularity Rank</span>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      position: relative;
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    /* ── Background ── */
    .hero-bg {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at 50% -10%, rgba(108, 99, 255, 0.18) 0%, transparent 65%),
        radial-gradient(ellipse at 110% 110%, rgba(0, 212, 255, 0.10) 0%, transparent 55%),
        #05070f;
    }
    .hero-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(108, 99, 255, 0.07) 1px, transparent 1px),
        linear-gradient(90deg, rgba(108, 99, 255, 0.07) 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse at center, black 30%, transparent 80%);
    }
    .hero-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(90px);
      opacity: 0.22;
      animation: floatOrb 9s ease-in-out infinite;
    }
    .orb-1 {
      width: 550px; height: 550px;
      background: #6c63ff;
      top: -180px; left: -120px;
    }
    .orb-2 {
      width: 420px; height: 420px;
      background: #00d4ff;
      bottom: -100px; right: -80px;
      animation-delay: -4.5s;
    }

    /* ── Content ── */
    .hero-content {
      position: relative;
      text-align: center;
      z-index: 1;
      padding: 0 2rem;
      animation: fadeUp 0.9s ease both;
    }

    .hero-title {
      font-size: clamp(4rem, 12vw, 8rem);
      font-weight: 800;
      line-height: 1;
      margin-bottom: 1.5rem;
      animation: fadeUp 0.8s 0.1s ease both;
    }
    .gradient-text {
      background: linear-gradient(135deg, #ffffff 0%, #a78bfa 45%, #00d4ff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .hero-subtitle {
      font-size: clamp(1rem, 2.5vw, 1.25rem);
      color: #8892b0;
      line-height: 1.75;
      max-width: 560px;
      margin: 0 auto 2.5rem;
      animation: fadeUp 0.8s 0.2s ease both;
    }
    .hero-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      padding: 1rem 2.4rem;
      border-radius: 100px;
      border: none;
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      color: white;
      font-family: 'Outfit', sans-serif;
      font-size: 1.05rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      box-shadow: 0 0 35px rgba(108, 99, 255, 0.5);
      transition: transform 0.2s, box-shadow 0.2s;
      animation: fadeUp 0.8s 0.3s ease both;
    }
    .hero-cta:hover {
      transform: translateY(-3px);
      box-shadow: 0 0 55px rgba(108, 99, 255, 0.75);
    }
    .hero-cta svg {
      animation: bounceDown 2s ease-in-out infinite;
    }

    /* ── Floating plane ── */
    .hero-plane {
      position: absolute;
      font-size: 3.5rem;
      opacity: 0.06;
      top: 18%;
      animation: flyAcross 22s linear infinite;
      pointer-events: none;
    }

    /* ── Stats bar ── */
    .hero-stats {
      position: absolute;
      bottom: 3rem;
      display: flex;
      align-items: center;
      gap: 2rem;
      animation: fadeUp 0.8s 0.5s ease both;
      z-index: 1;
    }
    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.2rem;
    }
    .stat-num {
      font-size: 1.1rem;
      font-weight: 700;
      color: #f0f4ff;
    }
    .stat-label {
      font-size: 0.75rem;
      color: #4a5568;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .stat-divider {
      width: 1px;
      height: 36px;
      background: rgba(255,255,255,0.1);
    }

    /* ── Animations ── */
    @keyframes floatOrb {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-28px); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes bounceDown {
      0%, 100% { transform: translateY(0); }
      50%       { transform: translateY(6px); }
    }
    @keyframes flyAcross {
      from { transform: translateX(-150px) rotate(8deg); }
      to   { transform: translateX(105vw) rotate(8deg); }
    }
  `]
})
export class HeroComponent {
  scrollToMap(): void {
    const el = document.getElementById('map');
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }
}
