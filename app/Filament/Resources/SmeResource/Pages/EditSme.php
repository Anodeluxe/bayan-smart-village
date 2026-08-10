<?php

// app/Filament/Resources/SmeResource/Pages/EditSme.php
namespace App\Filament\Resources\SmeResource\Pages;

use App\Filament\Resources\SmeResource;
use Filament\Actions;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Support\Facades\Storage;

class EditSme extends EditRecord
{
    protected static string $resource = SmeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            $this->deleteLogoAction(),
            Actions\ViewAction::make(),
            Actions\DeleteAction::make(),
        ];
    }

    /**
     * Removes the logo outright — file on disk and the column — rather than
     * relying on clearing the upload field and saving the whole form. Only
     * shown when there is actually a logo to remove.
     */
    protected function deleteLogoAction(): Actions\Action
    {
        return Actions\Action::make('deleteLogo')
            ->label('Hapus Logo')
            ->icon('heroicon-o-trash')
            ->color('danger')
            ->outlined()
            ->visible(fn (): bool => filled($this->getRecord()->getRawOriginal('logo_url')))
            ->requiresConfirmation()
            ->modalHeading('Hapus logo UMKM?')
            ->modalDescription('File logo akan dihapus permanen dari server. UMKM ini akan memakai gambar bawaan sampai Anda mengunggah logo baru.')
            ->modalSubmitActionLabel('Ya, hapus')
            ->action(function (): void {
                $record = $this->getRecord();
                $path = $record->getRawOriginal('logo_url');

                // Guard against wiping an externally hosted logo: seeded records
                // store absolute URLs (e.g. picsum.photos), which are not ours
                // to delete and are not on the public disk at all.
                if (filled($path) && ! str_starts_with($path, 'http')) {
                    Storage::disk('public')->delete($path);
                }

                $record->update(['logo_url' => null]);

                // Re-hydrate the form so the upload field shows empty immediately.
                $this->fillForm();

                Notification::make()
                    ->success()
                    ->title('Logo dihapus')
                    ->send();
            });
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $record = $this->getRecord();
        
        // Handle logo_url - get raw database value instead of accessor URL
        if ($record && $record->logo_url) {
            $data['logo_url'] = $record->getRawOriginal('logo_url');
        }

        // Initialize business hours with default values for all days if not set
        if (!isset($data['business_hours']) || empty($data['business_hours'])) {
            $data['business_hours'] = [
                'Sunday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Monday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Tuesday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Wednesday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Thursday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Friday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
                'Saturday' => ['open' => '09:00', 'close' => '17:00', 'closed' => false],
            ];
        } else {
            // Ensure all days are present for existing records
            $orderedDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            foreach ($orderedDays as $day) {
                if (!isset($data['business_hours'][$day])) {
                    $data['business_hours'][$day] = ['open' => '09:00', 'close' => '17:00', 'closed' => false];
                }
            }
        }

        return $data;
    }
}
