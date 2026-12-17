export type MedicalCard = {
  summary: string;
  attachments?: string;
  innervation?: string;
  bloodSupply?: string;
  function?: string;
  clinical?: string;
};

const CARDS: Record<string, MedicalCard> = {
  // ── Thorax & Heart ──────────────────────────────────────────────────────────
  sternum: {
    summary:
      'Flat midline bone of the anterior thoracic wall composed of the manubrium, body (gladiolus), and xiphoid process.',
    attachments:
      'Articulates with clavicles (sternoclavicular joints) and costal cartilages 1–7; anchors pectoralis major, sternocleidomastoid, and rectus abdominis.',
    bloodSupply: 'Internal thoracic (mammary) artery via sternal and perforating branches.',
    function: 'Protects the heart, great vessels, and thymus; anchors the anterior rib cage.',
    clinical:
      'The sternal angle (angle of Louis, manubriosternal joint) marks the 2nd costal cartilage, T4–T5 disc, tracheal bifurcation (carina), and aortic arch boundaries. Median sternotomy provides primary surgical access to the heart.',
  },
  manubrium: {
    summary:
      'Broad, trapezoidal superior segment of the sternum lying anterior to the superior mediastinum at T3–T4.',
    attachments:
      'Clavicular notches (SC joints), 1st costal cartilages, upper half of 2nd costal cartilages; origin of sternocleidomastoid, sternohyoid, and sternothyroid.',
    bloodSupply: 'Internal thoracic artery.',
    function: 'Transfers upper-limb axial loads from the clavicle to the thoracic skeleton and shields the aortic arch branches.',
    clinical:
      'The jugular (suprasternal) notch sits at T2–T3. Posteriorly lie the left brachiocephalic vein and thymus, which are at risk during sternal bone marrow aspiration or high sternotomy.',
  },
  diaphragm: {
    summary:
      'Dome-shaped musculotendinous partition separating the thoracic and abdominal cavities, inserting into a central tendon.',
    attachments:
      'Sternal (xiphoid process), costal (ribs 7–12), and lumbar (L1–L3 via right and left crura and arcuate ligaments) origins; central tendon insertion.',
    innervation: 'Phrenic nerve (C3–C5, motor and central sensory); lower intercostal and subcostal nerves (T6–T12, peripheral sensory).',
    bloodSupply: 'Pericardiacophrenic, musculophrenic, superior phrenic, and inferior phrenic arteries.',
    function: 'Primary muscle of inspiration; contraction flattens the domes, increasing vertical thoracic volume and creating negative intrathoracic pressure.',
    clinical:
      'Caval hiatus at T8 (IVC, right phrenic), esophageal hiatus at T10 (esophagus, vagal trunks), aortic hiatus at T12 (aorta, thoracic duct, azygos). Phrenic nerve injury causes paradoxical upward movement of the paralyzed hemidiaphragm on sniff test; irritation refers pain to the C3–C5 shoulder tip (Kehr sign).',
  },
  trachea: {
    summary:
      'Fibrocartilaginous airway extending from the cricoid cartilage (C6) to the carina (T4–T5), supported anteriorly by 16–20 C-shaped hyaline cartilage rings.',
    attachments:
      'Superiorly continuous with the larynx at C6; posteriorly bounded by the trachealis muscle abutting the esophagus; bifurcates into main bronchi at T4–T5.',
    innervation: 'Vagus nerve (CN X, recurrent laryngeal branches) for parasympathetic/sensory supply; sympathetic trunk for bronchodilation.',
    bloodSupply: 'Inferior thyroid arteries (cervical) and bronchial arteries (thoracic).',
    function: 'Conducts inspired and expired air while preventing collapse under negative intrathoracic pressure.',
    clinical:
      'Tracheostomy is performed at the 2nd–4th tracheal rings to avoid the thyroid ima artery and left brachiocephalic vein. Deviation of the trachea away from a hemithorax suggests tension pneumothorax or large pleural effusion.',
  },
  'main bronchus': {
    summary:
      'Primary airway branch arising at the carina (T4–T5) and entering the pulmonary hilum.',
    attachments:
      'Right main bronchus is wider, shorter, and more vertical (~25°); left main bronchus is narrower, longer, and more horizontal (~45°), passing beneath the aortic arch and anterior to the esophagus.',
    innervation: 'Pulmonary plexus (parasympathetic vagal bronchoconstriction; sympathetic bronchodilation).',
    bloodSupply: 'Bronchial arteries (from descending thoracic aorta) and bronchial veins (to azygos/hemiazygos).',
    function: 'Delivers air to each lung and forms the posterior-most major structure at the right hilum (eparterial) and inferior to the pulmonary artery on the left (hyparterial).',
    clinical:
      'Aspirated foreign bodies lodge preferentially in the right main bronchus (and right lower lobe in upright patients) because of its wider caliber and steeper vertical angle.',
  },
  esophagus: {
    summary:
      'Muscular food conduit (~25 cm) descending from the cricopharyngeus (C6) through the posterior mediastinum and diaphragm (T10) to the gastric cardia.',
    attachments:
      'Upper third skeletal muscle, middle third mixed, lower third smooth muscle; four anatomical constrictions (UES at C6, aortic arch, left main bronchus, diaphragmatic hiatus at T10).',
    innervation: 'Recurrent laryngeal nerves (upper third) and esophageal plexus (vagal trunks and sympathetic T5–T9) for lower two-thirds.',
    bloodSupply: 'Inferior thyroid (cervical), thoracic aortic esophageal branches (thoracic), and left gastric/left inferior phrenic arteries (abdominal).',
    function: 'Propels swallowed boluses to the stomach via coordinated peristalsis while the lower esophageal sphincter prevents reflux.',
    clinical:
      'Submucosal veins of the distal esophagus form a portacaval anastomosis (left gastric vein to azygos system) that dilates into esophageal varices in portal hypertension. Left atrial enlargement can compress the mid-esophagus causing dysphagia.',
  },
  aorta: {
    summary:
      'Principal systemic elastic artery arising from the left ventricle and giving rise to the systemic arterial tree.',
    attachments:
      'Divided into ascending aorta (pericardial), aortic arch (superior mediastinum), descending thoracic aorta (posterior mediastinum), and abdominal aorta (retroperitoneum, T12–L4).',
    bloodSupply: 'Vasa vasorum supplying the tunica adventitia and outer media.',
    function: 'Distributes oxygenated blood to the entire systemic circulation and buffers systolic pulse pressure via elastic recoil (Windkessel effect).',
    clinical:
      'Aortic dissection (intimal tear propagating through the media) presents with sudden, tearing chest/back pain and blood-pressure asymmetry; Stanford Type A (ascending) requires emergent surgery, while Type B is typically managed medically.',
  },
  'ascending aorta': {
    summary:
      'Intrapericardial initial segment (~5 cm) extending from the aortic valve annulus at the left 3rd costal cartilage to the sternal angle (T4–T5).',
    attachments:
      'Enclosed with the pulmonary trunk inside the serous pericardium; its root forms three aortic sinuses (of Valsalva).',
    bloodSupply: 'Gives rise to only two branches: the right and left coronary arteries from the right and left aortic sinuses.',
    function: 'Receives high-pressure left ventricular ejection and perfuses the myocardium during diastole via the coronary ostia.',
    clinical:
      'Aneurysms or Type A dissections of the ascending aorta can extend proximally to cause acute aortic regurgitation, coronary ostial occlusion, or rupture into the pericardial sac causing lethal cardiac tamponade.',
  },
  'aortic arch': {
    summary:
      'Curved continuation of the ascending aorta in the superior mediastinum, arching posteriorly and to the left over the left main bronchus from T4–T5 anteriorly to T4–T5 posteriorly.',
    attachments:
      'Gives off three classic branches: brachiocephalic trunk, left common carotid artery, and left subclavian artery; tethered to the left pulmonary artery by the ligamentum arteriosum.',
    function: 'Directs high-pressure systemic flow to the head, neck, and upper limbs before continuing as the descending aorta.',
    clinical:
      'The left recurrent laryngeal nerve loops beneath the aortic arch just lateral to the ligamentum arteriosum; arch aneurysms can compress it, causing hoarseness (Ortner syndrome). Coarctation commonly occurs near the ligamentum arteriosum.',
  },
  'descending thoracic aorta': {
    summary:
      'Continuation of the aortic arch running in the posterior mediastinum from the lower border of T4 to the aortic hiatus of the diaphragm at T12.',
    attachments:
      'Begins to the left of the vertebral column and shifts toward the midline anteriorly by T12, lying posterior to the esophagus and left atrium.',
    bloodSupply: 'Gives rise to posterior intercostal (3rd–11th), subcostal, bronchial, esophageal, mediastinal, and superior phrenic arteries.',
    function: 'Perfuses the thoracic wall, posterior mediastinal viscera, and spinal cord (including via the artery of Adamkiewicz, typically T9–T12 on the left).',
    clinical:
      'Blunt deceleration trauma classically shears the aorta at the aortic isthmus just distal to the left subclavian artery where the mobile arch meets the fixed descending aorta. Surgical cross-clamping risks spinal cord ischemia.',
  },
  'pulmonary trunk': {
    summary:
      'Short (~5 cm) intrapericardial great vessel emerging from the right ventricular conus arteriosus and bifurcating into the right and left pulmonary arteries.',
    attachments:
      'Arises anterior and to the left of the ascending aorta, then passes posteriorly under the aortic arch to divide at the level of T4–T5.',
    function: 'Carries deoxygenated venous blood from the right ventricle into the low-resistance pulmonary circulation.',
    clinical:
      'Saddle pulmonary embolus lodges at the bifurcation of the pulmonary trunk, causing abrupt right ventricular strain, obstructive shock, and acute dyspnea.',
  },
  'pulmonary artery': {
    summary:
      'Paired vessels (right and left) branching from the pulmonary trunk to deliver deoxygenated blood to each lung.',
    attachments:
      'Right pulmonary artery passes posteriorly behind the ascending aorta and SVC; left pulmonary artery is shorter and arches over the left main bronchus, linked to the aortic arch by the ligamentum arteriosum.',
    function: 'Delivers deoxygenated mixed venous blood to the alveolar capillary beds for oxygenation.',
    clinical:
      'Mean pulmonary artery pressure ≥20 mmHg defines pulmonary hypertension, which increases right ventricular afterload and leads to cor pulmonale.',
  },
  'pulmonary vein': {
    summary:
      'Typically four valveless veins (right and left superior and inferior) returning oxygenated blood from the lungs to the posterior wall of the left atrium.',
    attachments:
      'Form the most anterior and inferior structures at the pulmonary hila; enter the smooth posterior left atrial wall.',
    function: 'Completes the pulmonary circuit by delivering freshly oxygenated blood to the left heart.',
    clinical:
      'Myocardial sleeves extending into the pulmonary vein ostia are the most common ectopic trigger site for atrial fibrillation, targeted by catheter pulmonary vein isolation (ablation).',
  },
  'superior vena cava': {
    summary:
      'Large valveless vein formed at the right 1st costal cartilage by the union of the right and left brachiocephalic veins, draining into the superior right atrium at the 3rd costal cartilage.',
    attachments:
      'Descends to the right of the ascending aorta; receives the azygos vein posteriorly just before entering the pericardium.',
    function: 'Returns venous blood from the head, neck, upper limbs, and thoracic wall to the right atrium.',
    clinical:
      'Compression by bronchogenic carcinoma (especially right upper lobe) or mediastinal lymphoma causes SVC syndrome: facial/upper-limb edema, plethora, and dilated chest wall collaterals.',
  },
  'inferior vena cava': {
    summary:
      'Largest vein in the body, formed at L5 by the common iliac veins and ascending retroperitoneally to the right of the abdominal aorta to enter the right atrium.',
    attachments:
      'Grooves the posterior surface of the liver (receiving hepatic veins), pierces the central tendon of the diaphragm at T8, and enters the inferior right atrium.',
    function: 'Returns venous blood from the lower limbs, pelvis, abdominal wall, kidneys, and liver (via hepatic veins) to the right heart.',
    clinical:
      'IVC filters are placed infrarenally to prevent lower-extremity DVT from embolizing to the lungs. Renal cell carcinoma has a classic propensity to invade the renal vein and extend into the IVC.',
  },
  'azygos vein': {
    summary:
      'Unpaired paravertebral vein ascending on the right side of the thoracic vertebral bodies (T12–T4) to arch over the right lung root and drain into the SVC.',
    attachments:
      'Formed by the right ascending lumbar and subcostal veins; receives right posterior intercostal veins, hemiazygos, accessory hemiazygos, and esophageal/bronchial veins.',
    function: 'Drains the posterior thoracic wall and provides a major collateral bypass connecting the IVC and SVC.',
    clinical:
      'In SVC or IVC obstruction, the azygos system dilates markedly to shunt blood around the blockage; an enlarged azygos arch can mimic a right paratracheal mass on chest radiograph.',
  },
  'hemiazygos vein': {
    summary:
      'Left-sided paravertebral vein ascending along the lower thoracic vertebrae (T12–T9) before crossing midline posterior to the aorta to join the azygos vein.',
    attachments:
      'Formed by the left ascending lumbar and subcostal veins; drains the left 9th–11th posterior intercostal veins and lower esophageal veins.',
    function: 'Drains the lower left posterior thoracic wall into the azygos system.',
    clinical:
      'Forms part of the left-sided collateral venous pathway connecting the left renal vein and inferior vena cava to the superior vena cava.',
  },
  'right atrium': {
    summary:
      'Right-most cardiac chamber forming the right heart border; composed of a smooth posterior sinus venarum and a rough anterior wall lined by pectinate muscles.',
    attachments:
      'Receives the SVC, IVC, and coronary sinus; separated internally by the crista terminalis and from the left atrium by the interatrial septum bearing the fossa ovalis.',
    innervation: 'SA node (at the superior crista terminalis) and AV node (in the triangle of Koch) regulated by cardiac plexus.',
    bloodSupply: 'Right coronary artery (SA nodal branch in ~60%, AV nodal branch in ~85%).',
    function: 'Receives systemic venous return and delivers it across the tricuspid valve into the right ventricle.',
    clinical:
      'A patent foramen ovale (incomplete fusion of septum primum and secundum at the fossa ovalis) occurs in ~25% of adults and can allow paradoxical emboli from venous thrombosis to reach the systemic circulation.',
  },
  'left atrium': {
    summary:
      'Posterior-most cardiac chamber forming the base of the heart, receiving oxygenated blood from four pulmonary veins.',
    attachments:
      'Lies directly anterior to the esophagus and tracheal bifurcation (carina); opens anteriorly into the left ventricle via the mitral valve.',
    bloodSupply: 'Left circumflex artery.',
    function: 'Collects pulmonary venous return and provides atrial kick (~20% of left ventricular filling) during late diastole.',
    clinical:
      'Left atrial enlargement (e.g., mitral stenosis) can splay the carina on chest X-ray, compress the esophagus (dysphagia), or compress the left recurrent laryngeal nerve (hoarseness). Stasis in the left atrial appendage promotes thromboembolism in atrial fibrillation.',
  },
  'right ventricle': {
    summary:
      'Crescent-shaped, thin-walled anterior cardiac chamber forming most of the sternocostal (anterior) surface of the heart.',
    attachments:
      'Contains trabeculae carneae, three papillary muscles, the moderator band (septomarginal trabecula carrying the right bundle branch), and the smooth conus arteriosus leading to the pulmonary valve.',
    bloodSupply: 'Right coronary artery (right marginal branch) and anterior interventricular (LAD) branches anteriorly.',
    function: 'Pumps deoxygenated blood into the low-pressure pulmonary circuit (~25/5 mmHg).',
    clinical:
      'Because it lies directly behind the sternum, the right ventricle is the chamber most frequently injured in penetrating anterior chest trauma.',
  },
  'left ventricle': {
    summary:
      'Conical, thick-walled (~3× thicker than RV) cardiac chamber forming the apex and most of the left and diaphragmatic surfaces of the heart.',
    attachments:
      'Contains fine trabeculae carneae, two large papillary muscles (anterolateral and posteromedial), and the smooth aortic vestibule leading to the aortic valve.',
    bloodSupply: 'LAD (anterior wall, apex, anterior two-thirds of septum), LCx (lateral wall), and PDA (inferior wall, posterior one-third of septum).',
    function: 'Generates high systemic pressure (~120/80 mmHg) to perfuse the entire systemic circulation.',
    clinical:
      'The posteromedial papillary muscle has a single blood supply (PDA), making it far more vulnerable to ischemic rupture and acute severe mitral regurgitation after inferior MI than the dual-supplied anterolateral muscle (LAD + LCx).',
  },
  'mitral valve': {
    summary:
      'Left atrioventricular (bicuspid) valve positioned between the left atrium and left ventricle, comprising anterior and posterior leaflets anchored by chordae tendineae.',
    attachments:
      'Anchored to the fibrous mitral annulus; leaflets tethered to both anterolateral and posteromedial papillary muscles.',
    function: 'Permits unimpeded left ventricular filling in diastole and prevents retrograde flow into the left atrium during ventricular systole.',
    clinical:
      'Best auscultated at the cardiac apex (left 5th intercostal space, midclavicular line). Rheumatic heart disease classically causes mitral stenosis (opening snap + diastolic rumble); papillary muscle rupture or myxomatous degeneration causes holosystolic mitral regurgitation.',
  },
  'tricuspid valve': {
    summary:
      'Right atrioventricular valve separating the right atrium and right ventricle, consisting of anterior, posterior, and septal leaflets.',
    attachments:
      'Anchored to the right fibrous ring with chordae tendineae attached to the anterior, posterior, and septal papillary muscles.',
    function: 'Ensures unidirectional flow from the right atrium to the right ventricle and prevents systolic backflow.',
    clinical:
      'Best auscultated at the left lower sternal border (4th–5th ICS). Tricuspid valve endocarditis (often Staphylococcus aureus) is classically associated with intravenous drug use and causes septic pulmonary emboli.',
  },
  'aortic valve': {
    summary:
      'Semilunar valve at the left ventricular outflow tract consisting of right, left, and posterior (non-coronary) cusps.',
    attachments:
      'Forms the aortic root at the level of the left 3rd costal cartilage; coronary arteries arise immediately above the right and left cusps.',
    function: 'Opens during ventricular systole and snaps shut in diastole (S2, A2 component) to maintain systemic diastolic pressure and coronary perfusion.',
    clinical:
      'Best auscultated at the right 2nd intercostal space at the sternal border. Calcific aortic stenosis (or early degeneration of a bicuspid aortic valve) produces a crescendo-decrescendo systolic murmur radiating to the carotids and the triad of angina, syncope, and dyspnea.',
  },
  'pulmonary valve': {
    summary:
      'Semilunar valve at the apex of the right ventricular conus arteriosus with anterior, left, and right cusps.',
    attachments:
      'Lies anterior and superior to the aortic valve at the left 3rd costal cartilage.',
    function: 'Opens in right ventricular systole and closes in diastole (P2 component of S2) to prevent pulmonary regurgitation.',
    clinical:
      'Best auscultated at the left 2nd intercostal space at the sternal border. Physiologic splitting of S2 (A2 before P2) widens on inspiration as increased venous return delays pulmonary valve closure.',
  },
  'coronary sinus': {
    summary:
      'Wide venous channel (~2–3 cm) running in the posterior atrioventricular (coronary) sulcus and draining most of the myocardium into the right atrium.',
    attachments:
      'Receives the great, middle, and small cardiac veins; opens into the right atrium between the IVC orifice and tricuspid valve, guarded by the Thebesian valve.',
    function: 'Collects ~75% of cardiac venous return and delivers it to the right atrium.',
    clinical:
      'Cannulated via the right atrium for biventricular pacemaker (CRT) left ventricular lead placement and retrograde cardioplegia during cardiac surgery.',
  },
  'left coronary artery': {
    summary:
      'Short main stem (~1–2 cm) arising from the left aortic sinus, passing between the pulmonary trunk and left auricle before bifurcating into the LAD and LCx.',
    bloodSupply: 'Supplies the anterior and lateral left ventricle, apex, left atrium, and anterior two-thirds of the interventricular septum.',
    function: 'Provides the majority of arterial perfusion to the left ventricular myocardium.',
    clinical:
      'Occlusion of the left main coronary artery ("widow-maker") compromises both LAD and LCx territories, often causing massive anterior/lateral MI and cardiogenic shock.',
  },
  'right coronary artery': {
    summary:
      'Major coronary artery arising from the right aortic sinus and coursing along the right atrioventricular groove to the posterior crux of the heart.',
    bloodSupply: 'Gives off SA nodal (~60%), right marginal, AV nodal (~85%), and posterior descending (PDA, in ~85% right-dominant hearts) branches.',
    function: 'Perfuses the right atrium, right ventricle, conduction nodes, and usually the inferior LV wall and posterior third of the interventricular septum.',
    clinical:
      'RCA occlusion causes inferior wall MI (ST elevation in leads II, III, aVF), frequently complicated by bradycardia or AV block due to SA/AV nodal ischemia and right ventricular infarction.',
  },
  'left anterior descending artery': {
    summary:
      'Anterior interventricular branch of the left coronary artery descending in the anterior interventricular sulcus toward the cardiac apex.',
    bloodSupply: 'Gives off diagonal branches to the anterior LV wall and septal perforators to the anterior two-thirds of the interventricular septum and bundle branches.',
    function: 'Perfuses the largest territory of left ventricular myocardium, including the anterior wall, apex, and anterior septum.',
    clinical:
      'Most commonly occluded coronary artery in myocardial infarction; occlusion causes anterior/anteroseptal STEMI (leads V1–V4) and risks ventricular septal rupture or left anterior aneurysm.',
  },
  'left circumflex artery': {
    summary:
      'Branch of the left coronary artery curving posteriorly in the left atrioventricular sulcus around the left border of the heart.',
    bloodSupply: 'Gives off obtuse marginal branches supplying the lateral and posterior-lateral left ventricle, left atrium, and PDA in ~8–10% (left-dominant) hearts.',
    function: 'Perfuses the lateral wall of the left ventricle and the left atrium.',
    clinical:
      'LCx occlusion produces lateral wall MI (ST elevation in leads I, aVL, V5–V6) and may cause anterolateral papillary muscle dysfunction.',
  },
  lungs: {
    summary:
      'Paired spongy respiratory organs occupying the pleural cavities; the right lung has 3 lobes (horizontal and oblique fissures) and the left lung has 2 lobes (oblique fissure) plus the cardiac notch and lingula.',
    attachments:
      'Invested in visceral pleura; anchored medially at the hilum by the pulmonary root (bronchus, pulmonary artery, pulmonary veins, lymphatics) and inferiorly by the pulmonary ligament.',
    innervation: 'Pulmonary plexus (parasympathetic vagal afferents/efferents; sympathetic T1–T4). Visceral pleura is insensitive to pain; parietal pleura is pain-sensitive.',
    bloodSupply: 'Dual circulation: pulmonary arteries/veins (gas exchange) and bronchial arteries/veins (systemic nutrition of airways).',
    function: 'Performs alveolar–capillary gas exchange (O₂ uptake and CO₂ elimination) across an ~70 m² blood–air barrier.',
    clinical:
      'Thoracentesis is performed along the superior border of a rib (typically 7th–9th ICS, midaxillary/posterior axillary line) to avoid the neurovascular bundle (VAN) in the costal groove.',
  },
  'costal cartilage': {
    summary:
      'Bars of hyaline cartilage connecting the anterior ends of ribs 1–7 directly to the sternum (true ribs) and ribs 8–10 indirectly via the costal margin (false ribs).',
    attachments:
      'Articulate laterally with anterior rib shafts at costochondral junctions and medially with sternal costal notches (ribs 1–7) or adjacent cartilages (ribs 8–10).',
    bloodSupply: 'Perichondrial branches of the internal thoracic and intercostal arteries.',
    function: 'Adds elastic compliance to the anterior thoracic cage so the rib cage can expand during inspiration without fracturing.',
    clinical:
      'The 2nd costal cartilage articulates at the sternal angle (angle of Louis, T4–T5), the key surface landmark for counting intercostal spaces. Inflammation of the costochondral or costosternal junctions causes localized anterior chest pain (costochondritis; Tietze syndrome when accompanied by visible swelling).',
  },
  'bronchopulmonary segment': {
    summary:
      'Pyramidal, anatomically and functionally independent subdivision of a lung lobe (10 on the right, 8–10 on the left) separated from neighbors by thin connective-tissue septa.',
    attachments:
      'Each segment is supplied centrally by a single tertiary (segmental) bronchus and accompanying branch of the pulmonary artery; pulmonary veins run peripherally in the intersegmental planes.',
    innervation: 'Pulmonary plexus autonomic fibers traveling along the segmental bronchus and vessels.',
    bloodSupply: 'Central segmental branch of the pulmonary artery and bronchial artery; drained by intersegmental tributaries of the pulmonary veins.',
    function: 'Serves as the smallest surgically resectable functional unit of lung parenchyma with its own dedicated airway and arterial supply.',
    clinical:
      'Because intersegmental pulmonary veins mark the boundaries between segments, thoracic surgeons can resect a diseased bronchopulmonary segment (segmentectomy) while preserving adjacent healthy lung tissue. Supine aspiration classically targets the superior segment of the right lower lobe.',
  },
  lingula: {
    summary:
      'Tongue-like inferior projection of the left upper lobe composed of superior and inferior lingular bronchopulmonary segments, representing the left-sided homologue of the right middle lobe.',
    attachments:
      'Projects anteroinferiorly below the cardiac notch of the left lung, resting directly against the left border of the heart anterior to the oblique fissure.',
    innervation: 'Left pulmonary plexus.',
    bloodSupply: 'Lingular branches of the left pulmonary artery; drained by the left superior pulmonary vein.',
    function: 'Contributes anterior lower-zone gas exchange in the left upper lobe alongside the cardiac border.',
    clinical:
      'Consolidation or pneumonia of the lingula obliterates the left heart border on a PA chest radiograph (classic left-sided silhouette sign), analogous to right middle lobe pneumonia obscuring the right heart border.',
  },
  'hilum of lung': {
    summary:
      'Wedge-shaped depression on the mediastinal surface of each lung where the pulmonary root enters and exits, surrounded by the pleural reflection (pulmonary sleeve and ligament).',
    attachments:
      'Transmits the main bronchus, pulmonary artery, superior and inferior pulmonary veins, bronchial vessels, pulmonary autonomic plexus, and hilar lymph nodes.',
    bloodSupply: 'Bronchial arteries and pulmonary vessels passing through the root.',
    function: 'Serves as the vascular, airway, neural, and lymphatic gateway between the mediastinum and lung parenchyma.',
    clinical:
      'Root orientation differs by side: on the right, the eparterial bronchus lies posterior and superior to the pulmonary artery (RALS: Right Anterior, Left Superior for the pulmonary artery); pulmonary veins lie most anterior and inferior bilaterally. Hilar lymphadenopathy is a hallmark of sarcoidosis, tuberculosis, and bronchogenic carcinoma.',
  },

  // ── Spine & Back ────────────────────────────────────────────────────────────
  atlas: {
    summary:
      'First cervical vertebra (C1): a bony ring lacking both a vertebral body and a spinous process, composed of anterior and posterior arches and two lateral masses.',
    attachments:
      'Superior articular facets cradle the occipital condyles (atlanto-occipital joint); anterior arch articulates with the dens of C2; transverse ligament holds the dens against the anterior arch.',
    function: 'Supports the skull and permits ~50% of cervical flexion/extension ("nodding yes") at the atlanto-occipital joints.',
    clinical:
      'Axial loading to the vertex of the head (e.g., shallow diving) causes a Jefferson burst fracture of the C1 ring, typically spreading the lateral masses outward without immediate cord compression.',
  },
  axis: {
    summary:
      'Second cervical vertebra (C2), uniquely distinguished by the superiorly projecting odontoid process (dens), which embryologically represents the body of C1.',
    attachments:
      'Dens pivots inside the anterior arch of C1 and transverse ligament; alar ligaments check excessive rotation; bifid spinous process anchors suboccipital muscles.',
    function: 'Forms the pivot for the median atlanto-axial joint, generating ~50% of all cervical axial rotation ("shaking no").',
    clinical:
      'Hyperextension injury (judicial hanging, motor vehicle collision) causes a Hangman fracture of the C2 pars interarticularis. Rheumatoid arthritis can erode the transverse ligament, causing lethal atlanto-axial subluxation.',
  },
  'cervical vertebra': {
    summary:
      'Typical neck vertebrae (C3–C6; C7 vertebra prominens) characterized by small oval bodies, triangular vertebral foramina, bifid spinous processes, and transverse foramina.',
    attachments:
      'Uncinate processes form uncovertebral (Luschka) joints; transverse foramina of C1–C6 transmit the vertebral arteries (C7 transmits only small accessory vertebral veins).',
    function: 'Provides high multiplanar mobility of the neck while protecting the cervical spinal cord and vertebral arteries.',
    clinical:
      'Cervical spinal nerves exit ABOVE their numbered vertebra (C1–C7 above C1–C7; C8 below C7). A C5–C6 disc herniation therefore compresses the C6 nerve root (biceps/brachioradialis reflex, lateral forearm/thumb sensory loss).',
  },
  'thoracic vertebra': {
    summary:
      'Twelve mid-back vertebrae (T1–T12) featuring heart-shaped bodies, circular vertebral foramina, long inferiorly sloping spinous processes, and costal facets for rib articulation.',
    attachments:
      'Superior/inferior costal demifacets on bodies articulate with rib heads; transverse costal facets (T1–T10) articulate with rib tubercles.',
    function: 'Stabilizes the thoracic cage and permits axial rotation while limiting flexion and extension.',
    clinical:
      'Osteoporotic anterior wedge compression fractures most commonly affect the mid-to-lower thoracic spine, causing progressive thoracic kyphosis ("dowager hump").',
  },
  'lumbar vertebra': {
    summary:
      'Five robust lower-back vertebrae (L1–L5) with massive kidney-shaped bodies, thick horizontal hatchet-shaped spinous processes, and sagittally oriented facet joints.',
    attachments:
      'Lacks costal facets and transverse foramina; mammillary processes on superior articular processes anchor multifidus; psoas major arises from L1–L5 bodies and discs.',
    function: 'Bears maximum axial compressive load of the trunk and permits flexion/extension while resisting axial rotation.',
    clinical:
      'Lumbar puncture is safely performed at L3–L4 or L4–L5 (intercristal/Tuffier line = L4) below the adult conus medullaris (L1–L2). Posterolateral L4–L5 disc herniation compresses the traversing L5 root; L5–S1 compresses S1.',
  },
  sacrum: {
    summary:
      'Large triangular wedge formed by the fusion of five sacral vertebrae (S1–S5), forming the posterior wall of the bony pelvis.',
    attachments:
      'Articulates superiorly with L5 (lumbosacral joint), laterally with the ilia (sacroiliac joints), and inferiorly with the coccyx; anterior/posterior sacral foramina transmit S1–S4 rami.',
    function: 'Transmits weight from the vertebral column to the pelvic girdle and protects the cauda equina and sacral plexus.',
    clinical:
      'The sacral hiatus (unfused S5 lamina) provides access for caudal epidural anesthesia. Ankylosing spondylitis classically begins with bilateral sacroiliitis at the SI joints.',
  },
  'intervertebral disc': {
    summary:
      'Secondary cartilaginous (symphysis) joint between adjacent vertebral bodies, consisting of an outer collagenous annulus fibrosus and a gelatinous central nucleus pulposus.',
    attachments:
      'Bound tightly to vertebral endplates and reinforced anteriorly by the broad anterior longitudinal ligament and posteriorly by the narrower posterior longitudinal ligament.',
    bloodSupply: 'Avascular in adults; nourished by diffusion across the cartilaginous vertebral endplates.',
    function: 'Absorbs axial compressive shock, maintains intervertebral foraminal height, and permits segmental spinal motion.',
    clinical:
      'Because the posterior longitudinal ligament is narrowest laterally, nucleus pulposus herniation occurs most often posterolaterally (L4–L5 or L5–S1), compressing the traversing lower nerve root and causing sciatica.',
  },
  trapezius: {
    summary:
      'Large triangular superficial back muscle with descending (upper), transverse (middle), and ascending (lower) fibers spanning the occiput, neck, and thoracic spine to the shoulder girdle.',
    attachments:
      'Origin: external occipital protuberance, nuchal ligament, spinous processes C7–T12. Insertion: lateral third of clavicle, acromion, and spine of scapula.',
    innervation: 'Spinal accessory nerve (CN XI) for motor; C3–C4 anterior rami for proprioception.',
    bloodSupply: 'Transverse cervical artery (from thyrocervical trunk).',
    function: 'Upper fibers elevate scapula, middle fibers retract, lower fibers depress; upper and lower fibers cooperate to upwardly rotate the glenoid during arm abduction above 90°.',
    clinical:
      'CN XI injury in the posterior triangle of the neck (e.g., lymph node biopsy) causes shoulder droop, weakness shrugging against resistance, and inability to abduct the arm past horizontal.',
  },
  'latissimus dorsi': {
    summary:
      'Broad, fan-shaped superficial muscle of the lower back forming the posterior axillary fold.',
    attachments:
      'Origin: spinous processes T7–L5, thoracolumbar fascia, iliac crest, lower 3–4 ribs. Insertion: floor of the intertubercular (bicipital) sulcus of the humerus.',
    innervation: 'Thoracodorsal nerve (C6–C8, from posterior cord of brachial plexus).',
    bloodSupply: 'Thoracodorsal artery (branch of subscapular artery).',
    function: 'Extends, adducts, and medially rotates the humerus ("climbing/swimming muscle"); raises trunk toward fixed arms.',
    clinical:
      'Thoracodorsal nerve injury (e.g., axillary lymph node dissection) impairs pulling up on crutches or climbing. The muscle is a workhorse pedicled flap for breast and chest-wall reconstruction.',
  },
  'erector spinae': {
    summary:
      'Primary deep intrinsic back extensor group arranged in three vertical columns from lateral to medial: iliocostalis, longissimus, and spinalis ("I Love Spine").',
    attachments:
      'Origin: common tendon from posterior iliac crest, sacrum, and lumbar spinous processes. Insertion: ribs, transverse processes, and spinous processes up to the mastoid/occiput.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of posterior intercostal, subcostal, and lumbar arteries.',
    function: 'Bilaterally extends the vertebral column and maintains erect posture; unilaterally laterally flexes the spine and controls forward bending eccentrically.',
    clinical:
      'Intrinsic back muscles are the only limb/trunk muscles supplied by posterior primary rami. Spasm or strain of the lumbar erector spinae is a common cause of mechanical low back pain.',
  },
  'psoas major': {
    summary:
      'Long fusiform posterior abdominal wall muscle that joins iliacus to form the iliopsoas, the strongest hip flexor.',
    attachments:
      'Origin: transverse processes and vertebral bodies/discs of T12–L5. Insertion: passes deep to the inguinal ligament to insert on the lesser trochanter of the femur.',
    innervation: 'Anterior rami of lumbar spinal nerves (L1–L3).',
    bloodSupply: 'Lumbar branches of the iliolumbar artery and lumbar arteries.',
    function: 'Primary flexor of the thigh at the hip; flexes the lumbar trunk when the lower limb is fixed.',
    clinical:
      'The lumbar plexus forms within its substance. Infection (e.g., vertebral TB/Pott disease) can track inside the psoas sheath into the femoral triangle; a positive psoas sign (pain on right hip extension) indicates retrocecal appendicitis.',
  },

  // ── Upper Limb ──────────────────────────────────────────────────────────────
  clavicle: {
    summary:
      'S-shaped subcutaneous strut (convex anteriorly medially, concave anteriorly laterally) forming the sole bony bridge between the upper limb and axial skeleton.',
    attachments:
      'Articulates medially with the manubrium (SC joint) and laterally with the acromion (AC joint); anchored to the coracoid by the coracoclavicular ligaments.',
    bloodSupply: 'Suprascapular and thoracoacromial arteries (no medullary cavity; ossifies intramembranously first in the embryo).',
    function: 'Holds the glenohumeral joint laterally away from the trunk to maximize arm mobility and transmits impact forces to the sternum.',
    clinical:
      'Most frequently fractured bone in the body, typically at the junction of the middle and lateral thirds; the medial fragment elevates (pulled by SCM) and the lateral fragment drops (gravity + pectoralis major), threatening the subclavian vessels and brachial plexus.',
  },
  scapula: {
    summary:
      'Flat triangular bone resting over ribs 2–7 posteriorly, providing a mobile platform for the glenohumeral joint.',
    attachments:
      'Bears the spine/acromion, coracoid process, glenoid cavity, and supraspinous, infraspinous, and subscapular fossae; linked to the trunk almost entirely by muscles.',
    bloodSupply: 'Rich scapular anastomosis (suprascapular, dorsal scapular, and circumflex scapular arteries).',
    function: 'Provides broad muscular leverage and rotates ~60° during full arm abduction (scapulohumeral rhythm).',
    clinical:
      'The rich peri-scapular collateral anastomosis allows blood to bypass a subclavian or proximal axillary artery ligation proximal to the subscapular artery.',
  },
  humerus: {
    summary:
      'Long bone of the arm articulating proximally with the glenoid cavity and distally with the radius (capitulum) and ulna (trochlea).',
    attachments:
      'Greater tubercle (supraspinatus, infraspinatus, teres minor), lesser tubercle (subscapularis), deltoid tuberosity, radial groove, and medial/lateral epicondyles.',
    bloodSupply: 'Anterior and posterior circumflex humeral arteries (head) and profunda brachii/brachial nutrient arteries (shaft).',
    function: 'Forms the primary lever arm of the upper extremity connecting shoulder mobility to elbow flexion/extension.',
    clinical:
      'Three classic fracture–nerve pairings: surgical neck → axillary nerve (deltoid paralysis); midshaft (radial groove) → radial nerve (wrist drop); medial epicondyle → ulnar nerve (claw hand). Supracondylar fractures in children risk brachial artery injury (Volkmann ischemic contracture).',
  },
  radius: {
    summary:
      'Lateral (thumb-side) forearm bone that pivots around the ulna during pronation and supination and bears ~80% of axial wrist load.',
    attachments:
      'Proximal radial head articulates with the capitulum and radial notch of the ulna; radial tuberosity receives biceps brachii; distal end articulates with scaphoid and lunate.',
    bloodSupply: 'Radial and anterior interosseous arteries.',
    function: 'Transmits hand/wrist loads proximally and rotates over the ulna to orient the palm.',
    clinical:
      'Fall on an outstretched hand (FOOSH) causes a Colles fracture (distal radius fracture with dorsal angulation/"dinner fork" deformity). In toddlers, longitudinal traction can pull the radial head out of the annular ligament (nursemaid elbow).',
  },
  ulna: {
    summary:
      'Medial (pinky-side) stabilizing forearm bone forming the primary hinge of the elbow via its olecranon and trochlear notch.',
    attachments:
      'Olecranon receives triceps brachii; coronoid process/ulnar tuberosity receives brachialis; distal ulnar head articulates with the radius at the DRUJ (separated from carpals by the TFCC).',
    bloodSupply: 'Ulnar and anterior interosseous arteries.',
    function: 'Provides the stable axis of the elbow hinge and the fixed post around which the radius rotates.',
    clinical:
      'A direct blow to the raised forearm produces a "nightstick" ulnar shaft fracture. A Monteggia fracture pairs a proximal ulnar fracture with radial head dislocation (risking posterior interosseous nerve injury).',
  },
  scaphoid: {
    summary:
      'Largest boat-shaped bone of the proximal carpal row, lying directly in the floor of the anatomical snuffbox.',
    attachments:
      'Articulates proximally with the distal radius and distally with trapezium, trapezoid, and capitate; its tubercle anchors the flexor retinaculum.',
    bloodSupply: 'Retrograde blood supply via dorsal carpal branches of the radial artery entering distally.',
    function: 'Bridges the proximal and distal carpal rows, transmitting axial loads from the thumb and palm to the radius.',
    clinical:
      'Most commonly fractured carpal bone (after FOOSH); presents with anatomical snuffbox tenderness. Because of retrograde blood flow, waist or proximal-pole fractures carry high risk of avascular necrosis and nonunion.',
  },
  lunate: {
    summary:
      'Crescent-shaped central bone of the proximal carpal row articulating with the distal radius and capitate.',
    attachments:
      'Bound to the scaphoid (scapholunate ligament) and triquetrum (lunotriquetral ligament); sits directly dorsal to the carpal tunnel.',
    bloodSupply: 'Palmar and dorsal carpal arches.',
    function: 'Acts as the central keystone of the radiocarpal and midcarpal joints.',
    clinical:
      'Most commonly dislocated carpal bone; anterior (volar) dislocation into the carpal tunnel acutely compresses the median nerve. Idiopathic avascular necrosis of the lunate is Kienböck disease.',
  },
  trapezium: {
    summary:
      'Most lateral bone of the distal carpal row with a saddle-shaped distal facet for the 1st metacarpal.',
    attachments:
      'Articulates with scaphoid, trapezoid, and 1st/2nd metacarpals; its palmar tubercle anchors the lateral flexor retinaculum and thenar muscles.',
    bloodSupply: 'Radial artery carpal branches.',
    function: 'Forms the saddle-shaped 1st carpometacarpal (CMC) joint enabling thumb opposition, abduction, and circumduction.',
    clinical:
      'The 1st CMC (trapeziometacarpal) joint is a hallmark site of osteoarthritis, causing pain at the base of the thumb with pinching and grasping.',
  },
  hamate: {
    summary:
      'Wedge-shaped medial bone of the distal carpal row characterized by a prominent palmar hook (hamulus).',
    attachments:
      'Articulates with 4th and 5th metacarpals, triquetrum, and capitate; the hook anchors the flexor retinaculum and forms the lateral wall of Guyon canal.',
    bloodSupply: 'Ulnar artery carpal branches.',
    function: 'Stabilizes the ulnar side of the wrist and protects the ulnar nerve and artery.',
    clinical:
      'Fracture of the hook of the hamate (classic in golfers, baseball batters, and cyclists) injures the adjacent deep branch of the ulnar nerve, causing intrinsic hand muscle weakness and hypothenar pain.',
  },
  pisiform: {
    summary:
      'Pea-shaped sesamoid bone embedded within the tendon of flexor carpi ulnaris on the palmar surface of the triquetrum.',
    attachments:
      'Anchors flexor carpi ulnaris, abductor digiti minimi, and the medial flexor retinaculum; forms the medial boundary of Guyon (ulnar) canal.',
    bloodSupply: 'Ulnar artery branches.',
    function: 'Increases the mechanical lever arm of flexor carpi ulnaris and shields the ulnar neurovascular bundle.',
    clinical:
      'Palpable at the proximal medial palm; together with the hook of the hamate it forms the ulnar canal (Guyon canal), where ulnar nerve compression causes palmar/dorsal-sparing ulnar neuropathy.',
  },
  deltoid: {
    summary:
      'Multipennate triangular cap of the shoulder composed of anterior (clavicular), middle (acromial), and posterior (spinal) parts.',
    attachments:
      'Origin: lateral third of clavicle, acromion, spine of scapula. Insertion: deltoid tuberosity of the humerus.',
    innervation: 'Axillary nerve (C5–C6).',
    bloodSupply: 'Posterior circumflex humeral artery and deltoid branch of thoracoacromial artery.',
    function: 'Middle fibers are the primary shoulder abductor (15°–90°); anterior fibers flex and medially rotate; posterior fibers extend and laterally rotate.',
    clinical:
      'Axillary nerve injury (surgical neck humeral fracture or inferior shoulder dislocation) causes deltoid atrophy (flattened shoulder contour), inability to abduct past 15°, and sensory loss over the regimental badge area.',
  },
  supraspinatus: {
    summary:
      'Superior rotator cuff muscle passing beneath the coracoacromial arch and subacromial bursa to the top of the humeral head.',
    attachments:
      'Origin: supraspinous fossa of scapula. Insertion: superior facet of the greater tubercle of the humerus.',
    innervation: 'Suprascapular nerve (C5–C6).',
    bloodSupply: 'Suprascapular artery.',
    function: 'Initiates the first 15° of arm abduction and stabilizes the humeral head within the glenoid cavity.',
    clinical:
      'Most frequently torn rotator cuff tendon due to repetitive impingement under the acromion and a hypovascular "critical zone" near its insertion; tested with the Empty Can (Jobe) test and painful arc (60°–120°).',
  },
  infraspinatus: {
    summary:
      'Thick triangular posterior rotator cuff muscle occupying the infraspinous fossa.',
    attachments:
      'Origin: infraspinous fossa of scapula. Insertion: middle facet of the greater tubercle of the humerus.',
    innervation: 'Suprascapular nerve (C5–C6).',
    bloodSupply: 'Suprascapular and circumflex scapular arteries.',
    function: 'Primary lateral (external) rotator of the arm and posterior dynamic stabilizer of the glenohumeral joint.',
    clinical:
      'Compression of the suprascapular nerve at the spinoglenoid notch (e.g., paralabral ganglion cyst in overhead athletes) causes isolated infraspinatus atrophy and weak external rotation while sparing supraspinatus.',
  },
  'teres minor': {
    summary:
      'Narrow posterior rotator cuff muscle lying immediately inferior to infraspinatus and forming the superior boundary of the quadrangular space.',
    attachments:
      'Origin: upper two-thirds of the lateral border of the scapula. Insertion: inferior facet of the greater tubercle of the humerus.',
    innervation: 'Axillary nerve (C5–C6).',
    bloodSupply: 'Circumflex scapular and posterior circumflex humeral arteries.',
    function: 'Laterally rotates the humerus and reinforces the posterior glenohumeral capsule.',
    clinical:
      'Together with deltoid, teres minor is denervated in axillary nerve injury or quadrangular space syndrome.',
  },
  'teres major': {
    summary:
      'Thick rounded scapulohumeral muscle ("latissimus’s little helper") that is NOT part of the rotator cuff; forms the inferior border of the quadrangular space.',
    attachments:
      'Origin: inferior angle and lower lateral border of the scapula. Insertion: medial lip of the intertubercular sulcus of the humerus.',
    innervation: 'Lower subscapular nerve (C5–C6).',
    bloodSupply: 'Circumflex scapular artery.',
    function: 'Adducts, extends, and medially rotates the arm (synergist of latissimus dorsi).',
    clinical:
      'Forms the inferior border of both the quadrangular space (transmitting axillary nerve and posterior circumflex humeral artery) and triangular space (circumflex scapular artery).',
  },
  subscapularis: {
    summary:
      'Largest and strongest rotator cuff muscle, occupying the anterior (costal) surface of the scapula.',
    attachments:
      'Origin: subscapular fossa of scapula. Insertion: lesser tubercle of the humerus (the only rotator cuff muscle inserting on the lesser tubercle).',
    innervation: 'Upper and lower subscapular nerves (C5–C6).',
    bloodSupply: 'Subscapular artery.',
    function: 'Primary medial (internal) rotator of the humerus and key anterior stabilizer preventing anterior glenohumeral dislocation.',
    clinical:
      'Subscapularis tears cause weakness on the Gerber lift-off test (lifting dorsum of hand off the lumbar spine) and belly-press test.',
  },
  'pectoralis major': {
    summary:
      'Large fan-shaped superficial chest muscle with clavicular and sternocostal heads forming the anterior axillary fold.',
    attachments:
      'Origin: medial half of clavicle, anterior sternum, costal cartilages 1–6. Insertion: lateral lip of the intertubercular sulcus of the humerus.',
    innervation: 'Lateral pectoral nerve (C5–C7) and medial pectoral nerve (C8–T1).',
    bloodSupply: 'Pectoral branch of thoracoacromial artery and perforating branches of internal thoracic artery.',
    function: 'Adducts and medially rotates the humerus; clavicular head flexes the arm; sternocostal head extends from a flexed position.',
    clinical:
      'Poland syndrome presents with congenital unilateral absence of the sternocostal head of pectoralis major (often with ipsilateral syndactyly). The deltopectoral groove carries the cephalic vein.',
  },
  'pectoralis minor': {
    summary:
      'Thin triangular deep chest muscle lying beneath pectoralis major and serving as the key surgical landmark dividing the axillary artery into three parts.',
    attachments:
      'Origin: anterior surfaces of ribs 3–5. Insertion: medial border and superior surface of the coracoid process of the scapula.',
    innervation: 'Medial pectoral nerve (C8–T1, piercing pectoralis minor to reach pectoralis major).',
    bloodSupply: 'Pectoral branch of thoracoacromial artery.',
    function: 'Stabilizes the scapula by drawing it anteriorly and inferiorly (protraction/depression) against the thoracic wall.',
    clinical:
      'The brachial plexus cords and axillary vessels pass directly posterior to its tendon; hyperabduction can compress them beneath pectoralis minor (pectoralis minor syndrome).',
  },
  'serratus anterior': {
    summary:
      'Saw-toothed muscle wrapping around the lateral thoracic wall to anchor the medial scapular border against the rib cage.',
    attachments:
      'Origin: external surfaces of ribs 1–8 (or 1–9). Insertion: anterior surface of the medial border and inferior angle of the scapula.',
    innervation: 'Long thoracic nerve (C5–C7), running superficially along the muscle on the medial axillary wall.',
    bloodSupply: 'Lateral thoracic artery.',
    function: 'Protracts the scapula ("boxer’s muscle"), holds it flush to the thorax, and upwardly rotates the glenoid for overhead abduction (>90°).',
    clinical:
      'Long thoracic nerve injury (chest tube insertion, axillary lymph node dissection, mastectomy) causes medial winging of the scapula (accentuated by pushing against a wall) and inability to abduct the arm above horizontal.',
  },
  'biceps brachii': {
    summary:
      'Two-headed anterior arm muscle crossing both the shoulder and elbow joints; long head tendon runs intracapsularly in the bicipital groove.',
    attachments:
      'Origin: supraglenoid tubercle (long head) and coracoid process (short head). Insertion: radial tuberosity and bicipital aponeurosis (lacertus fibrosus) into forearm fascia.',
    innervation: 'Musculocutaneous nerve (C5–C6).',
    bloodSupply: 'Muscular branches of brachial artery.',
    function: 'Most powerful supinator of the flexed forearm and strong elbow flexor; long head stabilizes the humeral head.',
    clinical:
      'Rupture of the proximal long head tendon produces a bulging distal muscle belly ("Popeye deformity") with preserved elbow flexion (via brachialis) and supination (via supinator). Mediates the C5–C6 biceps reflex.',
  },
  brachialis: {
    summary:
      'Deep anterior arm muscle lying directly over the anterior elbow capsule beneath biceps brachii.',
    attachments:
      'Origin: distal half of anterior humerus. Insertion: coronoid process and tuberosity of the ulna.',
    innervation: 'Musculocutaneous nerve (C5–C6); small lateral portion receives proprioceptive/motor fibers from radial nerve (C7).',
    bloodSupply: 'Brachial artery and radial recurrent artery.',
    function: 'Primary "workhorse" flexor of the elbow in all forearm positions (pronated, neutral, or supinated).',
    clinical:
      'Because brachialis inserts on the ulna rather than the radius, it flexes the elbow purely without affecting pronation/supination.',
  },
  'triceps brachii': {
    summary:
      'Three-headed (long, lateral, medial) sole muscle of the posterior arm compartment.',
    attachments:
      'Origin: infraglenoid tubercle (long head), posterior humerus above radial groove (lateral head), below radial groove (medial head). Insertion: olecranon of the ulna.',
    innervation: 'Radial nerve (C6–C8).',
    bloodSupply: 'Profunda brachii (deep brachial) artery.',
    function: 'Primary extensor of the elbow; long head also extends and adducts the shoulder.',
    clinical:
      'Midshaft humeral fractures injure the radial nerve in the radial groove, but triceps extension is often spared because its proximal branches arise in the axilla (unlike Saturday night palsy at the axilla, which weakens triceps). Mediates the C7 triceps reflex.',
  },
  brachioradialis: {
    summary:
      'Superficial lateral forearm muscle forming the lateral border of the cubital fossa; uniquely a posterior-compartment (radial-innervated) elbow flexor.',
    attachments:
      'Origin: proximal two-thirds of lateral supracondylar ridge of humerus. Insertion: lateral surface of distal radius just proximal to the styloid process.',
    innervation: 'Radial nerve (C5–C6).',
    bloodSupply: 'Radial recurrent artery.',
    function: 'Flexes the elbow most powerfully when the forearm is in mid-pronation ("hammer-curl position").',
    clinical:
      'Testing brachioradialis helps localize radial nerve lesions (spared in posterior interosseous nerve palsy, lost in spiral groove/axillary lesions). Mediates the C5–C6 brachioradialis reflex.',
  },
  'pronator teres': {
    summary:
      'Two-headed superficial anterior forearm muscle forming the medial border of the cubital fossa.',
    attachments:
      'Origin: medial epicondyle of humerus (humeral head) and coronoid process of ulna (ulnar head). Insertion: mid-lateral shaft of the radius.',
    innervation: 'Median nerve (C6–C7).',
    bloodSupply: 'Ulnar and radial arteries.',
    function: 'Pronates the forearm and assists in elbow flexion.',
    clinical:
      'The median nerve passes directly between the humeral and ulnar heads; hypertrophy or fibrous bands here cause pronator teres syndrome (resembling carpal tunnel syndrome but with palmar cutaneous sensory loss and weak wrist/thumb flexion).',
  },
  supinator: {
    summary:
      'Deep posterior forearm muscle wrapping around the proximal third of the radius in two layers.',
    attachments:
      'Origin: lateral epicondyle of humerus, radial collateral/annular ligaments, and supinator crest of ulna. Insertion: lateral, posterior, and anterior surfaces of proximal third of radius.',
    innervation: 'Posterior interosseous nerve (deep branch of radial nerve, C6–C7).',
    bloodSupply: 'Radial recurrent and posterior interosseous arteries.',
    function: 'Primary supinator of the extended forearm and during slow, unresisted supination.',
    clinical:
      'The deep branch of the radial nerve pierces the supinator under the arcade of Frohse to become the posterior interosseous nerve; entrapment here causes finger-drop without wrist drop (ECRL spared) and no sensory loss.',
  },
  'flexor carpi radialis': {
    summary:
      'Superficial anterior forearm flexor whose prominent lateral wrist tendon serves as the landmark for palpating the radial pulse.',
    attachments:
      'Origin: medial epicondyle of humerus (common flexor origin). Insertion: palmar base of 2nd (and 3rd) metacarpal.',
    innervation: 'Median nerve (C6–C7).',
    bloodSupply: 'Ulnar and radial arteries.',
    function: 'Flexes and abducts (radially deviates) the wrist.',
    clinical:
      'The radial artery lies immediately lateral to the FCR tendon at the wrist, while the median nerve lies just medial/deep to it (between FCR and palmaris longus).',
  },
  'flexor carpi ulnaris': {
    summary:
      'Most medial superficial flexor of the anterior forearm, uniquely innervated by the ulnar nerve.',
    attachments:
      'Origin: medial epicondyle (humeral head) and olecranon/posterior ulna (ulnar head). Insertion: pisiform, hook of hamate, and base of 5th metacarpal.',
    innervation: 'Ulnar nerve (C7–C8, T1).',
    bloodSupply: 'Posterior ulnar recurrent and ulnar arteries.',
    function: 'Flexes and adducts (ulnarly deviates) the wrist.',
    clinical:
      'The ulnar nerve enters the forearm between the humeral and ulnar heads of FCU (cubital tunnel), the second most common site of upper-limb nerve entrapment.',
  },
  'flexor retinaculum': {
    summary:
      'Thick fibrous band (transverse carpal ligament) bridging the anterior carpal concavity to form the roof of the carpal tunnel.',
    attachments:
      'Attaches laterally to the scaphoid tubercle and trapezium crest, and medially to the pisiform and hook of the hamate.',
    function: 'Prevents bowstringing of the nine digital flexor tendons (4 FDS, 4 FDP, 1 FPL) during wrist and finger flexion.',
    clinical:
      'Compression of the median nerve beneath the flexor retinaculum causes carpal tunnel syndrome: numbness/paresthesias of the lateral 3.5 digits (sparing the thenar palm via the superficial palmar cutaneous branch) and thenar atrophy.',
  },
  'flexor pollicis longus': {
    summary:
      'Deep anterior forearm muscle dedicated to flexing the distal phalanx of the thumb.',
    attachments:
      'Origin: anterior surface of radius and adjacent interosseous membrane. Insertion: palmar base of the distal phalanx of the thumb.',
    innervation: 'Anterior interosseous nerve (branch of median nerve, C8–T1).',
    bloodSupply: 'Anterior interosseous artery.',
    function: 'Flexes the interphalangeal (and MCP) joints of the thumb.',
    clinical:
      'Anterior interosseous nerve palsy weakens FPL and radial FDP, preventing the patient from making a round "OK" sign (the thumb IP and index DIP flatten into a pinch).',
  },
  'brachial artery': {
    summary:
      'Principal arterial trunk of the arm, continuing from the axillary artery at the inferior border of teres major and bifurcating into radial and ulnar arteries in the cubital fossa.',
    attachments:
      'Courses medially beside the median nerve (which crosses it anteriorly from lateral to medial) and lies medial to the biceps tendon in the cubital fossa.',
    function: 'Perfuses the arm via profunda brachii and collateral branches, and supplies the forearm and hand via radial and ulnar arteries.',
    clinical:
      'Site of brachial blood-pressure auscultation and pulse palpation medial to the biceps tendon. Supracondylar humeral fractures can lacerate or spasm the brachial artery, causing Volkmann ischemic contracture.',
  },
  'radial artery': {
    summary:
      'Lateral terminal branch of the brachial artery descending under brachioradialis to the wrist, crossing the anatomical snuffbox to form the deep palmar arch.',
    attachments:
      'Lies lateral to flexor carpi radialis at the distal radius, then winds dorsally across the scaphoid and trapezium to enter the palm between the heads of the 1st dorsal interosseous.',
    function: 'Supplies the lateral forearm, thumb, index finger, and deep palmar arch.',
    clinical:
      'Primary site for arterial pulse palpation, arterial blood gas (ABG) sampling, and coronary angiography access. Perform a modified Allen test beforehand to confirm collateral ulnar patency.',
  },
  'ulnar artery': {
    summary:
      'Larger medial terminal branch of the brachial artery descending deep to pronator teres and flexor carpi ulnaris to enter the hand via Guyon canal.',
    attachments:
      'Gives off the common interosseous artery proximally; passes superficial to the flexor retinaculum beside the ulnar nerve to form the superficial palmar arch.',
    function: 'Provides the dominant arterial supply to the superficial palmar arch and digits.',
    clinical:
      'Vulnerability in Guyon canal (e.g., hypothenar hammer syndrome from repetitive palm trauma) can cause ulnar artery thrombosis and digital ischemia of the ring and little fingers.',
  },

  // ── Lower Limb ──────────────────────────────────────────────────────────────
  'hip bone': {
    summary:
      'Irregular pelvic bone (os coxae) formed by the pubertal fusion of the ilium, ischium, and pubis at the Y-shaped triradiate cartilage of the acetabulum.',
    attachments:
      'Articulates posteriorly with the sacrum (SI joint), anteriorly with the contralateral pubis (pubic symphysis), and laterally with the femoral head.',
    bloodSupply: 'Iliolumbar, gluteal, obturator, and circumflex iliac arteries.',
    function: 'Transfers axial trunk weight to the lower limbs, anchors hip/pelvic muscles, and protects pelvic viscera.',
    clinical:
      'Because the pelvis is a closed bony ring, high-energy pelvic fractures typically occur in two places and can tear the internal iliac venous plexus, causing life-threatening retroperitoneal hemorrhage.',
  },
  femur: {
    summary:
      'Longest, heaviest, and strongest bone in the human body, angled medially (bicondylar angle) to align the knees under the center of gravity.',
    attachments:
      'Proximal head, neck, greater and lesser trochanters; posterior linea aspera; distal medial and lateral condyles and adductor tubercle.',
    bloodSupply: 'Femoral head supplied predominantly by retinacular branches of the medial femoral circumflex artery (MFCA); shaft by profunda femoris perforators.',
    function: 'Transmits weight from the acetabulum to the tibia and provides long lever arms for hip and knee musculature.',
    clinical:
      'Intracapsular femoral neck fractures disrupt the retinacular branches of the MFCA, causing high rates of femoral head avascular necrosis and presenting with a shortened, externally rotated limb.',
  },
  patella: {
    summary:
      'Largest sesamoid bone in the body, embedded within the quadriceps femoris tendon anterior to the femoral trochlea.',
    attachments:
      'Superior base receives quadriceps tendon; inferior apex continues as the patellar ligament to the tibial tuberosity; lateral facet is broader to resist lateral tracking.',
    bloodSupply: 'Genicular arterial anastomosis.',
    function: 'Increases the moment arm of the quadriceps by ~30% during knee extension and protects the anterior knee joint.',
    clinical:
      'Lateral patellar dislocation is most common due to the valgus Q-angle and pull of vastus lateralis, normally resisted by the medial patellofemoral ligament (MPFL) and vastus medialis obliquus (VMO).',
  },
  tibia: {
    summary:
      'Large medial weight-bearing shin bone articulating proximally with the femoral condyles and distally with the talus.',
    attachments:
      'Tibial plateau (medial/lateral condyles, intercondylar eminence for cruciates), tibial tuberosity (patellar ligament), soleal line, and medial malleolus.',
    bloodSupply: 'Nutrient artery from posterior tibial artery; distal third has relatively poor soft-tissue coverage and vascularity.',
    function: 'Bears ~85–90% of axial lower-leg load from the knee to the ankle mortise.',
    clinical:
      'The subcutaneous anteromedial shaft makes the tibia the most common site of open long-bone fractures; tibial shaft fractures carry high risk of acute anterior compartment syndrome.',
  },
  fibula: {
    summary:
      'Slender lateral leg bone that bears minimal axial weight (~10%) but forms the lateral malleolus stabilizing the ankle mortise.',
    attachments:
      'Head anchors biceps femoris and LCL; shaft anchors fibularis and deep/anterior leg muscles via the interosseous membrane; distal end forms the lateral malleolus.',
    bloodSupply: 'Fibular (peroneal) artery.',
    function: 'Provides muscular attachment area and lateral mortise stability at the talocrural joint.',
    clinical:
      'The common fibular (peroneal) nerve winds directly around the fibular neck; fractures or tight casts here injure the nerve, causing foot drop (weak dorsiflexion/eversion) and dorsal foot sensory loss. The mid-shaft fibula is a prime vascularized free-flap donor for mandibular reconstruction.',
  },
  talus: {
    summary:
      'Keystone tarsal bone of the ankle mortise with no muscular attachments, covered ~60% by articular cartilage.',
    attachments:
      'Trochlea articulates with tibia/fibula (talocrural joint); inferior facets meet calcaneus (subtalar joint); head articulates with navicular.',
    bloodSupply: 'Tarsal canal and tarsal sinus arteries (from posterior tibial, dorsalis pedis, and fibular arteries) entering mostly distally.',
    function: 'Transmits body weight from the tibia anteriorly to the forefoot and posteriorly to the calcaneus; permits plantarflexion/dorsiflexion and subtalar inversion/eversion.',
    clinical:
      'High-energy dorsiflexion ("aviator’s astragalus") causes talar neck fractures with high risk of avascular necrosis of the talar body due to retrograde blood supply.',
  },
  calcaneus: {
    summary:
      'Largest tarsal bone forming the heel and posterior pillar of the longitudinal foot arches.',
    attachments:
      'Posterior tuberosity receives the calcaneal (Achilles) tendon; medial sustentaculum tali supports the talus and grooves the FHL tendon; anterior process meets the cuboid.',
    bloodSupply: 'Medial and lateral calcaneal branches of posterior tibial and fibular arteries.',
    function: 'Absorbs heel-strike impact and provides the posterior lever arm for triceps surae plantarflexion.',
    clinical:
      'Axial falls from height onto the heels cause calcaneal fractures ("lover’s fracture"), often associated with lumbar vertebral compression fractures and loss of Böhler angle.',
  },
  'gluteus maximus': {
    summary:
      'Largest, most superficial gluteal muscle forming the contour of the buttock.',
    attachments:
      'Origin: posterior ilium behind posterior gluteal line, dorsal sacrum, sacrotuberous ligament. Insertion: iliotibial (IT) tract (~75%) and gluteal tuberosity of femur (~25%).',
    innervation: 'Inferior gluteal nerve (L5–S2).',
    bloodSupply: 'Inferior and superior gluteal arteries.',
    function: 'Powerful hip extensor (rising from sitting, climbing stairs, running) and lateral hip rotator; stabilizes extended knee via IT tract.',
    clinical:
      'Inferior gluteal nerve palsy causes difficulty rising from a seated position or climbing stairs ("gluteus maximus lurch" backward at heel strike). Intramuscular injections target the superolateral gluteal quadrant to avoid the sciatic nerve.',
  },
  'gluteus medius': {
    summary:
      'Fan-shaped hip abductor lying deep to gluteus maximus and forming the primary lateral pelvic stabilizer during single-leg stance.',
    attachments:
      'Origin: external ilium between anterior and posterior gluteal lines. Insertion: lateral surface of the greater trochanter of the femur.',
    innervation: 'Superior gluteal nerve (L4–S1).',
    bloodSupply: 'Superior gluteal artery.',
    function: 'Abducts and medially rotates the thigh; keeps the contralateral pelvis level during the swing phase of gait.',
    clinical:
      'Superior gluteal nerve injury (or gluteus medius weakness) produces a positive Trendelenburg sign: when standing on the injured side, the contralateral (unsupported) pelvis drops.',
  },
  'gluteus minimus': {
    summary:
      'Deepest and smallest of the three gluteal muscles, working synergistically with gluteus medius.',
    attachments:
      'Origin: external ilium between anterior and inferior gluteal lines. Insertion: anterior surface of the greater trochanter of the femur.',
    innervation: 'Superior gluteal nerve (L4–S1).',
    bloodSupply: 'Superior gluteal artery.',
    function: 'Abducts and medially rotates the thigh and prevents contralateral pelvic drop during gait.',
    clinical:
      'Co-innervated with gluteus medius and tensor fasciae latae by the superior gluteal nerve; denervation contributes to Trendelenburg gait.',
  },
  piriformis: {
    summary:
      'Pear-shaped deep gluteal lateral rotator that exits the pelvis through the greater sciatic foramen, serving as the key anatomical landmark of the gluteal region.',
    attachments:
      'Origin: anterior surface of sacrum (S2–S4). Insertion: superior border of the greater trochanter of the femur.',
    innervation: 'Nerve to piriformis (anterior rami of S1–S2).',
    bloodSupply: 'Superior and inferior gluteal arteries.',
    function: 'Laterally rotates the extended thigh, abducts the flexed thigh, and stabilizes the femoral head in the acetabulum.',
    clinical:
      'Superior gluteal vessels/nerve emerge ABOVE piriformis; sciatic nerve, inferior gluteal, and pudendal neurovascular bundles emerge BELOW piriformis. Spasm or anatomic piercing by the sciatic nerve can cause piriformis syndrome.',
  },
  iliacus: {
    summary:
      'Triangular muscle lining the iliac fossa that merges with psoas major beneath the inguinal ligament to form the iliopsoas.',
    attachments:
      'Origin: superior two-thirds of iliac fossa, iliac crest, and anterior sacroiliac ligaments. Insertion: lesser trochanter of the femur (via psoas major tendon).',
    innervation: 'Femoral nerve (L2–L3).',
    bloodSupply: 'Iliac branch of the iliolumbar artery.',
    function: 'Flexes the thigh at the hip and stabilizes the hip joint alongside psoas major.',
    clinical:
      'Femoral nerve palsy weakens hip flexion (iliacus, rectus femoris, sartorius) and abolishes knee extension and the patellar reflex.',
  },
  'rectus femoris': {
    summary:
      'Central, bipennate head of the quadriceps femoris and the only quadriceps muscle crossing both the hip and knee joints.',
    attachments:
      'Origin: anterior inferior iliac spine (straight head) and groove superior to acetabulum (reflected head). Insertion: patellar base and tibial tuberosity via patellar ligament.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery (descending branch).',
    function: 'Extends the knee and flexes the hip ("kicking muscle").',
    clinical:
      'Apophyseal avulsion of the anterior inferior iliac spine (AIIS) occurs in adolescent sprinters and soccer players during forceful hip extension with knee flexion.',
  },
  'vastus lateralis': {
    summary:
      'Largest head of the quadriceps femoris, occupying the anterolateral thigh.',
    attachments:
      'Origin: greater trochanter and lateral lip of linea aspera of femur. Insertion: lateral patella and tibial tuberosity via quadriceps tendon.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery.',
    function: 'Powerful extensor of the knee joint.',
    clinical:
      'Preferred site for intramuscular injections in infants and for epinephrine auto-injectors (anterolateral mid-thigh) due to large muscle mass and absence of major neurovascular structures.',
  },
  'vastus medialis': {
    summary:
      'Medial head of the quadriceps femoris whose distal oblique fibers (VMO) form a prominent teardrop contour above the medial knee.',
    attachments:
      'Origin: intertrochanteric line and medial lip of linea aspera. Insertion: medial border of patella and quadriceps tendon.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Femoral and descending genicular arteries.',
    function: 'Extends the knee; distal oblique fibers (VMO) dynamically stabilize the patella against lateral tracking during terminal extension.',
    clinical:
      'VMO atrophy or delayed activation contributes to patellofemoral pain syndrome and recurrent lateral patellar subluxation.',
  },
  'vastus intermedius': {
    summary:
      'Deepest head of the quadriceps femoris lying directly against the anterior and lateral femoral shaft beneath rectus femoris.',
    attachments:
      'Origin: anterior and lateral surfaces of the upper two-thirds of the femoral shaft. Insertion: deep surface of the quadriceps tendon to the patella.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery.',
    function: 'Extends the knee joint; its deepest fibers (articularis genu) pull the suprapatellar bursa superiorly during extension.',
    clinical:
      'Direct blunt trauma to the anterior thigh ("charley horse") can cause intramuscular hematoma within vastus intermedius, risking myositis ossificans.',
  },
  sartorius: {
    summary:
      'Longest muscle in the human body, coursing obliquely across the anterior thigh from superolateral to inferomedial; forms the lateral border of the femoral triangle and roof of the adductor canal.',
    attachments:
      'Origin: anterior superior iliac spine (ASIS). Insertion: superior medial tibia as part of the pes anserinus ("Say Grace before Tea": sartorius, gracilis, semitendinosus).',
    innervation: 'Femoral nerve (L2–L3).',
    bloodSupply: 'Muscular branches of femoral artery.',
    function: 'Flexes, abducts, and laterally rotates the hip while flexing the knee ("tailor’s cross-legged position").',
    clinical:
      'Forms the roof of Hunter (adductor) canal protecting the femoral vessels and saphenous nerve; inflammation at its insertion contributes to pes anserinus bursitis.',
  },
  gracilis: {
    summary:
      'Strap-like, most superficial medial thigh muscle and the only adductor crossing both the hip and knee joints.',
    attachments:
      'Origin: body and inferior ramus of pubis. Insertion: superior medial tibia via the pes anserinus.',
    innervation: 'Obturator nerve (L2–L3).',
    bloodSupply: 'Medial femoral circumflex and obturator arteries.',
    function: 'Adducts the thigh, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Because it is functionally expendable, gracilis is frequently harvested for ACL reconstruction grafts and free-flap microsurgical reconstruction.',
  },
  'adductor longus': {
    summary:
      'Flat triangular anterior muscle of the medial thigh forming the medial border of the femoral triangle.',
    attachments:
      'Origin: anterior body of pubis just below the pubic crest. Insertion: middle third of the linea aspera of the femur.',
    innervation: 'Anterior division of obturator nerve (L2–L4).',
    bloodSupply: 'Profunda femoris and obturator arteries.',
    function: 'Adducts and assists in flexing the thigh.',
    clinical:
      'Most commonly injured muscle in athletic "groin pulls" (proximal musculotendinous strain near the pubic origin).',
  },
  'adductor magnus': {
    summary:
      'Largest medial thigh muscle with two functionally and developmentally distinct parts: an anterior adductor part and a posterior hamstring part separated distally by the adductor hiatus.',
    attachments:
      'Origin: ischiopubic ramus (adductor part) and ischial tuberosity (hamstring part). Insertion: gluteal tuberosity, linea aspera, and adductor tubercle of femur.',
    innervation: 'Dual: obturator nerve (L2–L4) for adductor part; tibial division of sciatic nerve (L4) for hamstring part.',
    bloodSupply: 'Profunda femoris (perforating branches), obturator, and popliteal arteries.',
    function: 'Powerful hip adductor; adductor part flexes hip, hamstring part extends hip.',
    clinical:
      'The adductor hiatus at its distal insertion transmits the femoral artery and vein from the anterior adductor canal into the posterior popliteal fossa.',
  },
  'biceps femoris': {
    summary:
      'Lateral hamstring muscle with a biarticular long head and a uniarticular short head forming the superolateral boundary of the popliteal fossa.',
    attachments:
      'Origin: ischial tuberosity (long head) and linea aspera/lateral supracondylar line (short head). Insertion: head of the fibula.',
    innervation: 'Dual: tibial division of sciatic nerve (L5–S2) for long head; common fibular division (L5–S2) for short head.',
    bloodSupply: 'Perforating branches of profunda femoris and inferior gluteal/popliteal arteries.',
    function: 'Flexes and laterally rotates the knee; long head also extends the hip.',
    clinical:
      'The common fibular nerve runs immediately medial to the distal biceps femoris tendon before wrapping around the fibular neck. Long head strains are the most common hamstring injury in sprinters.',
  },
  semitendinosus: {
    summary:
      'Superficial medial hamstring distinguished by its long cord-like distal tendon forming the superomedial border of the popliteal fossa.',
    attachments:
      'Origin: ischial tuberosity. Insertion: superior medial tibia via the pes anserinus.',
    innervation: 'Tibial division of sciatic nerve (L5–S2).',
    bloodSupply: 'Perforating branches of profunda femoris and inferior gluteal artery.',
    function: 'Extends the hip, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Its long, strong tendon is one of the most commonly harvested autografts for anterior cruciate ligament (ACL) reconstruction.',
  },
  semimembranosus: {
    summary:
      'Deepest medial hamstring characterized by a broad flat proximal aponeurosis and a stout distal insertion onto the posterior medial tibia.',
    attachments:
      'Origin: ischial tuberosity. Insertion: posterior medial tibial condyle (and oblique popliteal ligament reinforcing the posterior knee capsule).',
    innervation: 'Tibial division of sciatic nerve (L5–S2).',
    bloodSupply: 'Perforating branches of profunda femoris and popliteal arteries.',
    function: 'Extends the hip, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Fluid distending the bursa between the semimembranosus and medial gastrocnemius tendons forms a Baker (popliteal) cyst in the posteromedial knee.',
  },
  gastrocnemius: {
    summary:
      'Superficial two-headed (medial and lateral) calf muscle crossing both the knee and ankle joints, forming the inferior borders of the popliteal fossa.',
    attachments:
      'Origin: lateral and medial femoral condyles. Insertion: posterior calcaneal tuberosity via the calcaneal (Achilles) tendon.',
    innervation: 'Tibial nerve (S1–S2).',
    bloodSupply: 'Sural branches of the popliteal artery.',
    function: 'Powerful plantarflexor of the ankle when the knee is extended (running, jumping) and assists in knee flexion.',
    clinical:
      'Achilles tendon rupture (classically during sudden push-off) causes an audible pop, palpable gap, and a positive Thompson test (squeezing the calf fails to plantarflex the foot). Mediates the S1–S2 Achilles reflex.',
  },
  soleus: {
    summary:
      'Broad, flat, multipennate deep calf muscle lying directly beneath gastrocnemius; rich in slow-twitch postural fibers and venous sinusoids.',
    attachments:
      'Origin: posterior fibular head/upper shaft, soleal line of tibia, and tendinous arch between them. Insertion: calcaneal tuberosity via the Achilles tendon.',
    innervation: 'Tibial nerve (S1–S2).',
    bloodSupply: 'Posterior tibial, fibular, and sural arteries.',
    function: 'Primary plantarflexor of the ankle regardless of knee position; maintains standing posture and drives the calf musculovenous pump.',
    clinical:
      'The popliteal vessels and tibial nerve pass deep to the tendinous arch of soleus. Immobility impairs the soleal venous pump, predisposing to deep vein thrombosis (DVT).',
  },
  'tibialis anterior': {
    summary:
      'Most medial and superficial muscle of the anterior leg compartment, lying immediately lateral to the tibial crest.',
    attachments:
      'Origin: lateral tibial condyle, upper lateral tibial shaft, and interosseous membrane. Insertion: medial and plantar surfaces of medial cuneiform and base of 1st metatarsal.',
    innervation: 'Deep fibular (peroneal) nerve (L4–L5).',
    bloodSupply: 'Anterior tibial artery.',
    function: 'Primary dorsiflexor of the ankle (clears the toes during swing phase) and strong foot invertor.',
    clinical:
      'Deep or common fibular nerve palsy paralyzes tibialis anterior, causing foot drop and a high-stepping (steppage) gait. Anterior compartment syndrome produces severe pain on passive toe plantarflexion.',
  },
  'tibialis posterior': {
    summary:
      'Deepest muscle of the posterior leg compartment whose tendon runs immediately behind the medial malleolus ("Tom, Dick, And Very Nervous Harry").',
    attachments:
      'Origin: interosseous membrane and adjacent posterior surfaces of tibia and fibula. Insertion: navicular tuberosity, cuneiforms, cuboid, and bases of metatarsals 2–4.',
    innervation: 'Tibial nerve (L4–L5).',
    bloodSupply: 'Fibular and posterior tibial arteries.',
    function: 'Primary invertor of the foot, weak plantarflexor, and key dynamic sling supporting the medial longitudinal arch.',
    clinical:
      'Posterior tibial tendon dysfunction (PTTD) is the leading cause of adult-acquired flatfoot deformity (pes planus), causing inability to perform a single-limb heel rise.',
  },
  'fibularis longus': {
    summary:
      'Superficial muscle of the lateral leg compartment whose long tendon passes behind the lateral malleolus and crosses obliquely beneath the sole to the medial foot.',
    attachments:
      'Origin: head and upper two-thirds of lateral fibula. Insertion: plantar base of 1st metatarsal and medial cuneiform (forming an anatomical stirrup with tibialis anterior).',
    innervation: 'Superficial fibular (peroneal) nerve (L5–S2).',
    bloodSupply: 'Anterior tibial and fibular arteries.',
    function: 'Everts the foot, assists plantarflexion, and supports the transverse and lateral longitudinal arches.',
    clinical:
      'Superficial fibular nerve injury weakens foot eversion and causes sensory loss over the anterolateral lower leg and dorsum of the foot (sparing the 1st web space).',
  },
  'fibularis brevis': {
    summary:
      'Shorter, deeper muscle of the lateral leg compartment lying beneath fibularis longus.',
    attachments:
      'Origin: distal two-thirds of lateral fibula. Insertion: dorsal tuberosity on the lateral base of the 5th metatarsal.',
    innervation: 'Superficial fibular (peroneal) nerve (L5–S2).',
    bloodSupply: 'Fibular artery.',
    function: 'Everts the foot and weakly plantarflexes the ankle, resisting forced inversion sprains.',
    clinical:
      'Sudden forced inversion of the ankle causes fibularis brevis to avulse the base of the 5th metatarsal (pseudo-Jones avulsion fracture), distinct from a true Jones fracture at the metaphyseal–diaphyseal junction.',
  },
  'anterior cruciate ligament': {
    summary:
      'Intracapsular, extrasynovial ligament of the knee running obliquely from the anterior intercondylar tibia superiorly, posteriorly, and laterally to the lateral femoral condyle.',
    attachments:
      'Anterior intercondylar area of tibia → posteromedial surface of the lateral femoral condyle.',
    bloodSupply: 'Middle genicular artery.',
    function: 'Primary restraint against anterior translation of the tibia on the femur and prevents hyperextension and internal tibial rotation.',
    clinical:
      'Torn by non-contact pivoting/deceleration or valgus blow; presents with an audible pop, rapid hemarthrosis, and positive Lachman (most sensitive) and anterior drawer tests. Part of the "unhappy triad" (ACL, MCL, medial/lateral meniscus).',
  },
  'posterior cruciate ligament': {
    summary:
      'Stronger, broader intracapsular knee ligament running from the posterior intercondylar tibia superiorly, anteriorly, and medially to the medial femoral condyle.',
    attachments:
      'Posterior intercondylar area of tibia → anterolateral surface of the medial femoral condyle.',
    bloodSupply: 'Middle genicular artery.',
    function: 'Primary restraint against posterior translation of the tibia on the femur, especially in knee flexion.',
    clinical:
      'Classically torn in "dashboard injury" (posteriorly directed force to the proximal tibia with the knee flexed); diagnosed by posterior sag sign and positive posterior drawer test.',
  },
  'medial collateral ligament': {
    summary:
      'Broad, flat band (tibial collateral ligament) reinforcing the medial aspect of the knee joint capsule.',
    attachments:
      'Medial femoral epicondyle → medial tibial condyle and superior medial tibial shaft; its deep fibers blend firmly with the medial meniscus.',
    bloodSupply: 'Medial genicular arteries (well-vascularized, healing well non-operatively).',
    function: 'Primary static restraint against valgus (abduction) stress at the knee.',
    clinical:
      'Injured by a lateral blow to the knee (valgus force); tested with valgus stress at 30° flexion. Its firm attachment to the medial meniscus contributes to combined MCL–meniscal injuries.',
  },
  'lateral collateral ligament': {
    summary:
      'Round, cord-like extracapsular ligament (fibular collateral ligament) on the lateral knee, completely separate from the joint capsule and lateral meniscus.',
    attachments:
      'Lateral femoral epicondyle → lateral surface of the fibular head; popliteus tendon passes deep to it.',
    bloodSupply: 'Lateral genicular arteries.',
    function: 'Primary static restraint against varus (adduction) stress at the knee.',
    clinical:
      'Injured by a medial blow to the knee (varus stress) or posterolateral corner trauma; tested with varus stress at 30° flexion.',
  },
  meniscus: {
    summary:
      'Paired crescentic fibrocartilage wedges (C-shaped medial meniscus; smaller, more mobile O-shaped lateral meniscus) resting on the tibial plateau.',
    attachments:
      'Anchored by anterior and posterior roots to the intercondylar tibia; medial meniscus adheres to the deep MCL, whereas lateral meniscus is separated from the LCL by the popliteus tendon.',
    bloodSupply: 'Only the outer ~10–30% ("red zone") is vascularized by genicular branches; inner "white zone" is avascular.',
    function: 'Deepens tibiofemoral congruence, distributes ~50–70% of axial compressive load, absorbs shock, and lubricates articular cartilage.',
    clinical:
      'Twisting on a flexed, weight-bearing knee causes meniscal tears presenting with joint-line tenderness, locking/catching, delayed effusion, and positive McMurray test. Inner white-zone tears heal poorly.',
  },
  'femoral artery': {
    summary:
      'Continuation of the external iliac artery distal to the midpoint of the inguinal ligament, descending through the femoral triangle and adductor canal to the adductor hiatus.',
    attachments:
      'Lies between the femoral nerve (lateral) and femoral vein (medial) inside the femoral sheath ("NAVEL"); gives off profunda femoris ~4 cm below the inguinal ligament.',
    function: 'Main arterial supply to the lower limb (thigh via profunda femoris; leg/foot via continuation as popliteal artery).',
    clinical:
      'Key access site for cardiac catheterization, endovascular procedures, and central arterial lines, palpated at the mid-inguinal point (halfway between ASIS and pubic symphysis).',
  },
  'popliteal artery': {
    summary:
      'Deepest neurovascular structure in the popliteal fossa, continuing from the femoral artery at the adductor hiatus and dividing into anterior and posterior tibial arteries at the lower border of popliteus.',
    attachments:
      'Rests directly on the posterior knee capsule and popliteus muscle; gives off five genicular arteries forming the periarticular knee anastomosis.',
    function: 'Supplies the knee joint and bifurcates to perfuse the entire leg and foot.',
    clinical:
      'Posterior knee dislocation carries a ~30–40% risk of popliteal artery intimal tear or transection; always check pedal pulses and ABI. Popliteal artery aneurysm is the most common peripheral arterial aneurysm and risks distal thromboembolism.',
  },
  'anterior tibial artery': {
    summary:
      'Anterior terminal branch of the popliteal artery that pierces the upper interosseous membrane to descend in the anterior leg compartment with the deep fibular nerve.',
    attachments:
      'Courses between tibialis anterior and extensor hallucis longus, continuing past the ankle extensor retinaculum as the dorsalis pedis artery.',
    function: 'Perfuses the anterior leg compartment and dorsum of the foot.',
    clinical:
      'Its continuation, the dorsalis pedis pulse, is palpated just lateral to the extensor hallucis longus tendon on the dorsum of the foot to assess peripheral arterial disease.',
  },
  'posterior tibial artery': {
    summary:
      'Larger posterior terminal branch of the popliteal artery descending deep to soleus with the tibial nerve, passing behind the medial malleolus through the tarsal tunnel.',
    attachments:
      'Gives off the fibular (peroneal) artery proximally; divides beneath the flexor retinaculum into medial and lateral plantar arteries.',
    function: 'Perfuses the posterior and lateral leg compartments and the plantar foot.',
    clinical:
      'Palpated posteriorly and inferiorly to the medial malleolus (posterior tibial pulse). Together with dorsalis pedis, it is used to calculate the ankle–brachial index (ABI).',
  },

  // ── Abdomen & Pelvis ────────────────────────────────────────────────────────
  stomach: {
    summary:
      'J-shaped intraperitoneal foregut organ divided into cardia, fundus, body, pyloric antrum, and pyloric canal, connecting the esophagus to the duodenum.',
    attachments:
      'Lesser omentum attaches along the lesser curvature; greater omentum and gastrosplenic ligament attach along the greater curvature; lies anterior to the lesser sac and pancreas.',
    innervation: 'Anterior and posterior vagal trunks (CN X, acid secretion/motility); greater splanchnic nerves (T6–T9, via celiac ganglion, pain/sympathetic).',
    bloodSupply: 'Rich celiac trunk arcade: left and right gastric (lesser curvature), left and right gastroepiploic (greater curvature), and short gastric arteries (fundus).',
    function: 'Stores, mechanically churns, and chemically digests food via HCl, pepsinogen, and intrinsic factor.',
    clinical:
      'Peptic ulcers on the lesser curvature can erode the left gastric artery; posterior gastric ulcers can penetrate into the pancreas or erode the splenic artery. Virchow node (left supraclavicular) signals gastric adenocarcinoma metastasis via the thoracic duct.',
  },
  duodenum: {
    summary:
      'C-shaped initial segment (~25 cm) of the small intestine wrapping around the pancreatic head; the 1st part (bulb) is intraperitoneal, while parts 2–4 are secondarily retroperitoneal.',
    attachments:
      'Suspended at the duodenojejunal flexure by the suspensory muscle (ligament) of Treitz; 2nd (descending) part receives the common bile and main pancreatic ducts at the major duodenal papilla.',
    innervation: 'Vagus nerve and celiac/superior mesenteric plexuses.',
    bloodSupply: 'Dual foregut/midgut watershed: superior pancreaticoduodenal (celiac via GDA) and inferior pancreaticoduodenal (SMA) arteries.',
    function: 'Neutralizes gastric acid via Brunner glands and mixes chyme with bile and pancreatic enzymes; primary site of iron, calcium, and folate absorption.',
    clinical:
      'Posterior duodenal bulb ulcers erode the gastroduodenal artery (massive upper GI bleed), whereas anterior duodenal ulcers perforate freely into the peritoneal cavity (free air under the diaphragm). The ligament of Treitz divides upper from lower GI bleeding.',
  },
  pancreas: {
    summary:
      'Secondarily retroperitoneal lobulated gland (head, uncinate process, neck, body, tail; only tail is intraperitoneal in the splenorenal ligament) with both exocrine and endocrine functions.',
    attachments:
      'Head nestles in the duodenal C-loop; uncinate process hooks behind the SMA/SMV; neck overlies the portal vein confluence; tail reaches the splenic hilum.',
    innervation: 'Vagal parasympathetic and thoracic splanchnic sympathetic fibers via celiac and SMA plexuses.',
    bloodSupply: 'Head by superior and inferior pancreaticoduodenal arcades; body and tail by dorsal, greater, and caudal pancreatic branches of the splenic artery.',
    function: 'Exocrine acini secrete digestive enzymes and bicarbonate via the main pancreatic duct; endocrine islets of Langerhans secrete insulin, glucagon, and somatostatin.',
    clinical:
      'Pancreatic head tumors obstruct the common bile duct causing painless obstructive jaundice and a palpable nontender gallbladder (Courvoisier sign). Acute pancreatitis causes epigastric pain radiating to the back and can trigger retroperitoneal hemorrhage (Cullen/Grey Turner signs).',
  },
  liver: {
    summary:
      'Largest internal organ (~1.5 kg), occupying the right upper quadrant beneath the diaphragm and functionally divided into eight Couinaud segments based on portal triad and hepatic vein distribution.',
    attachments:
      'Intraperitoneal except the posterior bare area; anchored by falciform, coronary, and triangular ligaments; porta hepatis contains the portal triad (hepatic artery proper, portal vein, common hepatic duct).',
    innervation: 'Hepatic plexus (vagal and celiac sympathetic); Glisson capsule stretch produces RUQ pain.',
    bloodSupply: 'Dual: ~75% nutrient-rich venous blood from the portal vein and ~25% oxygenated blood from the hepatic artery proper; drains via three hepatic veins into the IVC.',
    function: 'Metabolic hub performing gluconeogenesis, detoxification, bile synthesis, albumin/clotting factor production, and Kupffer cell immune filtration.',
    clinical:
      'The Pringle maneuver clamps the hepatoduodenal ligament (free edge of lesser omentum) to control hepatic bleeding by occluding the portal triad. Cirrhosis increases intrahepatic resistance, causing portal hypertension, ascites, varices, and hepatic encephalopathy.',
  },
  gallbladder: {
    summary:
      'Pear-shaped muscular sac (fundus, body, neck/Hartmann pouch) nestled in the inferior cystic fossa of the liver between segments IVb and V.',
    attachments:
      'Drains via the cystic duct (with spiral valves of Heister) into the common hepatic duct to form the common bile duct.',
    innervation: 'Celiac plexus (sympathetic/pain, T7–T9) and vagus nerve; contracts in response to cholecystokinin (CCK).',
    bloodSupply: 'Cystic artery (typically from right hepatic artery) within the hepatocystic triangle of Calot.',
    function: 'Stores, concentrates, and releases bile into the duodenum after fatty meals.',
    clinical:
      'Gallstone impaction in the cystic duct causes acute cholecystitis with RUQ pain, Murphy sign (inspiratory arrest on deep RUQ palpation), and referred right scapular pain. Identifying the cystic artery in Calot triangle prevents bile duct injury during cholecystectomy.',
  },
  spleen: {
    summary:
      'Intraperitoneal lymphoid organ in the left upper quadrant tucked beneath ribs 9–11 along the left midaxillary line.',
    attachments:
      'Suspended by the gastrosplenic ligament (carrying short gastric vessels) and splenorenal ligament (carrying splenic vessels and pancreatic tail).',
    innervation: 'Celiac plexus (sympathetic).',
    bloodSupply: 'Tortuous splenic artery (celiac trunk) and splenic vein (draining to portal vein).',
    function: 'Filters senescent RBCs and opsonized bacteria (red pulp) and mounts adaptive humoral immunity against encapsulated organisms (white pulp).',
    clinical:
      'Most commonly injured solid organ in blunt abdominal trauma (especially left 9th–11th rib fractures); hemoperitoneum irritating the left hemidiaphragm refers pain to the left shoulder (Kehr sign). Asplenic patients require vaccination against encapsulated organisms (SHiN: S. pneumoniae, H. influenzae, N. meningitidis).',
  },
  kidney: {
    summary:
      'Paired retroperitoneal bean-shaped organs (T12–L3; right slightly lower due to the liver) composed of outer cortex and inner medullary pyramids draining into calyces and the renal pelvis.',
    attachments:
      'Invested in fibrous capsule, perirenal fat, Gerota (renal) fascia, and pararenal fat; hilum structures anterior-to-posterior: Vein, Artery, Pelvis (VAP).',
    innervation: 'Renal plexus (T10–L1 sympathetic and vagal fibers); ureteric/pelvic stretch refers pain from flank to groin.',
    bloodSupply: 'Renal arteries (directly from abdominal aorta at L1–L2) receiving ~20–25% of cardiac output; segmental arteries are end arteries.',
    function: 'Filters ~180 L/day of plasma to regulate fluid volume, electrolytes, acid–base status, blood pressure (RAAS), erythropoietin, and vitamin D activation.',
    clinical:
      'A horseshoe kidney (fused lower poles) gets trapped beneath the inferior mesenteric artery during embryologic ascent. The left renal vein is longer and crosses between the aorta and SMA (nutcracker syndrome) and receives the left gonadal vein.',
  },
  'adrenal gland': {
    summary:
      'Paired retroperitoneal endocrine glands (suprarenal glands) capping the superomedial renal poles inside Gerota fascia; right is pyramidal, left is crescentic.',
    attachments:
      'Outer mesoderm-derived cortex (zona glomerulosa, fasciculata, reticularis) and inner neural-crest-derived medulla (chromaffin cells).',
    innervation: 'Preganglionic sympathetic fibers (T8–L1 via greater/lesser splanchnic nerves) synapse directly onto medullary chromaffin cells.',
    bloodSupply: 'Three arterial sources (superior from inferior phrenic, middle from aorta, inferior from renal); single adrenal vein (right → IVC, left → left renal vein).',
    function: 'Cortex secretes aldosterone, cortisol, and androgens; medulla secretes epinephrine and norepinephrine.',
    clinical:
      'Pheochromocytoma (chromaffin cell tumor) causes episodic hypertension, headache, diaphoresis, and palpitations. Bilateral adrenal hemorrhage in meningococcemia causes acute adrenal crisis (Waterhouse–Friderichsen syndrome).',
  },
  ureter: {
    summary:
      'Paired retroperitoneal fibromuscular tubes (~25–30 cm) descending on psoas major to transport urine via peristalsis from the renal pelvis to the bladder trigone.',
    attachments:
      'Crosses anterior to the common iliac bifurcation at the pelvic brim and passes UNDER the uterine artery ("water under the bridge") in females or ductus deferens in males.',
    innervation: 'Renal, aortic, and hypogastric plexuses (T11–L2 visceral afferents).',
    bloodSupply: 'Segmental branches from renal, gonadal, abdominal aortic, common/internal iliac, and vesical arteries.',
    function: 'Propels urine unidirectionally into the bladder; oblique intramural entry prevents vesicoureteral reflux.',
    clinical:
      'Kidney stones (nephrolithiasis) classically lodge at three anatomical constrictions: ureteropelvic junction (UPJ), pelvic brim (crossing iliac vessels), and ureterovesical junction (UVJ). Iatrogenic injury during hysterectomy occurs when ligating the uterine artery.',
  },
  'urinary bladder': {
    summary:
      'Subperitoneal hollow muscular reservoir (detrusor smooth muscle) resting posterior to the pubic symphysis in the anterior pelvis.',
    attachments:
      'Superior surface covered by peritoneum; smooth posterior internal trigone bounded by the two ureteric orifices and internal urethral orifice; median umbilical ligament (urachus) extends to the umbilicus.',
    innervation: 'Parasympathetic pelvic splanchnic nerves (S2–S4) contract detrusor and relax internal sphincter; sympathetic (T11–L2) relaxes detrusor and contracts internal sphincter; pudendal nerve (S2–S4) controls external sphincter.',
    bloodSupply: 'Superior and inferior (or vaginal) vesical arteries from internal iliac artery.',
    function: 'Stores urine at low intravesical pressure and expels it via coordinated micturition reflex.',
    clinical:
      'Intraperitoneal rupture (blow to a full bladder) spills urine into the peritoneal cavity; extraperitoneal rupture (pelvic fracture) extravasates urine into the retropubic space of Retzius. Suprapubic catheterization enters safely above the pubic symphysis without breaching peritoneum.',
  },
  prostate: {
    summary:
      'Walnut-sized fibromuscular accessory sex gland surrounding the prostatic urethra immediately inferior to the bladder neck and anterior to the rectum.',
    attachments:
      'Divided anatomically into peripheral (70%, palpable on DRE), central (25%), and transitional (5%, periurethral) zones; pierced posteriorly by the ejaculatory ducts.',
    innervation: 'Prostatic plexus (inferior hypogastric plexus; cavernous nerves run along its posterolateral capsule).',
    bloodSupply: 'Inferior vesical and middle rectal arteries; drains into the prostatic venous plexus communicating with Batson vertebral venous plexus.',
    function: 'Secretes slightly alkaline fluid (~30% of semen volume) containing PSA and citrate to nourish and liquefy semen.',
    clinical:
      'Benign prostatic hyperplasia (BPH) enlarges the central/transitional zone, compressing the urethra (hesitancy, nocturia); prostate adenocarcinoma typically arises in the posterior peripheral zone and metastasizes to lumbar spine/pelvis via Batson venous plexus.',
  },
  'seminal vesicle': {
    summary:
      'Paired coiled tubular glands (~5 cm) lying posterior to the bladder base and superior to the prostate, lateral to the ampullae of the ductus deferens.',
    attachments:
      'Each seminal vesicle duct joins the ductus deferens to form the ejaculatory duct, which opens into the prostatic urethra at the seminal colliculus.',
    innervation: 'Sympathetic fibers (T12–L2 via hypogastric plexus) drive emission.',
    bloodSupply: 'Inferior vesical and middle rectal arteries.',
    function: 'Produces ~60–70% of seminal fluid volume, rich in fructose (sperm energy), prostaglandins, and clotting proteins.',
    clinical:
      'Congenital bilateral absence of the vas deferens and seminal vesicle hypoplasia are strongly associated with CFTR mutations (cystic fibrosis).',
  },
  'ductus deferens': {
    summary:
      'Thick-walled muscular tube (~45 cm, vas deferens) carrying mature sperm from the epididymal tail through the spermatic cord and inguinal canal to the ejaculatory duct.',
    attachments:
      'Ascends in the spermatic cord, hooks around the inferior epigastric artery at the deep inguinal ring, crosses over the ureter, and expands into an ampulla behind the bladder.',
    innervation: 'Sympathetic fibers from the inferior hypogastric plexus (peristaltic emission).',
    bloodSupply: 'Artery to the ductus deferens (from superior or inferior vesical artery).',
    function: 'Propels spermatozoa rapidly from the epididymis to the prostatic urethra during ejaculation.',
    clinical:
      'Palpable as a firm, cord-like structure in the upper scrotum, where it is divided and ligated during vasectomy (leaving testicular endocrine function and most semen volume intact).',
  },
  uterus: {
    summary:
      'Pear-shaped thick-walled muscular pelvic organ (fundus, body, isthmus, cervix) normally positioned anteverted and anteflexed over the urinary bladder.',
    attachments:
      'Supported by pelvic floor (levator ani) and cardinal, uterosacral, round, and broad ligaments; vesicouterine pouch lies anteriorly and rectouterine pouch (of Douglas) posteriorly.',
    innervation: 'Uterovaginal plexus: pain from fundus/body travels with sympathetics (T11–L2), whereas cervical pain travels with pelvic splanchnics (S2–S4).',
    bloodSupply: 'Uterine arteries (from internal iliac) anastomosing with ovarian arteries.',
    function: 'Houses, nourishes, and expels the developing fetus during pregnancy and parturition.',
    clinical:
      'Uterine leiomyomas (fibroids) are the most common benign uterine tumors. Culdocentesis samples free peritoneal fluid or blood from the rectouterine pouch (of Douglas) via the posterior vaginal fornix.',
  },
  ovary: {
    summary:
      'Paired almond-shaped female gonads suspended on the posterior aspect of the broad ligament in the ovarian fossa.',
    attachments:
      'Suspended laterally by the suspensory (infundibulopelvic) ligament containing ovarian vessels, and anchored medially to the uterus by the proper ovarian ligament.',
    innervation: 'Ovarian plexus (T10–T11 sympathetic/visceral afferents, referring pain to periumbilical/lower quadrant regions).',
    bloodSupply: 'Ovarian arteries directly from the abdominal aorta (L2); right ovarian vein drains to IVC, left drains to left renal vein.',
    function: 'Generates oocytes (oogenesis) and secretes estrogen and progesterone across the menstrual cycle.',
    clinical:
      'Ovarian torsion twists the suspensory ligament, compromising venous outflow then arterial inflow and causing acute severe unilateral pelvic pain. Ovarian lymphatics drain to para-aortic (lumbar) lymph nodes rather than pelvic nodes.',
  },
  rectum: {
    summary:
      'Distal ~12–15 cm of the large intestine extending from the rectosigmoid junction (S3) along the sacral concavity to the anorectal junction at the puborectalis sling.',
    attachments:
      'Upper third covered anteriorly/laterally by peritoneum, middle third anteriorly only, lower third subperitoneal; lacks taeniae coli and epiploic appendages.',
    innervation: 'Pelvic splanchnic nerves (S2–S4) and superior/inferior hypogastric plexuses.',
    bloodSupply: 'Superior rectal (IMA), middle rectal (internal iliac), and inferior rectal (internal pudendal) arteries.',
    function: 'Acts as a compliant reservoir for feces and coordinates defecation with the anal sphincters.',
    clinical:
      'Submucosal rectal veins form a portacaval anastomosis (superior rectal → IMV/portal vs. middle/inferior rectal → internal iliac/IVC). Internal hemorrhoids (above pectinate line) are painless and drain to portal/internal iliac nodes; external hemorrhoids (below) are exquisitely painful (pudendal nerve) and drain to superficial inguinal nodes.',
  },
  'external oblique': {
    summary:
      'Largest and most superficial flat muscle of the anterolateral abdominal wall, with fibers running inferomedially ("hands in pockets").',
    attachments:
      'Origin: external surfaces of ribs 5–12. Insertion: linea alba, pubic tubercle, anterior iliac crest; its rolled inferior aponeurotic border forms the inguinal ligament and superficial inguinal ring.',
    innervation: 'Thoracoabdominal nerves (T7–T11) and subcostal nerve (T12).',
    bloodSupply: 'Lower posterior intercostal, subcostal, and deep circumflex iliac arteries.',
    function: 'Compresses abdominal viscera, flexes the trunk bilaterally, and rotates the trunk toward the contralateral side.',
    clinical:
      'Its aponeurosis forms the anterior wall of the inguinal canal and the external spermatic fascia around the spermatic cord. Indirect inguinal hernias exit laterally to the inferior epigastric vessels and emerge through its superficial ring.',
  },
  'celiac trunk': {
    summary:
      'First major unpaired anterior branch of the abdominal aorta, arising at T12 immediately below the aortic hiatus to supply all abdominal foregut derivatives.',
    attachments:
      'Short (~1–2 cm) trunk dividing into three classic branches: left gastric, splenic, and common hepatic arteries.',
    function: 'Perfuses the distal esophagus, stomach, proximal duodenum (to major papilla), liver, gallbladder, spleen, and superior pancreas.',
    clinical:
      'Compression of the celiac trunk by the median arcuate ligament of the diaphragm causes median arcuate ligament syndrome (postprandial epigastric pain and weight loss).',
  },
  'superior mesenteric artery': {
    summary:
      'Second unpaired anterior branch of the abdominal aorta, arising at L1 behind the pancreatic neck to supply all midgut derivatives.',
    attachments:
      'Crosses anterior to the left renal vein, uncinate process of pancreas, and 3rd part of duodenum; gives off inferior pancreaticoduodenal, jejunal/ileal, ileocolic, right colic, and middle colic arteries.',
    function: 'Perfuses the distal duodenum, jejunum, ileum, cecum, appendix, ascending colon, and proximal two-thirds of the transverse colon.',
    clinical:
      'Acute SMA embolism (often from atrial fibrillation) causes acute mesenteric ischemia ("pain out of proportion to physical exam"). Steep narrowing of the aortomesenteric angle can compress the left renal vein (nutcracker syndrome) or 3rd duodenum (SMA syndrome).',
  },
  'inferior mesenteric artery': {
    summary:
      'Smallest unpaired anterior branch of the abdominal aorta, arising at L3 to supply all hindgut derivatives.',
    attachments:
      'Gives off the left colic, sigmoidal, and superior rectal arteries; anastomoses with the SMA via the marginal artery of Drummond.',
    function: 'Perfuses the distal third of the transverse colon, descending colon, sigmoid colon, and upper rectum.',
    clinical:
      'The splenic flexure (Griffith point, SMA–IMA watershed) and rectosigmoid junction (Sudeck point) are classic watershed zones vulnerable to ischemic colitis during systemic hypotension.',
  },
  'portal vein': {
    summary:
      'Valveless venous trunk formed behind the pancreatic neck (L2) by the confluence of the superior mesenteric vein (SMV) and splenic vein.',
    attachments:
      'Ascends in the hepatoduodenal ligament posterior to the hepatic artery and common bile duct to enter the porta hepatis and branch into hepatic sinusoids.',
    function: 'Delivers ~75% of hepatic blood flow carrying absorbed nutrients, drugs (first-pass metabolism), and pancreatic hormones from the GI tract and spleen to the liver.',
    clinical:
      'Elevated portal pressure (>10–12 mmHg) opens four classic portacaval anastomoses: esophageal varices (left gastric–azygos), caput medusae (paraumbilical–epigastric), anorectal varices (superior–middle/inferior rectal), and retroperitoneal shunts.',
  },
  'splenic vein': {
    summary:
      'Major retroperitoneal portal tributary running straight along the posterior surface of the pancreatic body and tail from the splenic hilum to join the SMV.',
    attachments:
      'Typically receives the inferior mesenteric vein (IMV), short gastric, left gastroepiploic, and pancreatic veins.',
    function: 'Drains venous blood from the spleen, stomach, pancreas, and hindgut (via IMV) into the hepatic portal vein.',
    clinical:
      'Pancreatitis or pancreatic cancer can cause isolated splenic vein thrombosis, producing "left-sided" (sinistral) portal hypertension with isolated gastric fundal varices and splenomegaly.',
  },
  'renal artery': {
    summary:
      'Paired large lateral branches of the abdominal aorta arising at L1–L2 just below the SMA.',
    attachments:
      'Right renal artery is longer and passes posterior to the IVC; each divides near the hilum into five end-arterial segmental branches.',
    function: 'Delivers ~20–25% of total cardiac output to the kidneys for glomerular filtration.',
    clinical:
      'Renal artery stenosis (atherosclerosis in older adults; fibromuscular dysplasia with "string-of-beads" in young women) decreases afferent arteriolar perfusion, activating RAAS to cause secondary renovascular hypertension and an abdominal bruit.',
  },
  'renal vein': {
    summary:
      'Paired veins lying anterior to the renal arteries at the renal hilum and draining directly into the inferior vena cava.',
    attachments:
      'Left renal vein is ~3× longer, crosses anterior to the aorta beneath the SMA, and receives the left adrenal, left gonadal, and left inferior phrenic veins.',
    function: 'Returns filtered blood from the kidneys to the systemic venous circulation.',
    clinical:
      'Compression of the left renal vein between the aorta and SMA (nutcracker syndrome) or tumor thrombus from left renal cell carcinoma causes left-sided varicocele (which does not empty when supine) and hematuria.',
  },

  // ── Head, Neck & Brain ──────────────────────────────────────────────────────
  'thyroid cartilage': {
    summary:
      'Largest laryngeal hyaline cartilage, formed by two quadrilateral laminae meeting anteriorly at the laryngeal prominence ("Adam’s apple", ~90° in males, ~120° in females).',
    attachments:
      'Connected superiorly to the hyoid via the thyrohyoid membrane and inferiorly to the cricoid via the cricothyroid ligament and joints; anchors the anterior vocal ligaments.',
    function: 'Shields the vocal folds anteriorly and pivots on the cricoid cartilage to alter vocal pitch.',
    clinical:
      'The cricothyroid membrane immediately below its inferior border is the anatomical landmark for emergent cricothyrotomy in complete upper airway obstruction.',
  },
  'cricoid cartilage': {
    summary:
      'Signet-ring-shaped hyaline cartilage at C6 forming the only complete circumferential ring of cartilage in the entire airway.',
    attachments:
      'Narrow anterior arch and tall posterior lamina; articulates with the inferior horns of the thyroid cartilage laterally and the arytenoid cartilages superiorly.',
    function: 'Maintains patency of the subglottic airway and provides the stable structural foundation of the larynx.',
    clinical:
      'Marks the C6 vertebral level, where the pharynx becomes the esophagus and the larynx becomes the trachea. Posterior pressure on the cricoid (Sellick maneuver) compresses the esophagus against C6.',
  },
  epiglottis: {
    summary:
      'Leaf-shaped elastic cartilage projecting posteriorly behind the tongue base and hyoid bone above the laryngeal inlet.',
    attachments:
      'Stem attaches to the inner midline of the thyroid cartilage via the thyroepiglottic ligament; forms the valleculae anteriorly with the tongue base.',
    innervation: 'Internal branch of superior laryngeal nerve (CN X) for mucosal sensation.',
    function: 'Folds posteriorly over the laryngeal inlet during swallowing to divert food and liquid into the piriform recesses and esophagus.',
    clinical:
      'Acute epiglottitis (classically Haemophilus influenzae type b in unvaccinated children) causes rapid airway obstruction, inspiratory stridor, drooling, tripod positioning, and a "thumbprint sign" on lateral neck X-ray.',
  },
  'arytenoid cartilage': {
    summary:
      'Paired pyramid-shaped cartilages resting on the superior border of the posterior cricoid lamina.',
    attachments:
      'Anterior vocal process anchors the posterior vocal ligament; lateral muscular process receives the posterior and lateral cricoarytenoid muscles.',
    function: 'Glides and rotates on the cricoarytenoid joints to abduct, adduct, tense, or relax the vocal folds during respiration and phonation.',
    clinical:
      'Endotracheal intubation trauma can subluxate or dislocate the cricoarytenoid joint, mimicking unilateral vocal fold paralysis.',
  },
  'posterior cricoarytenoid': {
    summary:
      'Paired fan-shaped intrinsic laryngeal muscles on the posterior surface of the cricoid lamina, serving as the sole abductors of the vocal folds.',
    attachments:
      'Origin: posterior surface of cricoid lamina. Insertion: muscular process of the ipsilateral arytenoid cartilage.',
    innervation: 'Recurrent laryngeal nerve (CN X).',
    bloodSupply: 'Inferior laryngeal artery (from inferior thyroid artery).',
    function: 'Externally rotates the arytenoids to abduct the vocal folds and open the rima glottidis during inspiration.',
    clinical:
      'Bilateral recurrent laryngeal nerve injury (e.g., total thyroidectomy) paralyzes both posterior cricoarytenoids, leaving the vocal folds adducted in the midline and causing life-threatening inspiratory stridor and airway obstruction.',
  },
  cricothyroid: {
    summary:
      'Only intrinsic laryngeal muscle located externally on the anterior larynx and the only one innervated by the superior laryngeal nerve.',
    attachments:
      'Origin: anterolateral cricoid arch. Insertion: inferior border and inferior horn of the thyroid cartilage (straight and oblique parts).',
    innervation: 'External branch of superior laryngeal nerve (CN X).',
    bloodSupply: 'Superior laryngeal and cricothyroid branches of superior thyroid artery.',
    function: 'Tilts the thyroid cartilage anteriorly/inferiorly to elongate and tense the vocal folds, raising vocal pitch.',
    clinical:
      'The external branch of the superior laryngeal nerve runs closely with the superior thyroid artery; injury during thyroidectomy causes inability to reach high pitches and voice fatigue without airway obstruction.',
  },
  'hyoid bone': {
    summary:
      'U-shaped bone (body, greater and lesser horns) suspended in the anterior neck at C3 that articulates with no other bone.',
    attachments:
      'Anchored superiorly by suprahyoid muscles (digastric, mylohyoid, geniohyoid, stylohyoid) and inferiorly by infrahyoid strap muscles and the thyrohyoid membrane.',
    function: 'Provides a mobile bony anchor for the tongue, floor of mouth, pharynx, and larynx during swallowing and speech.',
    clinical:
      'Fracture of the hyoid bone is a classic forensic finding in manual strangulation.',
  },
  'thyroid gland': {
    summary:
      'Butterfly-shaped endocrine gland in the anterior neck (C5–T1) composed of right and left lateral lobes joined across the midline by an isthmus overlying tracheal rings 2–4.',
    attachments:
      'Enclosed in pretracheal fascia (investing the trachea so the gland elevates during swallowing); flanked laterally by the carotid sheaths, covered anteriorly by infrahyoid strap muscles, and closely related posteriorly to the parathyroid glands and recurrent laryngeal nerves in the tracheoesophageal grooves.',
    innervation: 'Vasomotor sympathetic fibers from the superior, middle, and inferior cervical ganglia (secretion is regulated humorally by TSH).',
    bloodSupply:
      'Superior thyroid artery (from external carotid) and inferior thyroid artery (from thyrocervical trunk of subclavian); drained by superior, middle (to IJV), and inferior (to brachiocephalic) thyroid veins.',
    function: 'Synthesizes and secretes thyroid hormones (T₃, T₄) regulating basal metabolic rate and calcitonin from parafollicular C cells.',
    clinical:
      'Thyroidectomy risks injury to the recurrent laryngeal nerve near the inferior thyroid artery (unilateral hoarseness; bilateral inspiratory stridor), the external branch of the superior laryngeal nerve near the superior thyroid artery (loss of high vocal pitch), and the posterior parathyroid glands (acute hypocalcemia). Remnants of descent from the foramen cecum form a midline thyroglossal duct cyst that elevates with swallowing or tongue protrusion.',
  },
  'inferior thyroid artery': {
    summary:
      'Major branch of the thyrocervical trunk (from the first part of the subclavian artery) that ascends medially behind the carotid sheath to supply the inferior pole of the thyroid gland.',
    attachments:
      'Arches superomedially posterior to the common carotid artery and internal jugular vein before dividing near the lower thyroid pole, where it crosses intimately with the recurrent laryngeal nerve.',
    bloodSupply: 'Supplies the inferior thyroid lobes, all four parathyroid glands (primary supply), cervical trachea, esophagus, and inferior larynx (via inferior laryngeal artery).',
    function: 'Provides the chief arterial supply to the inferior thyroid gland and parathyroid glands.',
    clinical:
      'Because the recurrent laryngeal nerve passes immediately posterior to, anterior to, or between terminal branches of the inferior thyroid artery, surgeons identify the nerve before ligating the vessel close to the thyroid capsule to avoid vocal fold paralysis and parathyroid devascularization.',
  },
  'median cricothyroid ligament': {
    summary:
      'Thickened anterior midline portion of the conus elasticus spanning between the inferior border of the thyroid cartilage and the superior border of the anterior cricoid arch.',
    attachments:
      'Anchored superiorly to the thyroid cartilage, inferiorly to the cricoid cartilage, and flanked laterally by the cricothyroid muscles; lies immediately subcutaneous beneath the cervical fascia.',
    bloodSupply: 'Small cricothyroid arterial anastomosis (from superior thyroid arteries) running along its upper margin.',
    function: 'Stabilizes the anterior larynx and bridges the thyroid and cricoid cartilages.',
    clinical:
      'Primary anatomical landmark for emergent surgical cricothyrotomy in "can’t intubate, can’t ventilate" upper airway obstruction; incising the lower half of the membrane avoids the cricothyroid vessels superiorly and the thyroid isthmus inferiorly.',
  },
  'common carotid artery': {
    summary:
      'Major paired arterial trunk ascending within the carotid sheath medial to the internal jugular vein and anterior to the vagus nerve (CN X), bifurcating at C4 (upper border of the thyroid cartilage).',
    attachments:
      'Right arises from the brachiocephalic trunk; left arises directly from the aortic arch. Gives no branches in the neck before dividing into internal and external carotid arteries.',
    innervation: 'Carotid sinus baroreceptors (CN IX) and carotid body chemoreceptors (CN IX) sit at the bifurcation.',
    function: 'Delivers high-pressure arterial blood to the brain (via ICA) and head, face, and neck (via ECA).',
    clinical:
      'Carotid pulse is palpated along the anterior border of sternocleidomastoid at the level of the thyroid cartilage. Atherosclerotic stenosis at the bifurcation causes bruits and embolic TIA/stroke; carotid sinus massage stimulates CN IX baroreceptors to slow AV nodal conduction in SVT.',
  },
  'internal jugular vein': {
    summary:
      'Principal deep venous conduit of the head and neck beginning at the jugular foramen (continuing the sigmoid sinus) and descending inside the carotid sheath lateral to the carotid artery.',
    attachments:
      'Joins the subclavian vein behind the sternoclavicular joint to form the brachiocephalic vein; enclosed in the carotid sheath lateral to the common/internal carotid artery and anterolateral to the vagus nerve.',
    function: 'Drains venous blood from the cranial cavity, face, and anterior neck (including superior and middle thyroid veins) to the superior vena cava.',
    clinical:
      'Right internal jugular vein is a primary site for central venous catheterization (entered between the sternal and clavicular heads of sternocleidomastoid, just lateral to the carotid pulse) because it offers a straight path to the SVC. Visible pulsations reflect right atrial pressure (jugular venous pressure, JVP).',
  },
  'lateral rectus': {
    summary:
      'Extraocular muscle coursing along the lateral orbital wall to abduct the eyeball.',
    attachments:
      'Origin: common tendinous ring (annulus of Zinn). Insertion: lateral sclera anterior to the equator.',
    innervation: 'Abducens nerve (CN VI).',
    bloodSupply: 'Muscular branches of ophthalmic artery.',
    function: 'Pure abduction (lateral rotation) of the eye.',
    clinical:
      'CN VI palsy (most common isolated cranial neuropathy in elevated intracranial pressure due to its long subarachnoid course over the petrous ridge) causes esotropia (inward deviation) and horizontal diplopia worse on ipsilateral lateral gaze.',
  },
  'medial rectus': {
    summary:
      'Largest and strongest extraocular muscle, coursing along the medial orbital wall to adduct the eye.',
    attachments:
      'Origin: common tendinous ring. Insertion: medial sclera ~5.5 mm posterior to the corneal limbus.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Muscular branches of ophthalmic artery.',
    function: 'Pure adduction (medial rotation) of the eye.',
    clinical:
      'Unopposed lateral rectus pull in CN III palsy produces a "down and out" eye with ptosis and mydriasis. In internuclear ophthalmoplegia (MLF lesion, e.g., MS), the ipsilateral eye fails to adduct on horizontal gaze while convergence remains intact.',
  },
  'superior rectus': {
    summary:
      'Extraocular muscle coursing along the orbital roof beneath levator palpebrae superioris.',
    attachments:
      'Origin: superior common tendinous ring. Insertion: superior sclera anterior to the equator.',
    innervation: 'Superior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic artery.',
    function: 'Primary elevator of the abducted eye; also adducts and intorts the eye.',
    clinical:
      'To test superior rectus in isolation, have the patient look laterally (abduct) first, then look up.',
  },
  'inferior rectus': {
    summary:
      'Extraocular muscle running along the orbital floor directly above the maxillary sinus.',
    attachments:
      'Origin: inferior common tendinous ring. Insertion: inferior sclera anterior to the equator.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic and infraorbital arteries.',
    function: 'Primary depressor of the abducted eye; also adducts and extorts the eye.',
    clinical:
      'Orbital floor blowout fractures (blunt ocular trauma) can entrap the inferior rectus muscle, restricting upward gaze and causing vertical diplopia.',
  },
  'superior oblique': {
    summary:
      'Longest extraocular muscle whose tendon loops through the cartilaginous trochlea at the superomedial orbit before angling posterolaterally to the globe.',
    attachments:
      'Origin: sphenoid body superomedial to optic canal. Insertion: posterolateral sclera beneath superior rectus.',
    innervation: 'Trochlear nerve (CN IV).',
    bloodSupply: 'Ophthalmic artery.',
    function: 'Intorts (medially rotates) the eye and depresses the eye when adducted ("looking down and in", e.g., descending stairs or reading).',
    clinical:
      'CN IV palsy causes vertical diplopia worse when looking down and in; patients compensate by tilting their head AWAY from the affected eye to minimize diplopia.',
  },
  'inferior oblique': {
    summary:
      'Only extraocular muscle arising from the anterior orbital floor rather than the posterior common tendinous ring.',
    attachments:
      'Origin: anterior medial orbital floor (maxilla, lateral to nasolacrimal groove). Insertion: posterolateral sclera beneath lateral rectus.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic and infraorbital arteries.',
    function: 'Extorts (laterally rotates) the eye and elevates the eye when adducted.',
    clinical:
      'Tested clinically by having the patient look medially (adduct) and then upward.',
  },
  'optic nerve': {
    summary:
      'Second cranial nerve (CN II): a CNS white-matter tract composed of ~1.2 million retinal ganglion cell axons myelinated by oligodendrocytes and ensheathed in all three meninges.',
    attachments:
      'Exits the posterior globe at the optic disc, traverses the optic canal with the ophthalmic artery, and decussates nasal fibers at the optic chiasm.',
    bloodSupply: 'Central retinal artery (branch of ophthalmic artery) and pial plexus.',
    function: 'Transmits special somatic afferent visual information and forms the afferent limb of the pupillary light reflex.',
    clinical:
      'Because the subarachnoid space surrounds CN II, elevated intracranial pressure causes bilateral optic disc swelling (papilledema). Optic neuritis (strongly linked to multiple sclerosis) produces painful monocular vision loss and a relative afferent pupillary defect (Marcus Gunn pupil).',
  },
  thalamus: {
    summary:
      'Paired egg-shaped diencephalic gray-matter complexes flanking the third ventricle, serving as the brain’s primary sensory and motor relay hub.',
    attachments:
      'Bounded laterally by the posterior limb of the internal capsule; includes VPL (body somatosensation), VPM (face/taste), LGN (vision), MGN (audition), and VL/VA (motor).',
    bloodSupply: 'Thalamoperforating and thalamogeniculate branches of the posterior cerebral and posterior communicating arteries.',
    function: 'Filters and relays all sensory modalities EXCEPT olfaction to the cerebral cortex, and integrates basal ganglia/cerebellar motor loops and arousal.',
    clinical:
      'Lacunar stroke of the VPL/VPM nuclei causes contralateral hemisensory loss followed weeks later by severe, refractory neuropathic pain (Dejerine–Roussy thalamic pain syndrome).',
  },
  'corpus callosum': {
    summary:
      'Largest white-matter commissure of the brain (~200 million axons), divided from anterior to posterior into rostrum, genu, body, and splenium.',
    attachments:
      'Bridges homologous neocortical areas of the left and right cerebral hemispheres and forms the roof of the lateral ventricles.',
    bloodSupply: 'Pericallosal artery (from ACA) for anterior four-fifths; posterior cerebral artery for the splenium.',
    function: 'Coordinates interhemispheric transfer of sensory, motor, language, and cognitive information.',
    clinical:
      'Left PCA stroke involving both the left visual cortex and the splenium causes alexia without agraphia (patient can write normally but cannot read because right visual cortex cannot reach left-hemisphere language centers).',
  },
  pons: {
    summary:
      'Bulging middle brainstem segment between midbrain and medulla, divided into the anterior basilar pons (corticospinal/pontocerebellar fibers) and posterior pontine tegmentum.',
    attachments:
      'Connected to the cerebellum via the massive middle cerebellar peduncles; houses cranial nerve nuclei V, VI, VII, and VIII and the paramedian pontine reticular formation (PPRF).',
    bloodSupply: 'Paramedian and circumferential branches of the basilar artery and AICA.',
    function: 'Relays cortical motor signals to the cerebellum, coordinates horizontal conjugate gaze, and regulates respiration and sleep.',
    clinical:
      'Basilar artery occlusion (or overly rapid correction of hyponatremia causing osmotic demyelination) destroys the ventral pons, causing locked-in syndrome (quadriplegia and aphonia with preserved consciousness and vertical eye movements).',
  },
  'medulla oblongata': {
    summary:
      'Inferior-most brainstem segment continuous with the spinal cord at the foramen magnum, containing the medullary pyramids, inferior olives, and vital autonomic centers.',
    attachments:
      'Houses cranial nerve nuclei IX, X, XI (nucleus ambiguus), and XII, plus the dorsal column nuclei (gracilis/cuneatus) and solitary tract nucleus.',
    bloodSupply: 'Anterior spinal artery (medial medulla) and PICA/vertebral artery (lateral medulla).',
    function: 'Controls breathing, heart rate, blood pressure, swallowing, and vomiting; site of corticospinal (pyramidal) decussation.',
    clinical:
      'Lateral medullary (Wallenberg) syndrome (PICA/vertebral occlusion) causes dysphagia/hoarseness (nucleus ambiguus), ipsilateral Horner syndrome, ipsilateral facial/contralateral body pain-temp loss, and vertigo. Medial medullary syndrome (ASA) causes contralateral hemiparesis, contralateral proprioception loss, and ipsilateral tongue deviation (CN XII).',
  },
  midbrain: {
    summary:
      'Superior-most brainstem segment (mesencephalon) traversing the tentorial notch, composed of anterior cerebral peduncles (crus cerebri), substantia nigra, tegmentum, cerebral aqueduct, and dorsal tectum (colliculi).',
    attachments:
      'Houses cranial nerve nuclei III (superior colliculus level) and IV (inferior colliculus level), red nucleus, and ventral tegmental area.',
    bloodSupply: 'Paramedian and circumferential branches of the posterior cerebral and basilar arteries.',
    function: 'Mediates vertical gaze, pupillary reflexes, visual/auditory orienting, and nigrostriatal dopaminergic motor modulation.',
    clinical:
      'Loss of pigmented dopaminergic neurons in the substantia nigra pars compacta causes Parkinson disease. Pineal tumors compressing the dorsal tectum cause Parinaud syndrome (upward gaze palsy and light-near dissociation).',
  },
  cerebellum: {
    summary:
      'Hindbrain structure occupying the posterior cranial fossa beneath the tentorium cerebelli, organized into a midline vermis and two lateral hemispheres connected via three cerebellar peduncles.',
    attachments:
      'Deep nuclei (lateral to medial: Dentate, Emboliform, Globose, Fastigial; "Don’t Eat Greasy Food") project primarily to contralateral motor cortex via the superior cerebellar peduncle.',
    bloodSupply: 'SCA (superior), AICA (anteroinferior), and PICA (posteroinferior).',
    function: 'Coordinates IPSILATERAL motor precision, timing, balance, posture, and motor learning.',
    clinical:
      'Because cerebellar pathways double-decussate, lateral hemispheric lesions cause IPSILATERAL limb ataxia (intention tremor, dysmetria, dysdiadochokinesia), whereas midline vermis lesions (e.g., medulloblastoma, chronic alcoholism) cause truncal ataxia and wide-based gait.',
  },
  'internal carotid artery': {
    summary:
      'Major anterior cerebral circulation artery arising at the carotid bifurcation (C4), ascending through the carotid canal and cavernous sinus to enter the subarachnoid space.',
    attachments:
      'Gives no branches in the neck; intracranial branches include the ophthalmic, posterior communicating, anterior choroidal, anterior cerebral (ACA), and middle cerebral (MCA) arteries.',
    function: 'Provides ~80% of cerebral blood flow, supplying the anterior two-thirds of the cerebral hemispheres and the eye.',
    clinical:
      'Atherosclerotic plaque at the carotid bifurcation can shed cholesterol emboli to the ophthalmic artery, causing transient monocular blindness (amaurosis fugax). Rupture inside the cavernous sinus causes a pulsatile carotid–cavernous fistula.',
  },
  'vertebral artery': {
    summary:
      'Paired posterior circulation arteries arising from the subclavian arteries, ascending through the C6–C1 transverse foramina and entering the foramen magnum to unite as the basilar artery.',
    attachments:
      'Gives off the anterior spinal artery and posterior inferior cerebellar artery (PICA) before joining the contralateral vertebral artery at the pontomedullary junction.',
    function: 'Perfuses the cervical spinal cord, medulla, inferior cerebellum, and feeds the basilar posterior circulation.',
    clinical:
      'Chiropractic neck manipulation or trauma can cause vertebral artery dissection, presenting with neck pain and Wallenberg (lateral medullary) stroke. Proximal subclavian stenosis can reverse vertebral flow into the arm (subclavian steal syndrome).',
  },
  'basilar artery': {
    summary:
      'Unpaired midline artery formed at the pontomedullary junction by the two vertebral arteries, ascending in the basilar sulcus of the pons before bifurcating into the posterior cerebral arteries.',
    attachments:
      'Gives off AICA, labyrinthine, pontine paramedian/circumferential, and superior cerebellar (SCA) arteries, terminating as the paired PCAs.',
    function: 'Provides the primary arterial supply to the pons, superior/anterior cerebellum, inner ear, and posterior cerebral hemispheres.',
    clinical:
      'Acute basilar artery thrombosis is a neurovascular emergency causing quadriplegia, cranial nerve palsies, coma, or locked-in syndrome.',
  },
  'anterior cerebral artery': {
    summary:
      'Medial terminal branch of the internal carotid artery coursing over the corpus callosum to supply the medial frontal and parietal lobes.',
    attachments:
      'Connected to the contralateral ACA via the anterior communicating artery; gives off the recurrent artery of Heubner (to the anterior internal capsule/caudate).',
    function: 'Perfuses the medial motor and sensory cortices (lower extremity homunculus) and prefrontal cortex.',
    clinical:
      'ACA stroke causes contralateral lower-extremity motor and sensory deficits (greater than face/arm), abulia/personality changes, and urinary incontinence.',
  },
  'middle cerebral artery': {
    summary:
      'Largest terminal branch of the internal carotid artery, coursing laterally through the Sylvian fissure to supply the lateral convexity of the cerebral hemisphere.',
    attachments:
      'Deep lenticulostriate branches penetrate the anterior perforated substance to supply the internal capsule and basal ganglia; superior/inferior divisions supply lateral frontal, parietal, and temporal cortices.',
    function: 'Perfuses face/arm motor and sensory strips, Broca and Wernicke language areas (dominant hemisphere), and deep subcortical motor tracts.',
    clinical:
      'Most common site of ischemic stroke: causes contralateral face and arm hemiparesis/hemisensory loss, gaze preference toward the lesion, aphasia (dominant hemisphere), or hemineglect (non-dominant). Charcot–Bouchard microaneurysms of lenticulostriate arteries cause hypertensive basal ganglia hemorrhage.',
  },
  'posterior cerebral artery': {
    summary:
      'Terminal bifurcation branch of the basilar artery curving around the cerebral peduncles to supply the occipital lobe, inferior temporal lobe, and thalamus.',
    attachments:
      'Linked to the internal carotid system by the posterior communicating artery; gives off thalamoperforating, thalamogeniculate, and calcarine branches.',
    function: 'Perfuses the primary visual cortex (calcarine sulcus), hippocampus, midbrain, and thalamus.',
    clinical:
      'PCA stroke causes contralateral homonymous hemianopia with macular sparing (due to dual MCA/PCA collateral supply at the occipital pole) and, if involving the splenium on the left, alexia without agraphia.',
  },
  'anterior communicating artery': {
    summary:
      'Short horizontal bridging vessel connecting the left and right anterior cerebral arteries anterior to the optic chiasm.',
    attachments:
      'Completes the anterior aspect of the Circle of Willis directly superior to the optic chiasm.',
    function: 'Provides critical anterior collateral flow between the left and right internal carotid circulations.',
    clinical:
      'Most common site (~30–35%) of intracranial saccular (berry) aneurysms; enlargement can compress the optic chiasm (bitemporal hemianopia), and rupture causes subarachnoid hemorrhage ("worst headache of life").',
  },
  'posterior communicating artery': {
    summary:
      'Paired anteroposterior bridging vessels connecting the internal carotid artery to the posterior cerebral artery on each side.',
    attachments:
      'Completes the lateral Circle of Willis, running immediately adjacent to the oculomotor nerve (CN III) as it exits the interpeduncular fossa.',
    function: 'Connects the anterior (carotid) and posterior (vertebrobasilar) cerebral circulations.',
    clinical:
      'Second most common site of berry aneurysms; an expanding PCom aneurysm classically compresses superficial parasympathetic fibers of CN III, causing a painful pupil-involving third-nerve palsy ("down and out" eye, ptosis, and fixed dilated pupil).',
  },

  // ── Skull & Cranial Base ────────────────────────────────────────────────────
  'frontal bone': {
    summary:
      'Unpaired anterior cranial vault bone forming the forehead, superior orbital rims, most of the orbital roofs, and the floor of the anterior cranial fossa.',
    attachments:
      'Articulates posteriorly with the parietal bones at the coronal suture, inferiorly with the nasal, maxillary, zygomatic, lacrimal, ethmoid, and sphenoid bones; houses the paired frontal paranasal sinuses.',
    bloodSupply: 'Supraorbital, supratrochlear, and anterior meningeal arteries.',
    function: 'Protects the frontal lobes and superior orbits and houses the frontal sinuses draining via the frontonasal duct into the middle nasal meatus.',
    clinical:
      'Supraorbital notch/foramen transmits the supraorbital nerve (CN V₁) and vessels. Frontal sinusitis can spread posteriorly through thin bone to cause epidural/subdural empyema or osteomyelitis with subperiosteal abscess (Pott puffy tumor).',
  },
  'parietal bone': {
    summary:
      'Paired quadrilateral flat bones forming the superior and lateral walls of the neurocranium (calvaria).',
    attachments:
      'Meet midline at the sagittal suture; articulate anteriorly with the frontal bone (coronal suture), posteriorly with the occipital bone (lambdoid suture), and inferiorly with the temporal and sphenoid bones.',
    bloodSupply: 'Middle meningeal artery internally (grooving the inner table) and superficial temporal/occipital arteries externally.',
    function: 'Shields the parietal and superior temporal/frontal cortices and anchors the temporalis muscle along the superior and inferior temporal lines.',
    clinical:
      'The pterion (H-shaped junction of frontal, parietal, greater wing of sphenoid, and squamous temporal bones) overlies the anterior branch of the middle meningeal artery; lateral trauma here causes a classic biconvex (lens-shaped) epidural hematoma.',
  },
  'temporal bone': {
    summary:
      'Paired complex bone of the lateral skull and middle/posterior cranial fossae comprising squamous, petrous, mastoid, tympanic, and styloid parts.',
    attachments:
      'Articulates with the mandible at the temporomandibular joint (mandibular fossa) and zygomatic bone via the zygomatic process; houses the middle and inner ear and facial canal.',
    bloodSupply: 'Middle meningeal, stylomastoid, posterior auricular, and superficial temporal arteries.',
    function: 'Encloses the vestibulocochlear apparatus, transmits CN VII/VIII (internal acoustic meatus) and the internal carotid artery (carotid canal), and anchors sternocleidomastoid at the mastoid process.',
    clinical:
      'Basilar skull fracture through the petrous temporal bone can cause hemotympanum, CSF otorrhea, CN VII/VIII palsy, and delayed mastoid ecchymosis (Battle sign). Acute otitis media can spread into the mastoid air cells (mastoiditis) or sigmoid sinus.',
  },
  'occipital bone': {
    summary:
      'Unpaired posterior cranial bone forming the back of the skull and posterior cranial fossa, pierced inferiorly by the foramen magnum.',
    attachments:
      'Occipital condyles articulate with C1 (atlas) at the atlanto-occipital joints; external occipital protuberance (inion) and superior/inferior nuchal lines anchor trapezius, nuchal ligament, and suboccipital muscles.',
    bloodSupply: 'Occipital and posterior meningeal arteries.',
    function: 'Protects the occipital lobes, cerebellum, and brainstem while transmitting the medulla/spinal cord, vertebral arteries, and spinal roots of CN XI through the foramen magnum.',
    clinical:
      'The hypoglossal canal (CN XII) pierces the base of the occipital condyles, and the jugular foramen (CN IX, X, XI and internal jugular vein) sits at the occipitotemporal junction. Tonsillar herniation through the foramen magnum compresses medullary cardiorespiratory centers.',
  },
  'sphenoid bone': {
    summary:
      'Unpaired butterfly-shaped keystone bone of the central cranial base composed of a central body (sella turcica and sphenoid sinus), lesser wings, greater wings, and pterygoid processes.',
    attachments:
      'Articulates with every other cranial bone; forms the posterior orbit, floor of the middle cranial fossa, and lateral walls of the nasopharynx.',
    bloodSupply: 'Internal carotid (cavernous branches), middle meningeal, and maxillary (sphenopalatine) arteries.',
    function: 'Cradles the pituitary gland in the hypophyseal fossa, forms the cavernous sinus walls, and transmits key neurovascular structures via the optic canal, superior orbital fissure, and foramina rotundum (V₂), ovale (V₃), and spinosum (middle meningeal artery).',
    clinical:
      'Pituitary adenomas enlarge the sella turcica and compress the overlying optic chiasm (bitemporal hemianopia) or expand laterally into the cavernous sinus (CN III, IV, V₁, V₂, VI). Transsphenoidal surgery accesses the pituitary via the sphenoid sinus.',
  },
  'ethmoid bone': {
    summary:
      'Delicate, unpaired midline pneumatic bone positioned between the orbits, forming the roof and upper lateral walls of the nasal cavity and the medial orbital walls.',
    attachments:
      'Comprises the cribriform plate (with crista galli anchoring falx cerebri), perpendicular plate (superior bony nasal septum), and lateral ethmoid labyrinths (ethmoid air cells, superior and middle nasal conchae, lamina papyracea).',
    bloodSupply: 'Anterior and posterior ethmoidal arteries (from ophthalmic artery) and sphenopalatine artery.',
    function: 'Transmits olfactory nerve filaments (CN I) through the cribriform plate and warms/humidifies inspired air via the nasal conchae.',
    clinical:
      'Anterior cranial fossa trauma can shear CN I fibers at the cribriform plate (anosmia) and tear the dura, producing clear CSF rhinorrhea (β₂-transferrin positive). Ethmoid sinusitis can breach the paper-thin lamina papyracea to cause orbital cellulitis.',
  },
  maxilla: {
    summary:
      'Paired fused upper jaw bones forming the central midface, anterior hard palate, floor of the orbit, lateral nasal walls, and upper alveolar arch.',
    attachments:
      'Houses the large maxillary paranasal sinus; articulates with the frontal, zygomatic, nasal, lacrimal, ethmoid, palatine, and vomer bones; pierced by the infraorbital foramen (CN V₂).',
    bloodSupply: 'Maxillary artery (infraorbital, superior alveolar, and descending palatine branches) and facial artery.',
    function: 'Supports the upper dentition, shapes the orbital floor and oral roof, and transmits masticatory forces to the cranial base.',
    clinical:
      'Maxillary sinus ostium sits high on the medial wall (draining into the middle meatus via the hiatus semilunaris), predisposing to fluid retention and maxillary sinusitis. High-energy midface trauma produces Le Fort I, II, or III fractures.',
  },
  mandible: {
    summary:
      'Unpaired horseshoe-shaped lower jaw bone (the largest, strongest, and only mobile bone of the facial skeleton), composed of a horizontal body and paired vertical rami.',
    attachments:
      'Condylar processes articulate with the temporal bone at the TMJs; coronoid processes receive temporalis; angle/ramus anchors masseter and medial pterygoid; mandibular canal transmits the inferior alveolar nerve (CN V₃).',
    bloodSupply: 'Inferior alveolar artery (from first part of maxillary artery) and periosteal branches of the facial artery.',
    function: 'Supports the lower dentition and executes chewing, speech, and airway positioning via the muscles of mastication.',
    clinical:
      'Because the mandible forms a rigid ring with the cranial base, fractures often occur in pairs ("ring rule", e.g., ipsilateral body + contralateral subcondylar neck). Inferior alveolar nerve block at the lingula anesthetizes lower teeth and chin (mental nerve).',
  },
  'zygomatic bone': {
    summary:
      'Paired diamond-shaped cheek bones forming the malar prominence, inferolateral orbital rim, and anterior portion of the zygomatic arch.',
    attachments:
      'Articulates with the frontal, maxillary, sphenoid, and temporal bones; anchors the masseter muscle inferiorly and zygomaticus major/minor anteriorly.',
    bloodSupply: 'Zygomaticofacial and zygomaticotemporal branches of the lacrimal and maxillary arteries.',
    function: 'Protects the lateral globe and transmits lateral masticatory forces from the maxilla and masseter to the cranium.',
    clinical:
      'Blunt lateral facial trauma causes a zygomaticomaxillary complex ("tripod") fracture involving the zygomatic arch, lateral orbital wall, and inferior orbital rim/floor, risking infraorbital nerve (CN V₂) paresthesia and trismus.',
  },
  'nasal bone': {
    summary:
      'Small paired oblong bones meeting at the internasal suture to form the bony bridge of the external nose.',
    attachments:
      'Articulate superiorly with the frontal bone (nasion), laterally with the frontal processes of the maxillae, posteriorly with the perpendicular plate of the ethmoid, and inferiorly with the lateral nasal cartilages.',
    bloodSupply: 'Dorsal nasal (ophthalmic), angular (facial), and anterior ethmoidal arteries.',
    function: 'Provides rigid structural support for the upper third of the external nose and protects the superior nasal cavity.',
    clinical:
      'Most frequently fractured facial bone due to its prominent, exposed central position; nasal fractures must be examined internally to rule out a septal hematoma, which can cause avascular necrosis of septal cartilage and saddle-nose deformity.',
  },
  vomer: {
    summary:
      'Thin, unpaired plow-shaped bone forming the posteroinferior portion of the bony nasal septum.',
    attachments:
      'Articulates superiorly with the sphenoid body (alae of vomer), anterosuperiorly with the perpendicular plate of the ethmoid and septal cartilage, and inferiorly with the nasal crests of the maxillae and palatine bones.',
    bloodSupply: 'Sphenopalatine artery (posterior septal branches) and anterior/posterior ethmoidal arteries.',
    function: 'Divides the posterior nasal cavity into right and left choanae and stabilizes the nasal septum.',
    clinical:
      'Deviations or bony spurs along the vomer–ethmoid junction can cause chronic nasal obstruction. Anterior septal mucosa (Kiesselbach plexus) is the most common site of epistaxis, whereas posterior bleeds arise from the sphenopalatine artery along the vomer.',
  },
  'palatine bone': {
    summary:
      'Paired L-shaped facial bones wedged between the maxillae and sphenoid pterygoid processes, comprising horizontal and perpendicular plates.',
    attachments:
      'Horizontal plates form the posterior quarter of the hard palate (bearing the greater and lesser palatine foramina); perpendicular plates form the posterior lateral nasal wall and medial wall of the pterygopalatine fossa.',
    bloodSupply: 'Greater and lesser palatine arteries (from descending palatine branch of maxillary artery).',
    function: 'Completes the posterior hard palate, nasal cavity floor, and a tiny posterior contribution to the orbital floor.',
    clinical:
      'The greater palatine foramen transmits the greater palatine nerve (CN V₂) and vessels supplying the hard palate mucosa; failure of palatal shelf fusion during weeks 6–12 of gestation produces cleft palate.',
  },

  // ── Thoracic Wall & Trunk ───────────────────────────────────────────────────
  rib: {
    summary:
      'Twelve pairs of curved flat bones forming the thoracic cage: true ribs (1–7, direct sternal cartilage), false ribs (8–10, indirect via costal margin), and floating ribs (11–12).',
    attachments:
      'Typical ribs (3–9) articulate posteriorly with two adjacent thoracic vertebral bodies (head) and a transverse process (tubercle), and anteriorly with costal cartilage; the inferior costal groove shelters the intercostal VAN (vein, artery, nerve).',
    bloodSupply: 'Posterior intercostal arteries (from thoracic aorta/superior intercostal) and anterior intercostal arteries (from internal thoracic/musculophrenic).',
    function: 'Protects thoracic and upper abdominal viscera and expands thoracic volume via pump-handle (upper ribs) and bucket-handle (lower ribs) mechanics during inspiration.',
    clinical:
      'Middle ribs (4–9) fracture most often; fractures of ribs 1–2 imply high-energy trauma risking subclavian vessel or brachial plexus injury, while fractures of ribs 9–12 risk splenic (left) or hepatic (right) laceration. Multiple segmental fractures cause flail chest with paradoxical inward motion on inspiration.',
  },
  'external intercostal': {
    summary:
      'Most superficial layer of intercostal muscles (11 pairs) whose fibers run inferomedially ("hands in pockets"), replaced anteriorly by the external intercostal membrane.',
    attachments:
      'Origin: inferior border of superior rib (from rib tubercle to costochondral junction). Insertion: superior border of inferior rib.',
    innervation: 'Intercostal nerves (anterior rami of T1–T11).',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function: 'Elevates the ribs during forced inspiration and stabilizes the intercostal spaces against inward collapse.',
    clinical:
      'The intercostal neurovascular bundle (VAN, superior to inferior) runs in the costal groove between the internal and innermost intercostal muscles, so chest tubes and thoracentesis needles are inserted immediately above the superior border of a rib.',
  },
  'internal intercostal': {
    summary:
      'Middle layer of intercostal muscles (11 pairs) whose fibers run inferoposteriorly (perpendicular to external intercostals), replaced posteriorly by the internal intercostal membrane.',
    attachments:
      'Origin: costal groove of superior rib (from sternum to rib angle). Insertion: superior border of inferior rib.',
    innervation: 'Intercostal nerves (anterior rami of T1–T11).',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function: 'Interosseous part depresses the ribs during forced expiration; anterior interchondral part assists rib elevation during inspiration.',
    clinical:
      'During intercostal nerve block or tube thoracostomy, penetrating the internal intercostal enters the plane of the intercostal VAN before reaching the innermost intercostal and endothoracic fascia.',
  },
  'rectus abdominis': {
    summary:
      'Paired strap-like midline anterior abdominal muscles separated by the linea alba and segmented by three or four tendinous intersections.',
    attachments:
      'Origin: pubic symphysis and pubic crest. Insertion: xiphoid process and 5th–7th costal cartilages; enclosed within the rectus sheath.',
    innervation: 'Thoracoabdominal nerves (T7–T11) and subcostal nerve (T12).',
    bloodSupply: 'Superior epigastric artery (from internal thoracic) and inferior epigastric artery (from external iliac), anastomosing within the sheath.',
    function: 'Flexes the lumbar spine, compresses abdominal viscera (Valsalva maneuver), and tilts the pelvis posteriorly.',
    clinical:
      'Below the arcuate line (midway between umbilicus and pubis), all aponeuroses pass anterior to rectus abdominis, leaving only transversalis fascia posteriorly, so rupture of the inferior epigastric vessels can form a large rectus sheath hematoma that does not cross midline (Fothergill sign).',
  },
  'internal oblique': {
    summary:
      'Intermediate sheet-like anterolateral abdominal wall muscle whose fibers fan superomedially (perpendicular to external oblique), with lower fibers arching over the spermatic cord to form the conjoint tendon.',
    attachments:
      'Origin: thoracolumbar fascia, anterior two-thirds of iliac crest, and lateral iliopectineal arch. Insertion: inferior borders of ribs 10–12, linea alba, and pecten pubis (via conjoint tendon).',
    innervation: 'Thoracoabdominal (T7–T11), subcostal (T12), iliohypogastric (L1), and ilioinguinal (L1) nerves.',
    bloodSupply: 'Lower posterior intercostal, subcostal, deep circumflex iliac, and epigastric arteries.',
    function: 'Compresses abdominal contents, flexes the trunk bilaterally, and rotates/laterally flexes the trunk IPSILATERALLY.',
    clinical:
      'Its lowermost fibers give rise to the cremaster muscle and cremasteric fascia covering the spermatic cord (innervated by the genital branch of the genitofemoral nerve, L1–L2). The neurovascular plane of the abdominal wall lies directly deep to it.',
  },
  'transversus abdominis': {
    summary:
      'Deepest flat muscle of the anterolateral abdominal wall with horizontally oriented fibers acting as an anatomical corset.',
    attachments:
      'Origin: internal surfaces of costal cartilages 7–12, thoracolumbar fascia, iliac crest, and lateral iliopectineal arch. Insertion: linea alba, pubic crest, and pecten pubis (conjoint tendon).',
    innervation: 'Thoracoabdominal (T7–T11), subcostal (T12), iliohypogastric (L1), and ilioinguinal (L1) nerves.',
    bloodSupply: 'Lower posterior intercostal, subcostal, lumbar, and deep circumflex iliac arteries.',
    function: 'Compresses and supports abdominal viscera and stabilizes the lumbopelvic core.',
    clinical:
      'The transversus abdominis plane (TAP) block deposits local anesthetic between the internal oblique and transversus abdominis to anesthetize T7–L1 somatic nerves for lower abdominal surgery.',
  },
  'quadratus lumborum': {
    summary:
      'Thick quadrilateral posterior abdominal wall muscle spanning between the 12th rib and the iliac crest lateral to psoas major.',
    attachments:
      'Origin: posterior iliac crest and iliolumbar ligament. Insertion: inferior border of the 12th rib and transverse processes of L1–L4.',
    innervation: 'Anterior rami of T12 (subcostal) and L1–L4 spinal nerves.',
    bloodSupply: 'Lumbar arteries and iliolumbar artery.',
    function: 'Fixes and depresses the 12th rib during forced inspiration, extends the lumbar spine bilaterally, and laterally flexes the trunk/elevates the ipsilateral hip unilaterally.',
    clinical:
      'The kidneys, ascending/descending colon, and subcostal, iliohypogastric, and ilioinguinal nerves run directly across its anterior surface; anterior thoracolumbar fascia thickens over its upper margin as the lateral arcuate ligament of the diaphragm.',
  },
  'serratus posterior': {
    summary:
      'Pair of thin, saw-toothed intermediate (extrinsic) back muscles: serratus posterior superior (deep to rhomboids) and serratus posterior inferior (deep to latissimus dorsi).',
    attachments:
      'Superior: C7–T3 spinous processes to ribs 2–5. Inferior: T11–L2 spinous processes to ribs 8–12.',
    innervation: 'Anterior rami of thoracic spinal nerves: T2–T5 intercostal nerves (superior) and T9–T12 intercostal/subcostal nerves (inferior).',
    bloodSupply: 'Posterior intercostal arteries.',
    function: 'Provides proprioceptive feedback to the thoracic wall and weakly assists rib elevation (superior) and lower rib depression (inferior).',
    clinical:
      'Unlike the true intrinsic back muscles (supplied by posterior rami), the serratus posterior muscles are embryologically hypaxial trunk wall muscles innervated by anterior rami (intercostal nerves).',
  },
  iliocostalis: {
    summary:
      'Most lateral column of the erector spinae group, subdivided regionally into iliocostalis lumborum, thoracis, and cervicis.',
    attachments:
      'Origin: common erector spinae tendon (sacrum, iliac crest, lumbar spinous processes) and rib angles. Insertion: angles of lower/upper ribs and transverse processes of C4–C6.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of posterior intercostal, subcostal, and lumbar arteries.',
    function: 'Bilaterally extends the vertebral column; unilaterally produces strong lateral flexion of the spine.',
    clinical:
      'Forms the lateral vertical muscle bulk palpable beside the thoracolumbar spine; eccentric overload during lifting is a frequent source of paraspinal muscle strain.',
  },
  longissimus: {
    summary:
      'Largest, intermediate column of the erector spinae group extending all the way to the skull in three divisions: longissimus thoracis, cervicis, and capitis.',
    attachments:
      'Origin: common erector spinae tendon and transverse processes of T1–T5/C4–C7. Insertion: ribs, thoracic and cervical transverse processes, and mastoid process of the temporal bone.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of deep cervical, posterior intercostal, and lumbar arteries.',
    function: 'Primary extensor of the vertebral column and head (bilaterally) and ipsilateral lateral flexor/rotator of the spine and head (unilaterally).',
    clinical:
      'Longissimus capitis is the only erector spinae component inserting on the mastoid process, assisting splenius capitis in ipsilateral head rotation.',
  },

  // ── Pelvic Floor & Perineum ─────────────────────────────────────────────────
  pubis: {
    summary:
      'Anteroinferior component of the hip bone (os coxae) composed of a body, superior pubic ramus, and inferior pubic ramus framing the anterior obturator foramen.',
    attachments:
      'Contributes the anterior one-fifth of the acetabulum; meets the contralateral pubis at the pubic symphysis; pubic tubercle anchors the medial end of the inguinal ligament and adductor longus.',
    bloodSupply: 'Obturator artery and pubic branches of the inferior epigastric artery.',
    function: 'Closes the anterior pelvic ring, transmits weight forces anteriorly, and anchors the abdominal wall and medial thigh adductors.',
    clinical:
      'An aberrant obturator–inferior epigastric arterial anastomosis ("corona mortis") crosses the superior pubic ramus and can cause life-threatening hemorrhage in pelvic fractures or hernia repair. Straddle injuries fracture the pubic rami and risk membranous urethral rupture.',
  },
  ischium: {
    summary:
      'Posteroinferior L-shaped component of the hip bone consisting of a body, ischial spine, ischial tuberosity, and ischial ramus.',
    attachments:
      'Forms the posteroinferior two-fifths of the acetabulum; ischial tuberosity anchors the hamstrings and sacrotuberous ligament; ischial spine anchors the sacrospinous ligament and separates the greater and lesser sciatic foramina.',
    bloodSupply: 'Obturator, inferior gluteal, and medial circumflex femoral arteries.',
    function: 'Bears body weight while seated (ischial tuberosities) and anchors the posterior thigh extensors and pelvic floor ligaments.',
    clinical:
      'The ischial spine is palpated transvaginally as the landmark for pudendal nerve block (S2–S4) during childbirth and for grading fetal station (0 station). Adolescent sprinters can sustain avulsion fractures of the ischial tuberosity apophysis.',
  },
  ilium: {
    summary:
      'Largest, superior fan-shaped component of the hip bone forming the false pelvis (iliac fossa), iliac crest, and superior two-fifths of the acetabulum.',
    attachments:
      'Articulates posteriorly with the sacrum (sacroiliac joint); ASIS anchors the inguinal ligament and sartorius; AIIS anchors rectus femoris; gluteal lines anchor gluteus maximus, medius, and minimus.',
    bloodSupply: 'Iliolumbar, superior gluteal, and deep circumflex iliac arteries.',
    function: 'Supports the abdominal viscera, transfers axial weight from the sacrum to the hip joint, and provides broad leverage for hip abductors and flexors.',
    clinical:
      'The posterior superior iliac crest is the standard site for adult bone marrow biopsy and autologous bone grafting. The supracristal (Tuffier) line connecting the highest points of the iliac crests marks the L4 vertebral body for lumbar puncture.',
  },
  'pubic symphysis': {
    summary:
      'Midline secondary cartilaginous joint uniting the hyaline-covered medial surfaces of the right and left pubic bodies via an intervening fibrocartilaginous interpubic disc.',
    attachments:
      'Reinforced by the superior pubic ligament and inferior (arcuate) pubic ligament, blending with the aponeuroses of rectus abdominis and external oblique.',
    bloodSupply: 'Pubic branches of the obturator, internal pudendal, and inferior epigastric arteries.',
    function: 'Stabilizes the anterior pelvic ring while absorbing shear and compressive forces during gait.',
    clinical:
      'Hormonal relaxation (relaxin) widens the pubic symphysis slightly during pregnancy; excessive separation (>10 mm) or high-energy "open-book" pelvic trauma causes symphyseal diastasis and severe pelvic instability.',
  },
  'levator ani': {
    summary:
      'Broad, funnel-shaped sheet forming the bulk of the pelvic diaphragm, composed of three paired muscles: puborectalis, pubococcygeus, and iliococcygeus.',
    attachments:
      'Origin: posterior pubic body, tendinous arch of levator ani (over obturator internus fascia), and ischial spine. Insertion: perineal body, anococcygeal ligament, coccyx, and a U-shaped puborectalis sling around the anorectal junction.',
    innervation: 'Nerve to levator ani (S4 anterior ramus) and inferior rectal/perineal branches of the pudendal nerve (S2–S4).',
    bloodSupply: 'Inferior gluteal, inferior vesical, and internal pudendal arteries.',
    function: 'Supports pelvic viscera against intra-abdominal pressure; puborectalis maintains the ~90° anorectal angle essential for fecal continence.',
    clinical:
      'Obstetric stretch or laceration of levator ani (especially pubococcygeus/puborectalis) during vaginal delivery is a leading cause of pelvic organ prolapse (cystocele, rectocele, uterine prolapse) and stress urinary or fecal incontinence.',
  },
  coccygeus: {
    summary:
      'Triangular posterosuperior muscle of the pelvic diaphragm (also called ischiococcygeus) lying directly posterior to iliococcygeus and anterior to the sacrospinous ligament.',
    attachments:
      'Origin: ischial spine. Insertion: lateral margins of the inferior sacrum (S5) and coccyx.',
    innervation: 'Anterior rami of S4–S5 spinal nerves.',
    bloodSupply: 'Inferior gluteal and internal pudendal arteries.',
    function: 'Completes the posterior pelvic floor, supports the pelvic viscera, and flexes/stabilizes the coccyx.',
    clinical:
      'Together with levator ani, forms the pelvic diaphragm separating the pelvic cavity from the perineum; spasm can contribute to chronic pelvic floor pain (coccydynia).',
  },
  'obturator internus': {
    summary:
      'Fan-shaped muscle lining the lateral pelvic wall whose tendon makes a sharp 90° turn around the lesser sciatic notch to reach the posterior hip.',
    attachments:
      'Origin: internal (pelvic) surface of obturator membrane and surrounding bone. Insertion: exits via the lesser sciatic foramen to insert on the medial surface of the greater trochanter.',
    innervation: 'Nerve to obturator internus (L5–S2, sacral plexus).',
    bloodSupply: 'Internal pudendal and obturator arteries.',
    function: 'Laterally rotates the extended thigh and abducts the flexed thigh; stabilizes the femoral head in the acetabulum.',
    clinical:
      'Its medial fascia forms the lateral wall of the ischioanal fossa and splits to form the pudendal (Alcock) canal housing the internal pudendal vessels and pudendal nerve. Pain on passive internal rotation of a flexed right hip (positive obturator sign) suggests pelvic appendicitis or abscess.',
  },
  'obturator externus': {
    summary:
      'Flat triangular deep medial-thigh muscle covering the external aspect of the obturator membrane and passing posteriorly beneath the femoral neck.',
    attachments:
      'Origin: external margins of obturator foramen and obturator membrane. Insertion: trochanteric fossa of the femur.',
    innervation: 'Posterior branch of the obturator nerve (L3–L4).',
    bloodSupply: 'Obturator artery and medial circumflex femoral artery.',
    function: 'Laterally rotates the thigh and reinforces the inferior hip joint capsule.',
    clinical:
      'Unlike the other short external rotators of the hip (innervated by the sacral plexus), obturator externus is innervated by the obturator nerve (lumbar plexus). The obturator nerve splits around its superior border into anterior and posterior divisions.',
  },
  'internal iliac artery': {
    summary:
      'Principal artery of the pelvis, arising from the common iliac bifurcation at the pelvic brim (sacroiliac joint) and dividing into anterior and posterior trunks.',
    attachments:
      'Posterior division gives iliolumbar, lateral sacral, and superior gluteal arteries; anterior division gives umbilical/superior vesical, obturator, inferior vesical/vaginal, uterine, middle rectal, internal pudendal, and inferior gluteal arteries.',
    function: 'Perfuses all pelvic viscera, the perineum, the gluteal region, and the medial compartment of the thigh.',
    clinical:
      'Rich collateral anastomoses across the pelvis allow bilateral internal iliac artery ligation or embolization to control life-threatening postpartum hemorrhage or pelvic fracture bleeding without causing visceral necrosis.',
  },
  'external iliac artery': {
    summary:
      'Larger terminal branch of the common iliac artery coursing along the pelvic brim medial to psoas major to supply the lower extremity.',
    attachments:
      'Gives off only two branches before passing beneath the mid-inguinal point to become the femoral artery: the inferior epigastric artery and deep circumflex iliac artery.',
    function: 'Serves as the main arterial conduit from the abdominal aorta to the lower limb and lower anterior abdominal wall.',
    clinical:
      'The inferior epigastric artery (arising just proximal to the inguinal ligament) defines Hesselbach triangle laterally: direct inguinal hernias protrude MEDIAL to it, whereas indirect hernias pass LATERAL to it through the deep inguinal ring.',
  },
  'common iliac artery': {
    summary:
      'Paired large terminal branches of the abdominal aorta arising at L4 and descending inferolaterally before bifurcating into the internal and external iliac arteries at the sacroiliac joint.',
    attachments:
      'Crossed anteriorly by the ureters at their bifurcation ("water under the bridge" of the pelvis); gives no named collateral branches before dividing.',
    function: 'Distributes systemic arterial blood from the abdominal aorta to the pelvis, perineum, and lower limbs.',
    clinical:
      'Atherosclerotic occlusion at the distal aorta and common iliac arteries causes Leriche syndrome: the classic triad of buttock/thigh claudication, absent/diminished femoral pulses, and erectile dysfunction.',
  },
  'common iliac vein': {
    summary:
      'Paired deep veins formed anterior to the sacroiliac joint by the union of the internal and external iliac veins, joining at L5 (to the right of midline) to form the inferior vena cava.',
    attachments:
      'Left common iliac vein is longer, courses more obliquely, and passes directly posterior to the right common iliac artery; receives the median sacral vein.',
    function: 'Returns venous blood from the lower extremities, pelvis, and perineum to the IVC.',
    clinical:
      'Chronic compression of the left common iliac vein between the overlying right common iliac artery and the L5 vertebral body causes May–Thurner syndrome, predisposing to left-sided iliofemoral deep vein thrombosis (DVT).',
  },

  // ── Vessels & Lymphatics ────────────────────────────────────────────────────
  'subclavian artery': {
    summary:
      'Major paired artery supplying the upper limb, neck, posterior brain, and anterior chest wall; divided into three parts relative to the anterior scalene muscle.',
    attachments:
      'Right arises from the brachiocephalic trunk; left arises directly from the aortic arch. Key branches ("VIT C & D"): Vertebral, Internal thoracic, Thyrocervical trunk (1st part); Costocervical trunk (2nd part); Dorsal scapular (3rd part). Becomes the axillary artery at the lateral border of the 1st rib.',
    function: 'Perfuses the upper extremity, posterior cerebral circulation (vertebral), anterior chest wall (internal thoracic), and neck/shoulder girdle.',
    clinical:
      'Proximal subclavian stenosis before the vertebral origin causes subclavian steal syndrome (arm exercise reverses vertebral blood flow, causing vertebrobasilar dizziness/syncope). Compression in the scalene triangle causes arterial thoracic outlet syndrome.',
  },
  'axillary artery': {
    summary:
      'Direct continuation of the subclavian artery from the lateral border of the 1st rib to the inferior border of teres major, divided into three parts by pectoralis minor.',
    attachments:
      'Branches by part (1-2-3): 1st = superior thoracic; 2nd = thoracoacromial, lateral thoracic; 3rd = subscapular, anterior and posterior circumflex humeral. Surrounded tightly by the cords of the brachial plexus.',
    function: 'Perfuses the shoulder girdle, lateral thoracic wall, breast, and upper limb (continuing as the brachial artery).',
    clinical:
      'If ligated between the thyrocervical trunk and subscapular artery, upper-limb perfusion survives via the rich scapular anastomosis; ligation distal to the subscapular artery risks limb ischemia. Anterior shoulder dislocation can injure the third part or axillary nerve.',
  },
  'femoral vein': {
    summary:
      'Primary deep vein of the thigh continuing the popliteal vein at the adductor hiatus and ascending through the adductor canal and femoral sheath to become the external iliac vein at the inguinal ligament.',
    attachments:
      'Lies medial to the femoral artery within the femoral sheath ("NAVEL" lateral-to-medial: Nerve, Artery, Vein, Empty space/Lymphatics); receives the profunda femoris vein and great saphenous vein.',
    function: 'Drains deep and superficial venous blood from the lower extremity back to the iliac system and IVC.',
    clinical:
      'Proximal deep vein thrombosis (DVT) of the femoral/iliofemoral veins carries high risk for pulmonary embolism. Common site for emergent central venous access ("vein is medial to the femoral pulse").',
  },
  'great saphenous vein': {
    summary:
      'Longest superficial vein in the body, ascending from the medial dorsal venous arch of the foot along the medial leg and thigh to pierce the saphenous opening and join the femoral vein.',
    attachments:
      'Passes directly ANTERIOR to the medial malleolus (accompanied by the saphenous nerve) and posterior to the medial femoral/tibial condyles before draining into the femoral vein ~3–4 cm below the inguinal ligament.',
    function: 'Drains superficial venous blood from the medial foot, leg, and thigh into the deep venous system via perforating veins and the saphenofemoral junction.',
    clinical:
      'Workhorse conduit for coronary artery bypass grafting (CABG) and peripheral arterial bypass (must be reversed due to venous valves). Venous cutdown anterior to the medial malleolus risks injuring the adjacent saphenous nerve. Valve incompetence produces varicose veins.',
  },
  'brachiocephalic trunk': {
    summary:
      'First and largest branch of the aortic arch, ascending superolaterally in the superior mediastinum to bifurcate behind the right sternoclavicular joint into the right common carotid and right subclavian arteries.',
    attachments:
      'Arises posterior to the manubrium and left brachiocephalic vein, crossing obliquely from anterior to the trachea to its right side.',
    function: 'Supplies oxygenated blood to the right side of the head, neck, and right upper extremity.',
    clinical:
      'A high-riding brachiocephalic trunk crossing anterior to the lower cervical trachea is a major hemorrhagic hazard during low tracheostomy (tracheo-innominate fistula).',
  },
  'brachiocephalic vein': {
    summary:
      'Paired valveless veins formed behind each sternoclavicular joint by the union of the internal jugular and subclavian veins, merging behind the right 1st costal cartilage to form the SVC.',
    attachments:
      'Right brachiocephalic vein is short and vertical; left brachiocephalic vein is ~2× longer and crosses obliquely anterior to the aortic arch branches and posterior to the manubrium/thymus.',
    function: 'Returns venous blood from the head, neck, and upper limbs, plus lymph from the thoracic duct (left venous angle) and right lymphatic duct (right venous angle), to the SVC.',
    clinical:
      'The left venous angle (junction of left IJV and left subclavian vein) is the termination site of the thoracic duct; central venous line placement here risks chylothorax.',
  },
  'splenic artery': {
    summary:
      'Largest and most tortuous branch of the celiac trunk, coursing leftward along the superior border of the pancreas to the splenic hilum.',
    attachments:
      'Runs retroperitoneally in the splenorenal ligament; gives off pancreatic branches (dorsal, greater, caudal), short gastric arteries, and the left gastroepiploic (gastroomental) artery.',
    function: 'Perfuses the spleen, pancreatic body and tail, and the fundus and upper greater curvature of the stomach.',
    clinical:
      'Most common site of visceral artery aneurysm (especially in multiparous women and portal hypertension), with high rupture mortality during pregnancy. Posterior gastric ulcers can erode into the splenic artery causing massive upper GI hemorrhage.',
  },
  'hepatic artery': {
    summary:
      'Foregut arterial supply to the liver, biliary tree, stomach, and duodenum, progressing from the common hepatic artery (celiac branch) to the hepatic artery proper after giving off the gastroduodenal artery.',
    attachments:
      'Hepatic artery proper ascends in the hepatoduodenal ligament (free edge of lesser omentum) to the LEFT of the common bile duct and anterior to the portal vein, dividing into right and left hepatic arteries (right typically gives the cystic artery).',
    function: 'Provides ~25% of hepatic blood volume but ~50% of hepatic oxygen delivery, plus sole arterial supply to the bile ducts.',
    clinical:
      'During the Pringle maneuver, compressing the hepatoduodenal ligament clamps the hepatic artery proper and portal vein to control liver hemorrhage. A posterior duodenal ulcer erodes the gastroduodenal artery (branch of common hepatic), causing severe GI bleeding.',
  },
  'gastric artery': {
    summary:
      'Arterial arcade along the lesser curvature of the stomach formed by the anastomosis of the left gastric artery (smallest branch of the celiac trunk) and right gastric artery (branch of hepatic artery proper).',
    attachments:
      'Courses between the two layers of the lesser omentum along the lesser curvature; the left gastric artery also sends esophageal branches superiorly through the esophageal hiatus.',
    function: 'Perfuses the lesser curvature of the stomach and distal abdominal esophagus.',
    clinical:
      'Lesser-curvature gastric ulcers can erode into the left or right gastric artery causing brisk hematemesis. The accompanying left gastric (coronary) vein anastomoses with azygos esophageal veins, forming bleeding esophageal varices in portal hypertension.',
  },
  'mesenteric vein': {
    summary:
      'Major portal venous tributaries, the superior mesenteric vein (SMV, draining midgut) and inferior mesenteric vein (IMV, draining hindgut), that deliver intestinal venous blood to the portal system.',
    attachments:
      'SMV ascends to the RIGHT of the SMA, crosses anterior to the 3rd duodenum, and joins the splenic vein behind the pancreatic neck to form the portal vein; IMV ascends retroperitoneally to the left of the IMA to drain into the splenic vein.',
    function: 'Transports absorbed nutrients and venous drainage from the small intestine and colon to the liver for first-pass metabolism.',
    clinical:
      'In midgut malrotation/volvulus, the normal SMV-to-right-of-SMA relationship reverses on CT ("whirlpool sign"). Mesenteric venous thrombosis (hypercoagulable states, cirrhosis) causes subacute intestinal ischemia.',
  },
  'thoracic duct': {
    summary:
      'Largest lymphatic vessel in the body (~45 cm), beginning at the cisterna chyli (L1–L2) and ascending through the aortic hiatus (T12) to empty into the left venous angle.',
    attachments:
      'Ascends in the posterior mediastinum between the descending thoracic aorta (left) and azygos vein (right), posterior to the esophagus; crosses from right to left at T5 to arch behind the left carotid sheath into the junction of the left IJV and subclavian vein.',
    function: 'Returns chyle (lymph and dietary chylomicrons) from the entire body EXCEPT the right head, neck, right upper limb, and right hemithorax (drained by the right lymphatic duct).',
    clinical:
      'Injury during esophagectomy or thoracic surgery causes milky, triglyceride-rich (>110 mg/dL) chylothorax (right-sided if injured below T5, left-sided if above T5). Gastric or abdominal malignancies metastasize via the thoracic duct to the left supraclavicular node (Virchow node).',
  },
  thymus: {
    summary:
      'Bilobed primary lymphoid organ in the anterior superior mediastinum posterior to the manubrium, largest in childhood and progressively replaced by fibrofatty tissue after puberty.',
    attachments:
      'Lies anterior to the great vessels, left brachiocephalic vein, and upper pericardium; derived embryologically from the 3rd pharyngeal pouches.',
    innervation: 'Autonomic fibers via vagus and sympathetic nerves.',
    bloodSupply: 'Internal thoracic and inferior thyroid arteries; drains primarily into the left brachiocephalic vein.',
    function: 'Site of T-lymphocyte maturation, positive selection (cortex), and negative selection (medulla, Hassall corpuscles) establishing central immune tolerance.',
    clinical:
      '22q11.2 deletion (DiGeorge syndrome) causes failure of 3rd/4th pharyngeal pouch development, yielding thymic aplasia (absent thymic shadow, T-cell deficiency) and hypoparathyroidism. Thymoma is a classic anterior mediastinal mass strongly associated with myasthenia gravis.',
  },

  // ── Hand, Foot & Joints ─────────────────────────────────────────────────────
  metacarpal: {
    summary:
      'Five miniature long bones (numbered 1–5 from thumb to little finger) forming the skeletal framework of the palm, each with a proximal base, shaft, and distal head (knuckle).',
    attachments:
      'Bases articulate with the distal carpal row (CMC joints; 1st CMC is a highly mobile saddle joint with the trapezium); heads articulate with proximal phalanges (MCP joints); shafts anchor the palmar and dorsal interossei.',
    bloodSupply: 'Palmar and dorsal metacarpal arteries (from deep palmar and dorsal carpal arches).',
    function: 'Forms the structural palm arches and provides lever arms for grip strength and thumb opposition.',
    clinical:
      'A "boxer fracture" is an angulated fracture of the 5th metacarpal neck from punching with a closed fist. A Bennett fracture is an intra-articular fracture-subluxation of the 1st metacarpal base pulled proximally by abductor pollicis longus.',
  },
  metatarsal: {
    summary:
      'Five long bones of the forefoot (numbered 1–5 from hallux to little toe) bridging the tarsus to the toes and forming the anterior pillar of the longitudinal foot arches.',
    attachments:
      'Bases articulate with the cuneiforms (1–3) and cuboid (4–5) at the Lisfranc (tarsometatarsal) joint; 5th metatarsal tuberosity receives fibularis brevis; 1st metatarsal head rests on two plantar sesamoids.',
    bloodSupply: 'Dorsal and plantar metatarsal arteries (from dorsalis pedis and plantar arch).',
    function: 'Distributes forefoot weight-bearing loads (especially 1st and 5th heads) and acts as a rigid lever during push-off.',
    clinical:
      'Repetitive marching/running causes 2nd or 3rd metatarsal shaft stress fractures ("march fracture"). Proximal 5th metatarsal fractures include avulsion (pseudo-Jones) and watershed-zone Jones fractures (high nonunion risk). Lisfranc fracture-dislocation disrupts midfoot stability.',
  },
  phalanx: {
    summary:
      'Miniature long bones of the digits: three per finger/toe (proximal, middle, distal) and two in the thumb and hallux (proximal and distal).',
    attachments:
      'Articulate at hinge interphalangeal (PIP, DIP) joints; in the hand, FDS inserts on the middle phalanx while FDP inserts on the distal phalanx; extensor expansions cover the dorsum.',
    bloodSupply: 'Proper palmar/plantar digital arteries.',
    function: 'Executes fine prehension, pinch, and tactile manipulation in the hand and balance/push-off in the foot.',
    clinical:
      'Avulsion of the terminal extensor tendon from the distal phalanx causes mallet finger; avulsion of FDP from the distal phalanx causes jersey finger (most often ring finger).',
  },
  carpal: {
    summary:
      'Eight short wrist bones arranged in proximal (scaphoid, lunate, triquetrum, pisiform) and distal (trapezium, trapezoid, capitate, hamate) rows ("Some Lovers Try Positions That They Can’t Handle").',
    attachments:
      'Form the concave bony floor and walls of the carpal tunnel, roofed anteriorly by the flexor retinaculum; proximal row articulates with the distal radius and TFCC.',
    bloodSupply: 'Palmar and dorsal carpal arches from the radial and ulnar arteries.',
    function: 'Provides multiplanar wrist flexion, extension, abduction, and adduction while protecting the flexor tendons and median nerve.',
    clinical:
      'Scaphoid is the most commonly fractured carpal bone (snuffbox tenderness, avascular necrosis risk); lunate is the most commonly dislocated (compresses the median nerve); hook of hamate fractures injure the ulnar nerve in Guyon canal.',
  },
  tarsal: {
    summary:
      'Seven robust hindfoot and midfoot bones (talus, calcaneus, navicular, cuboid, and medial/intermediate/lateral cuneiforms) forming the posterior and middle pillars of the foot arches.',
    attachments:
      'Interconnected by strong plantar ligaments (long/short plantar, spring ligament) and intrinsic muscles; talus and calcaneus form the subtalar joint for inversion/eversion.',
    bloodSupply: 'Posterior tibial, anterior tibial (dorsalis pedis), and fibular (peroneal) arterial branches.',
    function: 'Absorbs heel-strike impact, adapts the foot to uneven terrain, and locks into a rigid lever during push-off.',
    clinical:
      'Abnormal congenital fusion between two tarsal bones (tarsal coalition, most commonly calcaneonavicular or talocalcaneal) presents in adolescents with painful rigid flatfoot and recurrent ankle sprains.',
  },
  cuboid: {
    summary:
      'Cube-shaped lateral midfoot tarsal bone serving as the keystone of the lateral longitudinal arch of the foot.',
    attachments:
      'Articulates posteriorly with the calcaneus, medially with the lateral cuneiform and navicular, and anteriorly with the 4th and 5th metatarsals; its plantar groove transmits the fibularis longus tendon.',
    bloodSupply: 'Lateral tarsal and plantar arterial branches.',
    function: 'Stabilizes the lateral column of the foot and acts as a pulley for fibularis longus crossing obliquely to the 1st metatarsal.',
    clinical:
      'Forced plantarflexion with forefoot abduction can crush the cuboid between the calcaneus and lateral metatarsals ("nutcracker fracture"). Subluxation causes lateral midfoot pain ("cuboid syndrome").',
  },
  navicular: {
    summary:
      'Boat-shaped medial midfoot tarsal bone positioned between the talar head posteriorly and the three cuneiforms anteriorly, forming a key component of the medial longitudinal arch.',
    attachments:
      'Its prominent medial tuberosity is the primary insertion of the tibialis posterior tendon and is supported inferiorly by the plantar calcaneonavicular (spring) ligament.',
    bloodSupply: 'Dorsalis pedis and medial plantar arteries; the central third is a relative watershed zone.',
    function: 'Transmits weight from the talus to the medial forefoot and helps lock the transverse tarsal (Chopart) joint.',
    clinical:
      'Central navicular stress fractures in track athletes heal poorly due to watershed vascularity. Failure of tibialis posterior or the spring ligament allows the talar head and navicular to sag (acquired adult flatfoot).',
  },
  cuneiform: {
    summary:
      'Three wedge-shaped distal midfoot tarsal bones (medial, intermediate, and lateral) interlocking to form the transverse arch of the foot.',
    attachments:
      'Articulate posteriorly with the navicular, laterally with the cuboid, and anteriorly with the bases of metatarsals 1–3; the medial cuneiform receives tibialis anterior and fibularis longus.',
    bloodSupply: 'Dorsalis pedis (dorsal tarsal) and medial plantar arteries.',
    function: 'Locks the medial and middle columns of the midfoot (especially the recessed 2nd metatarsal base) into a rigid Roman-arch keystone.',
    clinical:
      'The Lisfranc ligament runs from the plantar medial cuneiform to the 2nd metatarsal base; tearing it destabilizes the entire midfoot (Lisfranc injury), visible on weight-bearing radiographs as widening between the 1st and 2nd metatarsal bases.',
  },
  'patellar ligament': {
    summary:
      'Thick, flat fibrous band (~5–6 cm) representing the distal continuation of the quadriceps femoris tendon connecting the patella to the tibia.',
    attachments:
      'Origin: apex and inferior margins of the patella. Insertion: tibial tuberosity; separated from the anterior tibia by the deep infrapatellar bursa and from the joint cavity by the infrapatellar (Hoffa) fat pad.',
    bloodSupply: 'Genicular arterial anastomosis (inferior medial and lateral genicular, anterior tibial recurrent arteries).',
    function: 'Transmits powerful quadriceps extension force across the knee joint.',
    clinical:
      'Tapping the patellar ligament elicits the patellar (knee-jerk) stretch reflex testing the L3–L4 (predominantly L4) femoral nerve arc. Repetitive jumping traction in adolescents causes traction apophysitis of the tibial tuberosity (Osgood–Schlatter disease); central thirds are used as ACL autografts.',
  },
  'calcaneal tendon': {
    summary:
      'Thickest and strongest tendon in the human body (Achilles tendon, ~15 cm), formed by the confluence of the gastrocnemius and soleus aponeuroses.',
    attachments:
      'Inserts into the middle third of the posterior surface of the calcaneus, cushioned anteriorly by the retrocalcaneal bursa.',
    bloodSupply: 'Posterior tibial and fibular arteries; a hypovascular watershed zone sits ~2–6 cm proximal to the calcaneal insertion.',
    function: 'Transmits plantarflexion torque from the triceps surae for walking, running, and jumping.',
    clinical:
      'Tapping the Achilles tendon tests the S1–S2 (tibial nerve) stretch reflex. Acute rupture occurs classically in the 2–6 cm hypovascular zone during sudden push-off, presenting with a palpable gap and a positive Thompson test (no plantarflexion when squeezing the calf).',
  },
  'iliotibial tract': {
    summary:
      'Thickened lateral longitudinal band of the fascia lata descending along the lateral thigh to stabilize the hip and knee.',
    attachments:
      'Receives insertions of tensor fasciae latae and ~75% of gluteus maximus proximally; inserts distally onto the anterolateral tibial tubercle (Gerdy tubercle).',
    innervation: 'Controlled indirectly via tensor fasciae latae (superior gluteal nerve, L4–S1) and gluteus maximus (inferior gluteal nerve, L5–S2).',
    bloodSupply: 'Lateral circumflex femoral and superior lateral genicular arteries.',
    function: 'Resists medial knee gapping, assists hip abduction/stabilization during single-leg stance, and helps maintain knee extension.',
    clinical:
      'Repetitive friction of the IT band over the lateral femoral epicondyle during knee flexion (~30°) in distance runners and cyclists causes iliotibial band syndrome (localized lateral knee pain; positive Ober test).',
  },
  'interosseous membrane': {
    summary:
      'Strong fibrous syndesmotic sheet bridging parallel long bones: between the radius and ulna in the forearm and between the tibia and fibula in the leg.',
    attachments:
      'Forearm fibers run obliquely inferomedially from radius to ulna; leg fibers run inferolaterally from tibia to fibula; pierced proximally and distally by interosseous/tibial vessels.',
    bloodSupply: 'Anterior and posterior interosseous arteries (forearm) and anterior tibial/fibular arteries (leg).',
    function: 'Transfers axial compressive loads between paired bones, separates anterior and posterior osteofascial compartments, and expands surface area for deep muscle origins.',
    clinical:
      'In the forearm, axial wrist load from a fall on an outstretched hand transfers from radius to ulna via the interosseous membrane (disrupted in Essex–Lopresti injuries). In the leg, rigid compartments bounded by the interosseous membrane predispose to acute compartment syndrome after tibial fracture.',
  },
  // ── Thoracic Serosa, Autonomics, Lymphatics & Peripheral/Cranial Nerves ────
  'parietal pleura': {
    summary:
      'Outer serous membrane lining the thoracic wall, mediastinum, and superior surface of the diaphragm, enclosing the pleural cavity around each lung.',
    attachments:
      'Subdivided into costal, mediastinal, diaphragmatic, and cervical (cupula) regions; reflects onto the lung at the pulmonary hilum as visceral pleura.',
    innervation:
      'Somatic sensory innervation: intercostal nerves (costal and peripheral diaphragmatic pleura) and phrenic nerve (C3-C5, mediastinal and central diaphragmatic pleura).',
    bloodSupply: 'Intercostal, internal thoracic, and musculophrenic arteries.',
    function:
      'Secretes pleural fluid to reduce friction during respiration and maintains negative intrapleural pressure coupling lung expansion to chest wall movement.',
    clinical:
      'Unlike visceral pleura, parietal pleura is exquisitely sensitive to sharp, localized pleuritic pain (referred to the shoulder tip if central diaphragmatic pleura is irritated). Thoracentesis enters the costodiaphragmatic recess above the upper border of a rib.',
  },
  'fibrous pericardium': {
    summary:
      'Tough, inelastic outer layer of dense irregular connective tissue enclosing the heart and the proximal roots of the great vessels within the middle mediastinum.',
    attachments:
      'Fuses inferiorly with the central tendon of the diaphragm (pericardiacophrenic ligament), anteriorly with the posterior sternum via sternopericardial ligaments, and superiorly with the tunica adventitia of the ascending aorta, pulmonary trunk, and superior vena cava.',
    innervation:
      'Somatic sensory fibers via the phrenic nerve (C3-C5), which descends along its lateral surface between the fibrous pericardium and mediastinal pleura.',
    bloodSupply:
      'Pericardiacophrenic artery (branch of the internal thoracic artery), supplemented by musculophrenic, bronchial, esophageal, and superior phrenic branches.',
    function:
      'Anchors the heart in the middle mediastinum, shields it from adjacent structures, and prevents acute overdistension of the cardiac chambers.',
    clinical:
      'Because the fibrous pericardium is non-compliant, rapid accumulation of blood or effusion in the pericardial cavity elevates intrapericardial pressure and impairs diastolic filling (cardiac tamponade, Beck triad: hypotension, muffled heart sounds, JVD). Pericarditis causes sharp pleuritic chest pain relieved by leaning forward and may refer to the C3-C5 supraclavicular region.',
  },
  'vagus nerve': {
    summary:
      'Tenth cranial nerve (CN X) providing the major parasympathetic outflow to thoracic and abdominal viscera (to the splenic flexure) along with pharyngeal and laryngeal motor and sensory fibers.',
    attachments:
      'Exits the skull via the jugular foramen, descends in the carotid sheath between the internal jugular vein and carotid artery, passes posterior to the lung roots, and forms the anterior (left) and posterior (right) vagal trunks on the esophagus.',
    innervation:
      'Parasympathetic to heart, lungs, and foregut/midgut; branchial motor to pharynx, soft palate (except tensor veli palatini), and larynx; taste from epiglottis and visceral afferents from aortic arch/viscera.',
    bloodSupply: 'Vasa nervorum from pharyngeal, carotid, bronchial, and esophageal arterial branches.',
    function:
      'Slows heart rate, promotes bronchoconstriction and GI peristalsis/secretion, and controls swallowing and phonation.',
    clinical:
      'Recurrent laryngeal branches loop under the right subclavian artery and left aortic arch; injury causes hoarseness or vocal fold paralysis. Unilateral vagal lesion causes uvular deviation away from the affected side and loss of the efferent gag reflex.',
  },
  'intercostal nerve': {
    summary:
      'Anterior (ventral) rami of thoracic spinal nerves T1-T11 running in the costal grooves between the internal and innermost intercostal muscles.',
    attachments:
      'Course inferior to the intercostal vein and artery (VAN superior to inferior) within the subcostal groove; T7-T11 continue anteriorly as thoracoabdominal nerves to the anterior abdominal wall.',
    innervation:
      'Motor to intercostal, subcostal, transversus thoracis, and anterolateral abdominal wall muscles; sensory to thoracic/abdominal skin (T4 nipple, T10 umbilicus) and costal parietal pleura.',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function:
      'Coordinates chest wall mechanics during breathing and supplies segmental dermatomal sensation across the trunk.',
    clinical:
      'Chest tubes and thoracentesis needles are inserted immediately superior to the upper border of a rib to avoid the neurovascular bundle in the costal groove. Herpes zoster reactivation produces a painful vesicular rash confined to one thoracic dermatome.',
  },
  'sympathetic trunk': {
    summary:
      'Paired paravertebral chains of sympathetic ganglia and interconnecting fibers extending from the skull base to the coccyx along the vertebral column.',
    attachments:
      'Linked to spinal nerves by white rami communicantes (T1-L2, preganglionic) and gray rami communicantes (all levels, postganglionic); gives rise to cardiopulmonary and abdominopelvic splanchnic nerves.',
    innervation:
      'Preganglionic fibers originate from the intermediolateral cell column (T1-L2) and synapse in paravertebral or prevertebral ganglia.',
    bloodSupply: 'Segmental vertebral, posterior intercostal, and lumbar arterial branches.',
    function:
      'Distributes sympathetic vasomotor, sudomotor, pilomotor, and visceral fight-or-flight signals throughout the head, limbs, and viscera.',
    clinical:
      'Interruption of the cervical sympathetic chain (e.g., Pancoast apical lung tumor compressing the stellate ganglion) causes Horner syndrome: ipsilateral ptosis, miosis, and anhidrosis.',
  },
  'mediastinal lymph nodes': {
    summary:
      'Regional thoracic lymph node groups (paratracheal, pretracheal, superior and inferior tracheobronchial, pericardial, and subaortic) draining the lungs, bronchi, heart, and mediastinal viscera.',
    attachments:
      'Clustered along the trachea, carina (subcarinal/inferior tracheobronchial nodes), pulmonary hila, pericardium, and ligamentum arteriosum; drain into the bronchomediastinal trunks.',
    function:
      'Filter thoracic lymph, mount immune surveillance against inhaled pathogens, and serve as primary regional staging stations for intrathoracic malignancy.',
    clinical:
      'Enlargement of hilar and mediastinal nodes is a hallmark of bronchogenic carcinoma staging (N2/N3 disease), sarcoidosis, lymphoma, and tuberculosis. Subcarinal node enlargement can widen the carinal angle on chest imaging.',
  },
  'brachial plexus': {
    summary:
      'Somatic nerve network formed by the anterior rami of C5-T1 that innervates nearly all muscles and skin of the upper limb.',
    attachments:
      'Organized sequentially into roots (between anterior and middle scalenes), upper/middle/lower trunks, anterior/posterior divisions (posterior to the clavicle), lateral/posterior/medial cords (around the axillary artery), and five terminal branches.',
    innervation: 'Mixed motor, sensory, and sympathetic postganglionic fibers to the shoulder girdle, arm, forearm, and hand.',
    bloodSupply: 'Subclavian, thyrocervical, and axillary arterial branches.',
    function: 'Sorts spinal root fibers into peripheral nerves matching flexor (anterior divisions) and extensor (posterior divisions) upper limb compartments.',
    clinical:
      'Upper trunk (C5-C6) traction causes Erb-Duchenne palsy (waiter-tip limb). Lower trunk (C8-T1) traction causes Klumpke palsy (claw hand, intrinsic hand wasting, and possible Horner syndrome if T1 sympathetic fibers are avulsed).',
  },
  'axillary nerve': {
    summary:
      'Terminal branch of the posterior cord (C5-C6) supplying the deltoid, teres minor, and skin over the lateral shoulder.',
    attachments:
      'Exits the axilla through the quadrangular space alongside the posterior circumflex humeral artery and wraps posteriorly around the surgical neck of the humerus.',
    innervation: 'Motor to deltoid and teres minor; sensory to the regimental badge area over the lateral deltoid via the superior lateral cutaneous nerve of the arm.',
    bloodSupply: 'Posterior circumflex humeral artery.',
    function: 'Powers glenohumeral abduction past 15 degrees (deltoid) and assists external rotation (teres minor).',
    clinical:
      'Vulnerable in surgical neck fractures of the humerus and inferior glenohumeral dislocations, producing flattened shoulder contour, weak abduction, and lateral shoulder numbness.',
  },
  'musculocutaneous nerve': {
    summary:
      'Terminal branch of the lateral cord (C5-C7) supplying the anterior flexor compartment of the arm and lateral forearm skin.',
    attachments:
      'Pierces coracobrachialis, descends between biceps brachii and brachialis, and emerges lateral to the biceps tendon as the lateral cutaneous nerve of the forearm.',
    innervation: 'Motor to coracobrachialis, biceps brachii, and brachialis; sensory to the lateral forearm.',
    bloodSupply: 'Branches of the axillary and brachial arteries.',
    function: 'Drives elbow flexion and forceful forearm supination (via biceps brachii) and stabilizes shoulder flexion.',
    clinical:
      'Isolated injury is uncommon (can occur with upper trunk lesions or heavy shoulder trauma), causing weakened elbow flexion and supination, diminished biceps reflex (C5-C6), and lateral forearm numbness.',
  },
  'radial nerve': {
    summary:
      'Largest terminal branch of the posterior cord (C5-T1), supplying all posterior extensor compartments of the arm and forearm.',
    attachments:
      'Descends through the triangular interval, spirals across the posterior humeral midshaft in the radial groove with profunda brachii artery, crosses anterior to the lateral epicondyle, and divides into deep (posterior interosseous) and superficial radial branches.',
    innervation:
      'Motor to triceps, anconeus, brachioradialis, and all posterior forearm wrist/digit extensors and supinator; sensory to posterior arm/forearm and dorsal lateral hand (first dorsal web space).',
    bloodSupply: 'Profunda brachii and radial recurrent arteries.',
    function: 'Extends the elbow, wrist, and metacarpophalangeal joints and supinates the forearm.',
    clinical:
      'Midshaft humeral fracture injures the radial nerve in the spiral groove, causing wrist drop with spared triceps extension. Axillary compression (crutch palsy) also weakens elbow extension and abolishes the triceps reflex.',
  },
  'median nerve': {
    summary:
      'Terminal nerve formed by lateral and medial cords (C6-T1) supplying most anterior forearm flexors, thenar muscles, and lateral two lumbricals.',
    attachments:
      'Descends medial to the brachial artery into the cubital fossa, passes between the two heads of pronator teres, runs deep to flexor digitorum superficialis, and enters the hand through the carpal tunnel beneath the flexor retinaculum.',
    innervation:
      'Motor to anterior forearm flexors (except FCU and medial FDP), thenar eminence (recurrent branch), and lumbricals 1-2; sensory to palmar lateral 3.5 digits and distal dorsal nail beds.',
    bloodSupply: 'Brachial, ulnar, and anterior interosseous arterial branches.',
    function: 'Controls forearm pronation, wrist/finger flexion, and thumb opposition required for precision pinch.',
    clinical:
      'Carpal tunnel compression causes nocturnal paresthesias in the lateral 3.5 digits and thenar atrophy while sparing the central palm (palmar cutaneous branch travels superficial to the tunnel). Proximal injury causes hand of benediction on attempted fist closure.',
  },
  'ulnar nerve': {
    summary:
      'Terminal branch of the medial cord (C8-T1) supplying flexor carpi ulnaris, medial flexor digitorum profundus, and most intrinsic hand muscles.',
    attachments:
      'Descends medially without arm branches, passes superficially behind the medial epicondyle in the cubital tunnel, runs between the two heads of FCU along the ulna, and enters the wrist through Guyon canal superficial to the flexor retinaculum.',
    innervation:
      'Motor to FCU, medial half of FDP, hypothenar muscles, all interossei, lumbricals 3-4, and adductor pollicis; sensory to palmar and dorsal medial 1.5 digits.',
    bloodSupply: 'Superior ulnar collateral and ulnar arteries.',
    function: 'Powers finger abduction/adduction, MCP flexion with IP extension (intrinsic plus), and strong thumb adduction.',
    clinical:
      'Compression at the cubital tunnel (medial epicondyle) or hook of hamate fracture at Guyon canal causes medial 1.5 digit numbness, Froment sign (weak adductor pollicis), and ulnar clawing of the 4th and 5th digits.',
  },
  'suprascapular nerve': {
    summary:
      'Branch of the upper trunk of the brachial plexus (C5-C6) innervating two posterior rotator cuff muscles.',
    attachments:
      'Passes through the suprascapular notch beneath the superior transverse scapular ligament (while the suprascapular artery passes above it), then curves through the spinoglenoid notch.',
    innervation: 'Motor to supraspinatus and infraspinatus; sensory to the glenohumeral and acromioclavicular joints (no cutaneous territory).',
    bloodSupply: 'Suprascapular artery.',
    function: 'Initiates the first 15 degrees of shoulder abduction (supraspinatus) and drives glenohumeral external rotation (infraspinatus).',
    clinical:
      'Entrapment at the suprascapular notch weakens both abduction initiation and external rotation, whereas a ganglion cyst at the spinoglenoid notch causes isolated infraspinatus atrophy and weak external rotation.',
  },
  'long thoracic nerve': {
    summary:
      'Pure motor nerve arising directly from the C5-C7 ventral rami that innervates serratus anterior.',
    attachments:
      'Pierces the middle scalene muscle and descends superficially along the midaxillary line on the outer surface of serratus anterior.',
    innervation: 'Motor exclusively to serratus anterior.',
    bloodSupply: 'Lateral thoracic artery.',
    function: 'Protracts the scapula, holds its medial border flat against the rib cage, and rotates the glenoid upward for overhead abduction above 90 degrees.',
    clinical:
      'Vulnerable during axillary lymph node dissection, chest tube insertion, or blunt lateral thoracic trauma; injury produces medial scapular winging and inability to abduct the arm past horizontal.',
  },
  'sciatic nerve': {
    summary:
      'Largest peripheral nerve in the body (L4-S3), bundling the tibial and common fibular divisions within a single sheath from pelvis to popliteal fossa.',
    attachments:
      'Exits the pelvis through the greater sciatic foramen inferior to piriformis, descends deep to gluteus maximus between the ischial tuberosity and greater trochanter, and bifurcates near the superior angle of the popliteal fossa.',
    innervation:
      'Tibial division supplies semitendinosus, semimembranosus, long head of biceps femoris, and hamstring part of adductor magnus; common fibular division supplies short head of biceps femoris; distal branches supply the entire leg and foot.',
    bloodSupply: 'Inferior gluteal artery (arteria comitans nervi ischiadici) and perforating femoral branches.',
    function: 'Provides hip extension, knee flexion, and all motor and nearly all sensory supply below the knee (except the saphenous territory).',
    clinical:
      'Injured by posterior hip dislocation, pelvic fractures, or misplaced inferomedial gluteal injections. Gluteal intramuscular injections must target the superolateral quadrant to avoid sciatic nerve injury.',
  },
  'femoral nerve': {
    summary:
      'Largest branch of the lumbar plexus (posterior divisions of L2-L4), supplying the anterior thigh extensors and medial leg skin.',
    attachments:
      'Emerges lateral to psoas major, descends in the groove between psoas and iliacus, and enters the femoral triangle beneath the inguinal ligament lateral to the femoral sheath and artery.',
    innervation:
      'Motor to iliacus, pectineus, sartorius, and quadriceps femoris; sensory to anterior/medial thigh and medial leg/foot via the saphenous nerve.',
    bloodSupply: 'Iliolumbar and lateral circumflex femoral arteries.',
    function: 'Extends the knee, assists hip flexion, and mediates the patellar (quadriceps) tendon reflex (L3-L4).',
    clinical:
      'Retroperitoneal psoas hematoma, pelvic surgery, or femoral catheterization injury causes weak knee extension (buckling on stairs), absent patellar reflex, and medial leg numbness.',
  },
  'obturator nerve': {
    summary:
      'Branch of the lumbar plexus (anterior divisions of L2-L4) innervating the medial adductor compartment of the thigh.',
    attachments:
      'Emerges medial to psoas major, runs along the lateral pelvic wall, exits through the obturator canal with the obturator vessels, and splits into anterior and posterior divisions around adductor brevis.',
    innervation:
      'Motor to obturator externus, adductor longus, adductor brevis, adductor part of adductor magnus, and gracilis; sensory to a small patch of medial distal thigh skin.',
    bloodSupply: 'Obturator artery.',
    function: 'Adducts the thigh and stabilizes the pelvis during stance and gait.',
    clinical:
      'Injury during pelvic surgery, pelvic ring fracture, or difficult labor weakens thigh adduction (causing outward leg swing) and causes medial thigh sensory loss.',
  },
  'tibial nerve': {
    summary:
      'Larger medial terminal division of the sciatic nerve (L4-S3) supplying the posterior leg compartment and the sole of the foot.',
    attachments:
      'Descends vertically through the popliteal fossa, runs deep to soleus on tibialis posterior alongside the posterior tibial vessels, and curves behind the medial malleolus through the tarsal tunnel to divide into medial and lateral plantar nerves.',
    innervation:
      'Motor to gastrocnemius, soleus, plantaris, popliteus, tibialis posterior, flexor digitorum longus, flexor hallucis longus, and intrinsic plantar foot muscles; sensory to the sole and posterolateral calf (via sural nerve).',
    bloodSupply: 'Popliteal and posterior tibial arteries.',
    function: 'Powers ankle plantarflexion, foot inversion, toe flexion, and the Achilles tendon reflex (S1).',
    clinical:
      'Popliteal injury abolishes plantarflexion and causes a calcaneovalgus (dorsiflexed, everted) foot deformity. Compression beneath the flexor retinaculum causes tarsal tunnel syndrome (burning plantar pain, positive Tinel sign behind the medial malleolus).',
  },
  'common fibular nerve': {
    summary:
      'Lateral terminal division of the sciatic nerve (L4-S2) wrapping around the fibular neck to supply the anterior and lateral leg compartments.',
    attachments:
      'Follows the medial border of biceps femoris tendon across the lateral popliteal fossa, winds superficially around the neck of the fibula deep to fibularis longus, and bifurcates into deep and superficial fibular nerves.',
    innervation: 'Supplies the short head of biceps femoris proximally, then divides into deep fibular (dorsiflexors) and superficial fibular (evertors) branches plus lateral sural cutaneous sensation.',
    bloodSupply: 'Superior lateral genicular and anterior tibial recurrent arteries.',
    function: 'Controls ankle dorsiflexion, toe extension, and foot eversion during the swing phase of gait.',
    clinical:
      'The most frequently injured lower-limb nerve (fibular neck fracture, tight cast, habitual leg crossing), producing foot drop, loss of eversion, a high-stepping (steppage) gait, and dorsal foot numbness.',
  },
  'deep fibular nerve': {
    summary:
      'Branch of the common fibular nerve (L4-S1) innervating the anterior dorsiflexor compartment of the leg and the first dorsal web space.',
    attachments:
      'Pierces the anterior intermuscular septum and extensor digitorum longus, descends on the interosseous membrane with the anterior tibial artery, and crosses the ankle beneath the extensor retinaculum onto the dorsum of the foot.',
    innervation:
      'Motor to tibialis anterior, extensor hallucis longus, extensor digitorum longus, fibularis tertius, and extensor digitorum brevis; sensory exclusively to the dorsal web space between the 1st and 2nd toes.',
    bloodSupply: 'Anterior tibial artery.',
    function: 'Dorsiflexes the ankle and extends the toes to clear the foot during swing phase.',
    clinical:
      'Compressed in anterior compartment syndrome after tibial shaft fracture or beneath the extensor retinaculum (anterior tarsal tunnel syndrome), presenting with weak dorsiflexion and numbness isolated to the first dorsal web space.',
  },
  'superficial fibular nerve': {
    summary:
      'Branch of the common fibular nerve (L5-S2) innervating the lateral evertor compartment of the leg and most of the dorsum of the foot.',
    attachments:
      'Descends between fibularis longus and brevis in the lateral compartment, pierces the crural fascia in the distal third of the lateral leg, and divides into medial and intermediate dorsal cutaneous branches.',
    innervation:
      'Motor to fibularis longus and fibularis brevis; sensory to the distal anterolateral leg and dorsum of the foot (excluding the first dorsal web space and lateral border).',
    bloodSupply: 'Fibular (peroneal) and anterior tibial arterial branches.',
    function: 'Everts the foot, assists weak plantarflexion, and stabilizes the lateral ankle against inversion sprains.',
    clinical:
      'Injury or entrapment where it pierces the lateral crural fascia causes weak foot eversion and paresthesias across the anterolateral leg and dorsum of the foot while preserving ankle dorsiflexion.',
  },
  'trigeminal nerve': {
    summary:
      'Fifth cranial nerve (CN V) providing general somatic sensation to the face, anterior scalp, and anterior two-thirds of the tongue, plus motor supply to the muscles of mastication.',
    attachments:
      'Emerges from the lateral pons, expands into the trigeminal (semilunar) ganglion in Meckel cave, and divides into ophthalmic (V1, superior orbital fissure), maxillary (V2, foramen rotundum), and mandibular (V3, foramen ovale) divisions.',
    innervation:
      'Sensory to face, cornea (afferent corneal reflex), sinuses, teeth, and anterior 2/3 tongue; branchial motor (V3 only) to masseter, temporalis, medial/lateral pterygoids, mylohyoid, anterior digastric, tensor tympani, and tensor veli palatini.',
    bloodSupply: 'Superior cerebellar, anterior inferior cerebellar, and internal carotid (meningohypophyseal) branches.',
    function: 'Mediates facial touch/pain/temperature, chewing mechanics, and the afferent limb of the blink reflex.',
    clinical:
      'Vascular compression at the pontine root entry zone causes trigeminal neuralgia (lancinating facial pain along V2/V3). Unilateral V3 motor lesion causes the jaw to deviate toward the weak side on opening (unopposed contralateral lateral pterygoid).',
  },
  'facial nerve': {
    summary:
      'Seventh cranial nerve (CN VII) driving facial expression, anterior tongue taste, and lacrimal/submandibular/sublingual gland secretion.',
    attachments:
      'Exits the cerebellopontine angle, enters the internal acoustic meatus, traverses the facial canal (giving off greater petrosal, stapedius, and chorda tympani branches), and exits the stylomastoid foramen to branch within the parotid gland.',
    innervation:
      'Branchial motor to facial expression muscles, stapedius, posterior digastric, and stylohyoid; parasympathetic to lacrimal, submandibular, and sublingual glands; taste from anterior 2/3 of tongue.',
    bloodSupply: 'Anterior inferior cerebellar, middle meningeal (petrosal), and stylomastoid arteries.',
    function: 'Controls facial movement, eye closure (efferent corneal reflex), acoustic damping (stapedius), tearing, salivation, and anterior taste.',
    clinical:
      'Lower motor neuron lesion (Bell palsy) paralyzes the entire ipsilateral face including the forehead; upper motor neuron (corticobulbar) stroke spares the forehead due to bilateral upper-face innervation.',
  },
  'glossopharyngeal nerve': {
    summary:
      'Ninth cranial nerve (CN IX) providing posterior tongue taste/sensation, carotid body/sinus afferents, parotid secretion, and stylopharyngeus motor supply.',
    attachments:
      'Exits the lateral medulla, leaves the skull through the jugular foramen, descends between the internal jugular vein and internal carotid artery, and curves around stylopharyngeus toward the posterior tongue.',
    innervation:
      'Sensory/taste to posterior 1/3 of tongue, oropharynx (afferent gag reflex), middle ear, and carotid body/sinus; parasympathetic to parotid gland (via tympanic nerve and otic ganglion); motor to stylopharyngeus.',
    bloodSupply: 'Ascending pharyngeal and posterior inferior cerebellar arterial branches.',
    function: 'Initiates the gag reflex, monitors blood pressure and arterial oxygen at the carotid sinus/body, stimulates parotid salivation, and elevates the pharynx during swallowing.',
    clinical:
      'Lesion abolishes the ipsilateral afferent gag reflex, impairs posterior tongue taste, and can cause paroxysmal throat/ear pain (glossopharyngeal neuralgia).',
  },
  'accessory nerve': {
    summary:
      'Eleventh cranial nerve (CN XI), a pure motor spinal accessory nerve innervating the sternocleidomastoid and trapezius muscles.',
    attachments:
      'Spinal rootlets (C1-C5) ascend through the foramen magnum, exit the skull via the jugular foramen, pierce or pass deep to sternocleidomastoid, and cross the posterior cervical triangle superficially to reach trapezius.',
    innervation: 'Motor to sternocleidomastoid and trapezius.',
    bloodSupply: 'Occipital and transverse cervical arterial branches.',
    function: 'Rotates the head to the opposite side (SCM), elevates and retracts the shoulder, and rotates the scapula upward for overhead reach (trapezius).',
    clinical:
      'Highly vulnerable to iatrogenic injury during posterior triangle lymph node biopsy or neck dissection, causing ipsilateral shoulder droop, weak shoulder shrug, and lateral scapular winging.',
  },
  'hypoglossal nerve': {
    summary:
      'Twelfth cranial nerve (CN XII), providing pure somatic motor innervation to all intrinsic and extrinsic tongue muscles except palatoglossus.',
    attachments:
      'Exits the anterior medulla between the pyramid and olive (preolivary sulcus), leaves the skull through the hypoglossal canal, loops inferior to the posterior digastric belly, and enters the tongue deep to mylohyoid.',
    innervation: 'Motor to genioglossus, hyoglossus, styloglossus, and all intrinsic tongue muscles (palatoglossus is supplied by CN X).',
    bloodSupply: 'Ascending pharyngeal, occipital, and lingual arterial branches.',
    function: 'Coordinates tongue protrusion, shape changes, articulation of speech, and bolus propulsion during swallowing.',
    clinical:
      'Lower motor neuron CN XII injury (e.g., carotid endarterectomy or medial medullary syndrome) causes ipsilateral tongue atrophy, fasciculations, and deviation of the protruded tongue toward the side of the lesion ("licks the lesion").',
  },
  'inguinal ligament': {
    summary:
      'Fibrous band formed by the rolled, thickened inferior border of the external oblique aponeurosis spanning the groin.',
    attachments:
      'Runs obliquely from the anterior superior iliac spine (ASIS) laterally to the pubic tubercle medially; its medial reflection forms the lacunar ligament and pectineal (Cooper) ligament.',
    function:
      'Forms the floor of the inguinal canal, the inferior boundary of Hesselbach triangle, and the superior border of the femoral triangle covering the iliopsoas, femoral nerve, and femoral vessels.',
    clinical:
      'Key clinical landmark separating inguinal hernias (protruding above and medial to the pubic tubercle) from femoral hernias (protruding below and lateral to the pubic tubercle through the femoral ring).',
  },
  'linea alba': {
    summary:
      'Vertical fibrous midline raphe formed by the interlacing aponeuroses of the right and left external oblique, internal oblique, and transversus abdominis muscles.',
    attachments:
      'Extends from the xiphoid process superiorly to the pubic symphysis inferiorly, separating the right and left rectus abdominis sheaths and enclosing the umbilicus.',
    bloodSupply: 'Relatively avascular midline plane supplied sparsely by small perforating branches of the superior and inferior epigastric arteries.',
    function: 'Stabilizes the anterior abdominal wall, anchors the rectus sheaths, and resists lateral tension during trunk flexion.',
    clinical:
      'Because it is nearly avascular and devoid of major nerves, a midline laparotomy through the linea alba minimizes bleeding and denervation. Separation of the rectus muscles stretches the linea alba (diastasis recti), and midline defects cause epigastric or umbilical hernias.',
  },
  pyramidalis: {
    summary:
      'Small triangular muscle lying inside the inferior anterior rectus sheath directly anterior to the lower rectus abdominis.',
    attachments:
      'Origin: anterior body of the pubis and pubic symphysis. Insertion: inferior portion of the linea alba (absent unilaterally or bilaterally in ~20% of people).',
    innervation: 'Subcostal nerve (T12).',
    bloodSupply: 'Inferior epigastric artery.',
    function: 'Tenses the inferior linea alba.',
    clinical:
      'Surgeons use the apex of pyramidalis as a reliable midline landmark to locate the linea alba accurately during Pfannenstiel (low transverse) pelvic incisions.',
  },
  'greater omentum': {
    summary:
      'Large four-layered peritoneal apron rich in adipose tissue and lymphoid aggregates hanging from the stomach over the small intestine.',
    attachments:
      'Descends from the greater curvature of the stomach and proximal duodenum, folds back on itself, and fuses with the anterior surface of the transverse colon and transverse mesocolon.',
    bloodSupply: 'Right and left gastroepiploic (gastroomental) arteries coursing along the greater curvature between its anterior two layers.',
    function: 'Stores fat, insulates abdominal viscera, and migrates toward sites of intraperitoneal inflammation or perforation ("policeman of the abdomen") to wall off infection.',
    clinical:
      'Frequently involved by peritoneal carcinomatosis ("omental caking") in advanced ovarian or gastric cancer, and routinely harvested as a vascularized pedicle flap in reconstructive surgery.',
  },
  'lesser omentum': {
    summary:
      'Double-layered peritoneal sheet extending from the lesser curvature of the stomach and proximal duodenum to the visceral surface of the liver.',
    attachments:
      'Composed of the thin hepatogastric ligament medially and the thickened hepatoduodenal ligament at its free right margin, forming the anterior boundary of the epiploic foramen (of Winslow).',
    bloodSupply: 'Right and left gastric arteries along the lesser curvature; encloses the portal triad (portal vein, hepatic artery proper, common bile duct) within the hepatoduodenal ligament.',
    function: 'Suspends the stomach and proximal duodenum from the liver and conducts the hepatic vessels, bile duct, and gastric neurovascular bundles.',
    clinical:
      'In the Pringle maneuver during hepatic trauma, clamping the free edge of the lesser omentum (hepatoduodenal ligament) temporarily halts portal vein and hepatic artery inflow; persistent hemorrhage points to hepatic vein or IVC injury.',
  },
  mesocolon: {
    summary:
      'Double-layered peritoneal fold that suspends intraperitoneal segments of the colon (chiefly the transverse and sigmoid colon) from the posterior abdominal wall.',
    attachments:
      'The transverse mesocolon attaches posteriorly across the head and body of the pancreas and anterior duodenum, dividing the peritoneal cavity into supracolic and infracolic compartments.',
    bloodSupply: 'Middle colic artery (from SMA) and marginal artery of Drummond within the transverse mesocolon; sigmoid arteries (from IMA) within the sigmoid mesocolon.',
    function: 'Suspends mobile colonic segments while carrying their arteries, veins, lymphatics, and autonomic nerves.',
    clinical:
      'The root of the transverse mesocolon guides the spread of fluid and pancreatic inflammation between compartments, and serves as a surgical window for retrocolic gastrojejunostomy.',
  },
  'para-aortic lymph nodes': {
    summary:
      'Deep retroperitoneal lymph node chain flanking the abdominal aorta and inferior vena cava (also termed lateral aortic or lumbar nodes).',
    attachments:
      'Aligned along the anterior and lateral walls of the abdominal aorta from the aortic bifurcation (L4) up to the diaphragmatic hiatus (T12), draining into the lumbar trunks and cisterna chyli.',
    function: 'Filter lymph from the retroperitoneal organs (kidneys, adrenals), gonads (testes and ovaries), uterine fundus, and lower pelvic/iliac chains.',
    clinical:
      'Because the testes and ovaries originate in the lumbar retroperitoneum and retain their embryonic lymphatic drainage, testicular and ovarian cancers metastasize first to para-aortic nodes rather than inguinal nodes.',
  },
  'mesenteric lymph nodes': {
    summary:
      'Extensive group of 100 to 200 lymph nodes arranged in three tiers within the mesentery of the small intestine and mesocolon along the superior and inferior mesenteric vessels.',
    attachments:
      'Distributed from juxtaintestinal nodes near the bowel wall through intermediate arcade nodes to central superior and inferior mesenteric nodes at the aortic origins.',
    function: 'Drain lymph and lipid-rich chyle (chylomicrons) from the jejunum, ileum, and colon into the intestinal trunk and cisterna chyli.',
    clinical:
      'Enlarged mesenteric nodes cause mesenteric lymphadenitis (which can mimic acute appendicitis in children) and represent the primary nodal staging basin for colorectal and small-bowel carcinomas.',
  },
  'common iliac lymph nodes': {
    summary:
      'Paired retroperitoneal lymph node groups arranged around the common iliac arteries and veins along the pelvic brim.',
    attachments:
      'Receive efferent lymphatics from the external and internal iliac lymph nodes and drain superiorly into the para-aortic (lumbar) lymph nodes.',
    function: 'Serve as the major convergence station relaying pelvic and lower-extremity lymph toward the para-aortic chain.',
    clinical:
      'Metastatic involvement of common iliac nodes represents advanced regional nodal spread in cervical, endometrial, bladder, and prostate cancers.',
  },
  'external iliac lymph nodes': {
    summary:
      'Paired pelvic lymph node chains situated along the external iliac artery and vein just superior to the inguinal ligament along the pelvic brim.',
    attachments:
      'Receive lymph from the deep inguinal nodes, superior bladder, anterior abdominal wall below the umbilicus, and parts of the cervix and prostate; drain upward to common iliac nodes.',
    function: 'Relay lymph from the deep lower limb, anterior pelvic viscera, and lower abdominal wall toward the common iliac chain.',
    clinical:
      'Primary pelvic nodal drainage basin sampled during staging lymphadenectomy for prostate, bladder, and cervical carcinomas.',
  },
  'inguinal lymph nodes': {
    summary:
      'Superficial and deep lymph node groups in the femoral triangle just inferior to the inguinal ligament.',
    attachments:
      'Superficial nodes form a T-shaped group below the inguinal ligament and along the great saphenous vein; deep nodes (including Cloquet node in the femoral canal) lie medial to the femoral vein.',
    function: 'Drain the lower limb, gluteal region, anterior abdominal wall below the umbilicus, perineum, external genitalia (scrotum, vulva, distal vagina), and anal canal below the pectinate line.',
    clinical:
      'Superficial inguinal lymphadenopathy signals lower-extremity infection, sexually transmitted infections, or metastasis from squamous cell carcinoma of the distal anal canal, vulva, penis, or scrotum (unlike testicular cancer, which bypasses to para-aortic nodes).',
  },
};

