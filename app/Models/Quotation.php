<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use DomainException;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['client_id', 'project_id', 'quotation_number', 'subtotal', 'tax_amount', 'total', 'status', 'valid_until', 'notes'])]
class Quotation extends Model
{
    protected static function booted(): void
    {
        // Immutable numbering: once a quotation leaves draft (i.e. it has
        // been issued to the client) its number can never change, so
        // client references, emails and audit logs stay valid.
        static::updating(function (Quotation $quotation) {
            if ($quotation->isDirty('quotation_number')
                && $quotation->getOriginal('status') !== 'draft'
                && ! str_starts_with((string) $quotation->getOriginal('quotation_number'), 'QUO-TMP-')) {
                throw new DomainException('Quotation number cannot be changed after the quotation has been issued.');
            }
        });
    }

    public function isIssued(): bool
    {
        return $this->status !== 'draft';
    }

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total' => 'decimal:2',
            'status' => 'string',
            'valid_until' => 'date',
        ];
    }


    public function scopeFilter(Builder $query, array $filters): Builder
    {
        if (! empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['client_id']) && $filters['client_id'] !== 'all') {
            $query->where('client_id', $filters['client_id']);
        }
        if (! empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function (Builder $q) use ($search) {
                $q->where('quotation_number', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%");
            });
        }

        return $query;
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class)->orderBy('position');
    }
}
