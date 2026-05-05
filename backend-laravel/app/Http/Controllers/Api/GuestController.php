<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\GuestScan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GuestController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Guest::query();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('institution', 'like', "%{$search}%")
                  ->orWhere('guest_code', 'like', "%{$search}%");
        }

        return response()->json($query->latest()->get());
    }

    /**
     * Guest self-registration (Public)
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:guests,email',
            'password' => 'required|string|min:6',
            'phone' => 'required|string|max:20',
            'institution' => 'required|string|max:255',
        ]);

        $guestCode = 'GST-' . strtoupper(Str::random(6));

        $guest = Guest::create([
            'guest_code' => $guestCode,
            'qr_value' => $guestCode,
            'name' => $request->name,
            'email' => $request->email,
            'password' => bcrypt($request->password),
            'phone' => $request->phone,
            'institution' => $request->institution,
        ]);

        $token = $guest->createToken('guest_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Registrasi berhasil. Silakan login.',
            'guest' => $guest,
            'token' => $token
        ], 201);
    }

    /**
     * Guest Login
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $guest = Guest::where('email', $request->email)->first();

        if (!$guest || !\Illuminate\Support\Facades\Hash::check($request->password, $guest->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.'
            ], 401);
        }

        $token = $guest->createToken('guest_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil',
            'guest' => $guest,
            'token' => $token
        ]);
    }

    /**
     * Get Master QR Token (For Admin Display)
     */
    public function getMasterQR()
    {
        // Simple token based on date and a secret
        $token = 'MASTER-' . date('Ymd') . '-' . substr(md5(config('app.key')), 0, 8);
        
        return response()->json([
            'token' => $token,
            'expires_at' => date('Y-m-d 23:59:59')
        ]);
    }

    /**
     * Guest-side scanning (Guest scans Admin's QR)
     */
    public function selfScan(Request $request)
    {
        $request->validate([
            'guest_id' => 'required|exists:guests,id',
            'master_token' => 'required',
            'purpose' => 'required|string|max:255'
        ]);

        $expectedToken = 'MASTER-' . date('Ymd') . '-' . substr(md5(config('app.key')), 0, 8);

        if ($request->master_token !== $expectedToken) {
            return response()->json([
                'success' => false,
                'message' => 'QR Code tidak valid atau sudah kadaluarsa.'
            ], 400);
        }

        // Check if already scanned today
        $alreadyScanned = GuestScan::where('guest_id', $request->guest_id)
            ->whereDate('scanned_at', now())
            ->exists();

        if ($alreadyScanned) {
            $scan = GuestScan::where('guest_id', $request->guest_id)
                ->whereDate('scanned_at', now())
                ->first();
            
            return response()->json([
                'success' => false,
                'message' => 'Anda sudah tercatat hadir hari ini.',
                'guest' => Guest::find($request->guest_id),
                'scanned_at' => $scan->scanned_at
            ], 409);
        }

        // Update guest's purpose for this specific visit
        $guest = Guest::find($request->guest_id);
        $guest->update(['purpose' => $request->purpose]);

        $scan = GuestScan::create([
            'guest_id' => $request->guest_id,
            'scanned_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kehadiran berhasil dicatat!',
            'guest' => $guest,
            'scanned_at' => $scan->scanned_at
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'institution' => 'required|string|max:255',
            'purpose' => 'nullable|string',
            'guest_code' => 'required|string|unique:guests,guest_code',
        ]);

        $guest = Guest::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'institution' => $request->institution,
            'purpose' => $request->purpose,
            'guest_code' => $request->guest_code,
            'qr_value' => $request->guest_code, // Automatically set qr_value to guest_code
        ]);

        return response()->json($guest, 201);
    }

    public function update(Request $request, $id)
    {
        $guest = Guest::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|required|string|max:20',
            'institution' => 'sometimes|required|string|max:255',
            'purpose' => 'nullable|string',
            'guest_code' => 'sometimes|required|string|unique:guests,guest_code,' . $id,
        ]);

        $guest->update($request->all());

        if ($request->has('guest_code')) {
            $guest->update(['qr_value' => $request->guest_code]);
        }

        return response()->json($guest);
    }

    public function destroy($id)
    {
        $guest = Guest::findOrFail($id);
        $guest->delete();

        return response()->json(['message' => 'Guest deleted successfully']);
    }

    public function scan(Request $request)
    {
        $request->validate(['qr_value' => 'required|string']);

        $guest = Guest::where('qr_value', $request->qr_value)->first();

        if (!$guest) {
            return response()->json(['message' => 'QR tidak ditemukan'], 404);
        }

        $alreadyScanned = GuestScan::where('guest_id', $guest->id)->exists();

        if ($alreadyScanned) {
            return response()->json([
                'message' => 'Tamu sudah tercatat',
                'guest' => $guest,
                'scan' => GuestScan::where('guest_id', $guest->id)->first()
            ], 409);
        }

        $scan = GuestScan::create([
            'guest_id' => $guest->id,
            'scanned_at' => now(),
        ]);

        return response()->json([
            'message' => 'Berhasil scan tamu',
            'guest' => [
                'name' => $guest->name,
                'phone' => $guest->phone,
                'institution' => $guest->institution,
                'purpose' => $guest->purpose,
            ],
            'scanned_at' => $scan->scanned_at->format('H:i:s d-m-Y'),
        ]);
    }

    public function dashboard()
    {
        $totalGuests = Guest::count();
        $totalPresent = GuestScan::count();
        $presentToday = GuestScan::whereDate('scanned_at', now()->toDateString())->count();

        return response()->json([
            'total_guests' => $totalGuests,
            'total_present' => $totalPresent,
            'present_today' => $presentToday,
        ]);
    }

    public function scans()
    {
        $scans = GuestScan::with('guest')->latest()->get();
        return response()->json($scans);
    }

    public function guestHistory($id)
    {
        $scans = GuestScan::where('guest_id', $id)
            ->latest('scanned_at')
            ->get();
            
        return response()->json($scans);
    }
}
