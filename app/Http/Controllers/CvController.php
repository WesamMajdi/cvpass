<?php

namespace App\Http\Controllers;

use App\Http\Requests\CvStoreRequest;
use App\Http\Requests\CvUpdateRequest;
use App\Models\Cv;
use App\Services\AtsEvaluatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CvController extends Controller
{
    /**
     * Display a listing of the user's CVs.
     */
    public function index(Request $request, AtsEvaluatorService $ats): Response
    {
        $cvs = $request->user()->cvs()
            ->with(['personalInfo', 'experiences', 'educations', 'skills', 'languages', 'projects'])
            ->withCount(['experiences', 'educations', 'skills', 'projects'])
            ->orderBy('updated_at', 'desc')
            ->get()
            ->each(fn (Cv $cv) => $cv->setAttribute('ats', $ats->summarize($cv)));

        return Inertia::render('cv/index', [
            'cvs' => $cvs,
        ]);
    }

    /**
     * Store an uploaded profile photo and return its public URL.
     */
    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $path = $request->file('avatar')->store('avatars/'.$request->user()->id, 'public');

        // Relative URL so the image loads regardless of the host used (localhost / 127.0.0.1).
        return response()->json(['url' => '/storage/'.$path]);
    }

    /**
     * Show the ATS compatibility report for a CV.
     */
    public function ats(Request $request, Cv $cv, AtsEvaluatorService $ats): Response
    {
        abort_if($cv->user_id !== $request->user()->id, 403, 'Unauthorized access to this CV.');

        return Inertia::render('cv/ats', [
            'cv' => $cv->load('personalInfo'),
            'report' => $ats->evaluate($cv),
        ]);
    }

    /**
     * Show the form for creating a new CV.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        if (! $request->user()->canCreateCv()) {
            return $this->redirectToPricing();
        }

        return Inertia::render('cv/builder', [
            'cv' => null,
            'isBasic' => $request->user()->nextCvIsBasic(),
            'basicTemplates' => Cv::BASIC_TEMPLATES,
        ]);
    }

    /**
     * Store a newly created CV in storage.
     */
    public function store(CvStoreRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        // The credit is spent in the same transaction, so a failed save gives it back.
        $cv = DB::transaction(function () use ($request, $validated) {
            $credit = $request->user()->consumeCvCredit();

            if (! $credit) {
                return null;
            }

            /** @var \App\Models\Cv $cv */
            $cv = $request->user()->cvs()->create([
                'title' => $validated['title'] ?? 'My Resume',
                'template' => Cv::allowedTemplate($validated['template'] ?? null, $credit['basic']),
                'theme_color' => $validated['theme_color'] ?? '#2563eb',
                'font_family' => $validated['font_family'] ?? 'inter',
                'is_published' => $validated['is_published'] ?? false,
                'is_basic' => $credit['basic'],
            ]);

            $this->saveRelations($cv, $validated);

            return $cv;
        });

        if (! $cv) {
            return $this->redirectToPricing();
        }

        return redirect()->route('cv.edit', $cv)->with('success', __('CV created successfully!'));
    }

    /**
     * Show the form for editing the specified CV.
     */
    public function edit(Request $request, Cv $cv, AtsEvaluatorService $ats): Response
    {
        abort_if($cv->user_id !== $request->user()->id, 403, 'Unauthorized access to this CV.');

        $cv->load([
            'personalInfo',
            'experiences',
            'educations',
            'skills',
            'languages',
            'projects',
        ]);

        return Inertia::render('cv/builder', [
            'cv' => $cv,
            'ats' => $ats->summarize($cv),
            'isBasic' => $cv->is_basic,
            'basicTemplates' => Cv::BASIC_TEMPLATES,
        ]);
    }

    /**
     * Update the specified CV in storage.
     */
    public function update(CvUpdateRequest $request, Cv $cv): RedirectResponse
    {
        abort_if($cv->user_id !== $request->user()->id, 403, 'Unauthorized access to this CV.');

        $validated = $request->validated();

        DB::transaction(function () use ($cv, $validated) {
            $cv->update([
                'title' => $validated['title'] ?? $cv->title,
                'template' => Cv::allowedTemplate($validated['template'] ?? null, $cv->is_basic, $cv->template),
                'theme_color' => $validated['theme_color'] ?? $cv->theme_color,
                'font_family' => $validated['font_family'] ?? $cv->font_family,
                'is_published' => $validated['is_published'] ?? $cv->is_published,
            ]);

            $this->saveRelations($cv, $validated);
        });

        // Background autosaves from the builder should not pop a toast every few seconds.
        if ($request->boolean('autosave')) {
            return back();
        }

        return back()->with('success', __('CV saved successfully!'));
    }

    /**
     * Remove the specified CV from storage.
     */
    public function destroy(Request $request, Cv $cv): RedirectResponse
    {
        abort_if($cv->user_id !== $request->user()->id, 403, 'Unauthorized access to this CV.');

        $cv->delete();

        return redirect()->route('cv.index')->with('success', __('CV deleted successfully!'));
    }

    /**
     * Duplicate an existing CV.
     */
    public function duplicate(Request $request, Cv $cv): RedirectResponse
    {
        abort_if($cv->user_id !== $request->user()->id, 403, 'Unauthorized access to this CV.');

        $cv->load([
            'personalInfo',
            'experiences',
            'educations',
            'skills',
            'languages',
            'projects',
        ]);

        $newCv = DB::transaction(function () use ($request, $cv) {
            $credit = $request->user()->consumeCvCredit();

            if (! $credit) {
                return null;
            }

            /** @var \App\Models\Cv $newCv */
            $newCv = $request->user()->cvs()->create([
                'title' => $cv->title . ' (Copy)',
                'template' => Cv::allowedTemplate($cv->template, $credit['basic']),
                'is_basic' => $credit['basic'],
                'theme_color' => $cv->theme_color,
                'font_family' => $cv->font_family,
                'is_published' => false,
            ]);

            if ($cv->personalInfo) {
                $newCv->personalInfo()->create(
                    $cv->personalInfo->only([
                        'full_name', 'job_title', 'email', 'phone', 'address', 'website', 'summary', 'avatar_url'
                    ])
                );
            }

            foreach ($cv->experiences as $item) {
                $newCv->experiences()->create($item->only([
                    'company', 'position', 'location', 'start_date', 'end_date', 'is_current', 'description', 'sort_order'
                ]));
            }

            foreach ($cv->educations as $item) {
                $newCv->educations()->create($item->only([
                    'institution', 'degree', 'field_of_study', 'start_date', 'end_date', 'is_current', 'grade', 'sort_order'
                ]));
            }

            foreach ($cv->skills as $item) {
                $newCv->skills()->create($item->only([
                    'name', 'level', 'category', 'sort_order'
                ]));
            }

            foreach ($cv->languages as $item) {
                $newCv->languages()->create($item->only([
                    'language', 'proficiency', 'sort_order'
                ]));
            }

            foreach ($cv->projects as $item) {
                $newCv->projects()->create($item->only([
                    'title', 'description', 'link', 'sort_order'
                ]));
            }

            return $newCv;
        });

        if (! $newCv) {
            return $this->redirectToPricing();
        }

        return redirect()->route('cv.edit', $newCv)->with('success', __('CV duplicated successfully!'));
    }

    /**
     * Preview or print a CV.
     */
    public function preview(Request $request, Cv $cv, AtsEvaluatorService $ats): Response
    {
        // Allowed if owner or if cv is published
        $isOwner = $request->user() && $cv->user_id === $request->user()->id;
        abort_if(! $isOwner && ! $cv->is_published && ! $request->user()?->isAdmin(), 404);

        $cv->load([
            'personalInfo',
            'experiences',
            'educations',
            'skills',
            'languages',
            'projects',
        ]);

        return Inertia::render('cv/preview', [
            'cv' => $cv,
            'isOwner' => (bool) $isOwner,
            'report' => $isOwner ? $ats->evaluate($cv) : null,
        ]);
    }

    /** Out of CV credits: send the user to pick a plan. */
    protected function redirectToPricing(): RedirectResponse
    {
        return redirect()->route('pricing')->with('warning', __('You have no CV credits left. Choose a plan to create a new CV.'));
    }

    /**
     * Helper to atomically sync relationships.
     */
    protected function saveRelations(Cv $cv, array $validated): void
    {
        if (isset($validated['personal_info'])) {
            $cv->personalInfo()->updateOrCreate(
                ['cv_id' => $cv->id],
                ['full_name' => $validated['personal_info']['full_name'] ?? ''] + $validated['personal_info']
            );
        }

        if (array_key_exists('experiences', $validated)) {
            $cv->experiences()->delete();
            if (!empty($validated['experiences'])) {
                foreach ($validated['experiences'] as $index => $item) {
                    $item['sort_order'] = $item['sort_order'] ?? $index;
                    $cv->experiences()->create($item);
                }
            }
        }

        if (array_key_exists('educations', $validated)) {
            $cv->educations()->delete();
            if (!empty($validated['educations'])) {
                foreach ($validated['educations'] as $index => $item) {
                    $item['sort_order'] = $item['sort_order'] ?? $index;
                    $cv->educations()->create($item);
                }
            }
        }

        if (array_key_exists('skills', $validated)) {
            $cv->skills()->delete();
            if (!empty($validated['skills'])) {
                foreach ($validated['skills'] as $index => $item) {
                    $item['sort_order'] = $item['sort_order'] ?? $index;
                    $cv->skills()->create($item);
                }
            }
        }

        if (array_key_exists('languages', $validated)) {
            $cv->languages()->delete();
            if (!empty($validated['languages'])) {
                foreach ($validated['languages'] as $index => $item) {
                    $item['sort_order'] = $item['sort_order'] ?? $index;
                    $cv->languages()->create($item);
                }
            }
        }

        if (array_key_exists('projects', $validated)) {
            $cv->projects()->delete();
            if (!empty($validated['projects'])) {
                foreach ($validated['projects'] as $index => $item) {
                    $item['sort_order'] = $item['sort_order'] ?? $index;
                    $cv->projects()->create($item);
                }
            }
        }
    }
}