const ALIASES: Record<string, string> = {
  'arch of aorta': 'aortic arch',
  'descending aorta': 'descending thoracic aorta',
  'thoracic aorta': 'descending thoracic aorta',
  'left cardiac atrium': 'left atrium',
  'right cardiac atrium': 'right atrium',
  'left cardiac ventricle': 'left ventricle',
  'right cardiac ventricle': 'right ventricle',
  'anterior interventricular branch of left coronary artery': 'left anterior descending artery',
  'anterior interventricular artery': 'left anterior descending artery',
  lad: 'left anterior descending artery',
  'circumflex branch of left coronary artery': 'left circumflex artery',
  'circumflex artery': 'left circumflex artery',
  lcx: 'left circumflex artery',
  'bicuspid valve': 'mitral valve',
  'left atrioventricular valve': 'mitral valve',
  'right atrioventricular valve': 'tricuspid valve',
  'pulmonic valve': 'pulmonary valve',
  lung: 'lungs',
  'main bronchus proper': 'main bronchus',
  'primary bronchus': 'main bronchus',
  'manubrium of sternum': 'manubrium',
  'cervical vertebra 1': 'atlas',
  'first cervical vertebra': 'atlas',
  c1: 'atlas',
  'cervical vertebra 2': 'axis',
  'second cervical vertebra': 'axis',
  c2: 'axis',
  'sacrum and coccyx': 'sacrum',
  'intervertebral disk': 'intervertebral disc',
  'flexor retinaculum of wrist': 'flexor retinaculum',
  'transverse carpal ligament': 'flexor retinaculum',
  'os coxae': 'hip bone',
  'innominate bone': 'hip bone',
  'pelvic bone': 'hip bone',
  'peroneus longus': 'fibularis longus',
  'peroneus brevis': 'fibularis brevis',
  'anterior cruciate ligament of knee': 'anterior cruciate ligament',
  acl: 'anterior cruciate ligament',
  'posterior cruciate ligament of knee': 'posterior cruciate ligament',
  pcl: 'posterior cruciate ligament',
  'tibial collateral ligament': 'medial collateral ligament',
  mcl: 'medial collateral ligament',
  'fibular collateral ligament': 'lateral collateral ligament',
  lcl: 'lateral collateral ligament',
  'medial meniscus': 'meniscus',
  'lateral meniscus': 'meniscus',
  'suprarenal gland': 'adrenal gland',
  'vas deferens': 'ductus deferens',
  'external abdominal oblique': 'external oblique',
  'celiac artery': 'celiac trunk',
  'hepatic portal vein': 'portal vein',
  'posterior crico-arytenoid': 'posterior cricoarytenoid',
  'posterior cricoarytenoid muscle': 'posterior cricoarytenoid',
  'cricothyroid muscle': 'cricothyroid',
  'hyoid': 'hyoid bone',
  thyroid: 'thyroid gland',
  'cricothyroid membrane': 'median cricothyroid ligament',
  'cricothyroid ligament': 'median cricothyroid ligament',
  ijv: 'internal jugular vein',
  'pulmonary hilum': 'hilum of lung',
  'lung hilum': 'hilum of lung',
  hilum: 'hilum of lung',
  'lingula of lung': 'lingula',
  'lingula of left lung': 'lingula',
  'lingula of the left upper lobe': 'lingula',
  'mesencephalon': 'midbrain',
  'midbrain tegmentum': 'midbrain',
  'cerebellar hemisphere': 'cerebellum',
  'lateral hemisphere of cerebellum': 'cerebellum',
  'paravermis of cerebellum': 'cerebellum',
  'cerebellar vermis': 'cerebellum',
  aca: 'anterior cerebral artery',
  mca: 'middle cerebral artery',
  pca: 'posterior cerebral artery',
  acom: 'anterior communicating artery',
  pcom: 'posterior communicating artery',
  ethmoid: 'ethmoid bone',
  'internal abdominal oblique': 'internal oblique',
  'transverse abdominis': 'transversus abdominis',
  'transversus abdominalis': 'transversus abdominis',
  'serratus posterior superior': 'serratus posterior',
  'serratus posterior inferior': 'serratus posterior',
  'iliocostalis cervicis': 'iliocostalis',
  'iliocostalis thoracis': 'iliocostalis',
  'iliocostalis lumborum': 'iliocostalis',
  'longissimus capitis': 'longissimus',
  'longissimus cervicis': 'longissimus',
  'longissimus thoracis': 'longissimus',
  pubococcygeus: 'levator ani',
  puborectalis: 'levator ani',
  iliococcygeus: 'levator ani',
  'tendinous arch of levator ani': 'levator ani',
  ischiococcygeus: 'coccygeus',
  'brachiocephalic artery': 'brachiocephalic trunk',
  'innominate artery': 'brachiocephalic trunk',
  'innominate vein': 'brachiocephalic vein',
  'common hepatic artery': 'hepatic artery',
  'hepatic artery proper': 'hepatic artery',
  'superior mesenteric vein': 'mesenteric vein',
  'inferior mesenteric vein': 'mesenteric vein',
  smv: 'mesenteric vein',
  imv: 'mesenteric vein',
  'metacarpal bone': 'metacarpal',
  'metatarsal bone': 'metatarsal',
  'carpal bone': 'carpal',
  'tarsal bone': 'tarsal',
  'cuboid bone': 'cuboid',
  'navicular bone': 'navicular',
  'navicular bone of foot': 'navicular',
  'cuneiform bone': 'cuneiform',
  'medial cuneiform': 'cuneiform',
  'intermediate cuneiform': 'cuneiform',
  'lateral cuneiform': 'cuneiform',
  'medial cuneiform bone': 'cuneiform',
  'intermediate cuneiform bone': 'cuneiform',
  'lateral cuneiform bone': 'cuneiform',
  'patellar tendon': 'patellar ligament',
  'achilles tendon': 'calcaneal tendon',
  achilles: 'calcaneal tendon',
  'tendo calcaneus': 'calcaneal tendon',
  'iliotibial band': 'iliotibial tract',
  'it band': 'iliotibial tract',
  'intercostal nerves': 'intercostal nerve',
  'ganglia of sympathetic trunk': 'sympathetic trunk',
  'sympathetic nerves': 'sympathetic trunk',
  'inferior tracheobronchial lymph nodes': 'mediastinal lymph nodes',
  'superior tracheobronchial lymph nodes': 'mediastinal lymph nodes',
  'paratracheal thoracic lymph nodes': 'mediastinal lymph nodes',
  'pretracheal lymph nodes': 'mediastinal lymph nodes',
  'lateral pericardial lymph nodes': 'mediastinal lymph nodes',
  'prepericardial lymph nodes': 'mediastinal lymph nodes',
  pericardium: 'fibrous pericardium',
  'pericardial sac': 'fibrous pericardium',
  'lymph node of ligamentum arteriosum': 'mediastinal lymph nodes',
  'trigeminal nerve (v)': 'trigeminal nerve',
  'facial nerve (vii)': 'facial nerve',
  'glossopharyngeal nerve (ix)': 'glossopharyngeal nerve',
  'accessory nerve (xi)': 'accessory nerve',
  'hypoglossal nerve (xii)': 'hypoglossal nerve',
  'common peroneal nerve': 'common fibular nerve',
  'deep peroneal nerve': 'deep fibular nerve',
  'superficial peroneal nerve': 'superficial fibular nerve',
  'abdominal para-aortic lymph nodes': 'para-aortic lymph nodes',
  'aortic lymph nodes': 'para-aortic lymph nodes',
  'lumbar lymph nodes': 'para-aortic lymph nodes',
  'transverse mesocolon': 'mesocolon',
  'sigmoid mesocolon': 'mesocolon',
  'superficial inguinal lymph nodes': 'inguinal lymph nodes',
  'deep inguinal lymph nodes': 'inguinal lymph nodes',
  'poupart ligament': 'inguinal ligament',
  'hepatoduodenal ligament': 'lesser omentum',
};

