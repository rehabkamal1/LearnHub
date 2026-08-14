<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\TeacherEarning;
use App\Models\Payment;
use App\Models\TutoringSession;

class EarningsController extends Controller
{
    public function getWallet(Request $request)
    {
        $teacherId = $request->input('teacher_id');

        if (!$teacherId) {
            return response()->json(['message' => 'teacher_id required'], 400);
        }

        $earnings = TeacherEarning::where('teacher_id', $teacherId)->get();

        $pendingBalance = $earnings->where('status', 'pending_balance')->sum('pending_amount');
        $availableBalance = $earnings->where('status', 'available_balance')->sum('available_amount');
        $withdrawn = $earnings->where('status', 'withdrawn')->sum('available_amount');

        // Also check if any pending_balance has passed 24h available_at and release it automatically
        foreach ($earnings->where('status', 'pending_balance') as $item) {
            if ($item->available_at && now()->greaterThanOrEqualTo($item->available_at)) {
                $item->update([
                    'status' => 'available_balance',
                    'available_amount' => $item->pending_amount,
                    'pending_amount' => 0,
                ]);
                $pendingBalance -= $item->pending_amount;
                $availableBalance += $item->pending_amount;
            }
        }

        return response()->json([
            'pendingBalance' => (float)$pendingBalance,
            'availableBalance' => (float)$availableBalance,
            'totalWithdrawn' => (float)$withdrawn,
            'totalEarnings' => (float)($pendingBalance + $availableBalance + $withdrawn),
            'currency' => 'EGP'
        ]);
    }
}
