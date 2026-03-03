import { createSlice } from '@reduxjs/toolkit';



// fectch data from API 
//

const initialState = {
    stations: [
        { id: 1, codeSAP: "M201", nomStation: "ENELP AVENIR", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 2, codeSAP: "M202", nomStation: "ENELP RTE BENSLIMANE", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 3, codeSAP: "M203", nomStation: "ENELP EL MASSIRA", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 4, codeSAP: "M204", nomStation: "ENELP 2 MARS", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 5, codeSAP: "M205", nomStation: "ENELP SOUSSI", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 6, codeSAP: "M206", nomStation: "ENELP SOUK LARBAA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 7, codeSAP: "M207", nomStation: "ENELP TETOUAN", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 8, codeSAP: "M208", nomStation: "ENELP PLACE D'EUROPE", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 9, codeSAP: "M209", nomStation: "ENELP AVENUE ESSALAOUI", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 10, codeSAP: "M210", nomStation: "ENELP LYAUTEY", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 11, codeSAP: "M211", nomStation: "ENELP OUARZAZATE", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 12, codeSAP: "M212", nomStation: "ENELP ADM MLY BOUSSELHAM", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 13, codeSAP: "M214", nomStation: "ENELP ABDA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 14, codeSAP: "M215", nomStation: "ENELP MOGHREB", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 15, codeSAP: "M216", nomStation: "ENELP ADM IMINTANOUTE", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 16, codeSAP: "M217", nomStation: "ENELP KETAMA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 17, codeSAP: "M218", nomStation: "ENELP BELAIR", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 18, codeSAP: "M219", nomStation: "ENELP TFZ", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 19, codeSAP: "M221", nomStation: "ENELP SALE", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 20, codeSAP: "M223", nomStation: "ENELP RIF TAZA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 21, codeSAP: "M225", nomStation: "ENELP RTE DE TAZA OUJDA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 22, codeSAP: "M226", nomStation: "ENELP EL FARABI OUJDA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 23, codeSAP: "M227", nomStation: "ENELP AIN BORJA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 24, codeSAP: "M229", nomStation: "ENELP SEBOU", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 25, codeSAP: "M230", nomStation: "ENELP BENSOUDA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 26, codeSAP: "M231", nomStation: "ENELP ADM FES", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 27, codeSAP: "M232", nomStation: "ENELP ENELP ADM TAHLA", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 28, codeSAP: "M233", nomStation: "ENELP ENELP ADM MSOUN", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 29, codeSAP: "M235", nomStation: "ENELP ADM OUM RABI", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 30, codeSAP: "M236", nomStation: "ENELP GARE ROUTIERE AGADIR", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 31, codeSAP: "M240", nomStation: "ENELP PLACE DU MAROC", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 32, codeSAP: "M241", nomStation: "ENELP AKKARI", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 33, codeSAP: "M242", nomStation: "ENELP MOLIERE", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 34, codeSAP: "M243", nomStation: "ENELP SOUGO", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 35, codeSAP: "M244", nomStation: "ENELP AMADE", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 36, codeSAP: "M245", nomStation: "ENELP KOUDIA MEKNES", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 1, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 37, codeSAP: "M246", nomStation: "ENELP BUJANCY", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 38, codeSAP: "M247", nomStation: "ENELP TAMESNA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 39, codeSAP: "M250", nomStation: "ENELP POINCARE", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 40, codeSAP: "M251", nomStation: "ENELP BARTHOU", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 41, codeSAP: "M252", nomStation: "ENELP KARZAZI", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 42, codeSAP: "M255", nomStation: "ENELP MARAMOURA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 43, codeSAP: "M256", nomStation: "ENELP OUED ZEM", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 44, codeSAP: "M258", nomStation: "ENELP LES ALLERS", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 45, codeSAP: "M260", nomStation: "ENELP KONEA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 46, codeSAP: "M262", nomStation: "ENELP DANTON", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 47, codeSAP: "M263", nomStation: "ENELP EL FIDA", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 48, codeSAP: "M264", nomStation: "ENELP TFZ 2", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 49, codeSAP: "M267", nomStation: "ENELP SAMIR", typeStation: "ENELP", statutStation: "", fusionInstallee: "", telejaugeageInstalle: "", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 1, nbTPEVeriphone: 0 },
        { id: 50, codeSAP: "M259", nomStation: "ENELP TEMARA", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
        { id: 51, codeSAP: "M265", nomStation: "ENELP BERRECHID", typeStation: "ENELP", statutStation: "Opérationnelle", fusionInstallee: "Oui", telejaugeageInstalle: "Oui", fidelite: "OUI", nbTPEInstalles: 2, nbTPEAndroid: 2, nbTPEVeriphone: 0 },
    ],
};

const stationsSlice = createSlice({
    name: 'stations',
    initialState,
    reducers: {
        updateStation: (state, action) => {
            const { id, changes } = action.payload;
            const station = state.stations.find((s) => s.id === id);
            if (station) {
                Object.assign(station, changes);
            }
        },
    },
});

export const { updateStation } = stationsSlice.actions;
export default stationsSlice.reducer;