const ORDINAL_RIB =
  /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|true|false|floating|\d+(?:st|nd|rd|th)?)\s+)?rib(?:\s+\d+)?$/;
const ORDINAL_METACARPAL =
  /^(?:(?:first|second|third|fourth|fifth|\d+(?:st|nd|rd|th)?)\s+)?metacarpal(?:\s+bone)?(?:\s+\d+)?$/;
const ORDINAL_METATARSAL =
  /^(?:(?:first|second|third|fourth|fifth|\d+(?:st|nd|rd|th)?)\s+)?metatarsal(?:\s+bone)?(?:\s+\d+)?$/;

const ORDINAL_VERTEBRA =
  /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(?:st|nd|rd|th)?)\s+)?(cervical|thoracic|lumbar)\s+vertebra(?:\s+\d+)?$/;

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s*\((?:left|right)\)\s*$/g, '')
    .replace(/^(?:left|right)\s+/g, '')
    .replace(/\s+[a-z]$/g, '')
    .replace(/\s+extraocular\s+muscle$/g, '')
    .replace(/\s+muscle$/g, '')
    .replace(/crico-arytenoid/g, 'cricoarytenoid')
    .replace(/\bintervertebral\s+disk\b/g, 'intervertebral disc')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripSubpart(key: string, dropSide: boolean): string {
  const side = dropSide ? '(?:(?:left|right)\\s+)?' : '';
  const leadPart = new RegExp(
    `^(?:long|short|medial|lateral|humeral|ulnar|sternocostal|clavicular|abdominal|oblique|straight|ascending|transverse|descending|anterior|posterior|superior|inferior|superficial|deep|basilar|pyramidal|upper|middle|lower|left\\s+anterior|right\\s+anterior|septal)\\s+(?:head|part|lobe|belly|division|portion|leaflet|cusp)\\s+of\\s+${side}`,
  );
  const leadZone = new RegExp(`^(?:zone|trunk|wall|cavity|body|tendon|leaflet|cusp)\\s+of\\s+${side}`);
  let out = key
    .replace(leadPart, '')
    .replace(leadZone, '')
    .replace(/\s+(?:long|short|medial|lateral)(?:\s+head)?$/g, '');
  if (dropSide) {
    out = out.replace(/\s+of\s+(?:left|right)\s+/g, ' of ').replace(/^(?:left|right)\s+/, '');
  }
  return out.trim();
}

