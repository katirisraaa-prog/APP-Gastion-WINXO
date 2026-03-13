<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('users')->updateOrInsert(
            ['id' => 1],
            [
                'name' => 'admin',
                'username' => 'admin',
                'password' => Hash::make('0011'), // password: 0011
            ]
        );

        DB::table('users')->updateOrInsert(
            ['id' => 2],
            [
                'name' => 'chab',
                'username' => 'chab',
                'password' => Hash::make('1100'), // password: 1100
            ]
        );
    }
}