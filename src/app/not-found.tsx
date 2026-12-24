import { Btn } from "@/components/Button";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-4 py-24 text-center md:py-32">
        <p className="font-display text-7xl font-semibold text-teallight md:text-8xl">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold md:text-5xl">
          Cette page n’existe pas.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-slate-200">
          Le lien est peut-être ancien, ou la page a été déplacée. Vous pouvez revenir à l’accueil
          ou nous contacter directement.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Btn href="/" variant="light">
            Retour à l’accueil
          </Btn>
          <Btn href="/contact" variant="outline">
            Nous contacter
          </Btn>
        </div>
      </div>
    </section>
  );
}
