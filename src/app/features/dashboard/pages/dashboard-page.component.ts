import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-dashboard-page',
    standalone: true,
    imports: [],
    templateUrl: './dashboard-page.component.html',
    styleUrl: './dashboard-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
    private readonly authService = inject(AuthService);

    protected readonly session = this.authService.session;

    protected logout(): void {
        this.authService.logout().subscribe();
    }
}
