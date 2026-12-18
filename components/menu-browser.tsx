"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowLeft,
  Bean,
  CircleDot,
  Droplets,
  Egg,
  Fish,
  FlaskConical,
  Info,
  Leaf,
  Milk,
  Nut,
  Shell,
  Shrimp,
  Sprout,
  Wheat,
  ImageIcon,
} from "lucide-react";
import Link from "next/link";
import {
  menuData,
  type Allergen,
  type MenuCategory,
  type MenuItem,
} from "@/lib/menu-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// BORRADOR de alérgenos: pendiente de validar con cocina (ver lib/menu-data.ts).
const allergenIcons: Record<Allergen, React.ReactNode> = {
  gluten: <Wheat className="size-4" aria-label="Gluten" />,
  crustaceos: <Shrimp className="size-4" aria-label="Crustáceos" />,
  huevo: <Egg className="size-4" aria-label="Huevo" />,
  pescado: <Fish className="size-4" aria-label="Pescado" />,
  cacahuete: <Nut className="size-4" aria-label="Cacahuete" />,
  soja: <Sprout className="size-4" aria-label="Soja" />,
  lacteos: <Milk className="size-4" aria-label="Lácteos" />,
  frutos_secos: <Nut className="size-4" aria-label="Frutos de cáscara" />,
  apio: <Leaf className="size-4" aria-label="Apio" />,
  mostaza: <Droplets className="size-4" aria-label="Mostaza" />,
  sesamo: <CircleDot className="size-4" aria-label="Sésamo" />,
  sulfitos: <FlaskConical className="size-4" aria-label="Sulfitos" />,
  altramuces: <Bean className="size-4" aria-label="Altramuces" />,
  moluscos: <Shell className="size-4" aria-label="Moluscos" />,
};

const allergenLabels: Record<Allergen, string> = {
  gluten: "gluten",
  crustaceos: "crustáceos",
  huevo: "huevo",
  pescado: "pescado",
  cacahuete: "cacahuete",
  soja: "soja",
  lacteos: "lácteos",
  frutos_secos: "frutos de cáscara",
  apio: "apio",
  mostaza: "mostaza",
  sesamo: "sésamo",
  sulfitos: "sulfitos",
  altramuces: "altramuces",
  moluscos: "moluscos",
};

// Precio en formato español: coma decimal (4,00 €).
function formatPrice(price: number): string {
  return price.toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });
}


// Un solo banner de alérgeno abierto en toda la página: el estado vive en
// MenuBrowser y cada icono se identifica con useId. Al abrir uno, cualquier
// otro abierto se cierra, esté en la tarjeta que esté.
const AllergenTooltipContext = createContext<{
  openId: string | null;
  setOpenId: (id: string | null) => void;
}>({ openId: null, setOpenId: () => {} });

