import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Menu, Printer, Search, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { settingsService } from "@/services/settings/settings.service";
import { getDocument, getFaq } from "./content";
import { makeSections, normalize, parseMarkdown } from "./markdown";
import { institutionalRoutes as routes } from "./routes";
import type { FaqQuestion, Language } from "./content";
import type { ContentBlock } from "./markdown";
import "./public-pages.css";

const labels = {
  fr: {
    login: "Connexion", account: "Espace administratif", language: "Langue", search: "Rechercher", clear: "Effacer la recherche",
    all: "Toutes les catégories", noResults: "Aucun résultat pour cette recherche.", reset: "Réinitialiser la recherche",
    contents: "Sommaire", chapters: "Chapitres", previous: "Précédent", next: "Suivant", print: "Imprimer",
    provisional: "Version provisoire en attente de validation juridique.", related: "Consulter aussi", openMenu: "Ouvrir la navigation",
    closeMenu: "Fermer la navigation", results: "résultats", searchFaq: "Rechercher une réponse", searchDocs: "Rechercher dans les 29 chapitres",
  },
  en: {
    login: "Sign in", account: "Administration", language: "Language", search: "Search", clear: "Clear search",
    all: "All categories", noResults: "No results for this search.", reset: "Reset search",
    contents: "Contents", chapters: "Chapters", previous: "Previous", next: "Next", print: "Print",
    provisional: "Provisional version pending legal review.", related: "See also", openMenu: "Open navigation",
    closeMenu: "Close navigation", results: "results", searchFaq: "Search for an answer", searchDocs: "Search all 29 chapters",
  },
};

function useLanguage(): [Language, (language: Language) => void] {
  const { session } = useAuth();
  const saved = session ? settingsService.get(session.user.id, session.activeWorkspaceId)?.language : undefined;
  const [language, setLanguage] = useState<Language>(() => {
    const stored = window.localStorage.getItem("heritia:public-language");
    return stored === "en" || stored === "fr" ? stored : saved ?? "fr";
  });
  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem("heritia:public-language", language);
  }, [language]);
  return [language, setLanguage];
}

function InstitutionalLayout({ children, language, setLanguage, variant }: {
  children: React.ReactNode; language: Language; setLanguage: (language: Language) => void;
  variant?: "legal";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { session } = useAuth();
  const t = labels[language];
  useEffect(() => {
    const page = routes.find((route) => route.path === location.pathname);
    document.title = `${page?.[language] ?? "HERITIA"} · HERITIA Admin`;
  }, [language, location.pathname]);
  return <div className={`institutional-page ${variant === "legal" ? "institutional-legal" : ""}`}>
    <header className="institutional-header">
      <div className="institutional-header-inner">
        <Link className="institutional-brand" to="/a-propos" aria-label="HERITIA Admin">
          <img src={heritiaLogo} alt="" /><span><strong>HERITIA</strong><small>ADMIN</small></span>
        </Link>
        <nav className={`institutional-nav ${menuOpen ? "is-open" : ""}`} aria-label={language === "fr" ? "Navigation institutionnelle" : "Institutional navigation"}>
          {routes.map((route) => <Link key={route.key} to={route.path} onClick={() => setMenuOpen(false)} aria-current={location.pathname === route.path ? "page" : undefined}>{route[language]}</Link>)}
        </nav>
        <div className="institutional-actions">
          <label className="institutional-language"><span className="sr-only">{t.language}</span><select value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t.language}><option value="fr">FR</option><option value="en">EN</option></select></label>
          <Link className="institutional-login" to={session ? getWorkspaceHome(session.user.memberships.find((membership) => membership.workspace.id === session.activeWorkspaceId)?.workspace ?? session.user.memberships[0].workspace) : "/login"}>{session ? t.account : t.login}</Link>
          <button className="institutional-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? t.closeMenu : t.openMenu} aria-expanded={menuOpen}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
    </header>
    <main id="main-content" className="institutional-main">{children}</main>
    <footer className="institutional-footer"><div><strong>HERITIA Admin</strong><p>{language === "fr" ? "Préserver ensemble aujourd'hui, transmettre durablement demain." : "Preserve together today, pass on sustainably tomorrow."}</p></div><nav aria-label={t.related}>{routes.map((route) => <Link key={route.key} to={route.path}>{route[language]}</Link>)}</nav></footer>
  </div>;
}

