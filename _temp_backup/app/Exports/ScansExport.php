<?php

namespace App\Exports;

use App\Models\GuestScan;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ScansExport implements FromCollection, WithHeadings, WithMapping
{
    public function collection()
    {
        return GuestScan::with('guest')->latest()->get();
    }

    public function headings(): array
    {
        return [
            'ID',
            'Nama Tamu',
            'Instansi',
            'Tujuan',
            'Waktu Scan',
        ];
    }

    public function map($scan): array
    {
        return [
            $scan->id,
            $scan->guest->name,
            $scan->guest->institution,
            $scan->guest->purpose,
            $scan->scanned_at,
        ];
    }
}
