import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AirportService, Airport, CreateAirportPayload } from '../services/airport.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-manage-airports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="manage-section" id="manage-airports">
      <div class="manage-header">
        <div class="section-badge">⚙️ Admin</div>
        <h2 class="section-title">Manage Airports</h2>
        <p class="section-sub">Update or remove existing airports from the database</p>
      </div>

      <div class="manage-content">
        <!-- Search -->
        <div class="search-bar">
          <input type="text" class="search-input" placeholder="Search by IATA, Name or City..." [(ngModel)]="searchQuery" (input)="filterAirports()" />
        </div>

        <!-- Table -->
        <div class="table-container">
          <table class="airport-table">
            <thead>
              <tr>
                <th>IATA</th>
                <th>Name</th>
                <th>City</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let airport of filteredAirports">
                <td><span class="iata-badge">{{ airport.iata }}</span></td>
                <td>{{ airport.name }}</td>
                <td>{{ airport.city }}</td>
                <td class="actions-cell">
                  <button class="btn-icon btn-edit" (click)="editAirport(airport)" title="Edit">Editar</button>
                  <button class="btn-icon btn-delete" (click)="deleteAirport(airport)" title="Delete">Eliminar</button>
                </td>
              </tr>
              <tr *ngIf="filteredAirports.length === 0">
                <td colspan="4" class="empty-cell">No airports found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Edit Modal -->
      <div class="modal-overlay" *ngIf="editingAirport" (click)="cancelEdit()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Edit Airport: <span class="text-accent">{{ editingAirport.iata }}</span></h3>
            <button class="btn-close" (click)="cancelEdit()">✕</button>
          </div>
          <form class="edit-form" (ngSubmit)="saveEdit()" #editForm="ngForm">
            <div class="form-grid">
              <div class="form-group">
                <label>Name</label>
                <input type="text" [(ngModel)]="editFormModel.name" name="name" required />
              </div>
              <div class="form-group">
                <label>City</label>
                <input type="text" [(ngModel)]="editFormModel.city" name="city" required />
              </div>
              <div class="form-group">
                <label>ICAO</label>
                <input type="text" [(ngModel)]="editFormModel.icao" name="icao" required />
              </div>
              <div class="form-group">
                <label>Latitude</label>
                <input type="number" [(ngModel)]="editFormModel.lat" name="lat" step="any" required />
              </div>
              <div class="form-group">
                <label>Longitude</label>
                <input type="number" [(ngModel)]="editFormModel.lng" name="lng" step="any" required />
              </div>
              <div class="form-group">
                <label>Altitude (ft)</label>
                <input type="number" [(ngModel)]="editFormModel.alt" name="alt" />
              </div>
            </div>
            
            <div class="form-feedback" *ngIf="errorMsg">
              <p class="error-msg">⚠️ {{ errorMsg }}</p>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cancel" (click)="cancelEdit()">Cancel</button>
              <button type="submit" class="btn-save" [disabled]="!editForm.valid || loading">
                {{ loading ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .manage-section {
      padding: 3rem 2rem 3rem;
      background: linear-gradient(to bottom, #05070f 0%, #0b0c1a 100%);
    }

    .manage-header {
      text-align: center;
      margin-bottom: 3rem;
    }
    .section-badge {
      display: inline-block;
      padding: 0.35rem 1.1rem;
      border: 1px solid rgba(255, 64, 129, 0.35);
      border-radius: 100px;
      font-size: 0.82rem;
      color: #ff4081;
      background: rgba(255, 64, 129, 0.08);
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

    .manage-content {
      max-width: 1000px;
      margin: 0 auto;
    }

    .search-bar {
      margin-bottom: 1.5rem;
    }
    .search-input {
      width: 100%;
      padding: 0.9rem 1.2rem;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.10);
      background: rgba(255, 255, 255, 0.05);
      color: #f0f4ff;
      font-family: 'Outfit', sans-serif;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.2s, background 0.2s;
    }
    .search-input:focus {
      border-color: #ff4081;
      background: rgba(255, 64, 129, 0.05);
    }

    .table-container {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      overflow-x: auto;
      max-height: 450px;
      overflow-y: auto;
    }
    
    /* Custom Scrollbar for table */
    .table-container::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    .table-container::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.02);
      border-radius: 0 16px 16px 0;
    }
    .table-container::-webkit-scrollbar-thumb {
      background: rgba(108, 99, 255, 0.3);
      border-radius: 10px;
    }
    .table-container::-webkit-scrollbar-thumb:hover {
      background: rgba(108, 99, 255, 0.6);
    }

    .airport-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .airport-table th {
      position: sticky;
      top: 0;
      z-index: 10;
      padding: 1.2rem 1.5rem;
      color: #8892b0;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      background: #0f111e; /* Solid background for sticky header */
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
    }
    .airport-table td {
      padding: 1rem 1.5rem;
      color: #c8cde0;
      font-size: 0.95rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }
    .airport-table tbody tr:hover {
      background: rgba(255, 255, 255, 0.03);
    }
    .iata-badge {
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
      font-size: 1.05rem;
    }
    .actions-cell {
      display: flex;
      gap: 0.5rem;
    }
    .btn-icon {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
      color: white;
    }
    .btn-icon:hover {
      transform: translateY(-2px);
    }
    .btn-edit:hover { background: rgba(108, 99, 255, 0.2); border-color: rgba(108, 99, 255, 0.5); }
    .btn-delete:hover { background: rgba(255, 107, 107, 0.2); border-color: rgba(255, 107, 107, 0.5); }
    .empty-cell { text-align: center; color: #8892b0; padding: 2rem !important; }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(5, 7, 15, 0.85);
      backdrop-filter: blur(5px);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease;
    }
    .modal-content {
      background: #111326;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 2.5rem;
      width: 100%;
      max-width: 600px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
      animation: slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .modal-header h3 {
      font-size: 1.5rem;
      color: white;
      margin: 0;
    }
    .text-accent { color: #00d4ff; }
    .btn-close {
      background: none; border: none; color: #8892b0;
      font-size: 1.2rem; cursor: pointer;
    }
    .btn-close:hover { color: white; }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.2rem;
      margin-bottom: 2rem;
    }
    @media (max-width: 500px) { .form-grid { grid-template-columns: 1fr; } }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.82rem; color: #8892b0; }
    .form-group input {
      padding: 0.8rem 1rem;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      background: rgba(0, 0, 0, 0.2);
      color: white;
      font-family: 'Outfit', sans-serif;
    }
    .form-group input:focus { border-color: #00d4ff; outline: none; }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
    }
    .btn-cancel {
      padding: 0.8rem 1.5rem;
      border-radius: 10px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      color: white;
      cursor: pointer;
    }
    .btn-cancel:hover { background: rgba(255,255,255,0.1); }
    .btn-save {
      padding: 0.8rem 1.8rem;
      border-radius: 10px;
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      border: none;
      color: white;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-save:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0, 212, 255, 0.4); }
    .btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

    .error-msg { color: #ff6b6b; font-size: 0.9rem; margin-bottom: 1rem; text-align: center; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class ManageAirportsComponent implements OnInit, OnDestroy {
  allAirports: Airport[] = [];
  filteredAirports: Airport[] = [];
  searchQuery = '';

  editingAirport: Airport | null = null;
  editFormModel: Partial<CreateAirportPayload> = {};
  loading = false;
  errorMsg = '';

  private sub?: Subscription;

  constructor(private airportService: AirportService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadData();
    this.sub = this.airportService.airportsChanged$.subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  loadData() {
    this.airportService.getAirports().subscribe(data => {
      this.allAirports = data;
      this.filterAirports();
      this.cdr.detectChanges();
    });
  }

  filterAirports() {
    const q = this.searchQuery.toLowerCase();
    this.filteredAirports = this.allAirports.filter(a => 
      a.iata.toLowerCase().includes(q) || 
      a.name.toLowerCase().includes(q) || 
      a.city.toLowerCase().includes(q)
    );
  }

  deleteAirport(airport: Airport) {
    if (confirm(`Are you sure you want to delete ${airport.iata} - ${airport.name}?`)) {
      this.airportService.deleteAirport(airport.iata).subscribe({
        next: () => {
          // The subscription to airportsChanged$ will refresh the list
        },
        error: (err) => {
          alert('Failed to delete: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  editAirport(airport: Airport) {
    this.editingAirport = airport;
    this.editFormModel = {
      name: airport.name,
      city: airport.city,
      icao: airport.icao,
      lat: airport.lat,
      lng: airport.lng,
      alt: airport.alt,
      tz: airport.tz
    };
    this.errorMsg = '';
  }

  cancelEdit() {
    this.editingAirport = null;
    this.editFormModel = {};
    this.errorMsg = '';
  }

  saveEdit() {
    if (!this.editingAirport) return;
    this.loading = true;
    this.errorMsg = '';
    
    // Convert undefined to empty or handle it correctly if needed
    const payload = { ...this.editFormModel };
    
    this.airportService.updateAirport(this.editingAirport.iata, payload).subscribe({
      next: () => {
        this.loading = false;
        this.cancelEdit();
        // The list will refresh automatically via airportsChanged$
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to update airport.';
        this.cdr.detectChanges();
      }
    });
  }
}
