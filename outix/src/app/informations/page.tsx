export default function InformationsPage() {
  return (
    <div className="min-h-screen border-x-20 border-style-green-deep bg-style-cream px-4 py-8 md:border-x-[100px] md:px-16 md:py-12 lg:border-x-[150px]">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 rounded-[20px] bg-white p-6 md:p-10">
        <h1 className="font-title text-title font-bold text-style-green-deep">
          OUTIX : Par les enseignants, pour les enseignants
        </h1>
        <p className="font-body text-body">
          La promesse est que chaque élève avance à son rythme. Dans une même
          classe, personne n'en est au même point. OUTIX aide les enseignants à
          repérer ce qui est acquis, ce qui ne l'est pas et ce qu'il faut
          revoir, sans multiplier les préparations.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Tout part des prérequis
        </h2>
        <p className="font-body text-body">
          Les fiches de cours et d'exercices sont reliées par un système de
          prérequis. Chaque notion sait de quoi elle dépend et ce qu'elle
          ouvre. Cette cartographie rend possible un parcours adapté à chacun.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Des ressources qui s'inscrivent dans cette logique
        </h2>
        <p className="font-body text-body">
          Sujets d'examens, exercices d'enseignants, sujets de TP : tout est
          référencé et rattaché aux notions travaillées.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Un suivi qui s'ajuste
        </h2>
        <p className="font-body text-body">
          Progression, rappels, propositions individualisées. Le compte est
          réservé à l'enseignant ; les élèves sont anonymisés au sein de
          groupes.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Par où commençons-nous
        </h2>
        <p className="font-body text-body">
          Les sciences de l'ingénieur, mon besoin, puis les fondamentaux de
          physique et de mathématiques. Des enseignants de physique et de SVT
          nous rejoignent déjà.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Une feuille de route en trois étapes
        </h2>
        <ol className="border-l-2 border-style-green">
          <li className="relative pb-6 pl-6">
            <span className="absolute -left-[8.5px] top-1 size-4 rounded-full bg-style-green" />
            <p className="font-title text-label font-bold">Hiver 2026</p>
            <p className="font-body text-body">
              Pilier 1 : la base de fiches de cours et d'exercices, reliées par
              les prérequis (IWI).
            </p>
          </li>
          <li className="relative pb-6 pl-6">
            <span className="absolute -left-[8.5px] top-1 size-4 rounded-full bg-style-green" />
            <p className="font-title text-label font-bold">Été 2027</p>
            <p className="font-body text-body">
              Pilier 2 : la base documentaire. Sujets d'examens, exercices
              d'enseignants, sujets de TP, tous référencés.
            </p>
          </li>
          <li className="relative pl-6">
            <span className="absolute -left-[8.5px] top-1 size-4 rounded-full bg-style-green" />
            <p className="font-title text-label font-bold">Hiver 2027</p>
            <p className="font-body text-body">
              Pilier 3 : progression, rappels et individualisation.
            </p>
          </li>
        </ol>
        <p className="font-body text-body">
          Les enseignants qui nous rejoignent maintenant construisent le socle
          sur lequel reposera la différenciation.
        </p>

        <h2 className="mt-4 font-title text-subtitle font-bold text-style-green-deep">
          Un projet qui se construit avec vous
        </h2>
        <p className="font-body text-body">
          OUTIX est actuellement co-construit par un enseignant de sciences de
          l'ingénieur et des étudiants. Nous cherchons des enseignants de
          sciences pour rédiger des fiches, tester l'outil et orienter les
          choix.
        </p>
        <p className="font-body text-body">
          Le coeur d'OUTIX est ouvert aux enseignants. Des fonctionnalités
          avancées viendront plus tard pour garantir l'indépendance et la durée
          du projet.
        </p>
        <p className="mt-2 font-body text-body">Contact :</p>
        <p className="font-body text-body">Discord :</p>
      </div>
    </div>
  )
}