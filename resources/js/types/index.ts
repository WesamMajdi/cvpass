import { LucideIcon } from 'lucide-react';

export interface Quota {
    unlimited: boolean;
    remaining: number;
    can_create: boolean;
    plan: string | null;
    ends_at: string | null;
}

export interface Auth {
    user: User;
    isAdmin: boolean;
    isPartner?: boolean;
    quota: Quota | null;
}

export interface SiteSettings {
    name: string;
    whatsapp: string;
    support_email: string;
    announcement: string;
    announcement_ar: string;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
    status?: string | null;
}

export interface SharedData {
    name: string;
    auth: Auth;
    site: SiteSettings;
    flash?: FlashMessages;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    role?: 'user' | 'admin' | 'marketer';
    is_active?: boolean;
    phone?: string | null;
    last_seen_at?: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface CvPersonalInfo {
    id?: number;
    cv_id?: number;
    full_name: string;
    job_title: string;
    email: string;
    phone?: string;
    address?: string;
    website?: string;
    summary?: string;
    avatar_url?: string;
}

export interface CvExperience {
    id?: number;
    cv_id?: number;
    company: string;
    position: string;
    location?: string;
    start_date: string;
    end_date?: string | null;
    is_current: boolean;
    description?: string;
    sort_order: number;
}

export interface CvEducation {
    id?: number;
    cv_id?: number;
    institution: string;
    degree: string;
    field_of_study?: string;
    start_date?: string;
    end_date?: string | null;
    is_current: boolean;
    grade?: string;
    sort_order: number;
}

export interface CvSkill {
    id?: number;
    cv_id?: number;
    name: string;
    level?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | string;
    category?: string;
    sort_order: number;
}

export interface CvLanguage {
    id?: number;
    cv_id?: number;
    language: string;
    proficiency?: 'basic' | 'conversational' | 'fluent' | 'native' | string;
    sort_order: number;
}

export interface CvProject {
    id?: number;
    cv_id?: number;
    title: string;
    description?: string;
    link?: string;
    sort_order: number;
}

export interface Cv {
    id: number;
    user_id: number;
    title: string;
    slug?: string;
    template: string;
    theme_color: string;
    font_family: string;
    is_published: boolean;
    is_basic?: boolean;
    personal_info?: CvPersonalInfo | null;
    experiences?: CvExperience[];
    educations?: CvEducation[];
    skills?: CvSkill[];
    languages?: CvLanguage[];
    projects?: CvProject[];
    created_at: string;
    updated_at: string;
}


export type AtsRating = 'excellent' | 'good' | 'poor';

export interface CvAtsSummary {
    score: number;
    rating: AtsRating;
    completion: number;
    fix_count: number;
    missing_keywords: string[];
    missing_keyword_count: number;
}

export interface AtsKeyword {
    name: string;
    matched: boolean;
}

export interface AtsFix {
    type: 'keywords' | 'quantify' | 'section' | 'format';
    title: string;
    body: string;
    tokens: string[];
    points: number;
}

export interface AtsPillar {
    score: number;
    max: number;
    [key: string]: unknown;
}

export interface AtsReport {
    score: number;
    rating: AtsRating;
    role: string;
    target_title: string;
    completion: number;
    pillars: {
        keywords: AtsPillar & { matched: number; total: number; action_verbs: number };
        formatting: AtsPillar & { issues: string[] };
        completeness: AtsPillar & { sections: Record<string, boolean>; missing: string[]; completion: number };
        syntax: AtsPillar & { issues: string[] };
    };
    keywords: AtsKeyword[];
    fixes: AtsFix[];
    passed: string[];
}

// ─── Billing ─────────────────────────────────────────────────────────────────

export interface Plan {
    id: number;
    slug: string;
    name: string;
    name_ar: string;
    description: string | null;
    description_ar: string | null;
    price: number;
    currency: string;
    cv_limit: number | null;
    duration_days: number | null;
    features: string[] | null;
    features_ar: string[] | null;
    is_popular: boolean;
    is_active: boolean;
    sort_order: number;
}

export type OrderStatus = 'pending' | 'review' | 'paid' | 'rejected' | 'cancelled';
export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface Payment {
    id: number;
    order_id: number;
    user_id: number;
    amount: number;
    currency: string;
    method: string;
    reference: string | null;
    payer_name: string | null;
    payer_phone: string | null;
    note: string | null;
    status: PaymentStatus;
    has_receipt: boolean;
    reviewed_at: string | null;
    admin_note: string | null;
    created_at: string;
    user?: Pick<User, 'id' | 'name' | 'email' | 'avatar'>;
    order?: Pick<Order, 'id' | 'number' | 'plan_name' | 'status'>;
    reviewer?: { id: number; name: string } | null;
}

export interface Subscription {
    id: number;
    user_id: number;
    plan_id: number | null;
    order_id: number | null;
    name: string;
    source: 'purchase' | 'gift' | 'bonus';
    cv_limit: number | null;
    cvs_used: number;
    remaining: number | null;
    is_usable: boolean;
    starts_at: string;
    ends_at: string | null;
    status: 'active' | 'cancelled';
    created_at: string;
}

export interface Order {
    id: number;
    number: string;
    user_id: number;
    plan_id: number | null;
    plan_name: string;
    amount: number;
    currency: string;
    status: OrderStatus;
    payment_method: string | null;
    admin_note: string | null;
    paid_at: string | null;
    created_at: string;
    updated_at: string;
    plan?: Plan | null;
    user?: User;
    payments?: Payment[];
    payments_count?: number;
    subscription?: Subscription | null;
}

export type PaymentMethod = {
    key: string;
    name: string;
    name_ar: string;
    enabled: boolean;
    account: string;
    account_name?: string;
    instructions: string;
    instructions_ar: string;
};

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}
