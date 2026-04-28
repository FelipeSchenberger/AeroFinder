import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AirportService, CreateAirportPayload } from '../services/airport.service';

@Component({
  selector: 'app-add-airport',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="add-section" id="add-airport">
      <div class="add-header">
        <div class="section-badge">➕ New Airport</div>
        <h2 class="section-title">Add an Airport</h2>
        <p class="section-sub">Register a new airport into the global database</p>
      </div>

      <form class="add-form" (ngSubmit)="onSubmit()" #airportForm="ngForm">
        <div class="form-grid">
          <!-- Name -->
          <div class="form-group">
            <label for="ap-name">Airport Name *</label>
            <input id="ap-name" type="text" [(ngModel)]="form.name" name="name"
              placeholder="e.g. John F. Kennedy Intl" required />
          </div>

          <!-- City -->
          <div class="form-group">
            <label for="ap-city">City *</label>
            <input id="ap-city" type="text" [(ngModel)]="form.city" name="city"
              placeholder="e.g. New York, United States" required />
          </div>

          <!-- IATA -->
          <div class="form-group">
            <label for="ap-iata">IATA Code *</label>
            <input id="ap-iata" type="text" [(ngModel)]="form.iata" name="iata"
              placeholder="e.g. JFK" maxlength="3" required
              style="text-transform: uppercase;" />
          </div>

          <!-- ICAO -->
          <div class="form-group">
            <label for="ap-icao">ICAO Code *</label>
            <input id="ap-icao" type="text" [(ngModel)]="form.icao" name="icao"
              placeholder="e.g. KJFK" maxlength="4" required
              style="text-transform: uppercase;" />
          </div>

          <!-- Latitude -->
          <div class="form-group">
            <label for="ap-lat">Latitude *</label>
            <input id="ap-lat" type="number" [(ngModel)]="form.lat" name="lat"
              placeholder="e.g. 40.6413" step="any" required />
          </div>

          <!-- Longitude -->
          <div class="form-group">
            <label for="ap-lng">Longitude *</label>
            <input id="ap-lng" type="number" [(ngModel)]="form.lng" name="lng"
              placeholder="e.g. -73.7781" step="any" required />
          </div>

          <!-- Altitude -->
          <div class="form-group">
            <label for="ap-alt">Altitude (ft)</label>
            <input id="ap-alt" type="number" [(ngModel)]="form.alt" name="alt"
              placeholder="Optional" />
          </div>

          <!-- Timezone -->
          <div class="form-group">
            <label for="ap-tz">Timezone</label>
            <input id="ap-tz" type="text" [(ngModel)]="form.tz" name="tz"
              placeholder="e.g. America/New_York" />
          </div>
        </div>

        <!-- Submit -->
        <div class="form-actions">
          <button type="submit" class="btn-submit" [disabled]="loading || !airportForm.valid">
            <span *ngIf="!loading">✈️&nbsp;&nbsp;Add Airport</span>
            <span *ngIf="loading" class="btn-loading">
              <span class="mini-loader"></span> Adding…
            </span>
          </button>
        </div>

        <!-- Feedback -->
        <div class="form-feedback" *ngIf="successMsg || errorMsg">
          <p class="success-msg" *ngIf="successMsg">✅ {{ successMsg }}</p>
          <p class="error-msg" *ngIf="errorMsg">⚠️ {{ errorMsg }}</p>
        </div>
      </form>
    </section>
  `,
  styles: [`
    .add-section {
      padding: 3rem 2rem 2rem;
      background: linear-gradient(to bottom, #0b0c1a 0%, #05070f 100%);
    }

    .add-header {
      text-align: center;
      margin-bottom: 3rem;
    }
    .section-badge {
      display: inline-block;
      padding: 0.35rem 1.1rem;
      border: 1px solid rgba(0, 212, 255, 0.35);
      border-radius: 100px;
      font-size: 0.82rem;
      color: #00d4ff;
      background: rgba(0, 212, 255, 0.08);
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

    /* ── Form ── */
    .add-form {
      max-width: 800px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 20px;
      padding: 2.5rem;
      backdrop-filter: blur(12px);
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    @media (max-width: 600px) {
      .form-grid { grid-template-columns: 1fr; }
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .form-group label {
      font-size: 0.82rem;
      color: #8892b0;
      font-weight: 500;
      letter-spacing: 0.03em;
    }
    .form-group input {
      padding: 0.85rem 1rem;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.10);
      background: rgba(255, 255, 255, 0.05);
      color: #f0f4ff;
      font-family: 'Outfit', sans-serif;
      font-size: 0.95rem;
      outline: none;
      transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    }
    .form-group input::placeholder {
      color: rgba(136, 146, 176, 0.5);
    }
    .form-group input:focus {
      border-color: #6c63ff;
      background: rgba(108, 99, 255, 0.06);
      box-shadow: 0 0 0 3px rgba(108, 99, 255, 0.1);
    }

    /* ── Actions ── */
    .form-actions {
      margin-top: 2rem;
      display: flex;
      justify-content: center;
    }
    .btn-submit {
      padding: 1rem 3rem;
      border-radius: 14px;
      border: none;
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      color: white;
      font-family: 'Outfit', sans-serif;
      font-size: 1.05rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 24px rgba(108, 99, 255, 0.3);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .btn-submit:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 32px rgba(108, 99, 255, 0.45);
    }
    .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .btn-loading {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .mini-loader {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    /* ── Feedback ── */
    .form-feedback {
      margin-top: 1.5rem;
      text-align: center;
    }
    .success-msg {
      color: #00e676;
      font-size: 0.95rem;
      font-weight: 600;
      padding: 1rem 1.5rem;
      background: rgba(0, 230, 118, 0.1);
      border: 1px solid rgba(0, 230, 118, 0.3);
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 230, 118, 0.15);
      animation: scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    .error-msg {
      color: #ff6b6b;
      font-size: 0.95rem;
      font-weight: 600;
      padding: 1rem 1.5rem;
      background: rgba(255, 107, 107, 0.1);
      border: 1px solid rgba(255, 107, 107, 0.3);
      border-radius: 12px;
      animation: scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class AddAirportComponent {
  form: CreateAirportPayload = {
    name: '', city: '', iata: '', icao: '',
    lat: 0, lng: 0
  };
  loading = false;
  successMsg = '';
  errorMsg = '';

  constructor(private airportService: AirportService, private cdr: ChangeDetectorRef) {}

  onSubmit(): void {
    this.loading = true;
    this.successMsg = '';
    this.errorMsg = '';
    this.cdr.detectChanges();

    const payload: CreateAirportPayload = {
      ...this.form,
      iata: this.form.iata.toUpperCase(),
      icao: this.form.icao.toUpperCase()
    };

    this.airportService.createAirport(payload).subscribe({
      next: (airport) => {
        this.successMsg = `Airport "${airport.name}" (${airport.iata}) added successfully!`;
        this.loading = false;
        this.resetForm();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.successMsg = '';
          this.cdr.detectChanges();
        }, 5000);
      },
      error: (err) => {
        if (err.status === 500 && err.error?.code === 11000) {
          this.errorMsg = `IATA code "${this.form.iata.toUpperCase()}" already exists. Please use a unique code.`;
        } else {
          this.errorMsg = err.error?.message || 'Failed to add airport. Please check your data.';
        }
        this.loading = false;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.errorMsg = '';
          this.cdr.detectChanges();
        }, 5000);
      }
    });
  }

  private resetForm(): void {
    this.form = { name: '', city: '', iata: '', icao: '', lat: 0, lng: 0 };
  }
}
