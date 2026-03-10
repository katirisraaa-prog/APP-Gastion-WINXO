<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('users')->insert([
            [
                'id' => 1,
                'name' => 'Admin',
                'username' => 'Admin',
                'password' => '$2y$12$Zx86/hfCSpbA1VWy23HGC.v407z42ej1F5cVjErrL4n4ednM8QHSS',
            ],
            [
                'id' => 2,
                'name' => 'chab',
                'username' => 'chab',
                'password' => '1100', // Note: Unhashed in the original dump
            ]
        ]);
    }
}


