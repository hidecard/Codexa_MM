<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;

/**
 * Consistent JSON envelope for /api/v1:
 *   success: { success: true, data: ..., meta?: { pagination: {...} } }
 *   error:   { success: false, error: { code, message, details? } }
 * Error responses are produced centrally in bootstrap/app.php.
 */
abstract class ApiController extends Controller
{
    protected function success(mixed $data, int $status = 200, array $meta = []): JsonResponse
    {
        $payload = ['success' => true, 'data' => $data];
        if ($meta !== []) {
            $payload['meta'] = $meta;
        }

        return response()->json($payload, $status);
    }

    /** @param  callable(mixed): array<string, mixed>  $map */
    protected function paginated(LengthAwarePaginator $paginator, callable $map): JsonResponse
    {
        return $this->success(
            collect($paginator->items())->map($map)->values(),
            meta: ['pagination' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ]],
        );
    }

    protected function perPage(mixed $value): int
    {
        return max(1, min(100, (int) ($value ?: 20)));
    }
}
