import type {AnatomicalRecord,AnatomyReference} from './types';
import systemDefinitions from './system-definitions.json' with {type:'json'};
export const references:AnatomyReference[]=[
 {"id": "heart-anatomy", "title": "OpenStax Anatomy and Physiology 2e, 19.1 \u2014 Heart Anatomy", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy", "accessedOn": "2026-12-20"},
 {"id": "lungs", "title": "OpenStax Anatomy and Physiology 2e, 22.2 \u2014 The Lungs", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs", "accessedOn": "2026-12-20"},
 {"id": "kidneys", "title": "OpenStax Anatomy and Physiology 2e, 25.3 \u2014 Gross Anatomy of the Kidney", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney", "accessedOn": "2026-12-20"},
 {"id": "immune", "title": "OpenStax Anatomy and Physiology 2e, 21.1 \u2014 Anatomy of the Lymphatic and Immune Systems", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems", "accessedOn": "2026-12-20"},
 {"id": "brain", "title": "OpenStax Anatomy and Physiology 2e, 13.2 \u2014 The Central Nervous System", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system", "accessedOn": "2026-12-20"},
 {"id": "skin", "title": "OpenStax Anatomy and Physiology 2e, 5.1 \u2014 Layers of the Skin", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin", "accessedOn": "2026-12-20"},
 {"id": "prostate", "title": "OpenStax Anatomy and Physiology 2e, 27.1 \u2014 Anatomy and Physiology of the Testicular Reproductive System", "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-testicular-reproductive-system", "accessedOn": "2026-12-20"},
 {id:'body-systems',title:'OpenStax Anatomy and Physiology 2e, 1.2 — Organ systems',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/1-2-structural-organization-of-the-human-body',accessedOn:'2026-12-20'},
 {id:'bp3d-memberships',title:'BodyParts3D — source compound-organ membership tables',url:'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html',accessedOn:'2026-12-20'},
 {id:'bp3d',title:'BodyParts3D — publisher description and source identity',url:'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',accessedOn:'2026-12-20'},
 {id:'stomach',title:'OpenStax Anatomy and Physiology 2e, 23.4 — The Stomach',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach',accessedOn:'2026-12-20'},
 {id:'digestion',title:'OpenStax Anatomy and Physiology 2e, 23.6 — Accessory Organs in Digestion',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',accessedOn:'2026-12-20'},
 {id:'endocrine-pancreas',title:'OpenStax Anatomy and Physiology 2e, 17.9 — The Endocrine Pancreas',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas',accessedOn:'2026-12-20'},
];
const base={functions:[],parentIds:[],relatedStructureIds:[],systemIds:[],simplifications:[],review:{status:'pending' as const}};
// Original concise summaries of the cited sections. No specialist acceptance is implied.
export const editorialRecords:AnatomicalRecord[]=[
 ...[
  {id:'bp3d:FMA7242',name:'Anterior leaflet of mitral valve',description:'This leaflet is part of the mitral valve between the left atrium and left ventricle.',relatedStructureIds:['bp3d:FMA7243']},
  {id:'bp3d:FMA7243',name:'Posterior leaflet of mitral valve',description:'This leaflet is the posterior component of the mitral valve.',relatedStructureIds:['bp3d:FMA7242']},
  {id:'bp3d:FMA7238',name:'Anterior leaflet of tricuspid valve',description:'This leaflet is part of the tricuspid valve between the right atrium and right ventricle.',relatedStructureIds:['bp3d:FMA7240']},
  {id:'bp3d:FMA7240',name:'Septal leaflet of tricuspid valve',description:'This leaflet is the septal component of the tricuspid valve.',relatedStructureIds:['bp3d:FMA7238']},
 ].map(part=>({...base,...part,type:'structure' as const,identityStatus:'publisher-mapped' as const,systemIds:['system:cardiovascular'],referenceIds:['bp3d','heart-anatomy'],simplifications:['Source leaflet surface only. Valve closure, chordae and blood flow are not simulated. Asset geometry and teaching use await specialist review.']})),

 ...[
  {id:'bp3d:FMA9531',name:'Wall of left atrium',description:'The left atrial wall surrounds the receiving chamber for blood returning from the lungs.',functions:['Contracts to move blood into the left ventricle.'],relatedStructureIds:['bp3d:FMA9466']},
  {id:'bp3d:FMA9457',name:'Wall of right atrium',description:'The right atrial wall surrounds the receiving chamber for blood returning from the body.',functions:['Contracts to move blood into the right ventricle.'],relatedStructureIds:['bp3d:FMA9291']},
  {id:'bp3d:FMA9466',name:'Cavity of left ventricle',description:'The cavity is the space inside the left ventricle. Contraction of the surrounding ventricular wall ejects blood into the aorta.',functions:[],relatedStructureIds:['bp3d:FMA9531']},
  {id:'bp3d:FMA9291',name:'Cavity of right ventricle',description:'The cavity is the space inside the right ventricle. Contraction of the surrounding ventricular wall ejects blood into the pulmonary trunk.',functions:[],relatedStructureIds:['bp3d:FMA9457']},
 ].map(part=>({...base,...part,type:'structure' as const,identityStatus:'publisher-mapped' as const,systemIds:['system:cardiovascular'],referenceIds:['bp3d','heart-anatomy'],simplifications:['Source component preview. A chamber cavity represents a space, not a separate tissue. No tissue planes, pumping motion or prepared dissection are demonstrated.']})),

 {...base,"id": "bp3d:FMA7163", "name": "Skin", "type": "organ", "identityStatus": "publisher-mapped", "description": "The skin forms the outer covering of the body and contributes to its protection.", "location": "Covers the body surface.", "functions": ["Provides a protective barrier."], "systemIds": ["system:integumentary"], "referenceIds": ["bp3d", "skin"], "relatedStructureIds": [], "simplifications": ["Surface representation only; the epidermis, dermis, glands and sensory structures are not independently modeled."]},
 {...base,"id": "bp3d:FMA7196", "name": "Spleen", "type": "organ", "identityStatus": "publisher-mapped", "description": "The spleen is a lymphoid organ that filters blood and supports immune responses.", "location": "Beside the stomach.", "functions": ["Removes aging red blood cells and material from the blood.", "Supports responses to pathogens carried in blood."], "systemIds": ["system:lymphatic"], "referenceIds": ["bp3d", "immune"], "relatedStructureIds": ["bp3d:FMA7148"], "simplifications": ["Surface overview only; red pulp, white pulp and microscopic immune structures are not demonstrated."]},
 {...base,"id": "bp3d:FMA7204", "name": "Right kidney", "type": "organ", "identityStatus": "publisher-mapped", "description": "The right kidney is one of the paired organs that form urine.", "location": "Behind the abdominal lining, on the right side of the spine.", "functions": ["Contributes to urine formation."], "systemIds": ["system:urinary"], "referenceIds": ["bp3d", "kidneys"], "relatedStructureIds": ["bp3d:FMA7205"], "simplifications": ["External surface only; the cortex, medulla and nephrons are not independently modeled."]},
 {...base,"id": "bp3d:FMA7205", "name": "Left kidney", "type": "organ", "identityStatus": "publisher-mapped", "description": "The left kidney is one of the paired organs that form urine.", "location": "Behind the abdominal lining, on the left side of the spine.", "functions": ["Contributes to urine formation."], "systemIds": ["system:urinary"], "referenceIds": ["bp3d", "kidneys"], "relatedStructureIds": ["bp3d:FMA7204"], "simplifications": ["External surface only; the cortex, medulla and nephrons are not independently modeled."]},
 {...base,"id": "bp3d:FMA9600", "name": "Prostate", "type": "organ", "identityStatus": "publisher-mapped", "description": "The prostate is an accessory gland of the reproductive system.", "location": "Below the urinary bladder, around the prostatic part of the urethra.", "functions": ["Adds glandular fluid to semen."], "systemIds": ["system:reproductive"], "referenceIds": ["bp3d", "prostate"], "relatedStructureIds": [], "simplifications": ["Single source surface component; the remaining reproductive structures and anatomical variation are not represented."]},
 ...systemDefinitions.map(system=>({...base,id:system.id,name:system.name,type:'system' as const,identityStatus:'editorial' as const,description:system.description,referenceIds:['body-systems','bp3d-memberships'],simplifications:[system.coverage]})),
 {...base,id:'bp3d:FMA7148',name:'Stomach',type:'organ',identityStatus:'publisher-mapped',
  description:'The stomach is an expandable part of the digestive tract that mixes food with gastric secretions before releasing it into the small intestine.',
  location:'Between the esophagus and the duodenum, the first part of the small intestine.',
  functions:['Temporarily holds food.','Churns and mixes food into chyme.','Begins protein digestion.'],
  systemIds:['system:digestive'],relatedStructureIds:['bp3d:FMA7198'],referenceIds:['bp3d','stomach','endocrine-pancreas'],
  simplifications:['Brief organ overview; the surface mesh does not demonstrate the stomach wall layers or internal regions.']},
 {...base,id:'bp3d:FMA7198',name:'Pancreas',type:'organ',identityStatus:'publisher-mapped',
  description:'The pancreas is a gland with digestive and hormone-secreting roles.',
  location:'Most of the pancreas lies behind the lower half of the stomach.',
  functions:['Supplies digestive enzymes and bicarbonate to the duodenum.','Pancreatic islets secrete hormones including insulin and glucagon.'],
  systemIds:['system:digestive','system:endocrine'],relatedStructureIds:['bp3d:FMA7148','bp3d:FMA10419'],referenceIds:['bp3d','digestion','endocrine-pancreas'],
  simplifications:['This overview does not identify microscopic islets or certify the model’s internal anatomy.']},
 {...base,id:'bp3d:FMA10419',name:'Pancreatic duct',type:'structure',identityStatus:'publisher-mapped',
  description:'The pancreatic duct carries pancreatic juice toward the duodenum.',
  parentIds:['bp3d:FMA7198'],systemIds:['system:digestive'],referenceIds:['bp3d','digestion'],
  simplifications:['A brief duct overview; anatomical variations and the accessory duct are not described here.']},
];
export const editorialById=new Map(editorialRecords.map(record=>[record.id,record]));
export function withEducationalContent(record:AnatomicalRecord):AnatomicalRecord{
 const editorial=editorialById.get(record.id);return editorial?{...editorial,systemIds:[...new Set([...record.systemIds,...editorial.systemIds])],referenceIds:[...new Set([...record.referenceIds,...editorial.referenceIds])]}:record;
}

// Model-level explanations stay separate: an organ bundle is not an organ mesh.
// In particular, never apply a heart/lung/brain overview to every contained vessel or region.
export const modelOverviews:Partial<Record<string,AnatomicalRecord>>={
 heart:{...base,id:'model:heart',name:'Heart model overview',type:'organ',identityStatus:'editorial',
  description:'The heart is a muscular pump with four chambers. Its right side sends blood toward the lungs; its left side sends blood to the body.',
  location:'In the chest between the lungs, within the mediastinum.',functions:['Drives pulmonary and systemic circulation.'],systemIds:['system:cardiovascular'],referenceIds:['bp3d','heart-anatomy'],simplifications:['Bundle overview only. Select a component for its own source identity. Chamber interiors and valves are not certified by this overview.']},
 liver:{...base,id:'model:liver',name:'Liver model overview',type:'organ',identityStatus:'editorial',
  description:'The liver is a gland that processes substances in blood and produces bile for digestion.',
  location:'Below the diaphragm, mainly in the upper right abdomen.',functions:['Produces bile that helps disperse fats during digestion.','Processes nutrients arriving in portal blood.'],systemIds:['system:digestive'],referenceIds:['bp3d','digestion'],simplifications:['Bundle overview only; individual vessel or duct components are not whole liver tissue. Microscopic lobules are not demonstrated.']},
 brain:{...base,id:'model:brain',name:'Brain model overview',type:'organ',identityStatus:'editorial',
  description:'The brain and spinal cord form the central nervous system. The brain includes the cerebrum, diencephalon, brain stem and cerebellum.',
  functions:['Integrates information and contributes to coordination of body functions.'],systemIds:['system:nervous'],referenceIds:['bp3d','brain'],simplifications:['Bundle overview only. Source-defined regions are selectable, but this model does not provide complete nervous-system coverage.']},
 ...Object.fromEntries(['right-lung','left-lung'].map(id=>[id,{...base,id:'model:'+id,name:(id==='right-lung'?'Right':'Left')+' lung model overview',type:'organ' as const,identityStatus:'editorial' as const,
  description:'The lungs contain air passages and respiratory regions where oxygen and carbon dioxide are exchanged with blood.',
  location:'In the chest, above the diaphragm.',functions:['Exchanges oxygen and carbon dioxide.'],systemIds:['system:respiratory'],referenceIds:['bp3d','lungs'],simplifications:['Available airway and vessel components are shown. A complete outer lung envelope and alveolar tissue are absent or unverified; this overview does not certify surface coverage.']}]))
};