function AllergenBadge({ allergen }: { allergen: Allergen }) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const badgeId = useId();
  const { openId, setOpenId } = useContext(AllergenTooltipContext);
  const isOpen = openId === badgeId && tooltip !== null;

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setOpenId(null);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, [isOpen, setOpenId]);

  const toggle = () => {
    if (isOpen) {
      setOpenId(null);
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Centrado sobre el icono, pero siempre dentro del viewport.
    const x = Math.min(
      Math.max(rect.left + rect.width / 2, 76),
      window.innerWidth - 76,
    );
    setTooltip({ x, y: rect.top });
    setOpenId(badgeId);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={`Contiene ${allergenLabels[allergen]}`}
        aria-expanded={isOpen}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FDF7ED] text-[#C8734D] ring-1 ring-[#F0D5C0] transition-colors hover:bg-[#FFF1E5]"
      >
        {allergenIcons[allergen]}
      </button>
      {isOpen && tooltip &&
        createPortal(
          <span
            role="tooltip"
            className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-[#2C1A12] px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
            style={{ left: tooltip.x, top: tooltip.y - 8 }}
          >
            Contiene {allergenLabels[allergen]}
          </span>,
          document.body,
        )}
    </>
  );
}

function MenuItemCard({ item }: { item: MenuItem }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className={`group relative w-full [perspective:1000px] ${isFlipped ? "" : "h-full"}`}>
      <div
        className={`relative w-full transition-all duration-700 [transform-style:preserve-3d] ${
          isFlipped ? "[transform:rotateY(180deg)]" : "h-full"
        }`}
      >
        {/* Front */}
        <Card className={`flex flex-col overflow-hidden rounded-3xl border border-[#F0D5C0]/50 bg-white p-5 shadow-sm transition-all hover:shadow-md [backface-visibility:hidden] ${isFlipped ? "absolute inset-0" : "relative h-full"}`}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 font-heading text-xl font-bold leading-tight text-[#4A2B1D]">
              {item.name}
            </h3>
            <div className="shrink-0 rounded-2xl bg-[#FFF1E5] px-3 py-1 text-[#AF4A24]">
              <span className="whitespace-nowrap text-base font-black tracking-tight">
                {formatPrice(item.price)}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#8B6453]">
            {item.description}
          </p>
          {item.alterEgo && (
            <div className="mt-3 border-l-2 border-[#E6B999] pl-3">
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8734D]">
                Alter Ego
              </span>
              {item.alterEgo.split("·").map((option) => (
                <span
                  key={option.trim()}
                  className="mt-0.5 block text-[13px] font-semibold leading-snug text-[#AF4A24]"
                >
                  {option.trim()}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-4">
            {item.allergens.length > 0 ? (
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                {item.allergens.map((allergen) => (
                  <AllergenBadge key={allergen} allergen={allergen} />
                ))}
              </div>
            ) : (
              <div />
            )}

            {item.photo_url && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFlipped(true)}
                className="rounded-full border-[#F0D5C0] text-[#AF4A24] hover:bg-[#FFF1E5] hover:text-[#8e3a1b]"
              >
                <ImageIcon className="mr-2 size-4" />
                Ver foto
              </Button>
            )}
          </div>
        </Card>

        {/* Back */}
        {item.photo_url && (
          <Card className={`overflow-hidden rounded-3xl border-none shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)] ${isFlipped ? "relative aspect-[4/5] sm:aspect-[3/4]" : "absolute inset-0"}`}>
            <div className="absolute inset-0 z-0">
              <Image
                src={item.photo_url}
                alt={item.name}
                fill
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2C1A12]/95 via-[#2C1A12]/30 to-black/20" />
            </div>

            <CardContent className="relative z-10 flex h-full flex-col justify-between p-6 text-white">
              <div className="flex items-start justify-between">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFlipped(false)}
                  className="rounded-full bg-black/20 text-white backdrop-blur-md hover:bg-black/40 hover:text-white"
                >
                  <ArrowLeft className="size-5" />
                </Button>
                <div className="rounded-2xl bg-black/25 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="whitespace-nowrap text-lg font-black tracking-tight text-white">
                    {formatPrice(item.price)}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-bold leading-tight">
                  {item.name}
                </h3>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function MenuSection({ category }: { category: MenuCategory }) {
  return (
    <section id={category.category} className="scroll-mt-36 space-y-6">
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b-2 border-[#E6B999]/50 pb-3">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-[#AF4A24]">
            {category.category}
          </h2>
          <span className="pb-1 text-xs font-bold uppercase tracking-widest text-[#C8734D]">
            {category.items.length} opciones
          </span>
        </div>

        {category.note && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#E6B999]/30 bg-[#FDF7ED] p-4 text-sm shadow-sm">
            <Info className="mt-0.5 size-5 shrink-0 text-[#AF4A24]" />
            <p className="font-medium leading-relaxed text-[#7A4026]">
              {category.note}
            </p>
          </div>
        )}

        {category.notes && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#E6B999]/30 bg-[#FDF7ED] p-5 text-sm shadow-sm">
            <Info className="mt-0.5 size-5 shrink-0 text-[#AF4A24]" />
            <ul className="space-y-2 font-medium leading-relaxed text-[#7A4026]">
              {category.notes.map((note, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-[#C8734D]">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2">
        {category.items.map((item) => (
          <MenuItemCard key={item.name} item={item} />
        ))}
      </div>
    </section>
  );
}

export function MenuBrowser() {
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [openAllergenId, setOpenAllergenId] = useState<string | null>(null);

  const visibleCategories =
    selectedCategory === "Todas"
      ? menuData
      : menuData.filter(({ category }) => category === selectedCategory);

  return (
    <AllergenTooltipContext.Provider
      value={{ openId: openAllergenId, setOpenId: setOpenAllergenId }}
    >
    <div className="min-h-screen bg-[#FAFAF8] pb-16 text-[#4A2B1D]">
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E6B999]/30 bg-[#FAFAF8] px-5 shadow-sm">
        <Link href="/" aria-label="Volver al inicio">
          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-full text-[#AF4A24] hover:bg-[#F0D5C0]/30 hover:text-[#AF4A24]"
          >
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-3">
          <div className="relative size-10 overflow-hidden rounded-full border-2 border-[#E6B999]/50 bg-[#2C1A12] shadow-sm">
            <Image
              src="/logo.png"
              alt="Logo El Nómada"
              fill
              className="object-cover"
            />
          </div>
          <span className="hidden font-heading text-sm font-black uppercase tracking-[0.2em] text-[#AF4A24] sm:block">
            La Carta
          </span>
        </div>
        <div className="w-10" />
      </header>

      <main className="mx-auto max-w-4xl px-5 md:px-8">
        <div className="space-y-5 pb-8 pt-10 text-center">
          <div className="relative mx-auto h-16 w-60">
            <Image
              src="/letras.svg"
              alt="El Nómada Café & Copas"
              fill
              className="object-contain"
              priority
            />
          </div>
          <h1 className="font-heading text-4xl font-black tracking-tight text-[#4A2B1D]">
            Descubre el Desierto
          </h1>
          <p className="mx-auto max-w-md text-sm font-medium text-[#8B6453]">
            Un oasis en Valladolid. Desayunos, vermú, tardeo y coctelería a tu
            ritmo.
          </p>
        </div>

        <div className="sticky top-[71px] z-20 -mx-5 border-y border-[#E6B999]/30 bg-[#FAFAF8] py-4 md:-mx-8">
          {/* Indicadores visuales de scroll para móvil */}
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-12 bg-gradient-to-l from-[#E6B999]/40 to-transparent md:hidden" />
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-6 bg-gradient-to-r from-[#FAFAF8] to-transparent md:hidden" />
          
          <div className="flex gap-2.5 overflow-x-auto px-5 pb-1 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["Todas", ...menuData.map(({ category }) => category)].map(
              (category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-bold tracking-wide transition-all ${
                    selectedCategory === category
                      ? "border-[#AF4A24] bg-[#AF4A24] text-white shadow-md"
                      : "border-[#E6B999]/50 bg-white text-[#AF4A24] hover:bg-[#FDF7ED]"
                  }`}
                >
                  {category}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="space-y-12 pt-10">
          {visibleCategories.map((category) => (
            <MenuSection key={category.category} category={category} />
          ))}
        </div>

        <div className="mt-16 space-y-2 border-t border-[#E6B999]/30 pb-4 pt-8 text-center text-xs font-medium text-[#8B6453]">
          <p>Precios con IVA incluido. Suplemento de terraza +0,50€.</p>
          <p>
            Consulte a nuestro personal por intolerancias o alergias no marcadas
            en la carta.
          </p>
        </div>
      </main>
    </div>
    </AllergenTooltipContext.Provider>
  );
}
