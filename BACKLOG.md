# Backlog AppMuscu

Une ligne par sujet. Ajoute en haut de la bonne section, avec la date si tu veux.
Quand c'est fait, déplace la ligne dans « Fait » avec la version.

## 🐞 Bugs
- [ ] (15/11, en observation) Données effacées après quelques jours. Icône réinstallée depuis Safari normal le 15/11 et synchro GitHub active : vérifier dans quelques jours. Si ça recommence : « Restaurer depuis GitHub » et le signaler.

## 🚀 Prochaine version (cadrée avec Johan le 28/11, v2.4.0 en partie codée en local)
Sources : carnet de bugs GitHub (`appmuscu-data`, 5 demandes ouvertes) et vidéos d'Essan NFC (synthèse privée dans `bank/conseils-videos-essan.md`, transcripts dans `bank/transcripts/`). L'appli reste en français. Conseils reformulés, jamais copiés.

### Carnet de bugs
- [ ] Mode vidéo / picture-in-picture : abandonné, ne rien faire.

### Unilatéral (25/11)
- [ ] Choisir le mode pour chaque séance (ex. élévations latérales tantôt à la machine, tantôt un bras). Recommandé : un bouton bilatéral / unilatéral dans la séance, mémorisé par exercice. Écarté : dupliquer chaque exercice (historique et courbes coupés en deux). À valider par Johan.

### Conseils pendant la séance
- [ ] **Prochaine idée forte** (Johan, 29/12 : « plus tard, mais vraiment une bonne idée ») : guide de tempo par exercice, visuel et sonore (ex. 3 s descente / 1 s / 2 s montée). À cadrer avant de coder, avec la ligne suivante.
- [ ] Tempo par exercice (28/11), d'après les vidéos : descente contrôlée, pic de contraction en haut, pas de verrouillage, etc. Pas de tempo chiffré chez le coach sauf la rép lente 3 s / 3 s. Affichage : dans la consigne de l'exercice (emplacement à valider).

### Vidéos 3D d'exercices
- [ ] Vidéos et conseils, suite (28/11) : Johan filme les exercices restants (les 3 correspondances supposées, triceps corde, triceps barre et rear delt, ont été confirmées le 28/11). Les consignes longues (4 lignes) sont coupées dans la fiche exercice : à revoir. À tester sur l'iPhone : lecture, plein écran et hors ligne (mode avion).
- [ ] Maintien 1 à 2 s en haut : pas trouvé dans les sous-titres (seule la rép lente 3 s / 3 s est chiffrée). Johan indique les exercices concernés, ajout dans leurs consignes.
- [ ] Préparation (ffmpeg) : Johan nomme chaque fichier avec le segment à garder, ex. `butterfly 9-13.mp4` = de 9 s à 13 s. Recadrage portrait 3:4, 540 × 720, H.264, sans son, `faststart`. Test du 28/11 : 4 s = 116 Ko (`bank/videos-test/`).
- [ ] Droits : vidéos d'une appli tierce (« YOU CAN » visible en fin de vidéo). Accord écrit nécessaire, en précisant que l'appli est publique. Ne jamais garder logo ni écrans de l'appli d'origine.

### Écarté le 28/11
- Programmes complets des livres, cycle 4 jours / 1 repos, bouton « Voir la vidéo », traduction de l'appli.

## 🎨 Design (proposer des pistes en maquette avant de coder)
- [ ] Boutons secondaires plus jolis : Retour, « Supprimer cet exercice », Progrès, « Supprimer l'historique de cet exercice », etc.
- [ ] Nouveaux styles de records et nouveaux KPI (au-delà de « kilos soulevés » et « record »).
- [ ] Remplacer « X semaines d'affilée » par quelque chose de plus motivant.

## 🧱 Plus lourds (à cadrer avec Johan avant de coder)
- [ ] Photos de mes exercices (Johan les prépare dans `bank/exo/`), GIF plus tard.

