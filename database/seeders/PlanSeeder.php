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
                'slug' => 'single',
                'name' => 'Single CV',
                'name_ar' => 'سيرة واحدة',
                'description' => 'One polished, ATS-ready CV. Perfect for a specific job application.',
                'description_ar' => 'سيرة ذاتية احترافية واحدة جاهزة لأنظمة ATS، مثالية لتقديم وظيفة محددة.',
                'price' => 9.99,
                'cv_limit' => 1,
                'duration_days' => null,
                'features' => ['1 professional CV', 'All premium templates', 'Live ATS score & fixes', 'PDF & image export', 'Edit it anytime, forever'],
                'features_ar' => ['سيرة ذاتية احترافية واحدة', 'جميع القوالب المميزة', 'تقييم ATS مباشر مع الإصلاحات', 'تصدير PDF وصورة', 'تعديل غير محدود للأبد'],
                'is_popular' => false,
                'sort_order' => 1,
            ],
            [
                'slug' => 'monthly-10',
                'name' => 'Pro Monthly',
                'name_ar' => 'الاحترافية الشهرية',
                'description' => '10 CVs every month to tailor one for each job you apply to.',
                'description_ar' => '10 سير ذاتية شهرياً لتخصيص سيرة لكل وظيفة تتقدم لها.',
                'price' => 50,
                'cv_limit' => 10,
                'duration_days' => 30,
                'features' => ['10 CVs per month', 'All premium templates', 'Full ATS report per CV', 'Duplicate & tailor per job', 'Arabic & English CVs', 'Priority support'],
                'features_ar' => ['10 سير ذاتية شهرياً', 'جميع القوالب المميزة', 'تقرير ATS كامل لكل سيرة', 'نسخ السيرة وتخصيصها لكل وظيفة', 'سير بالعربية والإنجليزية', 'دعم فني بأولوية'],
                'is_popular' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'unlimited',
                'name' => 'Unlimited',
                'name_ar' => 'المفتوحة',
                'description' => 'Unlimited CVs for power users, career coaches and trainers.',
                'description_ar' => 'سير ذاتية بلا حدود للمحترفين والمدربين والمرشدين المهنيين.',
                'price' => 100,
                'cv_limit' => null,
                'duration_days' => 30,
                'features' => ['Unlimited CVs', 'Everything in Pro', 'Build CVs for clients & students', 'Early access to new templates', 'VIP WhatsApp support'],
                'features_ar' => ['سير ذاتية بلا حدود', 'كل مزايا الباقة الاحترافية', 'أنشئ سيراً لعملائك وطلابك', 'وصول مبكر للقوالب الجديدة', 'دعم VIP عبر واتساب'],
                'is_popular' => false,
                'sort_order' => 3,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate(['slug' => $plan['slug']], $plan + ['currency' => 'ILS', 'is_active' => true]);
        }
    }
}
