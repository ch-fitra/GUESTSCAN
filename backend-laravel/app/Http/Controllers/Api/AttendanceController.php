<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Event;
use App\Models\AttendanceLog;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AttendanceController extends Controller
{
    /**
     * User: Checkin to an event. Requires authentication.
     */
    public function checkin(Request $request, $eventId)
    {
        $user = $request->user();
        
        if ($user->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda tidak aktif. Silakan hubungi admin.'
            ], 403);
        }

        $event = Event::findOrFail($eventId);

        // Validate time
        $now = Carbon::now();
        $eventDate = Carbon::parse($event->event_date);
        
        if ($now->format('Y-m-d') !== $eventDate->format('Y-m-d')) {
            return response()->json([
                'success' => false,
                'message' => 'Event ini tidak diselenggarakan hari ini.'
            ], 400);
        }

        $startTime = Carbon::parse($event->event_date . ' ' . $event->start_time);
        $endTime = Carbon::parse($event->event_date . ' ' . $event->end_time);

        // Handle midnight crossing (e.g., 18:00 - 00:00 or 18:00 - 02:00)
        if ($endTime->lte($startTime)) {
            $endTime->addDay();
        }

        if ($now->lt($startTime)) {
            return response()->json([
                'success' => false,
                'message' => 'Event belum dimulai.'
            ], 400);
        }

        if ($now->gt($endTime)) {
            return response()->json([
                'success' => false,
                'message' => 'Event sudah selesai.'
            ], 400);
        }

        // Check for duplicate attendance
        $alreadyAttended = AttendanceLog::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->exists();

        if ($alreadyAttended) {
            return response()->json([
                'success' => false,
                'already_attended' => true,
                'message' => 'Anda sudah tercatat hadir pada event ini.',
            ]);
        }

        // Create attendance log
        $attendance = AttendanceLog::create([
            'event_id' => $event->id,
            'user_id' => $user->id,
            'verified_at' => now(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kehadiran berhasil dicatat!',
            'attendance' => $attendance,
            'event' => $event
        ]);
    }

    /**
     * Admin: Get all attendance logs.
     */
    public function index(Request $request)
    {
        $query = AttendanceLog::with(['user', 'event']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('user', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        return response()->json($query->latest()->get());
    }

    /**
     * Admin: Dashboard Summary.
     */
    public function summary()
    {
        return response()->json([
            'total_events' => Event::count(),
            'total_users' => User::where('role', 'user')->count(),
            'total_attendance' => AttendanceLog::count(),
            'recent_attendance' => AttendanceLog::with(['user', 'event'])->latest()->take(5)->get()
        ]);
    }

    /**
     * User: My attendance history.
     */
    public function myAttendance(Request $request)
    {
        $logs = AttendanceLog::with('event')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();
            
        return response()->json($logs);
    }

    /**
     * User: Dashboard stats.
     */
    public function userDashboard(Request $request)
    {
        $user = $request->user();
        $total = AttendanceLog::where('user_id', $user->id)->count();
        $recent = AttendanceLog::with('event')->where('user_id', $user->id)->latest()->take(5)->get();

        return response()->json([
            'total_attendance' => $total,
            'recent_attendance' => $recent
        ]);
    }
}
