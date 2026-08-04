import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
    selector: 'app-coming-soon-card',
    standalone: true,
    template: `
        <section class="module-page">
            <header class="module-header">
                <p class="eyebrow">Module</p>
                <h1>{{ title() }}</h1>
                <p class="description">{{ description() }}</p>
            </header>

            <div class="planned-card">
                <h2>Tính năng dự kiến</h2>
                <ul>
                    @for (feature of planned(); track feature) {
                    <li>
                        <span class="tick" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="m5 12 5 5 9-10" stroke="currentColor" stroke-width="2.5"
                                    stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </span>
                        {{ feature }}
                    </li>
                    }
                </ul>
                <p class="note">Module đang được phát triển — giao diện và chức năng sẽ bổ sung ở các sprint sau.</p>
            </div>
        </section>
    `,
    styles: `
        .module-page {
            max-width: 860px;
            display: grid;
            gap: 20px;
        }

        .eyebrow {
            margin: 0;
            text-transform: uppercase;
            letter-spacing: 0.14em;
            font-size: 0.72rem;
            font-weight: 800;
            color: #23698e;
        }

        h1 {
            margin: 6px 0 8px;
            font-size: clamp(1.7rem, 3vw, 2.2rem);
            color: #1a2f4b;
        }

        .description {
            margin: 0;
            max-width: 60ch;
            color: #3d5670;
        }

        .planned-card {
            padding: 24px;
            border-radius: 20px;
            background: rgba(255, 255, 255, 0.85);
            border: 1px solid rgba(77, 119, 153, 0.2);
            box-shadow: 0 12px 34px rgba(29, 63, 94, 0.1);
        }

        h2 {
            margin: 0 0 14px;
            font-size: 1.05rem;
            color: #1f4564;
        }

        ul {
            margin: 0;
            padding: 0;
            list-style: none;
            display: grid;
            gap: 10px;
        }

        li {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #2c4763;
            font-size: 0.95rem;
        }

        .tick {
            width: 24px;
            height: 24px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border-radius: 50%;
            color: #0e7a4d;
            background: rgba(72, 199, 142, 0.18);
        }

        .tick svg {
            width: 14px;
            height: 14px;
        }

        .note {
            margin: 16px 0 0;
            font-size: 0.82rem;
            color: #60748b;
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComingSoonCardComponent {
    readonly title = input.required<string>();
    readonly description = input<string>('');
    readonly planned = input<string[]>([]);
}
