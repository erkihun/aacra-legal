<?php

declare(strict_types=1);

namespace App\Actions;

use App\Enums\AdvisoryRequestStatus;
use App\Enums\CaseStatus;
use App\Models\AdvisoryRequest;
use App\Models\LegalCase;
use App\Models\User;
use App\Support\LocalizedDateFormatter;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class BuildDashboardDataAction
{
    /**
     * @return array<string, mixed>
     */
    public function execute(User $user): array
    {
        $advisoryQuery = AdvisoryRequest::query()->visibleTo($user);
        $caseQuery = LegalCase::query()->visibleTo($user);

        return [
            'role_context' => $this->roleContext($user),
            'requester_summary' => $this->requesterSummary($user),
            'metrics' => [
                'open_cases' => (clone $caseQuery)
                    ->whereNotIn('status', [CaseStatus::CLOSED, CaseStatus::REJECTED])
                    ->count(),
                'upcoming_hearings' => (clone $caseQuery)
                    ->whereBetween('next_hearing_date', [now()->toDateString(), now()->addDays(14)->toDateString()])
                    ->count(),
                'pending_director_approvals' => (clone $advisoryQuery)
                    ->where('status', AdvisoryRequestStatus::UNDER_DIRECTOR_REVIEW)
                    ->count()
                    + (clone $caseQuery)
                        ->where('status', CaseStatus::UNDER_DIRECTOR_REVIEW)
                        ->count(),
                'advisory_awaiting_assignment' => (clone $advisoryQuery)
                    ->whereIn('status', [
                        AdvisoryRequestStatus::ASSIGNED_TO_TEAM_LEADER,
                        AdvisoryRequestStatus::ASSIGNED_TO_EXPERT,
                    ])
                    ->count(),
                'overdue_advisory_requests' => (clone $advisoryQuery)
                    ->whereDate('due_date', '<', now()->toDateString())
                    ->whereNotIn('status', [
                        AdvisoryRequestStatus::RESPONDED,
                        AdvisoryRequestStatus::CLOSED,
                        AdvisoryRequestStatus::REJECTED,
                    ])
                    ->count(),
                'judgments_recorded_this_month' => (clone $caseQuery)
                    ->whereMonth('decision_date', now()->month)
                    ->whereYear('decision_date', now()->year)
                    ->count(),
                'closed_matters_this_month' => (clone $caseQuery)
                    ->whereMonth('completed_at', now()->month)
                    ->whereYear('completed_at', now()->year)
                    ->count()
                    + (clone $advisoryQuery)
                        ->whereMonth('completed_at', now()->month)
                        ->whereYear('completed_at', now()->year)
                        ->count(),
                'monthly_completions' => [
                    'advisory' => (clone $advisoryQuery)
                        ->whereMonth('completed_at', now()->month)
                        ->whereYear('completed_at', now()->year)
                        ->count(),
                    'cases' => (clone $caseQuery)
                        ->whereMonth('completed_at', now()->month)
                        ->whereYear('completed_at', now()->year)
                        ->count(),
                ],
            ],
            'cases_by_status' => (clone $caseQuery)
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->orderBy('status')
                ->get()
                ->map(fn (LegalCase $legalCase) => [
                    'key' => $legalCase->status?->value,
                    'status' => $this->localizedStatus($legalCase->status?->value),
                    'total' => (int) $legalCase->getAttribute('total'),
                ])
                ->values(),
            'advisories_by_status' => $this->countByStatus(clone $advisoryQuery),
            'monthly_trend' => $this->monthlyTrend($advisoryQuery, $caseQuery),
            'work_by_expert' => $this->workloadByExpert($user),
            'recent_advisories' => AdvisoryRequest::query()
                ->visibleTo($user)
                ->latest('updated_at')
                ->limit(5)
                ->get(['id', 'request_number', 'subject', 'status', 'due_date']),
            'recent_cases' => LegalCase::query()
                ->visibleTo($user)
                ->latest('updated_at')
                ->limit(5)
                ->get(['id', 'case_number', 'plaintiff', 'status', 'next_hearing_date']),
            'recently_updated_matters' => $this->recentMatters($user)->all(),
        ];
    }

    /**
     * @return array<string, int>|null
     */
    private function requesterSummary(User $user): ?array
    {
        if (! $user->usesRequesterAdvisoryScope()) {
            return null;
        }

        $query = AdvisoryRequest::query()->visibleTo($user);

        return [
            'total' => (clone $query)->count(),
            'pending' => (clone $query)
                ->whereNotIn('status', [
                    AdvisoryRequestStatus::RESPONDED,
                    AdvisoryRequestStatus::CLOSED,
                    AdvisoryRequestStatus::REJECTED,
                ])
                ->count(),
            'returned' => (clone $query)->where('status', AdvisoryRequestStatus::RETURNED)->count(),
            'completed' => (clone $query)
                ->whereIn('status', [
                    AdvisoryRequestStatus::RESPONDED,
                    AdvisoryRequestStatus::CLOSED,
                ])
                ->count(),
        ];
    }

    /**
     * @return array<string, string>
     */
    private function roleContext(User $user): array
    {
        return match (true) {
            $user->hasCaseAdministrativeAccess() && $user->hasAdvisoryAdministrativeAccess() && $user->can('settings.manage') => [
                'key' => 'super_admin',
                'label' => __('dashboard.role.super_admin'),
                'description' => __('dashboard.role_description.super_admin'),
            ],
            // Directors can view audit logs too, so their role is matched before the auditor.
            $user->hasAdvisoryAdministrativeAccess() || $user->hasCaseAdministrativeAccess() => [
                'key' => 'legal_director',
                'label' => __('dashboard.role.legal_director'),
                'description' => __('dashboard.role_description.legal_director'),
            ],
            $user->can('audit.view') => [
                'key' => 'auditor',
                'label' => __('dashboard.role.auditor'),
                'description' => __('dashboard.role_description.auditor'),
            ],
            $user->canLeadLitigationWorkflow() => [
                'key' => 'litigation_team_leader',
                'label' => __('dashboard.role.litigation_team_leader'),
                'description' => __('dashboard.role_description.litigation_team_leader'),
            ],
            $user->canLeadAdvisoryWorkflow() => [
                'key' => 'advisory_team_leader',
                'label' => __('dashboard.role.advisory_team_leader'),
                'description' => __('dashboard.role_description.advisory_team_leader'),
            ],
            $user->canRespondToAdvisories() || $user->canHandleAssignedCases() => [
                'key' => 'legal_expert',
                'label' => __('dashboard.role.legal_expert'),
                'description' => __('dashboard.role_description.legal_expert'),
            ],
            $user->usesRequesterAdvisoryScope() => [
                'key' => 'department_requester',
                'label' => __('dashboard.role.department_requester'),
                'description' => __('dashboard.role_description.department_requester'),
            ],
            $user->canRegisterCases() => [
                'key' => 'registrar',
                'label' => __('dashboard.role.registrar'),
                'description' => __('dashboard.role_description.registrar'),
            ],
            default => [
                'key' => 'user',
                'label' => __('common.user'),
                'description' => __('dashboard.description'),
            ],
        };
    }

    /**
     * @return Collection<int, array<string, int|string|null>>
     */
    private function workloadByExpert(User $user): Collection
    {
        $expertQuery = User::query()
            ->where('is_active', true)
            ->withAnyPermission([
                'advisory.respond',
                'advisory-requests.respond',
                'cases.record_hearing',
                'legal-cases.update',
            ]);

        if ($user->canLeadLitigationWorkflow() || $user->canLeadAdvisoryWorkflow()) {
            $expertQuery->where('team_id', $user->team_id);
        }

        if ($user->canHandleAssignedCases() || $user->canRespondToAdvisories()) {
            $expertQuery->whereKey($user->getKey());
        }

        return $expertQuery
            ->get()
            ->map(fn (User $expert) => [
                'id' => $expert->id,
                'name' => $expert->name,
                'avatar_url' => $expert->avatarUrl(),
                'advisory' => AdvisoryRequest::query()->where('assigned_legal_expert_id', $expert->getKey())->count(),
                'cases' => LegalCase::query()->where('assigned_legal_expert_id', $expert->getKey())->count(),
            ])
            ->sortByDesc(fn (array $workload) => $workload['advisory'] + $workload['cases'])
            ->values();
    }

    /**
     * @return Collection<int, array<string, string|null>>
     */
    private function recentMatters(User $user): Collection
    {
        $advisories = AdvisoryRequest::query()
            ->visibleTo($user)
            ->latest('updated_at')
            ->limit(6)
            ->get()
            ->map(fn (AdvisoryRequest $advisoryRequest) => [
                'id' => $advisoryRequest->id,
                'module' => __('modules.advisory'),
                'reference' => $advisoryRequest->request_number,
                'subject' => $advisoryRequest->subject,
                'status' => $advisoryRequest->status?->value,
                'updated_at' => $advisoryRequest->updated_at?->toIso8601String(),
                'route' => route('advisory.show', $advisoryRequest),
            ]);

        $cases = LegalCase::query()
            ->visibleTo($user)
            ->latest('updated_at')
            ->limit(6)
            ->get()
            ->map(fn (LegalCase $legalCase) => [
                'id' => $legalCase->id,
                'module' => __('modules.case'),
                'reference' => $legalCase->case_number,
                'subject' => $this->caseSubject($legalCase->plaintiff, $legalCase->defendant),
                'status' => $legalCase->status?->value,
                'updated_at' => $legalCase->updated_at?->toIso8601String(),
                'route' => route('cases.show', $legalCase),
            ]);

        return $advisories
            ->concat($cases)
            ->sortByDesc('updated_at')
            ->take(8)
            ->values();
    }

    /**
     * Rows per status value, largest first, for the distribution charts.
     *
     * @param  \Illuminate\Database\Eloquent\Builder<\Illuminate\Database\Eloquent\Model>  $query
     * @return list<array{key: string, total: int}>
     */
    private function countByStatus($query): array
    {
        return $query
            ->reorder()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->get()
            ->map(fn ($row) => [
                'key' => (string) ($row->status instanceof \BackedEnum ? $row->status->value : $row->status),
                'total' => (int) $row->getAttribute('total'),
            ])
            ->filter(fn (array $row) => $row['key'] !== '' && $row['total'] > 0)
            ->sortByDesc('total')
            ->values()
            ->all();
    }

    /**
     * Matters opened in each of the last six months (oldest first), one count per module.
     *
     * @return list<array{month: string, label: string, advisory: int, cases: int}>
     */
    private function monthlyTrend($advisoryQuery, $caseQuery): array
    {
        $months = [];

        foreach ($this->trendPeriods() as [$label, $start, $end]) {
            $range = [$start, $end];

            $months[] = [
                'month' => $start->format('Y-m-d'),
                'label' => $label,
                'advisory' => (clone $advisoryQuery)->whereBetween('created_at', $range)->count(),
                'cases' => (clone $caseQuery)->whereBetween('created_at', $range)->count(),
            ];
        }

        return $months;
    }

    /**
     * The last six months, oldest first, as [label, start, end]. Amharic uses
     * Ethiopian months, with the five or six days of Pagume counted in Nehase;
     * English uses Gregorian months.
     *
     * @return list<array{0: string, 1: CarbonImmutable, 2: CarbonImmutable}>
     */
    private function trendPeriods(): array
    {
        $timezone = (string) config('app.timezone', 'Africa/Addis_Ababa');
        $today = CarbonImmutable::now($timezone);
        $periods = [];

        if (app()->getLocale() !== 'am') {
            for ($offset = 5; $offset >= 0; $offset--) {
                $start = $today->startOfMonth()->subMonthsNoOverflow($offset);
                $periods[] = [$start->translatedFormat('M Y'), $start, $start->endOfMonth()];
            }

            return $periods;
        }

        [$year, $month] = LocalizedDateFormatter::gregorianToEthiopian((int) $today->format('Y'), (int) $today->format('n'), (int) $today->format('j'));
        $month = min($month, 12);

        for ($offset = 5; $offset >= 0; $offset--) {
            $index = ($year * 12 + $month - 1) - $offset;
            [$periodYear, $periodMonth] = [intdiv($index, 12), $index % 12 + 1];
            [$nextYear, $nextMonth] = $periodMonth === 12 ? [$periodYear + 1, 1] : [$periodYear, $periodMonth + 1];

            $start = CarbonImmutable::create(...[...LocalizedDateFormatter::ethiopianToGregorian($periodYear, $periodMonth, 1), 0, 0, 0, $timezone]);
            $end = CarbonImmutable::create(...[...LocalizedDateFormatter::ethiopianToGregorian($nextYear, $nextMonth, 1), 0, 0, 0, $timezone])->subSecond();

            $periods[] = [LocalizedDateFormatter::ETHIOPIAN_MONTHS[$periodMonth].' '.$periodYear, $start, $end];
        }

        return $periods;
    }

    private function localizedStatus(?string $status): string
    {
        if ($status === null || $status === '') {
            return __('common.not_available');
        }

        return __("status.{$status}");
    }

    private function caseSubject(?string $plaintiff, ?string $defendant): string
    {
        return sprintf(
            '%s %s %s',
            $plaintiff ?: __('common.not_available'),
            __('common.versus'),
            $defendant ?: __('common.not_available'),
        );
    }
}
