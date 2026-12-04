// Consignes d'exécution par défaut des exercices fournis (rédaction maison, modifiables dans l'appli).
// Ce sont des repères généraux, pas un avis médical ni un programme personnalisé.
export const DEFAULT_CUES = {
  'Barbell_Bench_Press_-_Medium_Grip': "Omoplates serrées et basses, pieds bien ancrés au sol.\nDescente contrôlée (2 s) jusqu'au bas des pectoraux, coudes à environ 45° du buste.\nPousser sans décoller les fesses du banc.",
  Incline_Dumbbell_Press: "Banc à 30° environ, omoplates serrées.\nDescendre les haltères sur les côtés du haut des pectoraux, contrôlé.\nRemonter en rapprochant les haltères sans les cogner.",
  Dumbbell_Bench_Press: "Omoplates serrées, poignets alignés au-dessus des coudes.\nDescente lente, bonne amplitude en bas.\nPousser en serrant les pectoraux en haut.",
  Cable_Crossover: "Buste légèrement penché, coudes à peine fléchis et fixes.\nRamener les mains en arc de cercle, contracter 1 s en fin de mouvement.\nRetour lent, sans laisser les épaules partir vers l'avant.",
  Standing_Military_Press: "Gainage serré, fessiers contractés, pas de cambrure.\nBarre qui part du haut des pectoraux et monte au-dessus de la tête.\nPasser la tête sous la barre en haut.",
  Dumbbell_Shoulder_Press: "Dos plaqué au dossier, abdos serrés.\nDescendre les haltères à hauteur d'oreilles, contrôlé.\nPousser sans verrouiller brutalement les coudes.",
  Side_Lateral_Raise: "Coudes légèrement fléchis, buste fixe, pas d'élan.\nMonter jusqu'à hauteur d'épaules, le coude mène le mouvement.\nDescente lente (2 à 3 s).",
  Triceps_Pushdown: "Coudes collés au corps et immobiles.\nPousser jusqu'à l'extension complète, contracter 1 s.\nRemonter lentement sans que les coudes avancent.",
  'Dips_-_Triceps_Version': "Buste droit pour cibler les triceps, épaules basses.\nDescendre jusqu'à environ 90° aux coudes, sans douleur à l'épaule.\nRemonter en poussant fort, sans balancer.",
  Pullups: "Coudes dans les poches : tirer les coudes vers les hanches.\nPartir bras tendus, épaules engagées, menton au-dessus de la barre.\nDescente contrôlée, pas d'élan des jambes.",
  'Wide-Grip_Lat_Pulldown': "Poitrine sortie, léger recul du buste.\nTirer la barre vers le haut des pectoraux, coudes vers le bas.\nRemonter lentement jusqu'à l'étirement des dorsaux.",
  Bent_Over_Barbell_Row: "Dos plat, buste penché à environ 45°, genoux fléchis.\nTirer la barre vers le nombril, serrer les omoplates en haut.\nDescente contrôlée, sans arrondir le dos.",
  Seated_Cable_Rows: "Dos droit, poitrine sortie, pas de balancier du buste.\nTirer vers le nombril, coudes près du corps, omoplates serrées.\nRetour lent jusqu'à l'étirement.",
  // v2.5 : Face_Pull est devenu « Pull-over poulie haute » (choix de Johan), même identifiant.
  Face_Pull: "Debout face à la poulie haute, corde en main, buste penché vers l'avant, dos plat.\nBras presque tendus, coudes fixes : ramène la corde vers les cuisses.\nSerre les dorsaux 1 s en bas, puis remonte lentement.",
  Barbell_Curl: "Coudes fixes le long du corps, pas d'élan du dos.\nMonter en serrant les biceps, 1 s de contraction en haut.\nDescente lente jusqu'à l'extension.",
  Hammer_Curls: "Prise neutre (pouces vers le haut), coudes fixes.\nMonter sans tourner le poignet.\nDescente contrôlée.",
  Barbell_Squat: "Pieds largeur d'épaules, gainage serré avant de descendre.\nGenoux dans l'axe des pieds, dos neutre.\nDescendre au moins cuisses parallèles si la mobilité le permet, remonter en poussant le sol.",
  Barbell_Deadlift: "Barre contre les tibias, dos plat, épaules au-dessus de la barre.\nPousser le sol avec les jambes, la barre frôle le corps.\nVerrouiller hanches et genoux en haut, sans se pencher en arrière.",
  Romanian_Deadlift: "Genoux légèrement fléchis et fixes, dos plat.\nReculer les hanches, la barre descend le long des cuisses.\nS'arrêter à l'étirement des ischios, remonter en poussant les hanches.",
  Leg_Press: "Bas du dos collé au dossier tout du long.\nPieds largeur d'épaules, genoux dans l'axe des pieds.\nDescente contrôlée, ne pas verrouiller les genoux en haut.",
  Lying_Leg_Curls: "Hanches plaquées sur le banc.\nRamener les talons vers les fesses, contracter 1 s.\nDescente lente.",
  Leg_Extensions: "Dos calé, genoux alignés avec l'axe de la machine.\nTendre les jambes et contracter les quadriceps 1 s en haut.\nRedescendre lentement.",
  Standing_Calf_Raises: "Amplitude complète : talons bien bas, puis sur la pointe.\nPause 1 s en haut, pas de rebond en bas.\nGenoux tendus sans être verrouillés.",
  Seated_Calf_Raise: "Amplitude complète, pause en haut et en bas.\nMouvement lent, sans rebond.",
};

