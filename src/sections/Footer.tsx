import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="relative border-t border-line/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          © {new Date().getFullYear()} {site.person.name}
        </p>
        <p className="label-mono">{site.ui.builtWith}</p>
      </div>
    </footer>
  );
}
