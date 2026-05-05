<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\GuestScan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GuestController extends Controller
{
    public function index(Request $request)
    {
        $query = Guest::query();

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('institution', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->latest()->get());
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
}
