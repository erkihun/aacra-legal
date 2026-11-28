import {
    BellIcon,
    Briefcase,
    Building2,
    ChartIcon,
    CityIcon,
    ComplaintIcon,
    DocumentsIcon,
    FileChartIcon,
    FilePenIcon,
    HistoryIcon,
    Inbox,
    LayoutDashboard,
    ListCheckIcon,
    MailIcon,
    MegaphoneIcon,
    MessageSquareIcon,
    ScaleIcon,
    ScrollText,
    SettingsIcon,
    ShieldCheck,
    TagsIcon,
    TuningIcon,
    Users,
    UsersTwoIcon,
    type NavIcon,
} from '@/Components/NavIcons';

export type NavItem = {
    key: string;
    labelKey: string;
    routeName?: string;
    routePatterns?: string[];
    permissions?: string[];
    icon: NavIcon;
    badge?: number;
    children?: NavItem[];
};

export type NavSection = {
    key: string;
    labelKey: string;
    items: NavItem[];
};

/** The dashboard leads the menu on its own, as the EUISIS home link does. */
export const homeItem: NavItem = {
    key: 'dashboard',
    labelKey: 'navigation.dashboard',
    routeName: 'dashboard',
    permissions: ['dashboard.view'],
    icon: LayoutDashboard,
};

/**
 * ACLCMS navigation. Routes, route patterns and permissions are unchanged
 * from the previous sidebar; only the grouping labels and icons follow EUISIS.
 */
