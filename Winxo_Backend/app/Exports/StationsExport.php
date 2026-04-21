<?php

namespace App\Exports;

use App\Models\Station;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class StationsExport
{
    protected array $filters;

    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }

    public function download(string $filename = 'stations_export.xlsx')
    {
        $query = Station::query();
        // gestion de la selection
        if (!empty($this->filters['ids'])) {
            $ids = explode(',', $this->filters['ids']);
            $query->whereIn('id', $ids);
        }
        else {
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
            // TPE filters
            $tpeMin = $this->filters['tpe_min'] ?? '';
            if ($tpeMin !== '' && is_numeric($tpeMin)) {
                $query->whereRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) >= ?', [(int)$tpeMin]);
            }
            // veriphone filter
            $veriphoneMin = $this->filters['veriphone_min'] ?? '';
            if ($veriphoneMin !== '' && is_numeric($veriphoneMin)) {
                $query->where('nombre_de_tpe_veriphone', '>=', (int)$veriphoneMin);
            }
            //SNTL filter
            $sntlFilter = $this->filters['sntl_filter'] ?? 'all';
            if ($sntlFilter === 'oui') {
                $query->where('SNTL', true);
            }
            elseif ($sntlFilter === 'non') {
                $query->where(function ($q) {
                    $q->where('SNTL', false)->orWhereNull('SNTL');
                });
            }
            // ── Operateur filter ──
            $operateurFilter = $this->filters['operateur_filter'] ?? 'all';
            if ($operateurFilter !== 'all' && $operateurFilter) {
                $query->whereHas('sims', function ($q) use ($operateurFilter) {
                    $q->where('operator', $operateurFilter);
                });
            }

        }
        // 1. D'ABORD : Appliquer le tri
        $sortBy = $this->filters['sort_by'] ?? 'nom_station';
        $sortDir = (isset($this->filters['sort_dir']) && $this->filters['sort_dir'] === 'desc') ? 'desc' : 'asc';

        $allowedSorts = ['code_sap', 'nom_station', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];

        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . $sortDir);
        } elseif ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir);
        } else {
            // Tri par défaut obligatoire pour la cohérence
            $query->orderBy('nom_station', 'asc');
        }

        // 2. ENSUITE : Récupérer les données avec les relations
        $stations = $query->with(['fusions', 'sims', 'peplinks', 'fibreOptiques', 'onduleurs', 'socles'])->get();
        // chergement des relations 
        
        // config tableau excel
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Liste des stations');

        // mapping des colonnes 
        $colMap = [
            'code_sap'             => ['Code SAP', fn($s) => $s->code_sap],
            'nom_station'          => ['Nom de station', fn($s) => $s->nom_station],
            'type_station'         => ['Type Station', fn($s) => $s->type_station],
            'statut_de_la_station' => ['Statut', fn($s) => $s->statut_de_la_station],
            
            // Champs de ta capture d'écran
            'fidelite'             => ['Fidélité', fn($s) => $s->fidelite],
            'telejaugeage_installe' => ['Téléjaugeage', fn($s) => $s->telejaugeage_installe],
            
            // Relations (Assure-toi que ces noms correspondent à tes modèles)
            'peplink'              => ['Peplink (S/N)', fn($s) => $s->peplinks->pluck('num_serie')->join(', ') ?: 'Non'],
            'fibre_optique'        => ['Fibre Optique', fn($s) => $s->fibreOptiques->pluck('num_serie')->join(', ') ?: 'Non'],
            'fusion_installe'      => ['Fusion (S/N)', fn($s) => $s->fusions->pluck('num_serie_fusion')->join(', ') ?: 'Non'],
            'onduleur'             => ['Onduleur (S/N)', fn($s) => $s->onduleurs->pluck('num_serie')->join(', ') ?: 'Non'],
            'socle'                => ['Socle (S/N)', fn($s) => $s->socles->pluck('socle_serie')->join(', ') ?: 'Non'],
            
            // Compteurs TPE
            'tpe_total'            => ['TPE Total', fn($s) => ($s->nombre_de_tpe_android ?? 0) + ($s->nombre_de_tpe_veriphone ?? 0)],
            'SNTL'                 => ['SNTL', fn($s) => $s->SNTL ? 'Oui' : 'Non'],
        ];
        // determination des colonnes
        $selectedCols = !empty($this->filters['columns']) ? explode(',' , $this->filters['columns']) : array_keys($colMap);
        // gestion speciale pour les Sims
        $simColsIncluded = in_array('sims', $selectedCols);
        $cleanSelectedCols = array_values(array_filter($selectedCols, fn($c)=> $c !== 'sims'));
        // preparation des headers 
        $headers = [];
        $closures = [];
        foreach ($cleanSelectedCols as $c){
            if(isset($colMap[$c])){
                $headers[] = $colMap[$c][0];
                $closures[]  = $colMap[$c][1];
            }
        }
        // Ajout dynamique des colonnes SIM si cochées
        $maxSims = 0;
        if ($simColsIncluded) {
            foreach ($stations as $station) { $maxSims = max($maxSims, $station->sims->count()); }
            for ($i = 1; $i <= max($maxSims, 1); $i++) {
                $headers[] = "N° SIM {$i}";
                $headers[] = "Opérateur {$i}";
            }
        }
        // 4. STYLE ET REMPLISSAGE
        // En-tête (Bleu Winxo #0A1E3D)
        $headerStyle = [
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '0A1E3D']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ];

        $currentCol = 'A';
        foreach ($headers as $h) {
            $sheet->setCellValue($currentCol . '1', $h);
            $sheet->getColumnDimension($currentCol)->setAutoSize(true);
            $currentCol++;
        }
        $lastCol = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(count($headers));
        $sheet->getStyle("A1:{$lastCol}1")->applyFromArray($headerStyle);

        // Données
        $row = 2;
        foreach ($stations as $station) {
            $colIdx = 1;
            // Colonnes de base
            foreach ($closures as $closure) {
                $cellAddress = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colIdx++) . $row;
                $sheet->setCellValue($cellAddress, $closure($station));
            }
            // Colonnes SIM
            if ($simColsIncluded) {
                $sims = $station->sims->values();
                for ($i = 0; $i < max($maxSims, 1); $i++) {
                    $sim = $sims->get($i);
                    // N'oubliez pas d'ajouter cet import tout en haut de votre fichier StationsExport.php
                    $cellAddress1 = Coordinate::stringFromColumnIndex($colIdx++) . $row;
                    $sheet->setCellValue($cellAddress1, $sim ? $sim->num_appel : '—');

                    $cellAddress2 = Coordinate::stringFromColumnIndex($colIdx++) . $row;
                    $sheet->setCellValue($cellAddress2, $sim ? $sim->operator : '—');
                }
            }
            
            // Alternance de couleur pour les lignes
            if ($row % 2 === 0) {
                $sheet->getStyle("A{$row}:{$lastCol}{$row}")->getFill()
                      ->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('F2F2F2');
            }
            $row++;
        }

        // Bordures
        $sheet->getStyle("A1:{$lastCol}".($row-1))->getBorders()->getAllBorders()
              ->setBorderStyle(Border::BORDER_THIN)->getColor()->setRGB('CCCCCC');

        // Export du fichier
        $path = storage_path("app/{$filename}");
        $writer = new Xlsx($spreadsheet);
        $writer->save($path);

        return response()->download($path)->deleteFileAfterSend(true);


        

        // $stations = $query->with(['fusions', 'sims', 'peplinks', 'fibreOptiques', 'onduleurs', 'socles'])->get();

        $stations = $query->with(['fusions', 'sims','peplinks','onduleurs','socles'])->get();

        // ── Build spreadsheet ──
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Stations');

        // Export du fichier
        $path = storage_path("app/{$filename}");
        $writer = new Xlsx($spreadsheet);
        $writer->save($path);

        return response()->download($path)->deleteFileAfterSend(true);





        // Columns mapping
        $colMap = [
            'code_sap' => ['Code SAP', function ($s) {
            return $s->code_sap; }],
            'nom_station' => ['Nom de station', function ($s) {
            return $s->nom_station; }],
            'type_station' => ['Type', function ($s) {
            return $s->type_station; }],
            'statut_de_la_station' => ['Statut', function ($s) {
            return $s->statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'; }],
            'fusion_installe' => ['Fusion', function ($s) {
            return $s->fusions->count() > 0 ? $s->fusions->pluck('num_serie_fusion')->join(', ') : 'Non'; }],
            'peplink' => ['Peplink', function ($s) {
            return $s->peplinks->count() > 0 ? $s->peplinks->pluck('num_serie')->join(', ') : 'Non'; }],
            'fibre_optique' => ['Fibre Optique', function ($s) {
            return $s->fibreOptiques->count() > 0 ? $s->fibreOptiques->pluck('num_serie')->join(', ') : 'Non'; }],
            'telejaugeage_installe' => ['Téléjaugeage', function ($s) {
            return $s->telejaugeage_installe === 'Oui' ? 'Oui' : 'Non'; }],
            'fidelite' => ['Fidélité', function ($s) {
            return $s->fidelite === 'OUI' ? 'Oui' : 'Non'; }],
            'tpe_total' => ['TPE Total', function ($s) {
            return ($s->nombre_de_tpe_android ?? 0) + ($s->nombre_de_tpe_veriphone ?? 0); }],
            'nombre_de_tpe_android' => ['Android', function ($s) {
            return $s->nombre_de_tpe_android ?? 0; }],
            'nombre_de_tpe_veriphone' => ['Veriphone', function ($s) {
            return $s->nombre_de_tpe_veriphone ?? 0; }],
            'SNTL' => ['SNTL', function ($s) {
            return $s->SNTL ? 'Oui' : 'Non'; }],
            'onduleur' => ['Onduleur', function ($s) {
            return $s->onduleurs->count() > 0 ? $s->onduleurs->pluck('num_serie')->join(', ') : 'Non'; }],
            'socle' => ['Socle', function ($s) {
            return $s->socles->count() > 0 ? $s->socles->pluck('socle_serie')->join(', ') : 'Non'; }],
        ];

        $selectedCols = [];
        if (!empty($this->filters['columns'])) {
            $selectedCols = explode(',', $this->filters['columns']);
        }

        if (empty($selectedCols)) {
            $selectedCols = ['code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 'tpe_total', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        }

        // Determine whether SIM columns are included
        $simColsIncluded = in_array('sims', $selectedCols);

        // Remove 'sims' from selectedCols — we'll inject dynamic SIM columns instead
        $selectedCols = array_values(array_filter($selectedCols, fn($c) => $c !== 'sims' && $c !== 'sims_operateur'));

        // Build base headers and closures from non-SIM columns
        $headers = [];
        $closures = [];
        foreach ($selectedCols as $c) {
            if (isset($colMap[$c])) {
                $headers[] = $colMap[$c][0];
                $closures[] = $colMap[$c][1];
            }
        }

        // If SIMs selected: find max SIM count across all stations and add N column pairs
        $maxSims = 0;
        if ($simColsIncluded) {
            foreach ($stations as $station) {
                $maxSims = max($maxSims, $station->sims->count());
            }
            $maxSims = max($maxSims, 1); // at least 1 pair
            for ($i = 1; $i <= $maxSims; $i++) {
                $headers[] = "N° SIM {$i}";
                $headers[] = "Opérateur {$i}";
            }
        }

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

        $lastColIndex = count($headers);
        $lastCol = $lastColIndex > 0 ? \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($lastColIndex) : 'A';

        if ($lastColIndex > 0) {
            $sheet->getStyle("A1:{$lastCol}1")->applyFromArray($headerStyle);
            $sheet->getRowDimension(1)->setRowHeight(30);
        }

        // Data rows — one row per station
        $row = 2;
        foreach ($stations as $station) {
            $colNum = 1;

            // Base columns
            foreach ($closures as $closure) {
                $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colNum);
                $sheet->setCellValue("{$colLetter}{$row}", $closure($station));
                $colNum++;
            }

            // Dynamic SIM columns
            if ($simColsIncluded) {
                $simsCollection = $station->sims->values();
                for ($i = 0; $i < $maxSims; $i++) {
                    $sim = $simsCollection->get($i);
                    $numAppelLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colNum);
                    $operatorLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colNum + 1);
                    $sheet->setCellValue("{$numAppelLetter}{$row}", $sim ? $sim->num_appel : '—');
                    $sheet->setCellValue("{$operatorLetter}{$row}", $sim ? ($sim->operator ?? '—') : '—');
                    $colNum += 2;
                }
            }

            // Alternate row shading
            if ($row % 2 === 0 && $lastColIndex > 0) {
                $sheet->getStyle("A{$row}:{$lastCol}{$row}")->applyFromArray([
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F8F9FC']],
                ]);
            }

            $row++;
        }

        // Border on all data
        $lastRow = $row - 1;
        if ($lastRow >= 1 && $lastColIndex > 0) {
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
