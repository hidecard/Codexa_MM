<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_task_comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_task_id')->constrained('project_tasks')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('body');
            $table->timestamps();
            $table->index(['project_task_id', 'created_at']);
        });

        Schema::table('project_milestones', function (Blueprint $table) {
            $table->foreignId('assigned_to')->nullable()->after('project_id')
                ->constrained('users')->nullOnDelete();
        });

        Schema::create('milestone_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_milestone_id')->constrained('project_milestones')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->cascadeOnDelete();
            $table->string('file_path');
            $table->string('original_name')->nullable();
            $table->string('file_type')->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('milestone_attachments');
        Schema::table('project_milestones', function (Blueprint $table) {
            $table->dropConstrainedForeignId('assigned_to');
        });
        Schema::dropIfExists('project_task_comments');
    }
};
