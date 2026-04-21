import React, { useState } from 'react';

export default function ExportModal({ isOpen, onClose, onExport, columns }) {
    const [selected, setSelected] = useState(columns.map(c => c.id));

    if (!isOpen) return null;

    const handleToggle = (id) => {
        setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    return (
        <div className="export-modal-overlay">
            <div className="export-modal">
                <div className="export-modal-header">
                    <h3>Exporter les données</h3>
                    <button onClick={onClose} className="close-btn">&times;</button>
                </div>
                
                <div className="export-modal-body">
                    <p>Choisissez les colonnes à inclure dans votre fichier Excel :</p>
                    <div className="columns-grid">
                        {columns.map(col => (
                            <label key={col.id} className="checkbox-label">
                                <input 
                                    type="checkbox" 
                                    checked={selected.includes(col.id)} 
                                    onChange={() => handleToggle(col.id)} 
                                />
                                <span>{col.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="export-modal-footer">
                    <button onClick={onClose} className="btn-secondary">Annuler</button>
                    <button 
                        onClick={() => onExport(selected.join(','))} 
                        className="btn-primary"
                        disabled={selected.length === 0}
                    >
                        Télécharger Excel ({selected.length})
                    </button>
                </div>
            </div>
        </div>
    );
}