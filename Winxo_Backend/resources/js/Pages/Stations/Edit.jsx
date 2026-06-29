import { useState, useMemo } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import Select from 'react-select';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';

const customSelectStyles = {
    control: (base, state) => ({
        ...base,
        borderRadius: '8px',
        borderColor: state.isFocused ? '#4338ca' : '#d1d5db',
        boxShadow: state.isFocused ? '0 0 0 1px #4338ca' : 'none',
        padding: '2px',
        fontSize: '0.9rem',
        '&:hover': { borderColor: state.isFocused ? '#4338ca' : '#9ca3af' }
    }),
    option: (base, state) => ({
        ...base,
        fontSize: '0.9rem',
        backgroundColor: state.isSelected ? '#4338ca' : state.isFocused ? '#eef2ff' : 'white',
        color: state.isSelected ? 'white' : '#374151',
        cursor: 'pointer',
        '&:active': { backgroundColor: '#4338ca', color: 'white' }
    }),
    menu: (base) => ({
        ...base,
        borderRadius: '8px',
        overflow: 'hidden',
        zIndex: 9999
    })
};

export default function Edit({ station, unlinked_socles = [], unlinked_tpes = [], unlinked_fusions = [], unlinked_onduleurs = [], unlinked_sims = [], unlinked_peplinks = [], unlinked_fibre_optiques = [] , unlinked_cameras = [] , stats}) {
    const [saved, setSaved] = useState(false);

    // Delete TPE modal state
    const [showDeleteTpeModal, setShowDeleteTpeModal] = useState(false);
    const [deleteTpeType, setDeleteTpeType] = useState(null); // 'Android' or 'Veriphone'
    const [selectedDeleteTpeId, setSelectedDeleteTpeId] = useState('');

    // Delete Socle modal state
    const [showDeleteSocleModal, setShowDeleteSocleModal] = useState(false);
    const [selectedDeleteSocleId, setSelectedDeleteSocleId] = useState('');

    // Add Socle modal state
    const [showAddSocleModal, setShowAddSocleModal] = useState(false);
    const [addSocleMode, setAddSocleMode] = useState(null);
    const [addSocleExistingId, setAddSocleExistingId] = useState('');
    const [addSocleNewSerial, setAddSocleNewSerial] = useState('');

    // Add TPE modal state
    const [showAddTpeModal, setShowAddTpeModal] = useState(false);
    const [addTpeMode, setAddTpeMode] = useState(null);
    const [addTpeType, setAddTpeType] = useState('Android');
    const [addTpeExistingId, setAddTpeExistingId] = useState('');
    const [addTpeNewSerial, setAddTpeNewSerial] = useState('');

    // Add Fusion modal state
    const [showAddFusionModal, setShowAddFusionModal] = useState(false);
    const [addFusionMode, setAddFusionMode] = useState(null);
    const [addFusionExistingId, setAddFusionExistingId] = useState('');
    const [addFusionNewSerial, setAddFusionNewSerial] = useState('');
    const [addFusionNewVersion, setAddFusionNewVersion] = useState('');

    // Delete Fusion modal state
    const [showDeleteFusionModal, setShowDeleteFusionModal] = useState(false);
    const [selectedDeleteFusionId, setSelectedDeleteFusionId] = useState('');

    // Add Onduleur modal state
    const [showAddOnduleurModal, setShowAddOnduleurModal] = useState(false);
    const [addOnduleurMode, setAddOnduleurMode] = useState(null);
    const [addOnduleurExistingId, setAddOnduleurExistingId] = useState('');
    const [addOnduleurNewSerial, setAddOnduleurNewSerial] = useState('');

    // Delete Onduleur modal state
    const [showDeleteOnduleurModal, setShowDeleteOnduleurModal] = useState(false);
    const [selectedDeleteOnduleurId, setSelectedDeleteOnduleurId] = useState('');

    // Add SIM modal state
    const [showAddSimModal, setShowAddSimModal] = useState(false);
    const [addSimMode, setAddSimMode] = useState(null);
    const [addSimExistingId, setAddSimExistingId] = useState('');
    const [addSimNewAppel, setAddSimNewAppel] = useState('');
    const [addSimNewSerie, setAddSimNewSerie] = useState('');
    const [addSimNewOperator, setAddSimNewOperator] = useState('IAM');

    // Peplink modal state
    const [showAddPeplinkModal, setShowAddPeplinkModal] = useState(false);
    const [addPeplinkMode, setAddPeplinkMode] = useState(null);
    const [addPeplinkExistingId, setAddPeplinkExistingId] = useState('');
    const [addPeplinkNewSerial, setAddPeplinkNewSerial] = useState('');
    const [addPeplinkNewPointAcces, setAddPeplinkNewPointAcces] = useState('');
    const [showDeletePeplinkModal, setShowDeletePeplinkModal] = useState(false);
    const [selectedDeletePeplinkId, setSelectedDeletePeplinkId] = useState('');

    // Fibre Optique modal state
    const [showAddFibreModal, setShowAddFibreModal] = useState(false);
    const [addFibreMode, setAddFibreMode] = useState(null);
    const [addFibreExistingId, setAddFibreExistingId] = useState('');
    const [addFibreNewSerial, setAddFibreNewSerial] = useState('');
    const [addFibreNewOperator, setAddFibreNewOperator] = useState('');
    const [showDeleteFibreModal, setShowDeleteFibreModal] = useState(false);
    const [selectedDeleteFibreId, setSelectedDeleteFibreId] = useState('');

    // Camera modal state
    const [showDeleteCameraModal, setShowDeleteCameraModal] = useState(false);
    const [selectedDeleteCameraId, setSelectedDeleteCameraId] = useState('');
    const [showAddCameraModal, setShowAddCameraModal] = useState(false);
    const [addCameraMode, setAddCameraMode] = useState(null);
    const [addCameraExistingId, setAddCameraExistingId] = useState('');
    const [addCameraNewSerial, setAddCameraNewSerial] = useState('');

    const { data, setData, put, processing, errors, setError, clearErrors, reset } = useForm({
        code_sap: station.code_sap || '',
        nom_station: station.nom_station || '',
        adresse_ip: station.adresse_ip || '',
        type_station: station.type_station || '',
        statut_de_la_station: station.statut_de_la_station || '',
        fusion_installe: station.fusion_installe || '',
        num_serie_fusion: station.fusions && station.fusions.length > 0 ? station.fusions[0].num_serie_fusion : '',
        version: station.fusions && station.fusions.length > 0 ? station.fusions[0].version : '',
        telejaugeage_installe: station.telejaugeage_installe || '',
        fidelite: station.fidelite || 'NON',
        nombre_de_tpe_android: station.nombre_de_tpe_android || 0,
        nombre_de_tpe_veriphone: station.nombre_de_tpe_veriphone || 0,
        SNTL: station.sntl || false,
        sntl_code: station.sntl_code || '',
        // Initialize these as empty arrays for NEW TPEs to be added during edit
        tpe_android_serials: [],
        tpe_veriphone_serials: [],
        onduleur_installe: station.onduleurs && station.onduleurs.length > 0 ? 'Oui' : '',
        onduleur_num_serie: station.onduleurs && station.onduleurs.length > 0 ? station.onduleurs[0].num_serie : '',
        sims: station.sims ? station.sims.map(s => ({ operator: s.operator, num_appel: s.num_appel, sim_serie: s.sim_serie })) : [],
        socles_series: [],
        socles_existing_ids: [],
        cameras_existing_ids: [],
        cameras_new_serials: [],
        tpes_existing_ids: [],
        fusions_existing_ids: [],
        onduleurs_existing_ids: [],
        sims_existing_ids: [],
        tpes_to_delete: [],
        socles_to_delete: [],
        fusions_to_delete: [],
        onduleurs_to_delete: [],
        peplinks_new_serials: [],
        peplinks_point_acces: [],
        peplinks_existing_ids: [],
        peplinks_to_delete: [],
        fibre_optiques_new_serials: [],
        fibre_optiques_operators: [],
        fibre_optiques_existing_ids: [],
        fibre_optiques_to_delete: [],
        cameras_to_delete: [],
    });
    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleSerialChange = (field, index, value) => {
        const newSerials = [...data[field]];
        newSerials[index] = value;
        setData(field, newSerials);
    };

    const handleAddTpe = (field) => {
        setData(field, [...data[field], '']);
    };

    const handleRemoveTpe = (field, index) => {
        const newSerials = [...data[field]];
        newSerials.splice(index, 1);
        setData(field, newSerials);
    };

    const openAddSocleModal = () => {
        setAddSocleMode(null);
        setAddSocleExistingId('');
        setAddSocleNewSerial('');
        setShowAddSocleModal(true);
    };

    const confirmAddExistingSocle = () => {
        if (!addSocleExistingId) return;
        const id = parseInt(addSocleExistingId);
        if (!data.socles_existing_ids.includes(id)) {
            setData('socles_existing_ids', [...data.socles_existing_ids, id]);
        }
        setShowAddSocleModal(false);
    };

    const confirmAddNewSocle = () => {
        if (!addSocleNewSerial.trim()) return;
        setData('socles_series', [...data.socles_series, addSocleNewSerial.trim()]);
        setShowAddSocleModal(false);
    };

    const handleRemovePendingExisting = (id) => {
        setData('socles_existing_ids', data.socles_existing_ids.filter(i => i !== id));
    };

    const handleRemovePendingNew = (index) => {
        const newSerials = [...data.socles_series];
        newSerials.splice(index, 1);
        setData('socles_series', newSerials);
    };

    const handleAddSim = () => {
        setData('sims', [...data.sims, { operator: 'IAM', num_appel: '', sim_serie: '' }]);
    };

    const handleRemoveSim = (index) => {
        const newSims = [...data.sims];
        newSims.splice(index, 1);
        setData('sims', newSims);
    };

    const handleSimChange = (index, field, value) => {
        const newSims = [...data.sims];
        newSims[index][field] = value;
        setData('sims', newSims);
    };

    // Open the delete TPE modal for a specific type
    const openDeleteTpeModal = (type) => {
        setDeleteTpeType(type);
        setSelectedDeleteTpeId('');
        setShowDeleteTpeModal(true);
    };

    // Confirm TPE deletion from the modal
    const confirmDeleteTpe = () => {
        if (!selectedDeleteTpeId) return;
        const tpe = allTpes.find(t => t.ID === parseInt(selectedDeleteTpeId));
        if (!tpe) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le TPE "${tpe.num_serie}" ?\n\nCette action sera effective après sauvegarde.`)) {
            setData('tpes_to_delete', [...data.tpes_to_delete, tpe.ID]);
            setShowDeleteTpeModal(false);
            setSelectedDeleteTpeId('');
        }
    };

    // Open the delete Socle modal
    const openDeleteSocleModal = () => {
        setSelectedDeleteSocleId('');
        setShowDeleteSocleModal(true);
    };

    // Confirm Socle deletion from the modal
    const confirmDeleteSocle = () => {
        if (!selectedDeleteSocleId) return;
        const socle = allSocles.find(s => s.id === parseInt(selectedDeleteSocleId));
        if (!socle) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le Socle "${socle.socle_serie}" ?\n\nCette action sera effective après sauvegarde.`)) {
            setData('socles_to_delete', [...data.socles_to_delete, socle.id]);
            setShowDeleteSocleModal(false);
            setSelectedDeleteSocleId('');
        }
    };

    // ── TPE Add Modal ──
    const openAddTpeModal = (type) => {
        setAddTpeType(type);
        setAddTpeMode(null);
        setAddTpeExistingId('');
        setAddTpeNewSerial('');
        setShowAddTpeModal(true);
    };
    const confirmAddExistingTpe = () => {
        if (!addTpeExistingId) return;
        const id = parseInt(addTpeExistingId);
        if (!data.tpes_existing_ids.includes(id)) {
            setData('tpes_existing_ids', [...data.tpes_existing_ids, id]);
        }
        setShowAddTpeModal(false);
    };
    const confirmAddNewTpe = () => {
        if (!addTpeNewSerial.trim()) return;
        const field = addTpeType === 'Android' ? 'tpe_android_serials' : 'tpe_veriphone_serials';
        setData(field, [...data[field], addTpeNewSerial.trim()]);
        setShowAddTpeModal(false);
    };
    const handleRemovePendingTpe = (id) => {
        setData('tpes_existing_ids', data.tpes_existing_ids.filter(i => i !== id));
    };

    // ── Fusion Add Modal ──
    const openAddFusionModal = () => {
        setAddFusionMode(null);
        setAddFusionExistingId('');
        setAddFusionNewSerial('');
        setAddFusionNewVersion('');
        setShowAddFusionModal(true);
    };
    const confirmAddExistingFusion = () => {
        if (!addFusionExistingId) return;
        const id = parseInt(addFusionExistingId);
        if (!data.fusions_existing_ids.includes(id)) {
            setData('fusions_existing_ids', [...data.fusions_existing_ids, id]);
        }
        setShowAddFusionModal(false);
    };
    const confirmAddNewFusion = () => {
        if (!addFusionNewSerial.trim()) return;
        setData('num_serie_fusion', addFusionNewSerial.trim());
        setData('version', addFusionNewVersion.trim());
        setData('fusion_installe', 'Oui');
        setShowAddFusionModal(false);
    };
    const handleRemovePendingFusion = (id) => {
        setData('fusions_existing_ids', data.fusions_existing_ids.filter(i => i !== id));
    };

    // ── Onduleur Add Modal ──
    const openAddOnduleurModal = () => {
        setAddOnduleurMode(null);
        setAddOnduleurExistingId('');
        setAddOnduleurNewSerial('');
        setShowAddOnduleurModal(true);
    };
    const confirmAddExistingOnduleur = () => {
        if (!addOnduleurExistingId) return;
        const id = parseInt(addOnduleurExistingId);
        if (!data.onduleurs_existing_ids.includes(id)) {
            setData('onduleurs_existing_ids', [...data.onduleurs_existing_ids, id]);
        }
        setShowAddOnduleurModal(false);
    };
    const confirmAddNewOnduleur = () => {
        if (!addOnduleurNewSerial.trim()) return;
        setData('onduleur_num_serie', addOnduleurNewSerial.trim());
        setData('onduleur_installe', 'Oui');
        setShowAddOnduleurModal(false);
    };
    const handleRemovePendingOnduleur = (id) => {
        setData('onduleurs_existing_ids', data.onduleurs_existing_ids.filter(i => i !== id));
    };

    // ── Fusion Delete Modal ──
    const openDeleteFusionModal = () => {
        setSelectedDeleteFusionId('');
        setShowDeleteFusionModal(true);
    };
    const confirmDeleteFusion = () => {
        if (!selectedDeleteFusionId) return;
        const fusion = allFusions.find(f => f.ID_fusion === parseInt(selectedDeleteFusionId));
        if (!fusion) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la Fusion "${fusion.num_serie_fusion}" ?`)) {
            setData('fusions_to_delete', [...data.fusions_to_delete, fusion.ID_fusion]);
            setShowDeleteFusionModal(false);
        }
    };

    // ── Onduleur Delete Modal ──
    const openDeleteOnduleurModal = () => {
        setSelectedDeleteOnduleurId('');
        setShowDeleteOnduleurModal(true);
    };
    const confirmDeleteOnduleur = () => {
        if (!selectedDeleteOnduleurId) return;
        const onduleur = allOnduleurs.find(o => o.id_onduleur === parseInt(selectedDeleteOnduleurId));
        if (!onduleur) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'Onduleur "${onduleur.num_serie}" ?`)) {
            setData('onduleurs_to_delete', [...data.onduleurs_to_delete, onduleur.id_onduleur]);
            setShowDeleteOnduleurModal(false);
        }
    };

    // ── SIM Add Modal ──
    const openAddSimModal = () => {
        setAddSimMode(null);
        setAddSimExistingId('');
        setAddSimNewAppel('');
        setAddSimNewSerie('');
        setAddSimNewOperator('IAM');
        setShowAddSimModal(true);
    };
    const confirmAddExistingSim = () => {
        if (!addSimExistingId) return;
        if (!data.sims_existing_ids.includes(addSimExistingId)) {
            setData('sims_existing_ids', [...data.sims_existing_ids, addSimExistingId]);
        }
        setShowAddSimModal(false);
    };
    const confirmAddNewSim = () => {
        if (!addSimNewAppel.trim() || !addSimNewSerie.trim()) return;
        setData('sims', [...data.sims, { operator: addSimNewOperator, num_appel: addSimNewAppel.trim(), sim_serie: addSimNewSerie.trim() }]);
        setShowAddSimModal(false);
    };
    const handleRemovePendingSim = (id) => {
        setData('sims_existing_ids', data.sims_existing_ids.filter(i => i !== id));
    };

    // ── Peplink Add Modal ──
    const openAddPeplinkModal = () => {
        setAddPeplinkMode(null);
        setAddPeplinkExistingId('');
        setAddPeplinkNewSerial('');
        setAddPeplinkNewPointAcces('');
        setShowAddPeplinkModal(true);
    };
    const confirmAddExistingPeplink = () => {
        if (!addPeplinkExistingId) return;
        const id = parseInt(addPeplinkExistingId);
        if (!data.peplinks_existing_ids.includes(id)) {
            setData('peplinks_existing_ids', [...data.peplinks_existing_ids, id]);
        }
        setShowAddPeplinkModal(false);
    };
    const confirmAddNewPeplink = () => {
        if (!addPeplinkNewSerial.trim()) return;
        setData('peplinks_new_serials', [...data.peplinks_new_serials, addPeplinkNewSerial.trim()]);
        setData('peplinks_point_acces', [...data.peplinks_point_acces, addPeplinkNewPointAcces.trim()]);
        setShowAddPeplinkModal(false);
    };
    const handleRemovePendingPeplink = (id) => {
        setData('peplinks_existing_ids', data.peplinks_existing_ids.filter(i => i !== id));
    };

    const handleRemovePendingNewPeplink = (index) => {
        const arr = [...data.peplinks_new_serials];
        arr.splice(index, 1);
        setData('peplinks_new_serials', arr);

        const arrPA = [...data.peplinks_point_acces];
        arrPA.splice(index, 1);
        setData('peplinks_point_acces', arrPA);
    };
    const openDeletePeplinkModal = () => {
        setSelectedDeletePeplinkId('');
        setShowDeletePeplinkModal(true);
    };
    const confirmDeletePeplink = () => {
        if (!selectedDeletePeplinkId) return;
        const peplink = allPeplinks.find(p => p.id_peplink === parseInt(selectedDeletePeplinkId));
        if (!peplink) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le Peplink "${peplink.num_serie}" ?`)) {
            setData('peplinks_to_delete', [...data.peplinks_to_delete, peplink.id_peplink]);
            setShowDeletePeplinkModal(false);
        }
    };

    // ── Fibre Optique Add Modal ──
    const openAddFibreModal = () => {
        setAddFibreMode(null);
        setAddFibreExistingId('');
        setAddFibreNewSerial('');
        setAddFibreNewOperator('');
        setShowAddFibreModal(true);
    };
    const confirmAddExistingFibre = () => {
        if (!addFibreExistingId) return;
        const id = parseInt(addFibreExistingId);
        if (!data.fibre_optiques_existing_ids.includes(id)) {
            setData('fibre_optiques_existing_ids', [...data.fibre_optiques_existing_ids, id]);
        }
        setShowAddFibreModal(false);
    };
    const confirmAddNewFibre = () => {
        if (!addFibreNewSerial.trim()) return;
        setData('fibre_optiques_new_serials', [...data.fibre_optiques_new_serials, addFibreNewSerial.trim()]);
        setData('fibre_optiques_operators', [...data.fibre_optiques_operators, addFibreNewOperator]);
        setShowAddFibreModal(false);
    };
    const handleRemovePendingFibre = (id) => {
        setData('fibre_optiques_existing_ids', data.fibre_optiques_existing_ids.filter(i => i !== id));
    };
    const handleRemovePendingNewFibre = (index) => {
        const arr = [...data.fibre_optiques_new_serials];
        arr.splice(index, 1);
        setData('fibre_optiques_new_serials', arr);

        const arrOp = [...data.fibre_optiques_operators];
        arrOp.splice(index, 1);
        setData('fibre_optiques_operators', arrOp);
    };
    const openDeleteFibreModal = () => {
        setSelectedDeleteFibreId('');
        setShowDeleteFibreModal(true);
    };
    const confirmDeleteFibre = () => {
        if (!selectedDeleteFibreId) return;
        const fibre = allFibres.find(f => f.id_fibre_optique === parseInt(selectedDeleteFibreId));
        if (!fibre) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la Fibre Optique "${fibre.num_serie}" ?`)) {
            setData('fibre_optiques_to_delete', [...data.fibre_optiques_to_delete, fibre.id_fibre_optique]);
            setShowDeleteFibreModal(false);
        }
    };
    // ── Caméra Add/Delete ──
    const openAddCameraModal = () => {
        setAddCameraMode(null);
        setAddCameraExistingId('');
        setAddCameraNewSerial('');
        setShowAddCameraModal(true);
    };

    const confirmAddExistingCamera = () => {
        if (!addCameraExistingId) return;
        setData('cameras_existing_ids', [...data.cameras_existing_ids, parseInt(addCameraExistingId)]);
        setAddCameraExistingId('');
        setShowAddCameraModal(false);
    };

    const confirmAddNewCamera = () => {
        if (!addCameraNewSerial.trim()) return;
        setData('cameras_new_serials', [...data.cameras_new_serials, addCameraNewSerial.trim()]);
        setShowAddCameraModal(false);
    };

        // Open the delete Caméra modal
    const openDeleteCameraModal = () => {
        setSelectedDeleteCameraId('');
        setShowDeleteCameraModal(true);
    };

    // Confirm Caméra deletion from the modal
    const confirmDeleteCamera = () => {
        if (!selectedDeleteCameraId) return;
        const camera = allCameras.find(c => c.id === parseInt(selectedDeleteCameraId));
        if (!camera) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la Caméra "${camera.camera_serie}" ?\n\nCette action sera effective après sauvegarde.`)) {
            setData('cameras_to_delete', [...data.cameras_to_delete, camera.id]);
            setShowDeleteCameraModal(false);
            setSelectedDeleteCameraId('');
        }
    };

    const handleSubmit = () => {
        clearErrors();
        put(`/stations/${station.numero}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
                reset('tpe_android_serials', 'tpe_veriphone_serials', 'socles_series', 'socles_existing_ids', 'tpes_existing_ids', 'fusions_existing_ids', 'onduleurs_existing_ids', 'sims_existing_ids', 'tpes_to_delete', 'socles_to_delete', 'fusions_to_delete', 'onduleurs_to_delete', 'peplinks_new_serials' , 'peplinks_point_acces','peplinks_existing_ids', 'peplinks_to_delete', 'fibre_optiques_new_serials', 'fibre_optiques_operators', 'fibre_optiques_existing_ids', 'fibre_optiques_to_delete' , 'cameras_new_serials', 'cameras_existing_ids', 'cameras_to_delete');
            },
        });
    };

    const allTpes = station.tpes || [];
    const androidTpes = allTpes.filter(t => t.type_TPE === 'Android');
    const veriphoneTpes = allTpes.filter(t => t.type_TPE === 'Veriphone');
    
    const allSocles = station.socles || [];
    const allFusions = station.fusions || [];
    const allOnduleurs = station.onduleurs || [];
    const allPeplinks = station.peplinks || [];
    const allFibres = station.fibre_optiques || [];
    const allCameras = station.cameras || [];
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    //colonne a exporter 
    // Dans Index.jsx
    const exportColumns = useMemo(() => [
        { id: 'code_sap', label: 'Code SAP' },
        { id: 'nom_station', label: 'Nom Station' },
        { id: 'fidelite', label: 'Fidélité' }, // Nouveau
        { id: 'telejaugeage_installe', label: 'Téléjaugeage' }, // Nouveau
        { id: 'fibre_optique', label: 'Fibre Optique' }, // Nouveau
        { id: 'peplink', label: 'Peplink' },
        { id: 'fusion_installe', label: 'Fusion' },
        { id: 'sims', label: 'Cartes SIM' },
    ], []);

    // fonction d'export 
    const handleConfirmExport = (selectedCols) => {
    const queryParams = new URLSearchParams({
        // Si aucune station n'est cochée, on exporte tout le filtre actuel
        // Sinon, on envoie seulement les IDs sélectionnés
        ids: selectedStationIds.join(','), 
        search,
        status: filterStatus,
        columns: selectedCols
    });
    window.location.href = `/stations/export?${queryParams.toString()}`;
    setIsExportModalOpen(false);
    };
    const { totalStations, totalActive , totalInactive } = stats;


    return (
        <div className="station-list-page">
            <Head title={`Modifier ${station.nom_station}`} />

            {/* Delete TPE Modal */}
            {showDeleteTpeModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteTpeModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Supprimer un TPE {deleteTpeType}</h3>
                        <p className="modal-subtitle">Choisissez le TPE à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner un TPE —"
                            value={allTpes.filter(t => t.type_TPE === deleteTpeType && !data.tpes_to_delete.includes(t.ID)).map(t => ({ value: t.ID, label: t.num_serie })).find(opt => opt.value === parseInt(selectedDeleteTpeId)) || null}
                            onChange={(option) => setSelectedDeleteTpeId(option ? option.value.toString() : '')}
                            options={allTpes.filter(t => t.type_TPE === deleteTpeType && !data.tpes_to_delete.includes(t.ID)).map(t => ({ value: t.ID, label: t.num_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucun TPE trouvé"}
                        />
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-btn-cancel"
                                onClick={() => setShowDeleteTpeModal(false)}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="modal-btn-danger"
                                onClick={confirmDeleteTpe}
                                disabled={!selectedDeleteTpeId}
                            >
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Socle Modal */}
            {showDeleteSocleModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteSocleModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Supprimer un Socle</h3>
                        <p className="modal-subtitle">Choisissez le Socle à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner un Socle —"
                            value={allSocles.filter(s => !data.socles_to_delete.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie })).find(opt => opt.value === parseInt(selectedDeleteSocleId)) || null}
                            onChange={(option) => setSelectedDeleteSocleId(option ? option.value.toString() : '')}
                            options={allSocles.filter(s => !data.socles_to_delete.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucun Socle trouvé"}
                        />
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-btn-cancel"
                                onClick={() => setShowDeleteSocleModal(false)}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="modal-btn-danger"
                                onClick={confirmDeleteSocle}
                                disabled={!selectedDeleteSocleId}
                            >
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Socle Modal */}
            {showAddSocleModal && (
                <div className="modal-overlay" onClick={() => setShowAddSocleModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="16" />
                                <line x1="8" y1="12" x2="16" y2="12" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Ajouter un Socle</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>

                        {/* Two option buttons */}
                        {!addSocleMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setAddSocleMode('existing')}
                                    style={{
                                        flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px',
                                        background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}
                                >
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2">
                                        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Socle Existant</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier un socle déjà dans la base</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAddSocleMode('new')}
                                    style={{
                                        flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px',
                                        background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}
                                >
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2">
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouveau Socle</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer un tout nouveau socle</span>
                                </button>
                            </div>
                        )}

                        {/* Existing socle form */}
                        {addSocleMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>
                                    Sélectionner un socle non lié
                                </label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir un socle —"
                                    value={unlinked_socles.filter(s => !data.socles_existing_ids.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie })).find(opt => opt.value.toString() === addSocleExistingId?.toString()) || null}
                                    onChange={(option) => setAddSocleExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_socles.filter(s => !data.socles_existing_ids.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucun socle trouvé"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddSocleMode(null)}>
                                        ← Retour
                                    </button>
                                    <button
                                        type="button"
                                        onClick={confirmAddExistingSocle}
                                        disabled={!addSocleExistingId}
                                        style={{
                                            padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none',
                                            background: addSocleExistingId ? '#4338ca' : '#c7d2fe', color: 'white',
                                            fontWeight: 600, cursor: addSocleExistingId ? 'pointer' : 'not-allowed',
                                            display: 'flex', alignItems: 'center', gap: '0.4rem'
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* New socle form */}
                        {addSocleMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>
                                    N° Série du nouveau socle
                                </label>
                                <input
                                    className="create-input"
                                    style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
                                    type="text"
                                    placeholder="Ex: SOC-2024-001"
                                    value={addSocleNewSerial}
                                    onChange={(e) => setAddSocleNewSerial(e.target.value)}
                                    autoFocus
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddSocleMode(null)}>
                                        ← Retour
                                    </button>
                                    <button
                                        type="button"
                                        onClick={confirmAddNewSocle}
                                        disabled={!addSocleNewSerial.trim()}
                                        style={{
                                            padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none',
                                            background: addSocleNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white',
                                            fontWeight: 600, cursor: addSocleNewSerial.trim() ? 'pointer' : 'not-allowed',
                                            display: 'flex', alignItems: 'center', gap: '0.4rem'
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Close button for initial state */}
                        {!addSocleMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddSocleModal(false)}>
                                    Annuler
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add TPE Modal */}
            {showAddTpeModal && (
                <div className="modal-overlay" onClick={() => setShowAddTpeModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter un TPE {addTpeType}</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addTpeMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddTpeMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>TPE Existant</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier un TPE déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddTpeMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouveau TPE</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer un tout nouveau TPE</span>
                                </button>
                            </div>
                        )}
                        {addTpeMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner un TPE {addTpeType} non lié</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir un TPE —"
                                    value={unlinked_tpes.filter(t => t.type_TPE === addTpeType && !data.tpes_existing_ids.includes(t.ID)).map(t => ({ value: t.ID, label: t.num_serie })).find(opt => opt.value.toString() === addTpeExistingId?.toString()) || null}
                                    onChange={(option) => setAddTpeExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_tpes.filter(t => t.type_TPE === addTpeType && !data.tpes_existing_ids.includes(t.ID)).map(t => ({ value: t.ID, label: t.num_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucun TPE trouvé"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddTpeMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingTpe} disabled={!addTpeExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addTpeExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addTpeExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {addTpeMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série du nouveau TPE {addTpeType}</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: TPE-2024-001" value={addTpeNewSerial} onChange={(e) => setAddTpeNewSerial(e.target.value)} autoFocus />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddTpeMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewTpe} disabled={!addTpeNewSerial.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addTpeNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addTpeNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {!addTpeMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddTpeModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add Fusion Modal */}
            {showAddFusionModal && (
                <div className="modal-overlay" onClick={() => setShowAddFusionModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter une Fusion</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addFusionMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddFusionMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Fusion Existante</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier une fusion déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddFusionMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvelle Fusion</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer une toute nouvelle fusion</span>
                                </button>
                            </div>
                        )}
                        {addFusionMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner une fusion non liée</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir une fusion —"
                                    value={unlinked_fusions.filter(f => !data.fusions_existing_ids.includes(f.ID_fusion)).map(f => ({ value: f.ID_fusion, label: `${f.num_serie_fusion} (v${f.version})` })).find(opt => opt.value.toString() === addFusionExistingId?.toString()) || null}
                                    onChange={(option) => setAddFusionExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_fusions.filter(f => !data.fusions_existing_ids.includes(f.ID_fusion)).map(f => ({ value: f.ID_fusion, label: `${f.num_serie_fusion} (v${f.version})` }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucune fusion trouvée"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddFusionMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingFusion} disabled={!addFusionExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addFusionExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addFusionExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {addFusionMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série de la nouvelle fusion</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db', marginBottom: '0.6rem' }} type="text" placeholder="Ex: FUS-2024-001" value={addFusionNewSerial} onChange={(e) => setAddFusionNewSerial(e.target.value)} autoFocus />
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Version</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: v2.1" value={addFusionNewVersion} onChange={(e) => setAddFusionNewVersion(e.target.value)} />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddFusionMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewFusion} disabled={!addFusionNewSerial.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addFusionNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addFusionNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {!addFusionMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddFusionModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Fusion Modal */}
            {showDeleteFusionModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteFusionModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>
                        </div>
                        <h3 className="modal-title">Supprimer une Fusion</h3>
                        <p className="modal-subtitle">Choisissez la Fusion à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner une Fusion —"
                            value={allFusions.filter(f => !data.fusions_to_delete.includes(f.ID_fusion)).map(f => ({ value: f.ID_fusion, label: `${f.num_serie_fusion} (v${f.version})` })).find(opt => opt.value === parseInt(selectedDeleteFusionId)) || null}
                            onChange={(option) => setSelectedDeleteFusionId(option ? option.value.toString() : '')}
                            options={allFusions.filter(f => !data.fusions_to_delete.includes(f.ID_fusion)).map(f => ({ value: f.ID_fusion, label: `${f.num_serie_fusion} (v${f.version})` }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucune Fusion trouvée"}
                        />
                        <div className="modal-actions">
                            <button type="button" className="modal-btn-cancel" onClick={() => setShowDeleteFusionModal(false)}>Annuler</button>
                            <button type="button" className="modal-btn-danger" onClick={confirmDeleteFusion} disabled={!selectedDeleteFusionId}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Onduleur Modal */}
            {showDeleteOnduleurModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteOnduleurModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>
                        </div>
                        <h3 className="modal-title">Supprimer un Onduleur</h3>
                        <p className="modal-subtitle">Choisissez l'Onduleur à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner un Onduleur —"
                            value={allOnduleurs.filter(o => !data.onduleurs_to_delete.includes(o.id_onduleur)).map(o => ({ value: o.id_onduleur, label: o.num_serie })).find(opt => opt.value === parseInt(selectedDeleteOnduleurId)) || null}
                            onChange={(option) => setSelectedDeleteOnduleurId(option ? option.value.toString() : '')}
                            options={allOnduleurs.filter(o => !data.onduleurs_to_delete.includes(o.id_onduleur)).map(o => ({ value: o.id_onduleur, label: o.num_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucun Onduleur trouvé"}
                        />
                        <div className="modal-actions">
                            <button type="button" className="modal-btn-cancel" onClick={() => setShowDeleteOnduleurModal(false)}>Annuler</button>
                            <button type="button" className="modal-btn-danger" onClick={confirmDeleteOnduleur} disabled={!selectedDeleteOnduleurId}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Onduleur Modal */}
            {showAddOnduleurModal && (
                <div className="modal-overlay" onClick={() => setShowAddOnduleurModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter un Onduleur</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addOnduleurMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddOnduleurMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Onduleur Existant</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier un onduleur déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddOnduleurMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvel Onduleur</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer un tout nouvel onduleur</span>
                                </button>
                            </div>
                        )}
                        {addOnduleurMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner un onduleur non lié</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir un onduleur —"
                                    value={unlinked_onduleurs.filter(o => !data.onduleurs_existing_ids.includes(o.id_onduleur)).map(o => ({ value: o.id_onduleur, label: o.num_serie })).find(opt => opt.value.toString() === addOnduleurExistingId?.toString()) || null}
                                    onChange={(option) => setAddOnduleurExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_onduleurs.filter(o => !data.onduleurs_existing_ids.includes(o.id_onduleur)).map(o => ({ value: o.id_onduleur, label: o.num_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucun onduleur trouvé"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddOnduleurMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingOnduleur} disabled={!addOnduleurExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addOnduleurExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addOnduleurExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {addOnduleurMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série du nouvel onduleur</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: OND-2024-001" value={addOnduleurNewSerial} onChange={(e) => setAddOnduleurNewSerial(e.target.value)} autoFocus />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddOnduleurMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewOnduleur} disabled={!addOnduleurNewSerial.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addOnduleurNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addOnduleurNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {!addOnduleurMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddOnduleurModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Socle Modal */}
            {showDeleteSocleModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteSocleModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Supprimer un Socle</h3>
                        <p className="modal-subtitle">Choisissez le Socle à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner un Socle —"
                            value={allSocles.filter(s => !data.socles_to_delete.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie })).find(opt => opt.value === parseInt(selectedDeleteSocleId)) || null}
                            onChange={(option) => setSelectedDeleteSocleId(option ? option.value.toString() : '')}
                            options={allSocles.filter(s => !data.socles_to_delete.includes(s.id)).map(s => ({ value: s.id, label: s.socle_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucun Socle trouvé"}
                        />
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-btn-cancel"
                                onClick={() => setShowDeleteSocleModal(false)}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="modal-btn-danger"
                                onClick={confirmDeleteSocle}
                                disabled={!selectedDeleteSocleId}
                            >
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Camera Modal */}
            {showAddCameraModal && (
                <div className="modal-overlay" onClick={() => setShowAddCameraModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="16" />
                                <line x1="8" y1="12" x2="16" y2="12" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Ajouter une Caméra</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>

                        {/* Two option buttons */}
                        {!addCameraMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setAddCameraMode('existing')}
                                    style={{
                                        flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px',
                                        background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}
                                >
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2">
                                        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Caméra Existant</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier une caméra déjà dans la base</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAddCameraMode('new')}
                                    style={{
                                        flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px',
                                        background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}
                                >
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2">
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvelle Caméra</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer une toute nouvelle caméra</span>
                                </button>
                            </div>
                        )}

                        {/* Existing camera form */}
                        {addCameraMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>
                                    Sélectionner une caméra non liée
                                </label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir une caméra —"
                                    value={unlinked_cameras.filter(c => !data.cameras_existing_ids.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie })).find(opt => opt.value.toString() === addCameraExistingId?.toString()) || null}
                                    onChange={(option) => setAddCameraExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_cameras.filter(c => !data.cameras_existing_ids.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucune caméra trouvée"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddCameraMode(null)}>
                                        ← Retour
                                    </button>
                                    <button
                                        type="button"
                                        onClick={confirmAddExistingCamera}
                                        disabled={!addCameraExistingId}
                                        style={{
                                            padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none',
                                            background: addCameraExistingId ? '#4338ca' : '#c7d2fe', color: 'white',
                                            fontWeight: 600, cursor: addCameraExistingId ? 'pointer' : 'not-allowed',
                                            display: 'flex', alignItems: 'center', gap: '0.4rem'
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* New camera form */}
                        {addCameraMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>
                                    N° Série d'une nouvelle caméra
                                </label>
                                <input
                                    className="create-input"
                                    style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
                                    type="text"
                                    placeholder="Ex: CAM-2024-001"
                                    value={addCameraNewSerial}
                                    onChange={(e) => setAddCameraNewSerial(e.target.value)}
                                    autoFocus
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddCameraMode(null)}>
                                        ← Retour
                                    </button>
                                    <button
                                        type="button"
                                        onClick={confirmAddNewCamera}
                                        disabled={!addCameraNewSerial.trim()}
                                        style={{
                                            padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none',
                                            background: addCameraNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white',
                                            fontWeight: 600, cursor: addCameraNewSerial.trim() ? 'pointer' : 'not-allowed',
                                            display: 'flex', alignItems: 'center', gap: '0.4rem'
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Close button for initial state */}
                        {!addCameraMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddCameraModal(false)}>
                                    Annuler
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add SIM Modal */}
            {showAddSimModal && (
                <div className="modal-overlay" onClick={() => setShowAddSimModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter une SIM</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addSimMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddSimMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>SIM Existante</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier une SIM déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddSimMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvelle SIM</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer une toute nouvelle SIM</span>
                                </button>
                            </div>
                        )}
                        {addSimMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner une SIM non liée</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir une SIM —"
                                    value={unlinked_sims.filter(s => !data.sims_existing_ids.includes(s.num_appel)).map(s => ({ value: s.num_appel, label: `${s.operator} — ${s.num_appel} (${s.sim_serie})` })).find(opt => opt.value.toString() === addSimExistingId?.toString()) || null}
                                    onChange={(option) => setAddSimExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_sims.filter(s => !data.sims_existing_ids.includes(s.num_appel)).map(s => ({ value: s.num_appel, label: `${s.operator} — ${s.num_appel} (${s.sim_serie})` }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucune SIM trouvée"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddSimMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingSim} disabled={!addSimExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addSimExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addSimExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {addSimMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Opérateur</label>
                                <select className="dash-select" value={addSimNewOperator} onChange={(e) => setAddSimNewOperator(e.target.value)} style={{ marginBottom: '0.6rem' }}>
                                    <option value="IAM">IAM</option>
                                    <option value="ORANGE">ORANGE</option>
                                    <option value="INWI">INWI</option>
                                </select>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° d'appel</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db', marginBottom: '0.6rem' }} type="text" placeholder="N° d'appel" value={addSimNewAppel} onChange={(e) => setAddSimNewAppel(e.target.value)} autoFocus />
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° de série SIM</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="N° de série SIM" value={addSimNewSerie} onChange={(e) => setAddSimNewSerie(e.target.value)} />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddSimMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewSim} disabled={!addSimNewAppel.trim() || !addSimNewSerie.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: (addSimNewAppel.trim() && addSimNewSerie.trim()) ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: (addSimNewAppel.trim() && addSimNewSerie.trim()) ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {!addSimMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddSimModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Add Peplink Modal */}
            {showAddPeplinkModal && (
                <div className="modal-overlay" onClick={() => setShowAddPeplinkModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter un Peplink</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addPeplinkMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddPeplinkMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Peplink Existant</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier un peplink déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddPeplinkMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouveau Peplink</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer un tout nouveau peplink</span>
                                </button>
                            </div>
                        )}
                        {addPeplinkMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner un peplink non lié</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir un peplink —"
                                    value={unlinked_peplinks.filter(p => !data.peplinks_existing_ids.includes(p.id_peplink)).map(p => ({ value: p.id_peplink, label: p.num_serie })).find(opt => opt.value.toString() === addPeplinkExistingId?.toString()) || null}
                                    onChange={(option) => setAddPeplinkExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_peplinks.filter(p => !data.peplinks_existing_ids.includes(p.id_peplink)).map(p => ({ value: p.id_peplink, label: p.num_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucun peplink trouvé"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddPeplinkMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingPeplink} disabled={!addPeplinkExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addPeplinkExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addPeplinkExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}

                        {addPeplinkMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série du nouveau peplink</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: PEP-2024-001" value={addPeplinkNewSerial} onChange={(e) => setAddPeplinkNewSerial(e.target.value)} autoFocus />

                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', marginTop: '0.8rem', display: 'block' }}>Point d'Accès</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: AP-001" value={addPeplinkNewPointAcces} onChange={(e) => setAddPeplinkNewPointAcces(e.target.value)} />

                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddPeplinkMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewPeplink} disabled={!addPeplinkNewSerial.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addPeplinkNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addPeplinkNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {!addPeplinkMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddPeplinkModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Peplink Modal */}
            {showDeletePeplinkModal && (
                <div className="modal-overlay" onClick={() => setShowDeletePeplinkModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>
                        </div>
                        <h3 className="modal-title">Supprimer un Peplink</h3>
                        <p className="modal-subtitle">Choisissez le Peplink à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner un Peplink —"
                            value={allPeplinks.filter(p => !data.peplinks_to_delete.includes(p.id_peplink)).map(p => ({ value: p.id_peplink, label: p.num_serie })).find(opt => opt.value === parseInt(selectedDeletePeplinkId)) || null}
                            onChange={(option) => setSelectedDeletePeplinkId(option ? option.value.toString() : '')}
                            options={allPeplinks.filter(p => !data.peplinks_to_delete.includes(p.id_peplink)).map(p => ({ value: p.id_peplink, label: p.num_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucun Peplink trouvé"}
                        />
                        <div className="modal-actions">
                            <button type="button" className="modal-btn-cancel" onClick={() => setShowDeletePeplinkModal(false)}>Annuler</button>
                            <button type="button" className="modal-btn-danger" onClick={confirmDeletePeplink} disabled={!selectedDeletePeplinkId}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Fibre Optique Modal */}
            {showAddFibreModal && (
                <div className="modal-overlay" onClick={() => setShowAddFibreModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                        </div>
                        <h3 className="modal-title">Ajouter une Fibre Optique</h3>
                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                        {!addFibreMode && (
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setAddFibreMode('existing')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Fibre Existante</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier une fibre déjà dans la base</span>
                                </button>
                                <button type="button" onClick={() => setAddFibreMode('new')}
                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvelle Fibre</span>
                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer une toute nouvelle fibre</span>
                                </button>
                            </div>
                        )}
                        {addFibreMode === 'existing' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner une fibre non liée</label>
                                <Select
                                    styles={customSelectStyles}
                                    placeholder="— Choisir une fibre —"
                                    value={unlinked_fibre_optiques.filter(f => !data.fibre_optiques_existing_ids.includes(f.id_fibre_optique)).map(f => ({ value: f.id_fibre_optique, label: f.num_serie })).find(opt => opt.value.toString() === addFibreExistingId?.toString()) || null}
                                    onChange={(option) => setAddFibreExistingId(option ? option.value.toString() : '')}
                                    options={unlinked_fibre_optiques.filter(f => !data.fibre_optiques_existing_ids.includes(f.id_fibre_optique)).map(f => ({ value: f.id_fibre_optique, label: f.num_serie }))}
                                    isClearable
                                    isSearchable
                                    noOptionsMessage={() => "Aucune fibre trouvée"}
                                />
                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddFibreMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddExistingFibre} disabled={!addFibreExistingId}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addFibreExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addFibreExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        {addFibreMode === 'new' && (
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série de la nouvelle fibre</label>
                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: FIB-2024-001" value={addFibreNewSerial} onChange={(e) => setAddFibreNewSerial(e.target.value)} autoFocus />

                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', marginTop: '0.8rem', display: 'block' }}>Opérateur</label>
                                <select className="dash-select" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} value={addFibreNewOperator} onChange={(e) => setAddFibreNewOperator(e.target.value)}>
                                    <option value="">-- Choisir un opérateur --</option>
                                    <option value="IAM">IAM</option>
                                    <option value="ORANGE">ORANGE</option>
                                    <option value="INWI">INWI</option>
                                </select>

                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddFibreMode(null)}>← Retour</button>
                                    <button type="button" onClick={confirmAddNewFibre} disabled={!addFibreNewSerial.trim()}
                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addFibreNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addFibreNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                        Créer & Ajouter
                                    </button>
                                </div>
                            </div>
                        )}
                        

                        {!addFibreMode && (
                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddFibreModal(false)}>Annuler</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Fibre Optique Modal */}
            {showDeleteFibreModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteFibreModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>
                        </div>
                        <h3 className="modal-title">Supprimer une Fibre Optique</h3>
                        <p className="modal-subtitle">Choisissez la fibre à retirer de cette station</p>
                        <Select
                            styles={customSelectStyles}
                            placeholder="— Sélectionner une Fibre —"
                            value={allFibres.filter(f => !data.fibre_optiques_to_delete.includes(f.id_fibre_optique)).map(f => ({ value: f.id_fibre_optique, label: f.num_serie })).find(opt => opt.value === parseInt(selectedDeleteFibreId)) || null}
                            onChange={(option) => setSelectedDeleteFibreId(option ? option.value.toString() : '')}
                            options={allFibres.filter(f => !data.fibre_optiques_to_delete.includes(f.id_fibre_optique)).map(f => ({ value: f.id_fibre_optique, label: f.num_serie }))}
                            isClearable
                            isSearchable
                            noOptionsMessage={() => "Aucune Fibre trouvée"}
                        />
                        <div className="modal-actions">
                            <button type="button" className="modal-btn-cancel" onClick={() => setShowDeleteFibreModal(false)}>Annuler</button>
                            <button type="button" className="modal-btn-danger" onClick={confirmDeleteFibre} disabled={!selectedDeleteFibreId}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />

                    </Link>

                        <span className="brand-divider">|</span>
                        <span 
                            className="brand-sub"
                            onClick={() => {
                                console.log("Toggle cliquée ! etat actuel: " , isSidebarCollapsed);
                                setIsSidebarCollapsed(!isSidebarCollapsed);
                            }}
                            style = {{cursor : 'pointer' , userSelect: 'none'}}
                        >
                            Modifier {station.code_sap}
                        </span>
                                                
                    <div className="navbar-stats">
                        <div className="nav-stat">
                            <span className="nav-stat-value">{totalStations}</span>
                            <span className="nav-stat-label">Stations</span>
                        </div>
                        <div className="nav-stat">
                            <span className="nav-stat-value nav-stat-green">{totalActive}</span>
                            <span className="nav-stat-label">Actives</span>
                        </div>
                        <div className="nav-stat">
                            <span className="nav-stat-value nav-stat-yellow">{totalInactive}</span>
                            <span className="nav-stat-label">Inactives</span>
                        </div>
                    </div>
                    
                    <div className="navbar-actions">
                        <Link href={`/stations/${station.numero}`} className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Retour à la station
                        </Link>
                    </div>
                    <div className='navbar-actions'>
                        <UserDropdown/>

                    </div>
                </div>
            </nav>
            <div className='app-layout'>
                <Sidebar
                    isSidebarCollapsed={isSidebarCollapsed}
                    setIsExportModalOpen={setIsExportModalOpen}
                />
                <main 
                    className="main-content" 
                    style={{ marginLeft: isSidebarCollapsed ? '0px' : '260px' , 
                        transition: 'margin-left 0.3s ease'
                    }}
                >
                    {/* Hero Section */}
                    <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                        <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                            <div className="dash-hero-left">
                                <div className="dash-hero-code">{station.code_sap} · {station.type_station}</div>
                                <h1 className="dash-hero-title">Modifier la Station</h1>
                                <span className="dash-status-pill pill-op">
                                    <span className="status-dot"></span>
                                    Modification
                                </span>
                            </div>
                        </div>
                        <div className="hero-wave">
                            <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                                <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                            </svg>
                        </div>
                    </section>

                    {/* Form Content */}
                    <section className="dash-content">
                        <div className="dash-grid">

                            {/* Code SAP */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Code SAP</h3></div>
                                <input className="create-input" type="text" value={data.code_sap} onChange={(e) => setData('code_sap', e.target.value)} placeholder="Ex: M201" />
                                {errors.code_sap && <span className="field-error">{errors.code_sap}</span>}
                            </div>

                            {/* Nom de la station */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Nom de la station</h3></div>
                                <input className="create-input" type="text" value={data.nom_station} onChange={(e) => setData('nom_station', e.target.value)} placeholder="Ex: ENELP AVENIR" />
                                {errors.nom_station && <span className="field-error">{errors.nom_station}</span>}
                            </div>

                            {/* Type de station */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Type de station</h3></div>
                                <select className="dash-select" value={data.type_station} onChange={(e) => setData('type_station', e.target.value)}>
                                    <option value="ENELP">ENELP</option>
                                    <option value="RESEAU">RESEAU</option>
                                </select>
                            </div>
                            {/* Adresse IP */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Adresse IP du réseau</h3>
                                </div>
                                <input
                                    className="create-input"
                                    type="text"
                                    placeholder="Ex: 192.168.1.1"
                                    value={data.adresse_ip}
                                    onChange={(e) => setData('adresse_ip', e.target.value)}
                                />
                                {errors.adresse_ip && <span className="field-error">{errors.adresse_ip}</span>}
                            </div>

                            {/* Statut */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Statut de la station</h3></div>
                                <select className="dash-select" value={data.statut_de_la_station} onChange={(e) => setData('statut_de_la_station', e.target.value)}>
                                    <option value="Opérationnelle">Opérationnelle</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>

                            {/* Fusion Toggle + Add + Delete */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Fusion ({allFusions.filter(f => !data.fusions_to_delete.includes(f.ID_fusion)).length + data.fusions_existing_ids.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {allFusions.filter(f => !data.fusions_to_delete.includes(f.ID_fusion)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={openDeleteFusionModal}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer une Fusion
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={openAddFusionModal}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>
                                {allFusions.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {allFusions.map((f) => {
                                            const isMarked = data.fusions_to_delete.includes(f.ID_fusion);
                                            return (
                                                <div key={`fusion-${f.ID_fusion}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>Fusion</span>
                                                    <span className="tpe-card-serial">{f.num_serie_fusion}</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>v{f.version}</span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {data.fusions_existing_ids.length > 0 && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">Fusions en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.fusions_existing_ids.map((id) => {
                                                const f = unlinked_fusions.find(x => x.ID_fusion === id);
                                                return (
                                                    <div key={`pending-fusion-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{f ? `${f.num_serie_fusion} (v${f.version})` : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingFusion(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Onduleur Toggle + Add + Delete */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Onduleur ({allOnduleurs.filter(o => !data.onduleurs_to_delete.includes(o.id_onduleur)).length + data.onduleurs_existing_ids.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {allOnduleurs.filter(o => !data.onduleurs_to_delete.includes(o.id_onduleur)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={openDeleteOnduleurModal}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer un Onduleur
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={openAddOnduleurModal}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>
                                {allOnduleurs.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {allOnduleurs.map((o) => {
                                            const isMarked = data.onduleurs_to_delete.includes(o.id_onduleur);
                                            return (
                                                <div key={`onduleur-${o.id_onduleur}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge" style={{ background: '#fce7f3', color: '#9d174d', border: '1px solid #fbcfe8' }}>Onduleur</span>
                                                    <span className="tpe-card-serial">{o.num_serie}</span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {data.onduleurs_existing_ids.length > 0 && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">Onduleurs en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.onduleurs_existing_ids.map((id) => {
                                                const o = unlinked_onduleurs.find(x => x.id_onduleur === id);
                                                return (
                                                    <div key={`pending-onduleur-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{o ? o.num_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingOnduleur(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Telejaugeage Toggle */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Téléjaugeage</h3></div>
                                <button className={`toggle-btn ${data.telejaugeage_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('telejaugeage_installe', 'Oui', '')} type="button">
                                    <div className="toggle-track"><div className="toggle-thumb"></div></div>
                                    <span className="toggle-text">{data.telejaugeage_installe === 'Oui' ? 'Installé' : 'Non installé'}</span>
                                </button>
                            </div>

                            {/* Fidelite Toggle */}
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Programme Fidélité</h3></div>
                                <button className={`toggle-btn ${data.fidelite === 'OUI' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('fidelite', 'OUI', 'NON')} type="button">
                                    <div className="toggle-track"><div className="toggle-thumb"></div></div>
                                    <span className="toggle-text">{data.fidelite === 'OUI' ? 'Activé' : 'Désactivé'}</span>
                                </button>
                            </div>

                            {/* ── TPE Android ── */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>TPE Android ({androidTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length + data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Android'; }).length + data.tpe_android_serials.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {androidTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={() => openDeleteTpeModal('Android')}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer un TPE
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={() => openAddTpeModal('Android')}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>

                                {androidTpes.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {androidTpes.map((tpe) => {
                                            const isMarked = data.tpes_to_delete.includes(tpe.ID);
                                            return (
                                                <div key={tpe.ID} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge tpe-badge-android">Android</span>
                                                    <span className="tpe-card-serial">{tpe.num_serie}</span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Pending TPE additions */}
                                {(data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Android'; }).length > 0 || data.tpe_android_serials.length > 0) && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">TPE Android en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Android'; }).map((id) => {
                                                const tpe = unlinked_tpes.find(x => x.ID === id);
                                                return (
                                                    <div key={`pending-tpe-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{tpe ? tpe.num_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingTpe(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {data.tpe_android_serials.map((serial, index) => (
                                                <div key={`pending-new-android-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                        <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                        <span style={{ fontWeight: 500 }}>{serial}</span>
                                                    </div>
                                                    <button type="button" className="tpe-remove-btn" onClick={() => handleRemoveTpe('tpe_android_serials', index)} title="Retirer">
                                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── TPE Veriphone ── */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>TPE Veriphone ({veriphoneTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length + data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Veriphone'; }).length + data.tpe_veriphone_serials.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {veriphoneTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={() => openDeleteTpeModal('Veriphone')}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer un TPE
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={() => openAddTpeModal('Veriphone')}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>

                                {veriphoneTpes.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {veriphoneTpes.map((tpe) => {
                                            const isMarked = data.tpes_to_delete.includes(tpe.ID);
                                            return (
                                                <div key={tpe.ID} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge tpe-badge-veriphone">Veriphone</span>
                                                    <span className="tpe-card-serial">{tpe.num_serie}</span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Pending TPE Veriphone additions */}
                                {(data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Veriphone'; }).length > 0 || data.tpe_veriphone_serials.length > 0) && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">TPE Veriphone en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.tpes_existing_ids.filter(id => { const t = unlinked_tpes.find(x => x.ID === id); return t && t.type_TPE === 'Veriphone'; }).map((id) => {
                                                const tpe = unlinked_tpes.find(x => x.ID === id);
                                                return (
                                                    <div key={`pending-tpe-v-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{tpe ? tpe.num_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingTpe(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {data.tpe_veriphone_serials.map((serial, index) => (
                                                <div key={`pending-new-veri-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                        <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                        <span style={{ fontWeight: 500 }}>{serial}</span>
                                                    </div>
                                                    <button type="button" className="tpe-remove-btn" onClick={() => handleRemoveTpe('tpe_veriphone_serials', index)} title="Retirer">
                                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── STATION SOCLE ── */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Socles ({allSocles.filter(s => !data.socles_to_delete.includes(s.id)).length + data.socles_existing_ids.length + data.socles_series.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {allSocles.filter(s => !data.socles_to_delete.includes(s.id)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={openDeleteSocleModal}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer un Socle
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={openAddSocleModal}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>

                                {allSocles.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {allSocles.map((socle) => {
                                            const isMarked = data.socles_to_delete.includes(socle.id);
                                            return (
                                                <div key={`socle-${socle.id}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge" style={{ background: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe' }}>Socle</span>
                                                    <span className="tpe-card-serial">{socle.socle_serie}</span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Pending socles to add (existing + new) */}
                                {(data.socles_existing_ids.length > 0 || data.socles_series.length > 0) && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">Socles en attente d'ajout (sera enregistré après soumission)</h4>
                                        <div className="tpe-new-grid">
                                            {data.socles_existing_ids.map((id) => {
                                                const socle = unlinked_socles.find(s => s.id === id);
                                                return (
                                                    <div key={`pending-existing-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{socle ? socle.socle_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingExisting(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                                                            </svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {data.socles_series.map((serial, index) => (
                                                <div key={`pending-new-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                        <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                        <span style={{ fontWeight: 500 }}>{serial}</span>
                                                    </div>
                                                    <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingNew(index)} title="Retirer">
                                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                                                        </svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>




                            {/* Sims */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Cartes SIM ({data.sims.length + data.sims_existing_ids.length})</h3>
                                    <button type="button" className="tpe-btn-add" onClick={openAddSimModal}>
                                        + Ajouter
                                    </button>
                                </div>
                                {data.sims.length === 0 ? (
                                    <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>Aucune carte SIM ajoutée.</p>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {data.sims.map((sim, index) => (
                                            <div key={`sim-${index}`} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: '#f8f9fc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                                <div style={{ flex: 1 }}>
                                                    <select className="dash-select" value={sim.operator} onChange={(e) => handleSimChange(index, 'operator', e.target.value)} style={{ marginBottom: '0.5rem' }}>
                                                        <option value="IAM">IAM</option>
                                                        <option value="ORANGE">ORANGE</option>
                                                        <option value="INWI">INWI</option>
                                                    </select>
                                                </div>
                                                <div style={{ flex: 2 }}>
                                                    <input className="create-input" type="text" placeholder="N° d'appel" value={sim.num_appel} onChange={(e) => handleSimChange(index, 'num_appel', e.target.value)} style={{ marginBottom: '0.5rem' }} />
                                                </div>
                                                <div style={{ flex: 2 }}>
                                                    <input className="create-input" type="text" placeholder="N° de série SIM" value={sim.sim_serie} onChange={(e) => handleSimChange(index, 'sim_serie', e.target.value)} style={{ marginBottom: '0.5rem' }} />
                                                </div>
                                                <button type="button" onClick={() => handleRemoveSim(index)}
                                                    style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                                    </svg>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {/* Pending existing SIMs */}
                                {data.sims_existing_ids.length > 0 && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">SIMs existantes en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.sims_existing_ids.map((id) => {
                                                const sim = unlinked_sims.find(s => s.num_appel === id);
                                                return (
                                                    <div key={`pending-sim-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{sim ? `${sim.operator} — ${sim.num_appel}` : id}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingSim(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── PEPLINK ── */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Peplinks ({allPeplinks.filter(p => !data.peplinks_to_delete.includes(p.id_peplink)).length + data.peplinks_existing_ids.length + data.peplinks_new_serials.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {allPeplinks.filter(p => !data.peplinks_to_delete.includes(p.id_peplink)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={openDeletePeplinkModal}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={openAddPeplinkModal}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>
                                {allPeplinks.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {allPeplinks.map((peplink) => {
                                            const isMarked = data.peplinks_to_delete.includes(peplink.id_peplink);
                                            return (
                                                <div key={`peplink-${peplink.id_peplink}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' }}>Peplink</span>
                                                    <span className="tpe-card-serial">{peplink.num_serie}</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.3rem' }}>
                                                        Point d'accès : <strong>{peplink.point_acces || '—'}</strong>
                                                    </span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {(data.peplinks_existing_ids.length > 0 || data.peplinks_new_serials.length > 0) && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">Peplinks en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.peplinks_existing_ids.map((id) => {
                                                const peplink = unlinked_peplinks.find(p => p.id_peplink === id);
                                                return (
                                                    <div key={`pending-peplink-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{peplink ? peplink.num_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingPeplink(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {data.peplinks_new_serials.map((serial, index) => (
                                                <div key={`pending-new-peplink-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                        <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                        <span style={{ fontWeight: 500 }}>{serial}</span>
                                                    </div>
                                                    <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingNewPeplink(index)} title="Retirer">
                                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── FIBRE OPTIQUE ── */}
                            <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>Fibres Optiques ({allFibres.filter(f => !data.fibre_optiques_to_delete.includes(f.id_fibre_optique)).length + data.fibre_optiques_existing_ids.length + data.fibre_optiques_new_serials.length})</h3>
                                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        {allFibres.filter(f => !data.fibre_optiques_to_delete.includes(f.id_fibre_optique)).length > 0 && (
                                            <button type="button" className="tpe-btn-delete" onClick={openDeleteFibreModal}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Supprimer
                                            </button>
                                        )}
                                        <button type="button" className="tpe-btn-add" onClick={openAddFibreModal}>
                                            + Ajouter
                                        </button>
                                    </div>
                                </div>
                                {allFibres.length > 0 && (
                                    <div className="tpe-cards-grid">
                                        {allFibres.map((fibre) => {
                                            const isMarked = data.fibre_optiques_to_delete.includes(fibre.id_fibre_optique);
                                            return (
                                                <div key={`fibre-${fibre.id_fibre_optique}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                    <span className="tpe-card-badge" style={{ background: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc' }}>Fibre</span>
                                                    <span className="tpe-card-serial">{fibre.num_serie}</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.3rem' }}>
                                                        Opérateur : <strong>{fibre.operator || '—'}</strong>
                                                    </span>
                                                    {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {(data.fibre_optiques_existing_ids.length > 0 || data.fibre_optiques_new_serials.length > 0) && (
                                    <div className="tpe-new-section">
                                        <h4 className="tpe-new-title">Fibres en attente d'ajout</h4>
                                        <div className="tpe-new-grid">
                                            {data.fibre_optiques_existing_ids.map((id) => {
                                                const fibre = unlinked_fibre_optiques.find(f => f.id_fibre_optique === id);
                                                return (
                                                    <div key={`pending-fibre-${id}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                            <span className="tpe-card-badge" style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Existant</span>
                                                            <span style={{ fontWeight: 500 }}>{fibre ? fibre.num_serie : `ID: ${id}`}</span>
                                                        </div>
                                                        <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingFibre(id)} title="Retirer">
                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {data.fibre_optiques_new_serials.map((serial, index) => (
                                                <div key={`pending-new-fibre-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                        <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                        <span style={{ fontWeight: 500 }}>{serial}</span>
                                                    </div>
                                                    <button type="button" className="tpe-remove-btn" onClick={() => handleRemovePendingNewFibre(index)} title="Retirer">
                                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>


                            {/* ── CAMÉRAS ── */}
                        <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                            <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3>Caméras ({allCameras.filter(c => !data.cameras_to_delete.includes(c.id)).length + data.cameras_new_serials.length})</h3>
                                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                    {allCameras.filter(c => !data.cameras_to_delete.includes(c.id)).length > 0 && (
                                        <button type="button" className="tpe-btn-delete" onClick={openDeleteCameraModal}>Supprimer</button>
                                    )}
                                    <button type="button" className="tpe-btn-add" onClick={openAddCameraModal}>+ Ajouter</button>
                                </div>
                            </div>
                            {allCameras.length > 0 && (
                                <div className="tpe-cards-grid">
                                    {allCameras.map((camera) => {
                                        const isMarked = data.cameras_to_delete.includes(camera.id);
                                        return (
                                            <div key={`camera-${camera.id}`} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                                <span className="tpe-card-badge" style={{ background: '#fce7f3', color: '#9d174d', border: '1px solid #fbcfe8' }}>Caméra</span>
                                                <span className="tpe-card-serial">{camera.camera_serie}</span>
                                                {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {data.cameras_new_serials.length > 0 && (
                                <div className="tpe-new-section">
                                    <h4 className="tpe-new-title">Caméras en attente d'ajout</h4>
                                    <div className="tpe-new-grid">
                                        {data.cameras_new_serials.map((serial, index) => (
                                            <div key={`pending-new-camera-${index}`} className="tpe-new-row" style={{ alignItems: 'center' }}>
                                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                    <span className="tpe-card-badge" style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Nouveau</span>
                                                    <span style={{ fontWeight: 500 }}>{serial}</span>
                                                </div>
                                                <button type="button" className="tpe-remove-btn" onClick={() => { const arr = [...data.cameras_new_serials]; arr.splice(index, 1); setData('cameras_new_serials', arr); }} title="Retirer">
                                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                            {/* Add Camera Modal */}
                            {showAddCameraModal && (
                                <div className="modal-overlay" onClick={() => setShowAddCameraModal(false)}>
                                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                                        <div className="modal-icon-wrap">
                                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                                        </div>
                                        <h3 className="modal-title">Ajouter une Caméra</h3>
                                        <p className="modal-subtitle">Choisissez le type d'ajout</p>
                                        {!addCameraMode && (
                                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                                                <button type="button" onClick={() => setAddCameraMode('existing')}
                                                    style={{ flex: 1, padding: '1rem', border: '2px solid #e0e7ff', borderRadius: '10px', background: '#f8f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4338ca'; e.currentTarget.style.background = '#eef2ff'; }}
                                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e0e7ff'; e.currentTarget.style.background = '#f8f9ff'; }}>
                                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4338ca" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                                    <span style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.9rem' }}>Caméra Existant</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Lier une caméra déjà dans la base</span>
                                                </button>
                                                <button type="button" onClick={() => setAddCameraMode('new')}
                                                    style={{ flex: 1, padding: '1rem', border: '2px solid #d1fae5', borderRadius: '10px', background: '#f0fdf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                                                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ecfdf5'; }}
                                                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#d1fae5'; e.currentTarget.style.background = '#f0fdf4'; }}>
                                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#10b981" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                                    <span style={{ fontWeight: 600, color: '#065f46', fontSize: '0.9rem' }}>Nouvelle Caméra</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>Créer une toute nouvelle caméra</span>
                                                </button>
                                            </div>
                                        )}
                                        {addCameraMode === 'existing' && (
                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>Sélectionner une caméra non liée</label>
                                                <Select
                                                    styles={customSelectStyles}
                                                    placeholder="— Choisir une caméra —"
                                                    value={unlinked_cameras.filter(c => !data.cameras_existing_ids.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie })).find(opt => opt.value.toString() === addCameraExistingId?.toString()) || null}
                                                    onChange={(option) => setAddCameraExistingId(option ? option.value.toString() : '')}
                                                    options={unlinked_cameras.filter(c => !data.cameras_existing_ids.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie }))}
                                                    isClearable
                                                    isSearchable
                                                    noOptionsMessage={() => "Aucune caméra trouvée"}
                                                />
                                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddCameraMode(null)}>← Retour</button>
                                                    <button type="button" onClick={confirmAddExistingCamera} disabled={!addCameraExistingId}
                                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addCameraExistingId ? '#4338ca' : '#c7d2fe', color: 'white', fontWeight: 600, cursor: addCameraExistingId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                                        Ajouter
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {addCameraMode === 'new' && (
                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: '0.4rem', display: 'block' }}>N° Série du nouvelle caméra</label>
                                                <input className="create-input" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db' }} type="text" placeholder="Ex: CAM-2024-001" value={addCameraNewSerial} onChange={(e) => setAddCameraNewSerial(e.target.value)} autoFocus />
                                                <div className="modal-actions" style={{ marginTop: '1rem' }}>
                                                    <button type="button" className="modal-btn-cancel" onClick={() => setAddCameraMode(null)}>← Retour</button>
                                                    <button type="button" onClick={confirmAddNewCamera} disabled={!addCameraNewSerial.trim()}
                                                        style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: addCameraNewSerial.trim() ? '#10b981' : '#a7f3d0', color: 'white', fontWeight: 600, cursor: addCameraNewSerial.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                                        Créer & Ajouter
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {!addCameraMode && (
                                            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                                <button type="button" className="modal-btn-cancel" onClick={() => setShowAddCameraModal(false)}>Annuler</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Delete Camera Modal */}
                            {showDeleteCameraModal && (
                                <div className="modal-overlay" onClick={() => setShowDeleteCameraModal(false)}>
                                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                                        <div className="modal-icon-wrap">
                                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>
                                        </div>
                                        <h3 className="modal-title">Supprimer une Caméra</h3>
                                        <p className="modal-subtitle">Choisissez la Caméra à retirer de cette station</p>
                                        <Select
                                            styles={customSelectStyles}
                                            placeholder="— Sélectionner une Caméra —"
                                            value={allCameras.filter(c => !data.cameras_to_delete.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie })).find(opt => opt.value === parseInt(selectedDeleteCameraId)) || null}
                                            onChange={(option) => setSelectedDeleteCameraId(option ? option.value.toString() : '')}
                                            options={allCameras.filter(c => !data.cameras_to_delete.includes(c.id)).map(c => ({ value: c.id, label: c.camera_serie }))}
                                            isClearable
                                            isSearchable
                                            noOptionsMessage={() => "Aucune Caméra trouvée"}
                                        />
                                        <div className="modal-actions">
                                            <button type="button" className="modal-btn-cancel" onClick={() => setShowDeleteCameraModal(false)}>Annuler</button>
                                            <button type="button" className="modal-btn-danger" onClick={confirmDeleteCamera} disabled={!selectedDeleteCameraId}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                Confirmer la suppression
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {/* SNTL */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>SNTL</h3>
                                </div>
                                <button
                                    className={`toggle-btn ${data.SNTL ? 'toggle-on' : 'toggle-off'}`}
                                    onClick={() => setData('SNTL', !data.SNTL)}
                                    type="button"
                                >
                                    <div className="toggle-track">
                                        <div className="toggle-thumb"></div>
                                    </div>
                                    <span className="toggle-text">
                                        {data.SNTL ? 'Oui' : 'Non'}
                                    </span>
                                </button>

                                {data.SNTL && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600 }}>
                                            Code SNTL (7 caractères)
                                        </label>
                                        <input
                                            className="create-input"
                                            type="text"
                                            maxLength={7}
                                            placeholder="Ex: AB12345"
                                            value={data.sntl_code}
                                            onChange={(e) => setData('sntl_code', e.target.value.toUpperCase())}
                                            style={{ border: errors.sntl_code ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                        />
                                        {errors.sntl_code && (
                                            <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.sntl_code}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                        


                        </div>

                        {/* Deletion summary warning */}
                        {(data.tpes_to_delete.length > 0 || data.socles_to_delete.length > 0 || data.peplinks_to_delete.length > 0 || data.fibre_optiques_to_delete.length > 0) && (
                            <div style={{ margin: '1rem 0', padding: '1rem 1.5rem', background: '#fff5f5', border: '2px solid #fca5a5', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ef4444" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                <div>
                                    <strong style={{ color: '#ef4444' }}>
                                        {[
                                            data.tpes_to_delete.length > 0 ? `${data.tpes_to_delete.length} TPE(s)` : '',
                                            data.socles_to_delete.length > 0 ? `${data.socles_to_delete.length} Socle(s)` : '',
                                            data.peplinks_to_delete.length > 0 ? `${data.peplinks_to_delete.length} Peplink(s)` : '',
                                            data.fibre_optiques_to_delete.length > 0 ? `${data.fibre_optiques_to_delete.length} Fibre(s)` : '',
                                        ].filter(Boolean).join(' et ')}
                                        {' seront supprimés'}
                                    </strong>
                                    <p style={{ margin: '0.2rem 0 0', color: '#b91c1c', fontSize: '0.85rem' }}>
                                        Ces éléments seront retirés de la station lors de la sauvegarde.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Submit Row */}
                        <div className="save-row">
                            <button className="save-btn" onClick={handleSubmit} disabled={processing} style={{ opacity: processing ? 0.7 : 1 }}>
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                                    <polyline points="17 21 17 13 7 13 7 21" />
                                    <polyline points="7 3 7 8 15 8" />
                                </svg>
                                {processing ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                            </button>
                            {saved && <span className="saved-msg" style={{ marginLeft: '1rem' }}>✓ Modifications sauvegardées</span>}
                        </div>
                    </section>
                </main>
            </div>


            {/* Footer */}
            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>
                </div>
            </footer>
        </div>
    );
}