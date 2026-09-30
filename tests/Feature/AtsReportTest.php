<?php

namespace Tests\Feature;

use App\Models\Cv;
use App\Models\User;
use App\Services\AtsEvaluatorService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AtsReportTest extends TestCase
{
    use RefreshDatabase;

    private function makeCompleteCv(User $user): Cv
    {
        $cv = $user->cvs()->create(['title' => 'SWE Resume', 'template' => 'modern']);
        $cv->personalInfo()->create([
            'full_name' => 'Omar Al-Mansoor',
            'job_title' => 'Junior Software Engineer',
            'email' => 'omar@example.com',
            'phone' => '+966 50 123 4567',
            'summary' => 'Junior software engineer building accessible React and TypeScript interfaces with Node.js APIs and SQL databases.',
        ]);
        $cv->experiences()->create([
            'company' => 'CloudTech',
            'position' => 'Frontend Intern',
            'start_date' => '2024-07',
            'end_date' => '2024-12',
            'description' => "Architected 6 React components.\nOptimized bundle size by 28%.\nDeployed CI/CD pipelines with Docker.\nImplemented unit testing with Jest.",
        ]);
        $cv->educations()->create(['institution' => 'King Saud University', 'degree' => 'B.Sc. Computer Science', 'end_date' => '2024']);
        foreach (['JavaScript', 'TypeScript', 'React', 'Node.js', 'Git', 'SQL', 'REST APIs', 'Python', 'Agile', 'Algorithms', 'Problem Solving'] as $i => $skill) {
            $cv->skills()->create(['name' => $skill, 'sort_order' => $i]);
        }

        return $cv;
    }

    public function test_complete_cv_scores_excellent_and_empty_cv_scores_poor(): void
    {
        $user = User::factory()->create();
        $service = new AtsEvaluatorService;

        $strong = $service->evaluate($this->makeCompleteCv($user));
        $this->assertGreaterThanOrEqual(85, $strong['score']);
        $this->assertSame('excellent', $strong['rating']);
        $this->assertSame('software', $strong['role']);

        $empty = $service->evaluate($user->cvs()->create(['title' => 'Blank']));
        $this->assertLessThan(60, $empty['score']);
        $this->assertSame('poor', $empty['rating']);
        $this->assertNotEmpty($empty['fixes']);
    }

    public function test_pillar_scores_respect_documented_weights(): void
    {
        $user = User::factory()->create();
        $report = (new AtsEvaluatorService)->evaluate($this->makeCompleteCv($user));

        $this->assertSame([40, 30, 20, 10], array_column($report['pillars'], 'max'));
        $this->assertSame($report['score'], array_sum(array_column($report['pillars'], 'score')));
    }

    public function test_owner_can_view_ats_report_page(): void
    {
        $user = User::factory()->create();
        $cv = $this->makeCompleteCv($user);

        $this->actingAs($user)
            ->get(route('cv.ats', $cv))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('cv/ats')->has('report.score')->has('report.pillars.keywords'));
    }

    public function test_arabic_locale_cookie_renders_rtl_and_translated_findings(): void
    {
        $user = User::factory()->create();
        $cv = $user->cvs()->create(['title' => 'Blank']);

        $response = $this->actingAs($user)
            ->withUnencryptedCookie('cvpass_locale', 'ar')
            ->get(route('cv.ats', $cv));

        $response->assertOk()->assertSee('dir="rtl"', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->where('report.passed.0', 'عناوين أقسام قياسية (الخبرة، التعليم، المهارات)')
            ->where('report.pillars.completeness.missing.0', 'بيانات التواصل'));
    }

    public function test_english_is_default_locale(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('cv.index'))->assertSee('dir="ltr"', false);
    }

    public function test_new_templates_can_be_saved_and_creative_is_penalised(): void
    {
        $user = User::factory()->create();
        $cv = $this->makeCompleteCv($user);
        $service = new AtsEvaluatorService;

        foreach (['classic', 'timeline', 'compact', 'elegant'] as $template) {
            $this->actingAs($user)->put(route('cv.update', $cv), ['title' => 'SWE', 'template' => $template])->assertSessionHasNoErrors();
            $this->assertSame(30, $service->evaluate($cv->fresh())['pillars']['formatting']['score'], "$template should be ATS-safe");
        }

        $this->actingAs($user)->put(route('cv.update', $cv), ['title' => 'SWE', 'template' => 'creative'])->assertSessionHasNoErrors();
        $this->assertSame(20, $service->evaluate($cv->fresh())['pillars']['formatting']['score']);

        $this->actingAs($user)->put(route('cv.update', $cv), ['title' => 'SWE', 'template' => 'not-a-template'])->assertSessionHasErrors('template');
    }

    public function test_other_users_cannot_view_ats_report(): void
    {
        $cv = $this->makeCompleteCv(User::factory()->create());

        $this->actingAs(User::factory()->create())->get(route('cv.ats', $cv))->assertForbidden();
    }

    public function test_dashboard_lists_cvs_with_ats_summary(): void
    {
        $user = User::factory()->create();
        $this->makeCompleteCv($user);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('cv/index')->has('cvs.0.ats.score')->has('cvs.0.ats.completion'));
    }
}