export const navSections: NavSection[] = [
    {
        key: 'workspace',
        labelKey: 'common.workspace',
        items: [
            {
                key: 'advisory',
                labelKey: 'navigation.advisory_requests',
                routeName: 'advisory.index',
                routePatterns: ['advisory.*'],
                permissions: ['advisory.view_any', 'advisory.view_own', 'advisory-requests.view'],
                icon: MessageSquareIcon,
            },
            {
                key: 'lawsuit-requests',
                labelKey: 'navigation.lawsuit_requests',
                routeName: 'lawsuit-requests.index',
                routePatterns: ['lawsuit-requests.*'],
                permissions: ['lawsuit-requests.view', 'lawsuit-requests.create', 'lawsuit-requests.review'],
                icon: FilePenIcon,
            },
            {
                key: 'cases',
                labelKey: 'navigation.legal_cases',
                routeName: 'cases.index',
                routePatterns: ['cases.*'],
                permissions: ['cases.view_any', 'cases.view_own', 'legal-cases.view'],
                icon: Briefcase,
            },
            {
                key: 'letter',
                labelKey: 'navigation.letter',
                icon: MailIcon,
                children: [
                    {
                        key: 'letters',
                        labelKey: 'navigation.letters',
                        routeName: 'letters.index',
                        routePatterns: ['letters.*'],
                        permissions: ['letters.view', 'letters.create', 'letters.update', 'letters.delete', 'letters.preview', 'letters.print'],
                        icon: DocumentsIcon,
                    },
                    {
                        key: 'letter-templates',
                        labelKey: 'navigation.letter_templates',
                        routeName: 'letter-templates.index',
                        routePatterns: [
                            'letter-templates.index',
                            'letter-templates.create',
                            'letter-templates.show',
                            'letter-templates.edit',
                            'letter-templates.preview',
                            'letter-templates.print',
                        ],
                        permissions: [
                            'letter_templates.view',
                            'letter_templates.create',
                            'letter_templates.update',
                            'letter_templates.delete',
                            'letter_templates.preview',
                            'letter_templates.print',
                        ],
                        icon: ScrollText,
                    },
                ],
            },
            {
                key: 'reports',
                labelKey: 'navigation.reports',
                routeName: 'reports.index',
                routePatterns: ['reports.*'],
                permissions: ['reports.view'],
                icon: ChartIcon,
            },
            {
                key: 'notifications',
                labelKey: 'navigation.notifications',
                routeName: 'notifications.index',
                routePatterns: ['notifications.*'],
                icon: BellIcon,
            },
            {
                key: 'audit-logs',
                labelKey: 'navigation.audit_logs',
                routeName: 'audit-logs.index',
                routePatterns: ['audit-logs.*'],
                permissions: ['audit.view', 'audit-logs.view'],
                icon: HistoryIcon,
            },
        ],
    },
    {
        key: 'administration',
        labelKey: 'navigation.administration',
        items: [
            {
                key: 'users',
                labelKey: 'navigation.users',
                routeName: 'users.index',
                routePatterns: ['users.*'],
                permissions: ['users.view'],
                icon: Users,
            },
            {
                key: 'roles',
                labelKey: 'navigation.roles',
                routeName: 'roles.index',
                routePatterns: ['roles.*', 'permissions.*'],
                permissions: ['roles.manage', 'users.assign_roles'],
                icon: ShieldCheck,
            },
            {
                key: 'system-settings',
                labelKey: 'navigation.system_settings',
                routeName: 'settings.index',
                routePatterns: ['settings.*'],
                permissions: ['settings.manage'],
                icon: SettingsIcon,
            },
            {
                key: 'public-posts',
                labelKey: 'navigation.public_posts',
                routeName: 'public-posts.index',
                routePatterns: ['public-posts.*'],
                permissions: ['public-posts.view', 'public-posts.manage'],
                icon: MegaphoneIcon,
            },
        ],
    },
    {
        key: 'master-data',
        labelKey: 'navigation.master_data',
        items: [
            {
                key: 'branches',
                labelKey: 'navigation.branches',
                routeName: 'branches.index',
                routePatterns: ['branches.*'],
                permissions: ['branches.view', 'branches.create', 'branches.update', 'branches.delete'],
                icon: Building2,
            },
            {
                key: 'departments',
                labelKey: 'navigation.departments',
                routeName: 'departments.index',
                routePatterns: ['departments.*'],
                permissions: ['departments.view', 'departments.manage'],
                icon: CityIcon,
            },
            {
                key: 'teams',
                labelKey: 'navigation.teams',
                routeName: 'teams.index',
                routePatterns: ['teams.*'],
                permissions: ['teams.view', 'teams.manage'],
                icon: UsersTwoIcon,
            },
            {
                key: 'advisory-categories',
                labelKey: 'navigation.advisory_categories',
                routeName: 'advisory-categories.index',
                routePatterns: ['advisory-categories.*'],
                permissions: ['advisory-categories.view', 'advisory-categories.manage'],
                icon: TagsIcon,
            },
            {
                key: 'complaint',
                labelKey: 'navigation.complaint',
                icon: ComplaintIcon,
                children: [
                    {
                        key: 'complaints',
                        labelKey: 'navigation.complaints',
                        routeName: 'complaints.index',
                        routePatterns: ['complaints.index', 'complaints.create', 'complaints.edit', 'complaints.show'],
                        permissions: ['complaints.view', 'complaints.view_all', 'complaints.view_department', 'complaints.view_own'],
                        icon: Inbox,
                    },
                    {
                        key: 'complaint-categories',
                        labelKey: 'navigation.complaint_categories',
                        routeName: 'complaint-categories.index',
                        routePatterns: ['complaint-categories.*'],
                        permissions: ['complaint-categories.view', 'complaint-categories.manage'],
                        icon: TagsIcon,
                    },
                    {
                        key: 'complaint-reports',
                        labelKey: 'navigation.complaint_reports',
                        routeName: 'complaints.reports',
                        routePatterns: ['complaints.reports'],
                        permissions: ['complaints.reports.view'],
                        icon: FileChartIcon,
                    },
                    {
                        key: 'complaint-settings',
                        labelKey: 'navigation.complaint_settings',
                        routeName: 'complaints.settings',
                        routePatterns: ['complaints.settings', 'complaints.settings.update'],
                        permissions: ['complaints.settings.manage'],
                        icon: TuningIcon,
                    },
                ],
            },
            {
                key: 'courts',
                labelKey: 'navigation.courts',
                routeName: 'courts.index',
                routePatterns: ['courts.*'],
                permissions: ['courts.view', 'courts.manage'],
                icon: ScaleIcon,
            },
            {
                key: 'legal-case-types',
                labelKey: 'navigation.legal_case_types',
                routeName: 'legal-case-types.index',
                routePatterns: ['legal-case-types.*'],
                permissions: ['legal-case-types.view', 'legal-case-types.manage'],
                icon: ListCheckIcon,
            },
        ],
    },
];

function routeExists(routeName: string): boolean {
    const router = route() as unknown as { has?: (name: string) => boolean };

    return typeof router.has === 'function' ? router.has(routeName) : true;
}

/** Keeps only what the person may open, with the same rules as before. */
export function filterNavItem(item: NavItem, permissions: string[]): NavItem | null {
    if (item.children) {
        const children = item.children
            .map((child) => filterNavItem(child, permissions))
            .filter((child): child is NavItem => child !== null);

        return children.length > 0 ? { ...item, children } : null;
    }

    if (item.permissions && !item.permissions.some((permission) => permissions.includes(permission))) {
        return null;
    }

    if (item.routeName !== undefined && !routeExists(item.routeName)) {
        return null;
    }

    return item;
}

export function itemRoutePatterns(item: NavItem): string[] {
    return item.routePatterns ?? (item.routeName ? [item.routeName] : []);
}

export function isItemActive(item: NavItem): boolean {
    return itemRoutePatterns(item).some((pattern) => {
        try {
            return route().current(pattern);
        } catch {
            return false;
        }
    }) || (item.children?.some(isItemActive) ?? false);
}

/** Every page link (groups flattened), for the command palette. */
export function flattenItems(items: NavItem[]): NavItem[] {
    return items.flatMap((item) => (item.children ? flattenItems(item.children) : [item]));
}
