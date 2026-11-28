<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\PermissionRegistrar;

/*
 * The complaints module has been removed from the system. This drops its
 * tables and clears everything that pointed at them: attachments and comments
 * on complaint records, complaint notifications, the complaint permissions and
 * roles, and the complaint settings group. Audit log history is kept.
 *
 * On a fresh install the tables never existed and this is a no-op.
 */
return new class extends Migration
{
    private const MORPH_TYPES = [
        'complaint',
        'complaint_category',
        'complaint_response',
        'complaint_escalation',
        'complaint_committee_decision',
        'complaint_status_history',
    ];

    private const TABLES = [
        'complaint_status_histories',
        'complaint_committee_decisions',
        'complaint_escalations',
        'complaint_responses',
        'complaints',
        'complaint_categories',
    ];

    public function up(): void
    {
        if (Schema::hasTable('attachments')) {
            DB::table('attachments')
                ->whereIn('attachable_type', self::MORPH_TYPES)
                ->orderBy('id')
                ->get(['id', 'disk', 'path'])
                ->each(function (object $attachment): void {
                    try {
                        Storage::disk($attachment->disk)->delete($attachment->path);
                    } catch (Throwable) {
                        // A missing disk or file must not stop the clean-up.
                    }
                });

            DB::table('attachments')->whereIn('attachable_type', self::MORPH_TYPES)->delete();
        }

        if (Schema::hasTable('comments')) {
            DB::table('comments')->whereIn('commentable_type', self::MORPH_TYPES)->delete();
        }

        if (Schema::hasTable('notifications')) {
            DB::table('notifications')->where('type', 'like', 'App\\\\Notifications\\\\Complaint%')->delete();
        }

        if (Schema::hasTable('system_settings')) {
            DB::table('system_settings')->where('setting_group', 'complaints')->delete();
        }

        if (Schema::hasTable('permissions')) {
            // Role and user links go with them through the permission tables' cascades.
            DB::table('permissions')
                ->where('name', 'like', 'complaints.%')
                ->orWhere('name', 'like', 'complaint-categories.%')
                ->delete();
        }

        if (Schema::hasTable('roles')) {
            DB::table('roles')->whereIn('name', ['Complaint Committee', 'Complaint Client'])->delete();
        }

        Schema::disableForeignKeyConstraints();

        foreach (self::TABLES as $table) {
            Schema::dropIfExists($table);
        }

        Schema::enableForeignKeyConstraints();

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        // The complaints module and its data are gone; there is nothing to restore.
    }
};