function BlockView({ block, id }: { block: ContentBlock; id?: string }) {
  if (block.kind === "heading") {
    const heading = block.level === 1 ? "h1" : block.level === 2 ? "h2" : block.level === 3 ? "h3" : block.level === 4 ? "h4" : block.level === 5 ? "h5" : "h6";
    const Heading = heading;
    return <Heading id={id} className="document-heading">{renderInline(block.text ?? "")}</Heading>;
  }
  if (block.kind === "list" || block.kind === "ordered-list") {
    const List = block.kind === "list" ? "ul" : "ol";
    return <List className="document-list">{block.items?.map((item, index) => <li key={index}>{renderInline(item)}</li>)}</List>;
  }
  if (block.kind === "rule") return <hr className="document-rule" />;
  if (block.kind === "table") return <div className="document-table-wrap"><table className="document-table"><thead><tr>{block.rows?.[0]?.map((cell, index) => <th key={index}>{renderInline(cell)}</th>)}</tr></thead><tbody>{block.rows?.slice(1).map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}</tr>)}</tbody></table></div>;
  return <p className="document-paragraph">{renderInline(block.text ?? "")}</p>;
}

function renderInline(value: string): ReactNode[] {
  const parts = value.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^\s)]+\)|`[^`]+`)/g);
  return parts.map((part, index) => {
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return /^(https?:\/\/|mailto:|\/|#)/.test(link[2]) ? <a key={index} href={link[2]}>{link[1]}</a> : <span key={index}>{link[1]}</span>;
    return part;
  });
}

function SearchField({ value, onChange, label, clear }: { value: string; onChange: (value: string) => void; label: string; clear: string }) {
  return <div className="institutional-search"><Search size={19} aria-hidden="true" /><input type="search" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} placeholder={label} />{value && <button type="button" onClick={() => onChange("")} aria-label={clear}><X size={18} /></button>}</div>;
}

function EditorialPage({ contentKey }: { contentKey: "about" | "mission" }) {
  const [language, setLanguage] = useLanguage();
  const blocks = useMemo(() => parseMarkdown(getDocument(contentKey, language)), [contentKey, language]);
  const introduction = blocks.slice(1, contentKey === "about" ? 2 : 3);
  const rest = blocks.slice(contentKey === "about" ? 2 : 3);
  return <InstitutionalLayout language={language} setLanguage={setLanguage}>
    <div className="editorial-hero"><div className="editorial-hero-inner"><span className="editorial-eyebrow">HERITIA ADMIN · {contentKey === "about" ? (language === "fr" ? "À PROPOS" : "ABOUT") : (language === "fr" ? "NOTRE MISSION" : "OUR MISSION")}</span><h1>{blocks[0]?.text}</h1>{introduction.map((block, index) => <p key={index}>{block.text}</p>)}</div></div>
    <div className="editorial-content">{rest.map((block, index) => <BlockView key={index} block={block} />)}</div>
  </InstitutionalLayout>;
}

export function AboutPage() { return <EditorialPage contentKey="about" />; }
export function MissionPage() { return <EditorialPage contentKey="mission" />; }

function Answer({ question, language }: { question: FaqQuestion; language: Language }) {
  const [open, setOpen] = useState(() => window.location.hash === `#${question.id}`);
  return <section id={question.id} className="faq-question"><button type="button" aria-expanded={open} aria-controls={`${question.id}-answer`} onClick={() => { setOpen(!open); if (!open) history.replaceState(null, "", `#${question.id}`); }}><span>{question.question}</span><ChevronDown size={19} aria-hidden="true" /></button><div id={`${question.id}-answer`} className="faq-answer" hidden={!open}>{question.answer.map((line, index) => <p key={index}>{line}</p>)}<a href={`#${question.id}`} className="faq-share">{language === "fr" ? "Lien vers cette réponse" : "Link to this answer"}</a></div></section>;
}

