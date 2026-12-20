/** Original procedural teaching diagrams; no third-party geometry or images. */
export const microReferences = {
 cardiac: {title:'OpenStax Anatomy and Physiology 2e · 19.2',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity'},
 organelles: {title:'OpenStax Anatomy and Physiology 2e · 3.2',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles'},
 nucleus: {title:'OpenStax Anatomy and Physiology 2e · 3.3',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/3-3-the-nucleus-and-dna-replication'},
} as const;
export type MicroId='micro:cardiac-tissue'|'micro:cardiomyocyte'|'micro:mitochondrion'|'micro:nucleus'|'micro:sarcolemma';
export interface MicroRecord {
 id:MicroId;name:string;type:'tissue'|'cell'|'organelle'|'structure';description:string;
 functions:string[];referenceIds:(keyof typeof microReferences)[];
 relationships:{id:MicroId|'organ:heart';relation:'part of'|'has representative cell'|'contains'|'bounded by'}[];
 scale:string;simplification:string;color:string;
}
export const microRecords:MicroRecord[]=[
 {id:'micro:cardiac-tissue',name:'Cardiac muscle tissue',type:'tissue',color:'#b76f76',
 description:'Cardiac muscle forms the myocardium, the muscular wall of the heart. Branching cells meet at intercalated discs.',
 functions:['Contraction helps pump blood.'],referenceIds:['cardiac'],relationships:[{id:'organ:heart',relation:'part of'},{id:'micro:cardiomyocyte',relation:'has representative cell'}],
 scale:'Tissue level · a small group of cells, not the whole heart wall.',simplification:'A few branching cell symbols illustrate tissue organization. Connective tissue, vessels, exact junction geometry and fibre orientation are omitted.'},
 {id:'micro:cardiomyocyte',name:'Cardiomyocyte',type:'cell',color:'#cf8b83',
 description:'A cardiac muscle cell. Contractile cardiomyocytes have striations, plentiful mitochondria and usually one central nucleus; variation occurs.',
 functions:['Contractile filaments generate force.'],referenceIds:['cardiac'],relationships:[{id:'micro:cardiac-tissue',relation:'part of'},{id:'micro:mitochondrion',relation:'contains'},{id:'micro:nucleus',relation:'contains'},{id:'micro:sarcolemma',relation:'bounded by'}],
 scale:'Cell level · enlarged independently from the tissue view.',simplification:'An opened, flattened diagram exposes selected components. Counts, sizes and positions are illustrative. Bands symbolize striations; sarcomeres, T tubules and sarcoplasmic reticulum are not resolved.'},
 {id:'micro:mitochondrion',name:'Mitochondrion',type:'organelle',color:'#d9ad64',
 description:'Mitochondria produce ATP through aerobic cellular respiration. The inner membrane forms folds called cristae.',
 functions:['Supply ATP used by cellular processes.'],referenceIds:['organelles','cardiac'],relationships:[{id:'micro:cardiomyocyte',relation:'part of'}],
 scale:'Organelle level · enlarged independently from the cell view.',simplification:'An open shell and a few fold symbols explain the concept. Membrane ultrastructure, molecular machinery and exact crista arrangement are omitted.'},
 {id:'micro:nucleus',name:'Nucleus',type:'organelle',color:'#a197cc',
 description:'The nucleus contains DNA. A double nuclear envelope separates its contents from the cytoplasm; nuclear pores regulate exchange.',
 functions:['Stores genetic instructions.'],referenceIds:['nucleus','cardiac'],relationships:[{id:'micro:cardiomyocyte',relation:'part of'}],
 scale:'Organelle level · enlarged independently from the cell view.',simplification:'A rounded symbol represents the nucleus. Chromatin, pores and the double envelope are not resolved; one nucleus represents a common, not universal, cardiomyocyte pattern.'},
 {id:'micro:sarcolemma',name:'Sarcolemma',type:'structure',color:'#77b8bd',
 description:'The sarcolemma is the plasma membrane of a muscle cell. T tubules extend inward from this surface in cardiac muscle.',
 functions:['Forms the cell boundary and participates in electrical excitation.'],referenceIds:['cardiac'],relationships:[{id:'micro:cardiomyocyte',relation:'part of'}],
 scale:'Cell boundary · shown at cell level, not at membrane thickness.',simplification:'The outline is a boundary symbol. Lipid bilayers, channels and T tubules are not resolved. The membrane is a cellular structure, not a separate organelle.'},
];
export const microById=new Map(microRecords.map(record=>[record.id,record]));
export const microComponents=microRecords.filter(record=>record.type==='organelle'||record.id==='micro:sarcolemma');
export const microNotice='Original schematic teaching diagrams · Not to scale · Specialist review pending. These are not specimen reconstructions or validated microscopic anatomy. Educational use, not clinical advice.';
