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
    public function download(string $filename = 'stations.xlsx')
    {
        $stations = Station::all();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Stations');

        // Headers
        $headers = [
            'Code SAP',
            'Nom Station',
            'Type Station',
            'Statut',
            'Fusion Installé',
            'Téléjaugeage Installé',
            'Fidélité',
            'TPE Total',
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

        $sheet->getStyle('A1:K1')->applyFromArray($headerStyle);
        $sheet->getRowDimension(1)->setRowHeight(30);

        // Data rows
        $row = 2;
        foreach ($stations as $station) {
            $tpeTotal = ($station->nombre_de_tpe_android ?? 0) + ($station->nombre_de_tpe_veriphone ?? 0);

            $sheet->setCellValue("A{$row}", $station->code_sap);
            $sheet->setCellValue("B{$row}", $station->nom_station);
            $sheet->setCellValue("C{$row}", $station->type_station);
            $sheet->setCellValue("D{$row}", $station->statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive');
            $sheet->setCellValue("E{$row}", $station->fusion_installe === 'Oui' ? 'Oui' : 'Non');
            $sheet->setCellValue("F{$row}", $station->telejaugeage_installe === 'Oui' ? 'Oui' : 'Non');
            $sheet->setCellValue("G{$row}", $station->fidelite);
            $sheet->setCellValue("H{$row}", $tpeTotal);
            $sheet->setCellValue("I{$row}", $station->nombre_de_tpe_android ?? 0);
            $sheet->setCellValue("J{$row}", $station->nombre_de_tpe_veriphone ?? 0);
            $sheet->setCellValue("K{$row}", $station->SNTL ?? 0);

            // Alternate row shading
            if ($row % 2 === 0) {
                $sheet->getStyle("A{$row}:K{$row}")->applyFromArray([
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F8F9FC']],
                ]);
            }

            $row++;
        }

        // Border on all data
        $lastRow = $row - 1;
        $sheet->getStyle("A1:K{$lastRow}")->applyFromArray([
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'E0E0E0']]],
        ]);

        $path = storage_path("app/{$filename}");
        $writer = new Xlsx($spreadsheet);
        $writer->save($path);

        return response()->download($path)->deleteFileAfterSend(true);
    }
}
