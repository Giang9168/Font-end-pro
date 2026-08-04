export type MenuIcon = 'home' | 'book' | 'pencil' | 'exam' | 'spark' | 'chart' | 'user' | 'settings';

export interface MenuItem {
    label: string;
    route: string;
    icon: MenuIcon;
}

export interface MenuSection {
    title: string;
    items: MenuItem[];
}

// Thêm module mới = thêm 1 item ở đây + 1 route con trong app.routes.ts
export const MENU_SECTIONS: MenuSection[] = [
    {
        title: 'Học tập',
        items: [
            { label: 'Tổng quan', route: '/dashboard', icon: 'home' },
            { label: 'Khóa học', route: '/courses', icon: 'book' },
            { label: 'Luyện tập', route: '/practice', icon: 'pencil' },
            { label: 'Thi thử', route: '/exams', icon: 'exam' }
        ]
    },
    {
        title: 'AI & Kết quả',
        items: [
            { label: 'AI chấm & giải thích', route: '/ai-review', icon: 'spark' },
            { label: 'Kết quả học tập', route: '/results', icon: 'chart' }
        ]
    },
    {
        title: 'Hệ thống',
        items: [
            { label: 'Hồ sơ cá nhân', route: '/profile', icon: 'user' },
            { label: 'Cài đặt', route: '/settings', icon: 'settings' }
        ]
    }
];
