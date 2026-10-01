import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
interface BreadcrumbItem { label: string; href?: string; }
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) { return <nav aria-label="Fil d’Ariane"><ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">{items.map((item, index) => <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">{index > 0 ? <ChevronRight className="size-3.5" aria-hidden="true" /> : null}{item.href ? <Link to={item.href} className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item.label}</Link> : <span aria-current="page" className="font-medium text-foreground">{item.label}</span>}</li>)}</ol></nav>; }
