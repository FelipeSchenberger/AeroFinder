import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled">
      <div class="nav-inner">
        <a class="nav-logo" href="#top">
          <span class="logo-text">AeroFinder</span>
        </a>
        <div class="nav-links">
          <a class="nav-link" href="#popular">Aeropuertos Populares</a>
          <a class="nav-link" href="#add-airport">Agregar Aeropuerto</a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 9999;
      padding: 1rem 2rem;
      background: linear-gradient(to bottom, rgba(5, 7, 15, 0.95) 0%, rgba(5, 7, 15, 0.7) 60%, transparent 100%);
      transition: background 0.3s, backdrop-filter 0.3s, box-shadow 0.3s;
    }
    .navbar.scrolled {
      background: rgba(5, 7, 15, 0.92);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow: 0 2px 24px rgba(0, 0, 0, 0.4);
    }

    .nav-inner {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .nav-logo {
      text-decoration: none;
      font-size: 1.2rem;
      font-weight: 700;
      color: #f0f4ff;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: opacity 0.2s;
    }
    .nav-logo:hover { opacity: 0.85; }
    .logo-text {
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-link {
      text-decoration: none;
      padding: 0.5rem 1.1rem;
      border-radius: 100px;
      font-size: 0.88rem;
      font-weight: 500;
      color: #8892b0;
      border: 1px solid transparent;
      transition: color 0.2s, background 0.2s, border-color 0.2s, transform 0.15s;
      font-family: 'Outfit', sans-serif;
    }
    .nav-link:hover {
      color: #ffffff;
      text-decoration: underline;
      transform: translateY(-1px);
    }

    @media (max-width: 600px) {
      .nav-inner { flex-direction: column; gap: 0.6rem; }
      .nav-links { gap: 0.3rem; }
      .nav-link { font-size: 0.82rem; padding: 0.4rem 0.8rem; }
    }
  `]
})
export class NavbarComponent {
  scrolled = false;

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 50;
  }
}
