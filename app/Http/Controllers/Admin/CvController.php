<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Cv;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CvController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $template = $request->string('template')->toString();

        $cvs = Cv::with(['user:id,name,email,avatar', 'personalInfo:id,cv_id,full_name,job_title'])
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('title', 'like', "%{$search}%")
                ->orWhereHas('personalInfo', fn ($p) => $p->where('full_name', 'like', "%{$search}%")->orWhere('job_title', 'like', "%{$search}%"))
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))))
            ->when($template !== '', fn ($q) => $q->where('template', $template))
            ->latest('updated_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/cvs/index', [
            'cvs' => $cvs,
            'templates' => Cv::selectRaw('template, COUNT(*) as total')->groupBy('template')->pluck('total', 'template'),
            'filters' => ['search' => $search, 'template' => $template],
        ]);
    }

    public function destroy(Cv $cv): RedirectResponse
    {
        $cv->delete();

        return back()->with('success', __('CV deleted successfully!'));
    }
}
