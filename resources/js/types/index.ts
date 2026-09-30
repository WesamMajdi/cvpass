import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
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
    quote: { message: string; author: string };
    auth: Auth;
    flash?: FlashMessages;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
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
