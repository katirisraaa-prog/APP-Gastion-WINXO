<?php

namespace App\Exports;

use App\Models\Station;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

class StationsExport
{
    protected array $filters;

    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }

    public function download(string $filename = 'stations_filtered_export.xlsx')
    {
        $query = Station::query();

        // ── Search ──
        $search = $this->filters['search'] ?? '';
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('nom_station', 'like', "%{$search}%")
                    ->orWhere('code_sap', 'like', "%{$search}%");
            });
        }

        // ── Status filter ──
        $status = $this->filters['status'] ?? 'all';
        if ($status === 'active') {
            $query->where('statut_de_la_station', 'Opérationnelle');
        }
        elseif ($status === 'inactive') {
            $query->where('statut_de_la_station', '!=', 'Opérationnelle');
        }

        // ── Type filter ──
        $type = $this->filters['type'] ?? 'all';
        if ($type !== 'all' && $type) {
            $query->where('type_station', $type);
        }

        // ── Numeric filters ──
        $tpeMin = $this->filters['tpe_min'] ?? '';
        if ($tpeMin !== '' && is_numeric($tpeMin)) {
            $query->whereRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) >= ?', [(int)$tpeMin]);
        }

        $veriphoneMin = $this->filters['veriphone_min'] ?? '';
        if ($veriphoneMin !== '' && is_numeric($veriphoneMin)) {
            $query->where('nombre_de_tpe_veriphone', '>=', (int)$veriphoneMin);
        }

        $sntlFilter = $this->filters['sntl_filter'] ?? 'all';
        if ($sntlFilter === 'oui') {
            $query->where('SNTL', true);
        }
        elseif ($sntlFilter === 'non') {
            $query->where(function ($q) {
                $q->where('SNTL', false)->orWhereNull('SNTL');
            });
        }

        // ── Sorting ──
        $sortBy = $this->filters['sort_by'] ?? '';
        $sortDir = ($this->filters['sort_dir'] ?? 'asc') === 'desc' ? 'desc' : 'asc';

        $allowedSorts = ['code_sap', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir);
        }
        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . ($sortDir === 'desc' ? 'DESC' : 'ASC'));
        }

        $stations = $query->get();

        // ── Build spreadsheet ──
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Stations');

        // Headers (8 columns as requested)
        $headers = [
            'Code SAP',
            'Nom Station',
            'Type Station',
            'Statut',
            'TPE Installés',
            'TPE Android',
            'TPE Veriphone',
            'SNTL',
        ];

        $headerStyle = [
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF'], 'size' => 11],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '0A1E3D']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'CCCCCC']]],
        ];

        $col = 'A';
        foreach ($headers as $header) {
            $sheet->setCellValue($col . '1', $header);
            $sheet->getColumnDimension($col)->setAutoSize(true);
            $col++;
        }

        $lastCol = 'H'; // 8 columns A–H
        $sheet->getStyle("A1:{$lastCol}1")->applyFromArray($headerStyle);
        $sheet->getRowDimension(1)->setRowHeight(30);

        // Data rows
        $row = 2;
        foreach ($stations as $station) {
            $tpeTotal = ($station->nombre_de_tpe_android ?? 0) + ($station->nombre_de_tpe_veriphone ?? 0);

            $sheet->setCellValue("A{$row}", $station->code_sap);
            $sheet->setCellValue("B{$row}", $station->nom_station);
            $sheet->setCellValue("C{$row}", $station->type_station);
            $sheet->setCellValue("D{$row}", $station->statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive');
            $sheet->setCellValue("E{$row}", $tpeTotal);
            $sheet->setCellValue("F{$row}", $station->nombre_de_tpe_android ?? 0);
            $sheet->setCellValue("G{$row}", $station->nombre_de_tpe_veriphone ?? 0);
            $sheet->setCellValue("H{$row}", $station->SNTL ? 'Oui' : 'Non');

            // Alternate row shading
            if ($row % 2 === 0) {
                $sheet->getStyle("A{$row}:{$lastCol}{$row}")->applyFromArray([
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F8F9FC']],
                ]);
            }

            $row++;
        }

        // Border on all data
        $lastRow = $row - 1;
        if ($lastRow >= 1) {
            $sheet->getStyle("A1:{$lastCol}{$lastRow}")->applyFromArray([
                'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'E0E0E0']]],
            ]);
        }

        $path = storage_path("app/{$filename}");
        $writer = new Xlsx($spreadsheet);
        $writer->save($path);

        return response()->download($path)->deleteFileAfterSend(true);
    }
}
