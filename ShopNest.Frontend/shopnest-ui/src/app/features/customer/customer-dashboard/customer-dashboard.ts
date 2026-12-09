import { Component, inject } from '@angular/core';

import { AuthService } from '../../auth/services/auth';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  templateUrl: './customer-dashboard.html',
  styleUrl: './customer-dashboard.css'
})
export class CustomerDashboard {
  authService = inject(AuthService);
}