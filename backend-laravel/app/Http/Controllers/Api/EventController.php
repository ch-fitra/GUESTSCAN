<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EventController extends Controller
{
    // Get all events
    public function index()
    {
        $events = Event::withCount('attendanceLogs')->orderBy('created_at', 'desc')->get();
        return response()->json($events);
    }

    // Create a new event
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'event_date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
        ]);

        $event = Event::create([
            'name' => $request->name,
            'event_date' => $request->event_date,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'qr_code' => 'EVENT-' . Str::uuid(),
        ]);

        return response()->json(['message' => 'Event created successfully', 'event' => $event], 201);
    }

    // Get specific event details with attendance
    public function show($id)
    {
        $event = Event::with(['attendanceLogs.user'])->findOrFail($id);
        return response()->json($event);
    }
    
    // Get event by QR for public checkin page info
    public function getByQr($qr_code)
    {
        $event = Event::where('qr_code', $qr_code)->firstOrFail();
        return response()->json([
            'id' => $event->id,
            'name' => $event->name,
            'event_date' => $event->event_date,
            'start_time' => $event->start_time,
            'end_time' => $event->end_time,
        ]);
    }

    // Delete an event
    public function destroy($id)
    {
        $event = Event::findOrFail($id);
        $event->delete();
        return response()->json(['message' => 'Event deleted successfully']);
    }

    // Export to CSV
    public function export($id)
    {
        $event = Event::with('attendanceLogs.user')->findOrFail($id);
        
        $fileName = 'attendance_' . Str::slug($event->name) . '_' . date('Ymd_His') . '.csv';
        
        $headers = array(
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        );

        $columns = array('No', 'Name', 'Email', 'Phone', 'Institution', 'Verified At');

        $callback = function() use($event, $columns) {
            $file = fopen('php://output', 'w');
            fputcsv($file, $columns);

            $rowCount = 1;
            foreach ($event->attendanceLogs as $log) {
                $user = $log->user;
                if ($user) {
                    $row = array(
                        $rowCount++,
                        $user->name,
                        $user->email,
                        $user->phone ?? '-',
                        $user->institution ?? '-',
                        $log->verified_at ? $log->verified_at->format('Y-m-d H:i:s') : '-'
                    );
                    fputcsv($file, $row);
                }
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
