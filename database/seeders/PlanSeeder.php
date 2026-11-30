<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'slug' => 'basic',
                'name' => 'Basic',
                'name_ar' => 'الأساسية',
                'description' => 'One ATS-ready CV with the essentials, at the lowest price.',
                'description_ar' => 'سيرة ذاتية وحدة جاهزة لأنظمة ATS بالأساسيات، بأقل سعر.',
                'price' => 7,
                'cv_limit' => 1,
                'duration_days' => null,
                'is_basic' => true,
                'features' => ['1 professional CV', 'Basic templates (3)', 'Live ATS score & fixes', 'PDF export', 'Edit it anytime, forever'],
                'features_ar' => ['سيرة ذاتية احترافية وحدة', 'القوالب الأساسية (3 قوالب)', 'تقييم ATS مباشر مع الإصلاحات', 'تصدير PDF', 'تعديل غير محدود للأبد'],
                'is_popular' => false,
                'sort_order' => 0,
            ],
            [
                // Slug kept from the old single-CV plan so existing orders stay linked.
                'slug' => 'single',
                'name' => 'Double',
                'name_ar' => 'المزدوجة',
                'description' => 'Two polished, ATS-ready CVs with every feature, e.g. one in Arabic and one in English.',
                'description_ar' => 'سيرتين ذاتيتين احترافيتين بكل المميزات، مثلاً وحدة بالعربي ووحدة بالإنجليزي.',
                'price' => 9.99,
                'cv_limit' => 2,
                'duration_days' => null,
                'is_basic' => false,
                'features' => ['2 professional CVs', 'All premium templates', 'Live ATS score & fixes', 'PDF & image export', 'Edit them anytime, forever'],
                'features_ar' => ['سيرتين ذاتيتين احترافيتين', 'جميع القوالب المميزة', 'تقييم ATS مباشر مع الإصلاحات', 'تصدير PDF وصورة', 'تعديل غير محدود للأبد'],
                'is_popular' => false,
                'sort_order' => 1,
            ],
            [
                'slug' => 'monthly-10',
                'name' => 'Pro',
                'name_ar' => 'الاحترافية',
                'description' => '10 CVs over a month and a half to tailor one for each job you apply to.',
                'description_ar' => '10 سير ذاتية خلال شهر ونص، عشان تخصص سيرة لكل وظيفة بتقدم عليها.',
                'price' => 50,
                'cv_limit' => 10,
                'duration_days' => 45,
                'is_basic' => false,
                'features' => ['10 CVs for a month and a half', 'All premium templates', 'Full ATS report per CV', 'Duplicate & tailor per job', 'Arabic & English CVs', 'Priority support'],
                'features_ar' => ['10 سير ذاتية لمدة شهر ونص', 'جميع القوالب المميزة', 'تقرير ATS كامل لكل سيرة', 'نسخ السيرة وتخصيصها لكل وظيفة', 'سير بالعربية والإنجليزية', 'دعم فني بأولوية'],
                'is_popular' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'unlimited',
                'name' => 'Unlimited',
                'name_ar' => 'المفتوحة',
                'description' => 'Unlimited CVs for a month and a half, for power users, career coaches and trainers.',
                'description_ar' => 'سير ذاتية بلا حدود لمدة شهر ونص، للمحترفين والمدربين والمرشدين المهنيين.',
                'price' => 100,
                'cv_limit' => null,
                'duration_days' => 45,
                'is_basic' => false,
                'features' => ['Unlimited CVs for a month and a half', 'Everything in Pro', 'Build CVs for clients & students', 'Early access to new templates', 'VIP WhatsApp support'],
                'features_ar' => ['سير ذاتية بلا حدود لمدة شهر ونص', 'كل مزايا الباقة الاحترافية', 'أنشئ سيراً لعملائك وطلابك', 'وصول مبكر للقوالب الجديدة', 'دعم VIP عبر واتساب'],
                'is_popular' => false,
                'sort_order' => 3,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate(['slug' => $plan['slug']], $plan + ['currency' => 'ILS', 'is_active' => true]);
        }
    }
}
