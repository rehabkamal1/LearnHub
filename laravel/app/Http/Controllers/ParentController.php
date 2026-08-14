<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ParentChild;
use App\Models\User;
use App\Models\TutoringSession;

class ParentController extends Controller
{
    public function getChildren(Request $request)
    {
        $parentId = $request->input('parent_id');
        if (!$parentId) {
            return response()->json(['data' => []]);
        }

        $links = ParentChild::with('child')->where('parent_id', $parentId)->get();

        return response()->json([
            'data' => $links->map(function ($link) {
                return [
                    'id' => $link->id,
                    'childId' => $link->child ? (string)$link->child->id : null,
                    'name' => $link->child ? $link->child->name : 'طالب',
                    'avatar' => $link->child ? $link->child->avatar : 'https://ui-avatars.com/api/?name=Child',
                    'relationship' => $link->relationship,
                ];
            })
        ]);
    }

    public function addChild(Request $request)
    {
        $validated = $request->validate([
            'parent_id' => 'required|exists:users,id',
            'child_email' => 'required|email|exists:users,email',
            'relationship' => 'nullable|string',
        ]);

        $child = User::where('email', $validated['child_email'])->first();

        $link = ParentChild::firstOrCreate([
            'parent_id' => $validated['parent_id'],
            'child_id' => $child->id,
        ], [
            'relationship' => $validated['relationship'] ?? 'father',
        ]);

        return response()->json([
            'message' => 'تم ربط الطالب بحساب ولي الأمر بنجاح!',
            'child' => [
                'id' => $link->id,
                'childId' => (string)$child->id,
                'name' => $child->name,
                'avatar' => $child->avatar,
            ]
        ], 201);
    }
}
