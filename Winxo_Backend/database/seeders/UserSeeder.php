<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('users')->insert([
            [
                'id' => 1,
                'name' => 'Admin',
                'username' => 'admin',
                'password' => Hash::make('123456'),
            ],
            [
                'id' => 2,
                'name' => 'chab',
                'username' => 'chab',
                'password' => Hash::make('1100'),
            ]
        ]);
    }
}