## 🔧 Technique (relevé en revue, à traiter si gênant sur l'iPhone)
- [ ] (15/11, veille Claude) À la prochaine session AppMuscu : tester `GoogleChrome/modern-web-guidance` (skills des équipes Chrome/Firefox/MDN sur les API web modernes). D'abord revue du dépôt (`git clone --depth 1 https://github.com/GoogleChrome/modern-web-guidance "$TEMP/review-modern-web-guidance"`, Git Bash), puis scan sans installation : `npx modern-web-guidance@latest legacy-scan .` depuis ce dossier. Doc : https://developer.chrome.com/docs/modern-web-guidance
- [ ] Cibles tactiles de moins de 44 px sur certains boutons.
- [ ] Filtres animés coûteux (flash, flamme, drop-shadow, néons).
- [ ] Animation `neonflick` qui écrase `neonpulse` (décalage d'environ 2,5 s par cycle).
- [ ] Modale qui ne s'adapte pas au clavier (hauteur en `vh`).
- [ ] Recalcul complet des stats à chaque affichage (négligeable pour l'instant).

## ✅ Fait
- v2.6.0 (29/12) : synchro qui n'écrase plus une sauvegarde différente, sauvegarde GitHub compressée, alerte d'expiration du jeton, poids vide refusé, 11,25 affiché juste, suggestions sur les 21 derniers jours, records trop faciles retirés, séance conseillée selon le repos des muscles, plateaux, bilan du mois, boutons de 44 px, accueil simplifié, petite et grande fête de record, comparaison de poids du récap qui change à chaque séance (fini le tyrannosaure). Récup : droite à 70 % par défaut, réglable, alerte au-dessus de la cible, bouton « Passer en séance normale ».
- v2.5.0 (04/12, local, ni commit ni mise en ligne) : rééducation du biceps droit. Séances « Push récup » et « Pull récup » créées une fois (drapeau `recup-v25`), 3 nouveaux exercices unilatéraux ; côté droit : cible du jour = charge gauche × % du bloc (B1 7–20 déc, B2 21 déc–3 janv, B3 4–17 janv), RIR et tempo 3 s / 1 s / 2 s, bouton « Appliquer ». Récap des séances récup : ressenti du bras droit (5 notes de 0 à 10 + note), « Bilan kiné » copiable dans Progrès › Calendrier. Séance passée modifiable (✎ sur le récap : poids, reps, supprimer une série ; records recalculés) et « Diviser les charges par 2 » avant une date dans la fiche de progrès d'un exercice. Ligne de respiration ajoutée aux consignes (poussée, tirage, jambes, abdos) si la consigne n'en parle pas.
- v2.4.1 (28/11, local) : sélecteur « Schéma » retiré de l'éditeur de séance (Johan ne l'aime pas ; les schémas déjà choisis sont ignorés). Son muet signalé par Johan : cause non confirmée. Le son est maintenant réactivé à chaque appui sur l'écran, le contexte audio est recréé s'il reste bloqué (« interrupted » ou « closed » sur iOS) et Réglages affiche l'état du son. À vérifier sur l'iPhone, bouton silencieux compris.
- Vidéos hors ligne (28/11, local) : `sw.js` range les 15 vidéos dans un cache à part (`appmuscu-videos-1`, gardé d'une version à l'autre) à l'installation et répond aux demandes par plages d'octets de Safari (réponse 206). Vérifié dans le navigateur de test serveur coupé : vidéo lue, plages 206 correctes. Les anciennes lignes « boucle vidéo » et « consignes par exercice » sont couvertes par la v2.4.0.
- v2.4.0 (28/11, codée en local, ni commit ni mise en ligne) : « + Drop set » sur une série validée, au choix drop set (−20 %) ou 1 rép lente + échec (−30 %, consigne 3 s / 3 s affichée) ; boutons « À l'échec » et « + Demi-reps » dans le crayon d'une série ; schéma de séries par exercice dans l'éditeur de séance (pyramide 12-10-8-6, 6-6-8-10, 2 × 6 + 2 × 12, 3 × 10, etc.), objectif affiché « obj. 12 » à la place de « reps » (chaque exercice d'un superset garde son objectif, d'où « 10 + 12 ») ; 6 phrases de repos « reste dans ta bulle » et 5 conseils du coach ; 7 phrases d'accueil au hasard ; grand bouton rouge « Supprimer la séance ». Les 11 entrées v2.3 du carnet étaient déjà dans `FIXED_BUGS` ; ajout des 2 entrées v2.4. Tests 49/49 ; navigateur vérifié en mode mobile (drop set, rép lente, échec, demi-reps, schéma dans l'éditeur, phrase de repos). Non vérifié : objectif « obj. N » dans une nouvelle séance réelle, écrans unilatéral et superset (drop set et échec seulement dans l'écran normal).
- v2.4.0, vidéos (28/11, local) : 15 vidéos de Johan coupées et réencodées en 540 × 720 sans son (`img/videos/`, 280 à 760 Ko) et affichées à la place du personnage ; 6 exercices filmés ajoutés par défaut avec les identifiants du catalogue (Développé incliné barre, Pec-deck inversé, Shrug à la barre, Curl au pupitre, Extension triceps poulie basse, Extension lombaire sur banc), une fois, drapeau `defaults-v24` ; vignettes tirées des vidéos ; 20 consignes du coach du tableau xlsx en consignes par défaut (une consigne modifiée dans l'appli reste prioritaire). Tests 49/49 ; navigateur : vidéo et consigne vérifiées sur Curl au pupitre et Rowing assis poulie, aucune erreur console.
- v2.3.1 (16/11, en ligne, à confirmer sur l'iPhone) : correctifs du carnet. Historiques séparés gauche / droite / bilatéral (110 kg en bilatéral ne propose plus rien en unilatéral) ; écran unilatéral avec l'en-tête et le menu déroulant habituels, repos sous l'image ; note et ressenti par série en unilatéral ; échauffement en unilatéral (une ligne commune aux deux côtés) ; bonhomme non coupé et ressenti remonté sous le chrono, boutons plus grands ; « À bloc » à la dernière séance = charge légèrement baissée (un cran, mêmes reps) ; ordre des exercices modifiable en séance (↑ ↓ dans le menu, séance type inchangée). Info et suggestion « Gauche aujourd'hui » remontées dans la carte « La dernière fois » ; barre de défilement masquée et page figée pendant le repos ; sons synthétisés (exercice terminé, record, fin de séance, activables dans Réglages) et 4 sons de fin de repos au choix avec « Écouter ». Tests 39/39, navigateur vérifié en mode mobile.
- v2.3.0 (confirmé par Johan le 28/11) : chrono de repos plus gros, passer à l'exercice suivant pendant le dernier repos, consigne modifiable en séance, ajout / retrait d'exercices en séance, consignes traduites, mode unilatéral, mode ressenti, renommage YeahBuddy et logo.
- v2.2.0 (15/11) : synchro GitHub privée (connexion, envoi auto à la sortie de l'appli et en fin de séance, restauration), sauvegarde sans images (18 Ko au lieu de plusieurs Mo), nom de fichier fixe. Confirmé sur l'iPhone le 15/11.
- (15/11) « Undo typing » : réglage iOS « Secouer pour annuler », désactivé par Johan.
- v2.1.1 : maintien de l'écran redemandé au toucher, état affiché dans Réglages. Confirmé sur l'iPhone (iOS 26.6.2) le 15/11.
- v2.1.0 : consigne compacte, suppression d'exercice et d'historique, carnet de bugs, mini-Johan Pull, « Cliquer pour modifier ».
