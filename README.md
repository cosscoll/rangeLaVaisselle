# Plouf ! • V7 • Comptes et classement

Le jeu fonctionne immédiatement en mode invité ou avec des comptes de démonstration. La mise en ligne du classement partagé est optionnelle. Aucun serveur à déployer, aucune étape de compilation.

## Activer le cloud en environ cinq minutes

Le délai de création du projet et de publication de Pages peut s’ajouter à ces étapes.

1. Décompresser le ZIP. Envoyer **son contenu** dans un dépôt GitHub. Garder `index.html`, `config.js`, `style.css`, `js/` et `vendor/` côte à côte. Dans **Settings → Pages**, choisir **Deploy from a branch**, puis **main** et **/ (root)**. Ouvrir le lien fourni par GitHub et le copier, avec le nom du dépôt et le slash final.
2. Sur [Supabase](https://supabase.com/dashboard), créer un **nouveau projet dédié** à Plouf, avec le plan Free si disponible. Conserver le mot de passe de la base en privé. Utiliser un projet vide, car le script crée une table profiles et un déclencheur sur les nouvelles inscriptions avec pseudo.
3. Dans **SQL Editor → New query**, copier tout le bloc SQL ci-dessous ou le contenu identique de `setup.sql`, puis cliquer sur **Run**. Faire cette étape avant la première inscription.
4. Dans **Authentication → URL Configuration**, mettre l’adresse GitHub Pages dans **Site URL** et l’ajouter aux **Redirect URLs**. Exemple `https://monpseudo.github.io/plouf/`. Ajouter aussi l’adresse finissant par `/index.html` si elle est utilisée. Dans **Authentication → Providers**, garder le fournisseur Email activé. Si la confirmation est active, chaque joueur doit ouvrir le lien reçu par e-mail avant sa première connexion. Avant une diffusion publique, configurer un fournisseur SMTP adapté au volume d’inscriptions.
5. Dans **Connect** ou **Project Settings → API Keys**, copier l’URL du projet et la clé publique **Publishable** (`sb_publishable_…`) ou l’ancienne clé publique **anon**. Sur GitHub, éditer uniquement les deux lignes du fichier `config.js`, enregistrer le commit et attendre le redéploiement.

```js
const SUPABASE_URL = 'https://identifiant-du-projet.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_REMPLACER_PAR_LA_CLE_PUBLIQUE';
```

**Important** — Tous les fichiers sur Pages sont publics. Ne jamais y déposer de clé secrète `sb_secret_…`, de clé `service_role` ou de mot de passe de base. Le SQL utilise les rôles Supabase. Garder les restrictions de lignes et de colonnes.

Pour vérifier, recharger le site, ouvrir **Compte** et vérifier la mention « Supabase · en ligne ». Créer un compte, valider le premier niveau de **Campagne**, puis se reconnecter sur un autre navigateur. Le classement en ligne porte la mention « Monde · Supabase ». Si la mention « Démonstration » apparaît, vérifier le réseau, le projet, le SQL et les deux valeurs de configuration avant d’entrer de vrais identifiants.

## Règles des comptes

- **Invité** — le jeu garde les résultats dans ce navigateur, au même chemin. Pour transférer les records, créer un compte depuis ce navigateur et y revenir après confirmation de l’e-mail. Les résultats transférés quittent l’espace invité. Pour un compte existant, le bouton d’import s’affiche si une progression invitée reste disponible.
- **Démo** — utiliser une adresse fictive et un mot de passe réservé aux tests. Les identifiants locaux sont simulés via Web Crypto et localStorage. L’adresse de test et un vérificateur de mot de passe salé sont stockés sur cet appareil. La simulation ne protège pas les données contre une personne ayant accès au navigateur. Les comptes de démo ne sont pas des comptes Supabase. Un compte de démo doit être déconnecté pour accéder au véritable service après une panne.
- **Cloud** — les notes personnelles sont mises en cache à chaque lavage. Les meilleurs résultats des trois modes sont fusionnés par maximum côté base. Les données sont relues à la connexion, au retour du réseau et à l’ouverture du classement. Un joueur déjà connecté peut continuer hors ligne et synchroniser en retrouvant le réseau. Si la session a expiré, se reconnecter avec le même compte. Le comportement hors ligne suppose que le jeu est déjà chargé ou accessible localement.
- **Classement** — seule la campagne compte. Le niveau affiché est le plus haut niveau validé, initialement 0. Le total additionne les meilleures étoiles par niveau. La moyenne utilise la meilleure note de chaque niveau validé, au moins 6/10. Le tri est décroissant sur ces trois valeurs. Le pseudo départage les égalités, avec une place unique. Le bandeau personnel reste visible au-delà de la 50e place. Le comptage des cycles reste propre au navigateur.
- **Confidentialité** — le pseudo, le rang et les agrégats sont publics. L’e-mail reste dans Supabase Auth. Le classement ne renvoie ni l’identifiant du compte, ni les notes par niveau. Seul le propriétaire peut lire et modifier ses records via la table. Le serveur recalcule les agrégats et refuse les données hors limites. Le jeu reste exécuté chez le joueur, ce qui ne permet pas de certifier la légitimité de chaque partie pour un tournoi avec prix.
- **Dépendances** — Three.js est embarqué localement. Le SDK Supabase JS est chargé depuis jsDelivr uniquement si la configuration est remplie. La version HTML autonome livrée est volontairement en démo et n’utilise aucun service distant.

## SQL à copier intégralement

```sql
-- Plouf V7 · Exécuter dans un projet Supabase dédié.
begin;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9_]{3,18}$'),
  best jsonb not null default '{}'::jsonb,
  level_max integer not null default 0,
  stars integer not null default 0,
  average numeric(5,3) not null default 0
);
create unique index if not exists plouf_unique_name on public.profiles(lower(nickname));
create index if not exists plouf_ranking on public.profiles(level_max desc,stars desc,average desc,nickname);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant update(best) on public.profiles to authenticated;
drop policy if exists plouf_read on public.profiles;
create policy plouf_read on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
drop policy if exists plouf_write on public.profiles;
create policy plouf_write on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.plouf_join() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,nickname)
  values(new.id, btrim(new.raw_user_meta_data->>'nickname'));
  return new;
end $$;
revoke all on function public.plouf_join() from public, anon, authenticated;
drop trigger if exists plouf_new_user on auth.users;
create trigger plouf_new_user after insert on auth.users
  for each row execute function public.plouf_join();

-- c1..c300 campagne, f1..f300 libre, o1..o300 personnel.
-- Chaque écriture conserve le maximum avec la ligne verrouillée par UPDATE.
create or replace function public.plouf_merge() returns trigger
language plpgsql set search_path = '' as $$
declare
  merged jsonb := old.best;
  k text;
  v jsonb;
  points numeric;
begin
  if jsonb_typeof(new.best) is distinct from 'object' or octet_length(new.best::text)>24000 then
    raise exception 'Invalid progress';
  end if;
  for k,v in select * from jsonb_each(new.best) loop
    if k !~ '^[cfo]([1-9]|[1-9][0-9]|[12][0-9]{2}|300)$' or jsonb_typeof(v)<>'number' then
      raise exception 'Invalid level';
    end if;
    points := v::text::numeric;
    if points<0 or points>10 or round(points,1)<>points then raise exception 'Invalid score'; end if;
    if points>coalesce((merged->>k)::numeric,-1) then
      merged := jsonb_set(merged,array[k],v);
    end if;
  end loop;
  new.best := merged;
  select coalesce(max(substring(key from 2)::integer),0),
    coalesce(sum(case when value::numeric>=9.5 then 3 when value::numeric>=8 then 2 else 1 end),0),
    coalesce(round(avg(value::numeric),3),0)
  into new.level_max,new.stars,new.average
  from jsonb_each_text(merged) where left(key,1)='c' and value::numeric>=6;
  return new;
end $$;
revoke all on function public.plouf_merge() from public, anon, authenticated;
drop trigger if exists plouf_before_update on public.profiles;
create trigger plouf_before_update before update on public.profiles
  for each row execute function public.plouf_merge();

-- Aucune identité passée par le client.
create or replace function public.plouf_sync(payload jsonb)
returns table(nickname text,best jsonb)
language sql security invoker set search_path = '' as $$
  update public.profiles as p set best=payload where p.id=auth.uid()
  returning p.nickname,p.best
$$;
revoke all on function public.plouf_sync(jsonb) from public,anon,authenticated;
grant execute on function public.plouf_sync(jsonb) to authenticated;

create or replace function public.plouf_available(candidate text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists(select 1 from public.profiles p where lower(p.nickname)=lower(candidate))
$$;
create or replace function public.plouf_board()
returns table("position" bigint,nickname text,level_max integer,stars integer,average numeric,mine boolean)
language sql stable security definer set search_path = '' as $$
  with ranked as (
    select row_number() over(order by p.level_max desc,p.stars desc,p.average desc,p.nickname) as pos,
      p.nickname,p.level_max,p.stars,p.average,coalesce(p.id=auth.uid(),false) as mine
    from public.profiles p
  )
  select * from ranked where pos<=50 or mine order by pos
$$;
revoke all on function public.plouf_available(text),public.plouf_board() from public,anon,authenticated;
grant execute on function public.plouf_available(text),public.plouf_board() to anon,authenticated;
commit;

```

## Jeu et contrôles

## Jouer

- Sur la carte, toucher Campagne pour passer au mode libre. Les quatre raccourcis lancent directement les essais 1, 50, 150 et 300. Toucher le nom du chapitre pour afficher les dix machines.
- Le compteur d’étoiles affiche les résultats. Les records sont locaux au navigateur et au chemin du jeu. Le même chemin GitHub Pages conserve les records des versions 4 et 5. Les essais libres, la campagne et l’ancien accès personnel ont chacun leurs records.
- Le niveau 1 montre trois gestes pendant trois secondes. Il comporte un seul panier. Le raccourci 300 permet d’essayer immédiatement les trois étages.
- Balayer la pile horizontalement. Glisser une vignette vers le panier, ou toucher la vignette puis la destination. Un toucher sur le fantôme vert confirme sa position. Le réglage se fait par pas de 2,5 mm.
- La pile est commune à tous les étages. Toucher une pièce posée, sélectionner le nouvel onglet et toucher le panier pour transférer la pièce. Une croix permet de quitter la sélection et de conserver la dernière position valide.
- Pivoter applique toujours un quart de tour. Posture fait défiler les positions retournée, à l’endroit, debout et à 45°. Un fantôme rouge signale un conflit. Il reste manipulable. Reprendre le déplacement ou tourner la pièce. Un objet déjà posé conserve sa dernière position valide tant que la nouvelle pose n’est pas confirmée.
- Les couverts peuvent aller dans une alvéole libre du bac ou être posés seuls. Ils suivent un bac déplacé debout et reviennent dans la pile si on le retire ou le renverse.
- Glisser sur le fond pour tourner, pincer pour zoomer, toucher l’appareil photo pour changer d’angle. Les réglages près de la pile donnent accès aux vues, à l’annulation et aux éléments réglables du modèle.
- Les picots rabattables libèrent de la place. Monter le panier supérieur augmente la hauteur en bas. Le chapitre Dîner de fête offre des tablettes latérales. Les buses violettes indiquent la zone intensive.
- Les pièces fragiles en bois, en fonte et le couteau japonais ont un bouton Évier. Les laisser dans la machine réduit la note.
- Toucher l’ampoule pour voir l’aide, afficher un exemple ou demander un indice. Placer la pièce applique le conseil et remet les objets gênants dans la pile.
- Une fois toutes les pièces réparties, choisir Lancer le lavage. Le bilan permet de réajuster sans rien vider. Orange › sélectionne le prochain défaut du dernier lavage. Relancer le cycle pour recalculer la note. Les étoiles dépendent uniquement du résultat. Une étoile dès 6, deux dès 8 et trois dès 9,5. En campagne, une étoile suffit pour passer au niveau suivant.

## Vérifier les hélices

La vue Profil montre la cuve en coupe. Le contrôle utilise la position des paniers après fermeture. Les anneaux orange signalent un risque que le joueur peut accepter ou corriger. Une collision avec une paroi reste rouge et empêche la pose.

- Bas — un couvert debout placé dans le passage central marqué en orange descend sous la grille. Pour libérer le bras, glisser le couvert dans le bac ou le déplacer.
- Milieu — sur les machines à plusieurs étages, le bras est lié au panier haut. Monter ce panier pour dégager une planche. Sur le mini à un panier, les deux bras du haut sont superposés et orientés vers le bas.
- Plafond — contrôler la hauteur des pièces du dernier étage. Au niveau 91, par exemple, un bol de 6 cm au centre du tiroir gêne le bras. Essayer un autre étage.

Le volume balayé est un cylindre de 1,2 cm de hauteur. Le test porte sur les sous-volumes de chaque pièce, avec découpe des bandes inclinées. Le résultat sert à la prévisualisation, aux jets, au mouvement de butée et aux pénalités.

## Simulation

Les longueurs sont en centimètres. Les profils courbes sont discrétisés en bandes et en couches. Les anses, manches et tiges ont des volumes séparés. Les limites de panier et les obstacles fixes empêchent une pose. Les réserves de passage des bras et de la pastille produisent des pénalités au lavage.

Le modèle de jeu échantillonne des trajectoires rectilignes depuis les bras, avec 16 directions par pièce évaluée et des tests de visibilité entre étages. Une intersection segment-volume détecte les occultations. Les couverts du bac et le bac sont traités à part. Les jets visibles sont un échantillonnage animé avec arrêt au premier contact. Le jeu ne simule ni pression hydraulique, ni turbulence, ni rebonds. Le calage des verres est estimé par leur inclinaison, leur sens et la proximité de l’axe.

La note part de 10 et descend jusqu’à 0. Un bol à l’endroit coûte 2 points, une assiette tournée vers la paroi 1,2. Chaque bras bloqué coûte 3,5 points une seule fois par cycle, plus les effets éventuels du manque de jets sur les pièces. La perte pour un bras est indépendante du nombre d’objets en cause. Une pastille bloquée coûte 2,5 points. Une pièce interdite coûte 2,5. Les pertes liées aux ombres et à l’espacement sont pondérées par la taille de la charge et arrondies au dixième par critère. Le détail complet est dans js/wash.js.

## Organisation et vérification

- js/levels.js contient le catalogue et les positions de référence par panier. Chaque entrée donne le type, x, z, la rotation en quarts de tour, la hauteur de base et éventuellement le numéro de logement.
- js/physics.js calcule les formes, collisions et contraintes. js/wash.js attribue la note. js/scene.js construit la 3D. js/game.js gère les commandes, les indices et la progression. js/art.js fournit les pictogrammes.
- tools/generate.py construit une solution avant d’en extraire la pile. La recherche gloutonne déterministe effectue plusieurs essais bornés. Le taux de densité du fichier de niveaux mesure la part de surface utile réservée dans les masques de génération de 2 cm, tous étages réunis. Il tient compte des marges et des obstacles. Il ne mesure pas un volume d’eau ou un optimum mathématique. La difficulté progresse par plages et varie à l’intérieur de chaque chapitre.
- Pour régénérer la campagne, utiliser Python 3.12 et Node 18 ou ultérieur depuis la racine avec `python tools/generate.py`. Le générateur vérifie le fichier temporaire avec le moteur du navigateur avant de remplacer js/levels.js. Pour vérifier le résultat, lancer `node tools/check.cjs` avec Node 18 ou ultérieur. Aucun de ces outils n’est requis pour jouer.
- Le contrôle rejoue les placements avec le moteur du jeu, vérifie les plages de densité, les collisions, les 300 piles distinctes, les compartiments du bac, les seuils et les cinq critères. Chaque solution atteint au moins 6/10. La meilleure note possible de chaque niveau n’a pas été calculée.

Voir également QA.md. Le script optionnel `node tools/hints.cjs` rejoue les indices et teste le bac mobile.
