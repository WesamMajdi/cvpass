<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CvUpdateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $cv = $this->route('cv');
        return $this->user() !== null && $cv && $cv->user_id === $this->user()->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'template' => ['nullable', 'string', 'in:classic,modern,executive,minimal,timeline,compact,elegant,creative'],
            'theme_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'font_family' => ['nullable', 'string', 'in:inter,roboto,outfit,cairo'],
            'is_published' => ['boolean'],

            'personal_info' => ['nullable', 'array'],
            'personal_info.full_name' => ['nullable', 'string', 'max:255'],
            'personal_info.job_title' => ['nullable', 'string', 'max:255'],
            'personal_info.email' => ['nullable', 'email', 'max:255'],
            'personal_info.phone' => ['nullable', 'string', 'max:50'],
            'personal_info.address' => ['nullable', 'string', 'max:255'],
            'personal_info.website' => ['nullable', 'string', 'max:255'],
            'personal_info.summary' => ['nullable', 'string', 'max:5000'],
            'personal_info.avatar_url' => ['nullable', 'string', 'max:1000'],

            'experiences' => ['nullable', 'array'],
            'experiences.*.id' => ['nullable', 'integer'],
            'experiences.*.company' => ['required', 'string', 'max:255'],
            'experiences.*.position' => ['required', 'string', 'max:255'],
            'experiences.*.location' => ['nullable', 'string', 'max:255'],
            'experiences.*.start_date' => ['nullable', 'string', 'max:50'],
            'experiences.*.end_date' => ['nullable', 'string', 'max:50'],
            'experiences.*.is_current' => ['boolean'],
            'experiences.*.description' => ['nullable', 'string', 'max:3000'],
            'experiences.*.sort_order' => ['nullable', 'integer'],

            'educations' => ['nullable', 'array'],
            'educations.*.id' => ['nullable', 'integer'],
            'educations.*.institution' => ['required', 'string', 'max:255'],
            'educations.*.degree' => ['required', 'string', 'max:255'],
            'educations.*.field_of_study' => ['nullable', 'string', 'max:255'],
            'educations.*.start_date' => ['nullable', 'string', 'max:50'],
            'educations.*.end_date' => ['nullable', 'string', 'max:50'],
            'educations.*.is_current' => ['boolean'],
            'educations.*.grade' => ['nullable', 'string', 'max:50'],
            'educations.*.sort_order' => ['nullable', 'integer'],

            'skills' => ['nullable', 'array'],
            'skills.*.id' => ['nullable', 'integer'],
            'skills.*.name' => ['required', 'string', 'max:255'],
            'skills.*.level' => ['nullable', 'string', 'in:beginner,intermediate,advanced,expert'],
            'skills.*.category' => ['nullable', 'string', 'max:100'],
            'skills.*.sort_order' => ['nullable', 'integer'],

            'languages' => ['nullable', 'array'],
            'languages.*.id' => ['nullable', 'integer'],
            'languages.*.language' => ['required', 'string', 'max:255'],
            'languages.*.proficiency' => ['nullable', 'string', 'in:basic,conversational,fluent,native'],
            'languages.*.sort_order' => ['nullable', 'integer'],

            'projects' => ['nullable', 'array'],
            'projects.*.id' => ['nullable', 'integer'],
            'projects.*.title' => ['required', 'string', 'max:255'],
            'projects.*.description' => ['nullable', 'string', 'max:3000'],
            'projects.*.link' => ['nullable', 'string', 'max:500'],
            'projects.*.sort_order' => ['nullable', 'integer'],
        ];
    }
}
