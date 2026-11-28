<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\NotificationFingerprint;
use App\Support\LocalizedDateFormatter;
use App\Support\SafeUrl;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function __construct(
        private readonly LocalizedDateFormatter $dateFormatter,
    ) {}

    public function index(Request $request): Response
    {
        $allNotifications = $request->user()
            ->notifications()
            ->latest()
            ->get();

        $notifications = NotificationFingerprint::deduplicate($allNotifications);
        $page = LengthAwarePaginator::resolveCurrentPage();
        $perPage = 12;
        $pageItems = $notifications
            ->slice(($page - 1) * $perPage, $perPage)
            ->values()
            ->map(fn (DatabaseNotification $notification) => $this->transformNotification($notification));

        $paginator = new LengthAwarePaginator(
            $pageItems,
            $notifications->count(),
            $perPage,
            $page,
            [
                'path' => $request->url(),
                'query' => $request->query(),
            ],
        );

        return Inertia::render('Notifications/Index', [
            'notifications' => $paginator,
        ]);
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back()->with('success', __('Notifications marked as read.'));
    }

    public function markRead(Request $request, string $notification): RedirectResponse
    {
        $target = $request->user()
            ->notifications()
            ->whereKey($notification)
            ->firstOrFail();

        $fingerprint = NotificationFingerprint::fromDatabaseNotification($target);
        $matchingIds = $request->user()
            ->notifications()
            ->get()
            ->filter(fn (DatabaseNotification $candidate): bool => NotificationFingerprint::fromDatabaseNotification($candidate) === $fingerprint)
            ->pluck('id');

        $request->user()
            ->notifications()
            ->whereKey($matchingIds)
            ->update(['read_at' => now()]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    /**
     * The newest notifications for the top bar's bell panel, deduplicated like
     * the full list and shaped the same way.
     *
     * @return list<array<string, mixed>>
     */
    public function recentFor(User $user, int $limit = 6): array
    {
        return NotificationFingerprint::deduplicate($user->notifications()->latest()->limit(50)->get())
            ->take($limit)
            ->values()
            ->map(fn (DatabaseNotification $notification) => $this->transformNotification($notification))
            ->all();
    }

    private function transformNotification(DatabaseNotification $notification): array
    {
        $type = (string) ($notification->data['type'] ?? $notification->type);

        return [
            'id' => $notification->id,
            'dedupe_key' => NotificationFingerprint::fromDatabaseNotification($notification),
            'type' => $type,
            'type_label' => $this->notificationTypeLabel($type),
            'title' => $this->notificationTitle($type, $notification),
            'message' => $this->notificationMessage($type, $notification),
            'data' => $notification->data,
            'related_label' => $notification->data['request_number'] ?? $notification->data['case_number'] ?? null,
            'url' => SafeUrl::appRelativePath(is_string($notification->data['url'] ?? null) ? $notification->data['url'] : null),
            'read_at' => $notification->read_at?->toIso8601String(),
            'created_at' => $notification->created_at?->toIso8601String(),
        ];
    }

    private function notificationTypeLabel(string $type): string
    {
        return match ($type) {
            'advisory.assigned' => __('notifications.feed.types.advisory_assigned'),
            'advisory.response_recorded' => __('notifications.feed.types.advisory_response_recorded'),
            'advisory.overdue' => __('notifications.feed.types.advisory_overdue'),
            'case.assigned' => __('notifications.feed.types.case_assigned'),
            'case.upcoming_hearing' => __('notifications.feed.types.case_upcoming_hearing'),
            'case.appeal_deadline' => __('notifications.feed.types.case_appeal_deadline'),
            default => __('notifications.feed.types.general'),
        };
    }

    private function notificationTitle(string $type, DatabaseNotification $notification): string
    {
        return match ($type) {
            'advisory.assigned' => __('notifications.feed.titles.advisory_assigned'),
            'advisory.response_recorded' => __('notifications.feed.titles.advisory_response_recorded'),
            'advisory.overdue' => __('notifications.feed.titles.advisory_overdue'),
            'case.assigned' => __('notifications.feed.titles.case_assigned'),
            'case.upcoming_hearing' => __('notifications.feed.titles.case_upcoming_hearing'),
            'case.appeal_deadline' => __('notifications.feed.titles.case_appeal_deadline'),
            default => (string) ($notification->data['title'] ?? __('Notification')),
        };
    }

    private function notificationMessage(string $type, DatabaseNotification $notification): string
    {
        return match ($type) {
            'advisory.assigned' => __('notifications.feed.messages.advisory_assigned', [
                'subject' => $notification->data['subject'] ?? __('common.not_available'),
                'assigned_by' => $notification->data['assigned_by'] ?? __('common.not_available'),
            ]),
            'advisory.response_recorded' => __('notifications.feed.messages.advisory_response_recorded', [
                'subject' => $notification->data['subject'] ?? __('common.not_available'),
                'responder_name' => $notification->data['responder_name'] ?? __('common.not_available'),
                'responded_at' => $this->localizedDateTimeValue($notification->data['responded_at'] ?? null),
            ]),
            'advisory.overdue' => __('notifications.feed.messages.advisory_overdue', [
                'due_date' => $this->localizedDateValue($notification->data['due_date'] ?? null),
            ]),
            'case.assigned' => __('notifications.feed.messages.case_assigned', [
                'assigned_by' => $notification->data['assigned_by'] ?? __('common.not_available'),
            ]),
            'case.upcoming_hearing' => __('notifications.feed.messages.case_upcoming_hearing', [
                'next_hearing_date' => $this->localizedDateValue($notification->data['next_hearing_date'] ?? null),
            ]),
            'case.appeal_deadline' => __('notifications.feed.messages.case_appeal_deadline', [
                'appeal_deadline' => $this->localizedDateValue($notification->data['appeal_deadline'] ?? null),
            ]),
            default => (string) ($notification->data['title'] ?? __('Notification')),
        };
    }

    private function localizedDateValue(mixed $value): string
    {
        return $this->dateFormatter->formatDate(
            is_string($value) ? $value : null,
            app()->getLocale(),
            null,
            __('common.not_available'),
        );
    }

    private function localizedDateTimeValue(mixed $value): string
    {
        return $this->dateFormatter->formatDateTime(
            is_string($value) ? $value : null,
            app()->getLocale(),
            null,
            __('common.not_available'),
        );
    }
}