export function FAQPage() {
  const [language, setLanguage] = useLanguage();
  const content = getFaq(language);
  const [searchParams, setSearchParams] = useSearchParams();
  const directCategory = content.categories.find((category) => category.questions.some((question) => `#${question.id}` === window.location.hash))?.id;
  const selected = searchParams.get("category") ?? directCategory ?? content.categories[0]?.id;
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const matches = useMemo(() => {
    const term = normalize(query);
    if (!term) return content.categories.filter((category) => category.id === selected);
    return content.categories.map((category) => ({ ...category, questions: category.questions.filter((question) => normalize(`${category.title} ${question.question} ${question.answer.join(" ")}`).includes(term)) })).filter((category) => category.questions.length);
  }, [content, query, selected]);
  const count = matches.reduce((sum, category) => sum + category.questions.length, 0);
  const t = labels[language];
  return <InstitutionalLayout language={language} setLanguage={setLanguage}>
    <div className="document-intro"><span className="editorial-eyebrow">HERITIA ADMIN · {language === "fr" ? "CENTRE D'AIDE" : "HELP CENTRE"}</span><h1>{content.title}</h1><p>{content.intro}</p><SearchField value={query} onChange={setQuery} label={t.searchFaq} clear={t.clear} /></div>
    <div className="help-layout"><aside className={`help-sidebar ${menuOpen ? "is-open" : ""}`}><div className="sidebar-heading">{t.contents}<button type="button" className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label={t.closeMenu}><X size={18} /></button></div><nav aria-label={t.all}>{content.categories.map((category) => <button type="button" key={category.id} className={selected === category.id && !query ? "active" : ""} onClick={() => { setSearchParams({ category: category.id }); setQuery(""); setMenuOpen(false); }}>{category.title}</button>)}</nav></aside><div className="help-content"><button className="mobile-sidebar-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}><Menu size={18} />{t.all}</button>{query && <p className="search-count">{count} {t.results}</p>}{matches.length ? matches.map((category) => <section key={category.id} className="faq-category"><h2>{category.title}</h2>{category.questions.map((question) => <Answer key={question.id} question={question} language={language} />)}</section>) : <div className="search-empty"><Search size={28} /><h2>{t.noResults}</h2><button type="button" onClick={() => setQuery("")}>{t.reset}</button></div>}<div className="related-docs"><BookOpen size={19} /><Link to="/documentation">{language === "fr" ? "Consulter la documentation" : "Read the documentation"}</Link></div></div></div>
  </InstitutionalLayout>;
}

interface Chapter { id: string; title: string; part: string; partIndex: number; blocks: ContentBlock[] }
interface DocumentationResult { id: string; chapterId: string; part: string; chapter: string; section: string; excerpt: string }

function chaptersFrom(blocks: ContentBlock[]): Chapter[] {
  const chapters: Chapter[] = [];
  let part = "";
  let partIndex = -1;
  let current: Chapter | null = null;
  for (const block of blocks) {
    if (block.kind === "heading" && block.level === 2) {
      part = block.text ?? "";
      partIndex += 1;
    }
    else if (block.kind === "heading" && block.level === 3) {
      const number = /^(?:Chapitre|Chapter) (\d+)\./.exec(block.text ?? "")?.[1] ?? String(chapters.length + 1);
      current = { id: `chapter-${number}`, title: block.text ?? "", part, partIndex, blocks: [block] };
      chapters.push(current);
    } else if (current) current.blocks.push(block);
  }
  return chapters;
}

function searchDocumentation(chapters: Chapter[], query: string): DocumentationResult[] {
  const term = normalize(query);
  if (!term) return [];
  const results = new Map<string, DocumentationResult>();
  for (const chapter of chapters) {
    let section = chapter.title;
    let sectionId = chapter.id;
    let sectionNumber = 0;
    if (normalize(`${chapter.part} ${chapter.title}`).includes(term)) {
      results.set(chapter.id, {
        id: chapter.id,
        chapterId: chapter.id,
        part: chapter.part,
        chapter: chapter.title,
        section: chapter.title,
        excerpt: chapter.blocks.find((block) => block.kind === "paragraph")?.text?.slice(0, 180) ?? "",
      });
    }
    for (const block of chapter.blocks.slice(1)) {
      if (block.kind === "heading" && block.level === 4) {
        sectionNumber += 1;
        section = block.text ?? "";
        sectionId = `${chapter.id}-section-${sectionNumber}`;
      }
      const text = block.text ?? block.items?.join(" ") ?? "";
      if (!normalize(text).includes(term) || results.has(sectionId)) continue;
      results.set(sectionId, {
        id: sectionId,
        chapterId: chapter.id,
        part: chapter.part,
        chapter: chapter.title,
        section,
        excerpt: block.kind === "heading" ? "" : text.slice(0, 180),
      });
    }
  }
  return [...results.values()];
}

