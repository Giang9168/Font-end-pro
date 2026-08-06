import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    NgZone,
    OnInit,
    PLATFORM_ID,
    ViewChild,
    inject,
    input,
    output
} from '@angular/core';
import { environment } from '../../../../environments/environment';

/**
 * Nút "Đăng nhập với Google" (Google Identity Services).
 * Chỉ lo phần lấy ID token từ Google rồi phát ra qua (credential);
 * việc gửi token lên backend là của trang chứa nó.
 */
@Component({
    selector: 'app-google-signin-button',
    standalone: true,
    template: `
        <div class="google-btn" #container [hidden]="!configured"></div>
        @if (!configured) {
        <small class="google-btn-note">Google Sign-In chưa cấu hình (thiếu googleClientId).</small>
        }
    `,
    styles: `
        .google-btn {
            display: flex;
            justify-content: center;
            min-height: 44px;
        }

        .google-btn-note {
            display: block;
            text-align: center;
            color: #8a9bad;
            font-size: 0.78rem;
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class GoogleSigninButtonComponent implements OnInit {
    private readonly platformId = inject(PLATFORM_ID);
    private readonly zone = inject(NgZone);

    @ViewChild('container', { static: true })
    private readonly container!: ElementRef<HTMLDivElement>;

    /** Chữ trên nút: continue_with (đăng nhập) | signup_with (đăng ký). */
    readonly text = input<'continue_with' | 'signup_with'>('continue_with');

    /** ID token Google trả về sau khi user chọn tài khoản. */
    readonly credential = output<string>();

    protected readonly configured = Boolean(environment.googleClientId);

    ngOnInit(): void {
        if (!this.configured || !isPlatformBrowser(this.platformId)) {
            return;
        }

        this.loadGisScript()
            .then(() => this.renderButton())
            .catch(() => console.warn('Không tải được script Google Sign-In.'));
    }

    private renderButton(): void {
        const google = (window as unknown as { google?: any }).google;
        if (!google?.accounts?.id) {
            return;
        }

        google.accounts.id.initialize({
            client_id: environment.googleClientId,
            // Callback chạy ngoài Angular zone — phải zone.run để change detection nhận biết
            callback: (response: { credential: string }) =>
                this.zone.run(() => this.credential.emit(response.credential))
        });

        google.accounts.id.renderButton(this.container.nativeElement, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            shape: 'pill',
            text: this.text(),
            locale: 'vi',
            width: 280
        });
    }

    private loadGisScript(): Promise<void> {
        const w = window as unknown as { google?: any };
        if (w.google?.accounts?.id) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            const existing = document.getElementById('google-gsi-script');
            if (existing) {
                existing.addEventListener('load', () => resolve());
                existing.addEventListener('error', () => reject(new Error('GIS load failed')));
                return;
            }

            const script = document.createElement('script');
            script.id = 'google-gsi-script';
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.defer = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('GIS load failed'));
            document.head.appendChild(script);
        });
    }
}
