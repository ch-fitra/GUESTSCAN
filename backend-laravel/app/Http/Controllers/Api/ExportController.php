<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GuestScan;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\ScansExport;
use Illuminate\Http\Request;

class ExportController extends Controller
{
    public function export()
    {
        return Excel::download(new ScansExport, 'attendance_report.xlsx');
    }
}