export function DocumentationPage() {
  const [language, setLanguage] = useLanguage();
  const blocks = useMemo(() => parseMarkdown(getDocument("documentation", language)), [language]);
  const chapters = useMemo(() => chaptersFrom(blocks), [blocks]);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const currentId = params.get("chapter") ?? "chapter-1";
  const currentIndex = Math.max(0, chapters.findIndex((chapter) => chapter.id === currentId));
  const current = chapters[currentIndex];
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const location = useLocation();
  const t = labels[language];
  const results = useMemo(() => searchDocumentation(chapters, query), [chapters, query]);
  const subsections = current?.blocks.filter((block) => block.kind === "heading" && block.level === 4) ?? [];
  useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>(".chapter-content h4[id]")];
    if (!nodes.length) return;
    const observer = new IntersectionObserver((entries) => { for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id); }, { rootMargin: "-120px 0px -70% 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [currentId]);
  useEffect(() => {
    if (!location.hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [currentId, location.hash]);
  const selectChapter = (id: string) => {
    navigate(`/documentation?chapter=${id}`);
    setQuery("");
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };
  const parts = [...new Set(chapters.map((chapter) => chapter.part))];
  return <InstitutionalLayout language={language} setLanguage={setLanguage}>
    <div className="document-intro"><span className="editorial-eyebrow">HERITIA ADMIN · GUIDE</span><h1>{blocks[0]?.text}</h1>{blocks.slice(1, 5).map((block, index) => <p key={index}>{block.text}</p>)}<SearchField value={query} onChange={setQuery} label={t.searchDocs} clear={t.clear} /></div>
    <div className={`documentation-layout ${subsections.length && !query ? "has-toc" : "no-toc"}`}>
      <aside className={`help-sidebar documentation-sidebar ${menuOpen ? "is-open" : ""}`} aria-label={t.chapters}>
        <div className="sidebar-heading">{t.chapters}<button type="button" className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label={t.closeMenu}><X size={18} /></button></div>
        {parts.map((part, index) => <details key={`${language}-${index}-${current?.partIndex}`} open={current?.partIndex === index}>
          <summary>{part}</summary>
          <nav aria-label={part}>{chapters.filter((chapter) => chapter.partIndex === index).map((chapter) => <button type="button" key={chapter.id} className={chapter.id === current?.id ? "active" : ""} aria-current={chapter.id === current?.id ? "page" : undefined} onClick={() => selectChapter(chapter.id)}>{chapter.title}</button>)}</nav>
        </details>)}
      </aside>
      <article className="chapter-content">
        <button className="mobile-sidebar-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}><Menu size={18} />{t.chapters}</button>
        {query ? <div className="search-results">
          <p className="search-count" role="status">{results.length} {t.results}</p>
          {results.length ? results.map((result) => <Link key={result.id} to={`/documentation?chapter=${result.chapterId}#${result.id}`} onClick={() => { setQuery(""); setMenuOpen(false); }}>
            <small>{result.part} · {result.chapter}</small><strong>{result.section}</strong>{result.excerpt && <span>{result.excerpt}</span>}
          </Link>) : <div className="search-empty"><Search size={28} /><h2>{t.noResults}</h2><button type="button" onClick={() => setQuery("")}>{t.reset}</button></div>}
        </div> : current && <>
          <nav className="document-breadcrumb" aria-label={language === "fr" ? "Fil d'Ariane" : "Breadcrumb"}><Link to="/documentation?chapter=chapter-1">{blocks[0]?.text}</Link><span>/</span><span>{current.part}</span><span>/</span><span>{current.title}</span></nav>
          {current.blocks.map((block, index) => <BlockView key={index} block={block} id={block.level === 4 ? `${current.id}-section-${subsections.indexOf(block) + 1}` : block.level === 3 ? current.id : undefined} />)}
          <nav className="chapter-prev-next" aria-label={language === "fr" ? "Navigation des chapitres" : "Chapter navigation"}>
            {chapters[currentIndex - 1] && <button type="button" onClick={() => selectChapter(chapters[currentIndex - 1].id)}><ArrowLeft size={16} /><span><small>{t.previous}</small>{chapters[currentIndex - 1].title}</span></button>}
            {chapters[currentIndex + 1] && <button type="button" onClick={() => selectChapter(chapters[currentIndex + 1].id)}><span><small>{t.next}</small>{chapters[currentIndex + 1].title}</span><ArrowRight size={16} /></button>}
          </nav>
        </>}
      </article>
      {!query && subsections.length > 0 && <aside className="chapter-toc" aria-label={t.contents}><strong>{t.contents}</strong>{subsections.map((block, index) => <a key={index} href={`#${current?.id}-section-${index + 1}`} className={activeSection === `${current?.id}-section-${index + 1}` ? "active" : ""}>{block.text}</a>)}</aside>}
    </div>
  </InstitutionalLayout>;
}

function LegalPage({ contentKey }: { contentKey: "terms" | "privacy" }) {
  const [language, setLanguage] = useLanguage();
  const blocks = useMemo(() => parseMarkdown(getDocument(contentKey, language)), [contentKey, language]);
  const sections = useMemo(() => makeSections(blocks, 2, contentKey), [blocks, contentKey]);
  const [activeId, setActiveId] = useState("");
  const t = labels[language];
  const metadata = blocks.slice(1, blocks.findIndex((block) => block.level === 2));
  useEffect(() => {
    const update = () => {
      const current = sections.filter((section) => {
        const top = document.getElementById(section.id)?.getBoundingClientRect().top;
        return top !== undefined && top <= 150;
      }).at(-1);
      setActiveId(current?.id ?? sections[0]?.id ?? "");
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); };
  }, [sections]);
  const navigation = () => <nav>{sections.map((section) => <a key={section.id} href={`#${section.id}`} className={activeId === section.id ? "active" : ""}>{section.title}</a>)}</nav>;
  return <InstitutionalLayout language={language} setLanguage={setLanguage} variant="legal">
    <div className="document-intro legal-intro">
      <span className="editorial-eyebrow"><BookOpen size={16} aria-hidden="true" />HERITIA ADMIN</span>
      <h1>{blocks[0]?.text}</h1>
      <div className="legal-metadata">{metadata.map((block, index) => <BlockView key={index} block={block} />)}</div>
      <p className="legal-provisional">{t.provisional}</p>
      <button type="button" className="print-button" onClick={() => window.print()}><Printer size={17} aria-hidden="true" />{language === "fr" ? "Imprimer ou enregistrer en PDF" : "Print or save as PDF"}</button>
    </div>
    <div className="legal-layout">
      <aside className="legal-toc" aria-label={language === "fr" ? "Navigation documentaire" : "Document navigation"}><h2>{language === "fr" ? "Dans ce document" : "In this document"}</h2>{navigation()}</aside>
      <details className="legal-mobile-nav"><summary>{language === "fr" ? "Sommaire" : "Contents"}<ChevronDown size={19} aria-hidden="true" /></summary>{navigation()}</details>
      <article className="legal-content">{sections.map((section) => <section key={section.id} id={section.id}>{section.blocks.map((block, index) => <BlockView key={index} block={block} />)}</section>)}<div className="related-docs"><Link to={contentKey === "terms" ? "/confidentialite" : "/conditions"}>{contentKey === "terms" ? routes[5][language] : routes[4][language]} <ArrowRight size={16} /></Link></div></article>
      <aside className="legal-context-toc" aria-label={t.contents}><h2>{language === "fr" ? "Sur cette page" : "On this page"}</h2>{navigation()}</aside>
    </div>
  </InstitutionalLayout>;
}

export function TermsPage() { return <LegalPage contentKey="terms" />; }
export function PrivacyPage() { return <LegalPage contentKey="privacy" />; }
