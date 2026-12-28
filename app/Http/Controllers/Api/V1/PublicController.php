<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ContactInfo;
use App\Models\LegalService;
use App\Models\OrganizationProfile;
use App\Models\TeamMember;
use App\Models\WebsiteSetting;
use Illuminate\Http\JsonResponse;

class PublicController extends Controller
{
    public function health(): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'service' => 'LBH Ansor Tangerang Selatan API',
            'framework' => 'Laravel 12+',
            'version' => 'v1',
        ]);
    }

    public function bootstrap(): JsonResponse
    {
        $profile = OrganizationProfile::first();
        $contact = ContactInfo::first();
        $settings = WebsiteSetting::first();

        return response()->json([
            'profile' => $profile ? [
                'name' => $profile->name,
                'tagline' => $profile->tagline,
                'shortDescription' => $profile->short_description,
                'historyTitle' => $profile->history_title,
                'historyContent' => $profile->history_content,
                'profileContent' => $profile->profile_content,
                'vision' => $profile->vision,
                'missions' => $profile->missions ?? [],
                'values' => $profile->values ?? [],
                'communityCommitment' => $profile->community_commitment,
                'legalNote' => $profile->legal_note,
            ] : null,
            'services' => LegalService::where('is_active', true)
                ->where('status', 'published')
                ->orderBy('sort_order')
                ->get()
                ->map(fn (LegalService $s) => [
                    'id' => (string) $s->id,
                    'slug' => $s->slug,
                    'name' => $s->name,
                    'category' => $s->category,
                    'iconName' => $s->icon_name,
                    'shortDescription' => $s->short_description,
                    'fullDescription' => $s->full_description,
                    'scope' => $s->scope ?? [],
                    'consultableIssues' => $s->consultable_issues ?? [],
                    'procedures' => $s->procedures ?? [],
                    'requiredDocuments' => $s->required_documents ?? [],
                    'faqs' => $s->faqs ?? [],
                    'isActive' => (bool) $s->is_active,
                    'status' => $s->status,
                    'order' => $s->sort_order,
                ]),
            'team' => TeamMember::where('status', 'published')
                ->orderBy('sort_order')
                ->get()
                ->map(fn (TeamMember $t) => [
                    'id' => (string) $t->id,
                    'slug' => $t->slug,
                    'name' => $t->name,
                    'role' => $t->role,
                    'specialization' => $t->specialization,
                    'education' => $t->education,
                    'experience' => $t->experience,
                    'shortBio' => $t->short_bio,
                    'photoUrl' => $t->photo_url ?? '',
                    'isPlaceholder' => (bool) $t->is_placeholder,
                    'status' => $t->status,
                    'order' => $t->sort_order,
                ]),
            'activities' => Activity::where('status', 'published')
                ->orderByDesc('activity_date')
                ->get()
                ->map(fn (Activity $a) => [
                    'id' => (string) $a->id,
                    'slug' => $a->slug,
                    'title' => $a->title,
                    'category' => $a->category,
                    'date' => $a->activity_date->format('Y-m-d'),
                    'location' => $a->location,
                    'shortDescription' => $a->short_description,
                    'fullDescription' => $a->full_description,
                    'imageUrl' => $a->image_url,
                    'status' => $a->status,
                ]),
            'articleCategories' => ArticleCategory::orderBy('name')
                ->get()
                ->map(fn (ArticleCategory $c) => [
                    'id' => (string) $c->id,
                    'name' => $c->name,
                    'slug' => $c->slug,
                    'description' => $c->description ?? '',
                ]),
            'articles' => Article::where('status', 'published')
                ->orderByDesc('published_at')
                ->get()
                ->map(fn (Article $art) => [
                    'id' => (string) $art->id,
                    'slug' => $art->slug,
                    'title' => $art->title,
                    'category' => $art->category,
                    'author' => $art->author,
                    'publishedAt' => $art->published_at->format('Y-m-d'),
                    'readTimeMinutes' => $art->read_time_minutes,
                    'summary' => $art->summary,
                    'imageUrl' => $art->image_url,
                    'sections' => $art->sections ?? [],
                    'views' => $art->views,
                    'status' => $art->status,
                ]),
            'contact' => $contact ? [
                'address' => $contact->address,
                'cityRegion' => $contact->city_region,
                'whatsappNumber' => $contact->whatsapp_number,
                'whatsappDisplay' => $contact->whatsapp_display,
                'email' => $contact->email,
                'operationalHours' => $contact->operational_hours ?? [],
                'latitude' => $contact->latitude,
                'longitude' => $contact->longitude,
                'instagramUrl' => $contact->instagram_url ?? '',
                'facebookUrl' => $contact->facebook_url ?? '',
                'youtubeUrl' => $contact->youtube_url ?? '',
            ] : null,
            'settings' => $settings ? [
                'siteTitle' => $settings->site_title,
                'metaDescription' => $settings->meta_description,
                'heroHeadline' => $settings->hero_headline,
                'heroSubheadline' => $settings->hero_subheadline,
                'ctaHeadline' => $settings->cta_headline,
                'ctaDescription' => $settings->cta_description,
                'demoNoticeVisible' => (bool) $settings->demo_notice_visible,
                'laravelApiBaseUrl' => $settings->laravel_api_base_url ?? '',
            ] : null,
        ]);
    }
}
