import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { MENU_SECTIONS } from './menu.config';

@Component({
    selector: 'app-main-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './main-layout.component.html',
    styleUrl: './main-layout.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainLayoutComponent {
    private readonly authService = inject(AuthService);

    protected readonly session = this.authService.session;
    protected readonly menuSections = MENU_SECTIONS;
    protected readonly sidebarOpen = signal(false);

    protected toggleSidebar(): void {
        this.sidebarOpen.update((open) => !open);
    }

    protected closeSidebar(): void {
        this.sidebarOpen.set(false);
    }

    protected userInitial(): string {
        return this.session()?.username.charAt(0).toUpperCase() ?? '?';
    }

    protected logout(): void {
        this.authService.logout().subscribe();
    }
}
