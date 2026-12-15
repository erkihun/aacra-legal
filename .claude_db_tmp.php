<?php
require 'vendor/autoload.php';$a=require 'bootstrap/app.php';$a->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$n='aclcms_claude_test_770735863632';
if($argv[1]==='create') DB::statement("CREATE DATABASE `$n` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
if($argv[1]==='drop') DB::statement("DROP DATABASE `$n`");
if($argv[1]==='name') echo DB::connection()->getDatabaseName();
if($argv[1]==='counts') echo DB::connection()->getDatabaseName(),' users=',DB::table('users')->count(),' posts=',DB::table('public_posts')->count(),' settings=',DB::table('system_settings')->count(),"\n";
