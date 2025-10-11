<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Buat permissions terlebih dahulu
        $permissions = [
            'view_any_registration',
            'view_registration',
            'create_registration',
            'update_registration',
            'delete_registration',
            'delete_any_registration',
            'force_delete_registration',
            'force_delete_any_registration',
            'restore_registration',
            'restore_any_registration',
            'replicate_registration',
            'reorder_registration',
            'view_any_user',
            'view_user',
            'create_user',
            'update_user',
            'delete_user',
            'delete_any_user',
            'force_delete_user',
            'force_delete_any_user',
            'restore_user',
            'restore_any_user',
            'replicate_user',
            'reorder_user',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Buat roles
        $superAdminRole = Role::firstOrCreate(['name' => 'super_admin']); // Tambahkan ini
        $webAdminRole = Role::firstOrCreate(['name' => 'web_admin']);
        $adminViewRole = Role::firstOrCreate(['name' => 'admin_view']);
        $adminEditorRole = Role::firstOrCreate(['name' => 'admin_editor']);

        // Assign permissions ke roles
        $adminViewRole->givePermissionTo([
            'view_any_registration',
            'view_registration',
        ]);

        $adminEditorRole->givePermissionTo([
            'view_any_registration',
            'view_registration',
            'create_registration',
            'update_registration',
        ]);

        // Super admin mendapat semua permission
        $superAdminRole->givePermissionTo($permissions);

        $webAdminRole->givePermissionTo([
            'view_any_registration',
            'view_registration',
            'create_registration',
            'update_registration',
            'delete_registration',
            'delete_any_registration',
            'force_delete_registration',
            'force_delete_any_registration',
            'restore_registration',
            'restore_any_registration',
            'replicate_registration',
            'reorder_registration',
            'view_any_user',
            'view_user',
            'create_user',
            'update_user',
            'delete_user',
            'delete_any_user',
            'force_delete_user',
            'force_delete_any_user',
            'restore_user',
            'restore_any_user',
            'replicate_user',
            'reorder_user',
        ]);
    }
}