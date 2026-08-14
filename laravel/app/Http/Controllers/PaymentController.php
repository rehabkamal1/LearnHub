<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\TutoringSession;
use App\Models\Payment;
use App\Models\TeacherEarning;
use Carbon\Carbon;

class PaymentController extends Controller
{
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'session_id' => 'required',
            'user_id' => 'required|exists:users,id',
            'payment_method' => 'nullable|string',
        ]);

        $rawSessionId = str_replace('ses_', '', $validated['session_id']);
        $session = TutoringSession::findOrFail($rawSessionId);

        $grossAmount = (float)$session->price;
        $platformFee = round($grossAmount * 0.15, 2); // 15% platform fee
        $teacherAmount = $grossAmount - $platformFee;  // 85% teacher net amount

        $payment = Payment::create([
            'session_id' => $session->id,
            'user_id' => $validated['user_id'],
            'gross_amount' => $grossAmount,
            'platform_fee' => $platformFee,
            'teacher_amount' => $teacherAmount,
            'payment_method' => $validated['payment_method'] ?? 'card',
            'transaction_id' => 'TXN_' . strtoupper(uniqid()),
            'status' => 'paid',
        ]);

        // Transition session to CONFIRMED
        $session->update(['status' => 'confirmed']);

        // Create Teacher Earning in pending_balance
        TeacherEarning::create([
            'teacher_id' => $session->teacher_id,
            'session_id' => $session->id,
            'payment_id' => $payment->id,
            'pending_amount' => $teacherAmount,
            'available_amount' => 0.00,
            'status' => 'pending_balance',
            'available_at' => Carbon::now()->addHours(24),
        ]);

        return response()->json([
            'message' => 'تم عملية السداد وتأكيد الحصة بنجاح!',
            'payment' => [
                'id' => $payment->id,
                'transactionId' => $payment->transaction_id,
                'grossAmount' => $grossAmount,
                'platformFee' => $platformFee,
                'teacherAmount' => $teacherAmount,
                'status' => $payment->status,
            ],
            'session' => [
                'id' => 'ses_' . $session->id,
                'status' => $session->status,
            ]
        ], 200);
    }
}
