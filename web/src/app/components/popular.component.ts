import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AirportService, Airport } from '../services/airport.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-popular',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="popular-section" id="popular">
      <div class="popular-header">
        <div class="section-badge">🔥 Trending</div>
        <h2 class="section-title">Most Popular Airports</h2>
        <p class="section-sub">Updated in real-time based on how often airports are viewed</p>
        <button class="btn-refresh" (click)="refresh()" [disabled]="loading">
          🔄 Refresh Rankings
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-state" *ngIf="loading">
        <div class="loader"></div>
        <p>Loading popular airports...</p>
      </div>

      <!-- Empty state -->
      <div class="empty-state" *ngIf="!loading && airports.length === 0">
        <div class="empty-icon">✈</div>
        <p>No popular airports yet.</p>
        <p class="empty-hint">Start searching and clicking airports on the map to build the ranking!</p>
      </div>

      <!-- Grid -->
      <div class="popular-grid" *ngIf="!loading && airports.length > 0">
        <div
          class="airport-card"
          *ngFor="let airport of airports; let i = index"
          [style.animation-delay]="(i * 0.07) + 's'"
          [class.top-three]="i < 3"
        >
          <div class="card-rank" [class.gold]="i === 0" [class.silver]="i === 1" [class.bronze]="i === 2">
            {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1) }}
          </div>
          <div class="card-iata">{{ airport.iata }}</div>
          <div class="card-name">{{ airport.name }}</div>
          <div class="card-city">📍 {{ airport.city }}</div>
          <div class="card-footer">
            <span class="card-tz" *ngIf="airport.tz">🕐 {{ airport.tz }}</span>
            <span class="card-clicks">
              <span class="dot"></span>{{ airport.popularity || 0 }} views
            </span>
          </div>
        </div>
      </div>

      <!-- Footer note -->
      <p class="footer-note" *ngIf="!loading && airports.length > 0">
        Popularity is tracked with Redis sorted sets and updates live as airports are explored.
      </p>
    </section>
  `,
  styles: [`
    .popular-section {
      padding: 3rem 2rem 2rem;
      background: linear-gradient(to bottom, #05070f 0%, #0b0c1a 100%);
    }
    .popular-header {
      text-align: center;
      margin-bottom: 3.5rem;
    }
    .section-badge {
      display: inline-block;
      padding: 0.35rem 1.1rem;
      border: 1px solid rgba(255, 107, 53, 0.35);
      border-radius: 100px;
      font-size: 0.82rem;
      color: #ff9a56;
      background: rgba(255, 107, 53, 0.08);
      margin-bottom: 1rem;
      letter-spacing: 0.06em;
    }
    .section-title {
      font-size: clamp(2rem, 5vw, 3rem);
      font-weight: 700;
      background: linear-gradient(135deg, #fff 0%, #a78bfa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.7rem;
    }
    .section-sub {
      color: #8892b0;
      font-size: 1rem;
    }

    /* ── Grid ── */
    .popular-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 1.25rem;
      max-width: 1200px;
      margin: 0 auto 2.5rem;
    }

    /* ── Card ── */
    .airport-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      padding: 1.5rem;
      cursor: default;
      transition: transform 0.25s, border-color 0.25s, background 0.25s;
      animation: fadeUp 0.5s ease both;
      position: relative;
      overflow: hidden;
    }
    .airport-card::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(108, 99, 255, 0.06), transparent);
      opacity: 0;
      transition: opacity 0.25s;
      border-radius: inherit;
    }
    .airport-card:hover {
      transform: translateY(-5px);
      border-color: rgba(108, 99, 255, 0.35);
      background: rgba(108, 99, 255, 0.05);
    }
    .airport-card:hover::after { opacity: 1; }
    .airport-card.top-three {
      border-color: rgba(167, 139, 250, 0.2);
    }

    .card-rank {
      position: absolute;
      top: 1rem;
      right: 1rem;
      font-size: 1.1rem;
    }
    .card-iata {
      font-size: 2.2rem;
      font-weight: 800;
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.4rem;
      line-height: 1;
    }
    .card-name {
      font-size: 0.92rem;
      font-weight: 600;
      color: #f0f4ff;
      margin-bottom: 0.4rem;
      line-height: 1.35;
    }
    .card-city {
      font-size: 0.83rem;
      color: #8892b0;
      margin-bottom: 1rem;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      padding-top: 0.75rem;
    }
    .card-tz {
      font-size: 0.78rem;
      color: #4a5568;
    }
    .card-clicks {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.82rem;
      color: #00e676;
      font-weight: 600;
    }
    .dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #00e676;
      animation: pulse 2s ease-in-out infinite;
    }

    /* ── States ── */
    .loading-state, .empty-state {
      text-align: center;
      color: #8892b0;
      padding: 4rem 2rem;
    }
    .loader {
      width: 48px; height: 48px;
      border: 3px solid rgba(255,255,255,0.08);
      border-top-color: #6c63ff;
      border-radius: 50%;
      animation: spin 0.85s linear infinite;
      margin: 0 auto 1.2rem;
    }
    .empty-icon {
      font-size: 3.5rem;
      margin-bottom: 1rem;
      opacity: 0.3;
    }
    .empty-hint {
      font-size: 0.88rem;
      margin-top: 0.5rem;
      color: #4a5568;
    }
    .footer-note {
      text-align: center;
      font-size: 0.8rem;
      color: #4a5568;
      max-width: 500px;
      margin: 0 auto;
    }
    .btn-refresh {
      margin-top: 1.2rem;
      padding: 0.55rem 1.4rem;
      border-radius: 100px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.04);
      color: #8892b0;
      font-family: 'Outfit', sans-serif;
      font-size: 0.88rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s, color 0.2s;
    }
    .btn-refresh:hover:not(:disabled) {
      background: rgba(108, 99, 255, 0.12);
      border-color: rgba(108, 99, 255, 0.4);
      color: #f0f4ff;
    }
    .btn-refresh:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* ── Animations ── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.4; transform: scale(0.7); }
    }
  `]
})
export class PopularComponent implements OnInit, OnDestroy {
  airports: Airport[] = [];
  loading = true;
  private sub?: Subscription;

  constructor(private airportService: AirportService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadPopular();
    this.sub = this.airportService.airportsChanged$.subscribe(() => {
      this.loadPopular();
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  refresh() {
    this.loading = true;
    this.loadPopular();
  }

  private loadPopular() {
    this.airportService.getPopular().subscribe({
      next: airports => {
        // Sort by popularity descending (most views first)
        this.airports = airports.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