function lookupDirect(key: string): MedicalCard | undefined {
  return CARDS[key] ?? CARDS[ALIASES[key] ?? ''];
}

export function medicalCard(name: string): MedicalCard | undefined {
  const raw = name.toLowerCase().trim();
  const direct = lookupDirect(raw);
  if (direct) return direct;

  // Try preserving left/right on subpart names first (e.g. "wall of right atrium", "trunk of right coronary artery")
  const rawCleaned = raw
    .replace(/\s*\((?:left|right)\)\s*$/g, '')
    .replace(/\s+[a-z]$/g, '')
    .replace(/\s+extraocular\s+muscle$/g, '')
    .replace(/\s+muscle$/g, '')
    .replace(/crico-arytenoid/g, 'cricoarytenoid')
    .replace(/\bintervertebral\s+disk\b/g, 'intervertebral disc')
    .replace(/\s+/g, ' ')
    .trim();

  const fromRawCleaned = lookupDirect(rawCleaned);
  if (fromRawCleaned) return fromRawCleaned;

  const keepSide = stripSubpart(rawCleaned, false);
  if (keepSide !== rawCleaned) {
    const fromKeepSide = lookupDirect(keepSide);
    if (fromKeepSide) return fromKeepSide;
  }

  const norm = normalize(raw);
  const fromNorm = lookupDirect(norm);
  if (fromNorm) return fromNorm;

  if (norm.startsWith('intervertebral disc of ')) return CARDS['intervertebral disc'];
  if (norm.startsWith('flexor retinaculum of ')) return CARDS['flexor retinaculum'];

  const vert = norm.match(ORDINAL_VERTEBRA);
  if (vert) {
    if (norm === 'cervical vertebra 1' || norm === 'first cervical vertebra') return CARDS.atlas;
    if (norm === 'cervical vertebra 2' || norm === 'second cervical vertebra') return CARDS.axis;
    return CARDS[`${vert[1]} vertebra`];
  }

  const stripped = stripSubpart(norm, true);
  if (stripped !== norm) {
    const fromStripped = lookupDirect(stripped);
    if (fromStripped) return fromStripped;
    const strippedVert = stripped.match(ORDINAL_VERTEBRA);
    if (strippedVert) return CARDS[`${strippedVert[1]} vertebra`];
  }

  if (norm === 'superior pulmonary vein' || norm === 'inferior pulmonary vein') {
    return CARDS['pulmonary vein'];
  }
  if (norm.endsWith('costal cartilage')) return CARDS['costal cartilage'];
  if (norm.includes('lingula') && norm.includes('bronchopulmonary segment')) return CARDS['lingula'];
  if (norm.endsWith('bronchopulmonary segment')) return CARDS['bronchopulmonary segment'];
  if (/^hilum(?:\s+(?:upper|middle|lower))?$/.test(norm)) return CARDS['hilum of lung'];
  if (ORDINAL_RIB.test(norm)) return CARDS.rib;
  if (ORDINAL_METACARPAL.test(norm)) return CARDS.metacarpal;
  if (ORDINAL_METATARSAL.test(norm)) return CARDS.metatarsal;
  if (/\bphalanx\b/.test(norm)) return CARDS.phalanx;
  if (norm.startsWith('interosseous membrane')) return CARDS['interosseous membrane'];

  return undefined;
}

export const MEDICAL_CARD_COUNT = Object.keys(CARDS).length;
