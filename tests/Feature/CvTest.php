<?php

namespace Tests\Feature;

use App\Models\Cv;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CvTest extends TestCase
{
    use RefreshDatabase;

    public function test_autosave_updates_cv_without_flash_message(): void
    {
        $user = User::factory()->create();
        $cv = $user->cvs()->create(['title' => 'Draft']);

        $this->actingAs($user)
            ->from(route('cv.edit', $cv))
            ->put(route('cv.update', $cv), ['title' => 'Autosaved Title', 'autosave' => true])
            ->assertRedirect(route('cv.edit', $cv))
            ->assertSessionMissing('success');

        $this->assertSame('Autosaved Title', $cv->fresh()->title);
    }

    public function test_manual_save_still_flashes_success(): void
    {
        $user = User::factory()->create();
        $cv = $user->cvs()->create(['title' => 'Draft']);

        $this->actingAs($user)
            ->put(route('cv.update', $cv), ['title' => 'Saved Title'])
            ->assertSessionHas('success');
    }

    public function test_home_page_offers_returning_user_their_latest_cv(): void
    {
        $user = User::factory()->create();
        $user->cvs()->create(['title' => 'Older CV']);
        $latest = $user->cvs()->create(['title' => 'Latest CV']);
        $latest->forceFill(['updated_at' => now()->addMinute()])->save();

        $this->actingAs($user)
            ->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
                ->where('latestCv.id', $latest->id)
                ->where('cvCount', 2));
    }

    public function test_home_page_for_guests_has_no_cv_data(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page->where('latestCv', null)->where('cvCount', 0));
    }

    public function test_user_can_upload_avatar_photo(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson(route('cv.avatar'), [
            // Real 1x1 PNG bytes, so the test does not depend on the GD extension.
            'avatar' => \Illuminate\Http\UploadedFile::fake()->createWithContent(
                'me.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='),
            ),
        ]);

        $response->assertOk()->assertJsonStructure(['url']);
        $path = str_replace('/storage/', '', $response->json('url'));
        \Illuminate\Support\Facades\Storage::disk('public')->assertExists($path);
    }

    public function test_avatar_upload_rejects_non_images(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson(route('cv.avatar'), [
            'avatar' => \Illuminate\Http\UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors('avatar');
    }

    public function test_guests_cannot_access_cv_index(): void
    {
        $response = $this->get(route('cv.index'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_user_can_view_cv_index(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('cv.index'));
        $response->assertOk();
    }

    public function test_user_can_create_a_cv_with_relations(): void
    {
        $user = User::factory()->create();

        $payload = [
            'title' => 'Software Engineer Resume',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'font_family' => 'inter',
            'is_published' => true,
            'personal_info' => [
                'full_name' => 'John Doe',
                'job_title' => 'Senior Developer',
                'email' => 'john@example.com',
                'phone' => '+123456789',
                'address' => 'New York, NY',
                'website' => 'https://johndoe.dev',
                'summary' => 'Experienced software engineer.',
            ],
            'experiences' => [
                [
                    'company' => 'Tech Corp',
                    'position' => 'Senior Developer',
                    'location' => 'New York, NY',
                    'start_date' => '2021-01',
                    'end_date' => '2023-12',
                    'is_current' => false,
                    'description' => 'Led backend microservices.',
                    'sort_order' => 0,
                ],
            ],
            'educations' => [
                [
                    'institution' => 'MIT',
                    'degree' => 'BSc Computer Science',
                    'field_of_study' => 'Engineering',
                    'start_date' => '2016',
                    'end_date' => '2020',
                    'is_current' => false,
                    'grade' => '3.9',
                    'sort_order' => 0,
                ],
            ],
            'skills' => [
                [
                    'name' => 'Laravel',
                    'level' => 'expert',
                    'category' => 'Backend',
                    'sort_order' => 0,
                ],
            ],
            'languages' => [
                [
                    'language' => 'English',
                    'proficiency' => 'native',
                    'sort_order' => 0,
                ],
            ],
            'projects' => [
                [
                    'title' => 'Portfolio Platform',
                    'description' => 'A dynamic portfolio generator.',
                    'link' => 'https://github.com/john/portfolio',
                    'sort_order' => 0,
                ],
            ],
        ];

        $response = $this->actingAs($user)->post(route('cv.store'), $payload);

        $this->assertDatabaseHas('cvs', [
            'user_id' => $user->id,
            'title' => 'Software Engineer Resume',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'is_published' => 1,
        ]);

        $this->assertDatabaseHas('cv_personal_infos', [
            'full_name' => 'John Doe',
            'job_title' => 'Senior Developer',
        ]);

        $this->assertDatabaseHas('cv_experiences', [
            'company' => 'Tech Corp',
            'position' => 'Senior Developer',
        ]);

        $this->assertDatabaseHas('cv_educations', [
            'institution' => 'MIT',
            'degree' => 'BSc Computer Science',
        ]);

        $this->assertDatabaseHas('cv_skills', [
            'name' => 'Laravel',
            'level' => 'expert',
        ]);

        $response->assertSessionHas('success');
    }

    public function test_user_cannot_access_or_update_another_users_cv(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $cv = Cv::create([
            'user_id' => $owner->id,
            'title' => 'Owner CV',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'font_family' => 'inter',
            'is_published' => false,
        ]);

        // Attempt edit
        $response = $this->actingAs($intruder)->get(route('cv.edit', $cv));
        $response->assertForbidden();

        // Attempt update
        $response = $this->actingAs($intruder)->put(route('cv.update', $cv), [
            'title' => 'Hacked Title',
        ]);
        $response->assertForbidden();

        // Attempt delete
        $response = $this->actingAs($intruder)->delete(route('cv.destroy', $cv));
        $response->assertForbidden();
    }

    public function test_user_can_duplicate_cv(): void
    {
        $user = User::factory()->create();

        $cv = Cv::create([
            'user_id' => $user->id,
            'title' => 'Original CV',
            'template' => 'executive',
            'theme_color' => '#4f46e5',
            'font_family' => 'inter',
            'is_published' => true,
        ]);

        $cv->skills()->create([
            'name' => 'PHP',
            'level' => 'expert',
            'sort_order' => 0,
        ]);

        $response = $this->actingAs($user)->post(route('cv.duplicate', $cv));

        $this->assertDatabaseHas('cvs', [
            'user_id' => $user->id,
            'title' => 'Original CV (Copy)',
            'template' => 'executive',
        ]);

        $this->assertEquals(2, Cv::count());
        $response->assertSessionHas('success');
    }

    public function test_user_can_delete_cv(): void
    {
        $user = User::factory()->create();

        $cv = Cv::create([
            'user_id' => $user->id,
            'title' => 'To Delete',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'font_family' => 'inter',
            'is_published' => false,
        ]);

        $response = $this->actingAs($user)->delete(route('cv.destroy', $cv));

        $this->assertDatabaseMissing('cvs', ['id' => $cv->id]);
        $response->assertRedirect(route('cv.index'));
        $response->assertSessionHas('success');
    }

    public function test_public_can_view_published_cv(): void
    {
        $user = User::factory()->create();

        $cv = Cv::create([
            'user_id' => $user->id,
            'title' => 'Published Resume',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'font_family' => 'inter',
            'is_published' => true,
        ]);

        $response = $this->get(route('cv.preview', $cv));
        $response->assertOk();
    }

    public function test_public_cannot_view_unpublished_cv(): void
    {
        $user = User::factory()->create();

        $cv = Cv::create([
            'user_id' => $user->id,
            'title' => 'Private Resume',
            'template' => 'modern',
            'theme_color' => '#2563eb',
            'font_family' => 'inter',
            'is_published' => false,
        ]);

        $response = $this->get(route('cv.preview', $cv));
        $response->assertNotFound();
    }
}