// v2.4 : consignes du coach (reformulées), source assets/exercices-videos-conseils.xlsx.
// Elles remplacent les consignes par défaut ci-dessus ; une consigne modifiée dans l'appli reste prioritaire.
Object.assign(DEFAULT_CUES, {
  Dumbbell_Bench_Press: "Mouvement toujours contrôlé, sans toucher les haltères en haut.\nÉchauffe-toi avec une série avant, surtout en séries courtes et lourdes.\nÀ l'échec, garde un mouvement propre et arrête-toi quand ça ne passe plus.",
  Cable_Crossover: "Règle la hauteur de poulie selon ton confort, quitte à la descendre un peu.\nPlace-toi bien au milieu, un pied devant l'autre pour la stabilité.\nMouvement contrôlé, avec contraction à chaque répétition.",
  Side_Lateral_Raise: "Ne monte pas plus haut que les épaules pour ne pas engager les trapèzes.\nContrôle la descente.\nGarde le dos immobile : dès que le mouvement se dégrade, repose les haltères.",
  Pullups: "Place-toi au milieu de la barre, step sous les pieds si trop petit.\nPrise large en pronation, serrée en supination ou marteau selon ton épaule.\nContrôle la descente.\nLeste (5 à 10 kg entre les pieds ou ceinture) quand tu dépasses 10-12 reps.",
  "Wide-Grip_Lat_Pulldown": "Avance bien sur le siège, dos légèrement penché, puis reste statique.\nLa demi-amplitude part du bas, suivie de l'amplitude complète sans repos.\nDernière série : une rép avec 3 secondes dans chaque phase, puis échec.\nÀ l'échec, reste propre et arrête-toi avant de te balancer.",
  Seated_Cable_Rows: "Penche-toi légèrement en avant, puis ne bouge plus, sans balancer le dos.\nRamène la poignée le plus bas possible vers le nombril.\nDernière série : une rép avec 3 secondes en relâchant et 3 en tirant, puis échec.",
  Barbell_Curl: "Barre EZ ou droite selon le confort de tes poignets.\nContraction en haut, descente contrôlée.\nDernière série : une rép avec 3 secondes à la montée, comme si la barre était très lourde.\nArrête-toi quand tu commences à balancer avec le dos.",
  Hammer_Curls: "Prépare les haltères au pied du banc pour enchaîner sans pause.\nPossible aux deux bras ou en unilatéral.\nSi tu sens les deltoïdes antérieurs, fais-le en unilatéral avec les bras sur les côtés.",
  Leg_Press: "Pieds au milieu, ni trop bas (bas du dos) ni trop haut (ischios, fessiers).\nBas du dos bien collé dans l'angle du siège.\nDescends tout doucement, avec un maximum de contrôle.\nNe verrouille pas les jambes en haut : reste semi-tendu.",
  Lying_Leg_Curls: "Demi-reps partant du haut, puis amplitude complète enchaînée sans repos.\nContrôle la descente et marque la contraction en haut.\nDernière série : une rép avec 3 secondes dans chaque phase, puis échec.",
  Leg_Extensions: "Règle bien la machine et garde le bas du dos collé dans l'angle du dossier.\nContracte fort en haut, puis contrôle la descente sans que les poids se touchent.\nMains sur les quadriceps pour mieux sentir le muscle.\nHaut du corps immobile, seules les jambes bougent.",
  Machine_Crunch: "Installe-toi bien et colle le dos sans le bouger.\nContraction à chaque rép, phase excentrique contrôlée.\nAbaisse le siège au maximum pour augmenter l'amplitude.",
  Seated_Leg_Curl: "Règle bien la machine, jambes tendues au maximum au départ.\nBas du dos bien collé dans l'angle du dossier.\nContrôle la phase de relâchement, puis contraction en bas à chaque rép.\nMains sur les ischios pour mieux sentir le muscle.",
  custom_mwc3pgerg6alc: "Contracte fort les triceps en bas à chaque répétition.\nContrôle les deux phases, mouvement propre.\nAdopte la position qui te met le plus à l'aise.\nAstuce : deux cordes de même longueur donnent plus d'amplitude.",
  Butterfly: "Règle l'amplitude avec les repères au-dessus de la tête : parallèle à l'épaule si peu mobile.\nMouvement contrôlé dans les deux phases.\nLâche les poignées une à la fois, jamais les deux ensemble.\nDernière série : une rép avec 3 secondes en phase excentrique, puis échec.",
  Reverse_Machine_Flyes: "Règle le siège et mets les poignées en position la plus reculée pour toute l'amplitude.\nPoitrine collée, ventre décollé pour bien respirer.\nContracte à chaque rép et relâche doucement.\nDernière série : 1 rép avec 3 secondes à la montée et 3 à la descente, puis échec.",
  Barbell_Shrug: "Prise un peu plus large que les épaules, décroche la barre puis lance le mouvement.\nMarque la contraction en haut, puis relâche complètement en bas.\nSangles et ceinture possibles si besoin.",
  Preacher_Curl: "Ne tends pas complètement les bras en bas : risque de déchirure.\nPieds bien ancrés, siège réglé pour être bien assis.\nContraction en haut, mouvement sans élan.",
  Hyperextensions_Back_Extensions: "Enchaîne après la H machine.\nEnroule légèrement la tête et le dos pour limiter l'aide des ischios.\nLeste d'un disque (5 à 20 kg) quand tu peux dépasser 12 reps.",
  "Barbell_Incline_Bench_Press_-_Medium_Grip": "Choisis une prise qui ne gêne pas : serrée, moyenne ou large.\nDécroche la barre en contrôle et privilégie la propreté plutôt que la charge.\nDernière série : une rép avec 3 secondes en descente et 3 secondes en montée, puis échec.",
});
