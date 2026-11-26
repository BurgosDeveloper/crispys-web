import { CrispyImage } from "./CrispyImage";

const GALLERY_PHOTOS = [
  { src: "/images/menu/DSC_0972.jpg", label: "Burger + Papas Crispys" },
  { src: "/images/menu/DSC_0982.jpg", label: "Super Smash doble" },
  { src: "/images/menu/DSC_0998.jpg", label: "La gigante 3.0" },
  { src: "/images/menu/DSC_0994.jpg", label: "Papas crujientes" },
  { src: "/images/menu/DSC_1068.jpg", label: "Nuggets dorados" },
  { src: "/images/menu/DSC_0956.jpg", label: "Pollo Crispy" },
];

export function PhotoGalleryStrip() {
  return (
    <section className="menu-section-opt mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
            Así salen de nuestra plancha
          </h2>
          <p className="text-xs text-[#C9C3B8] sm:text-sm">
            Fotos reales de nuestras hamburguesas, papas y nuggets
          </p>
        </div>
        <img
          src="/images/brand/crispys-mascot-sm.png"
          alt="Mascota Crispys"
          className="animate-mascot-float h-11 w-11 shrink-0"
        />
      </div>

      <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-3">
        {GALLERY_PHOTOS.map((photo, idx) => (
          <div
            key={photo.src}
            className="clay-glass-card contain-card relative w-48 shrink-0 overflow-hidden rounded-3xl p-2 transition-transform duration-200 hover:-translate-y-1 sm:w-56"
          >
            <div className="relative">
              <CrispyImage
                src={photo.src}
                alt={photo.label}
                width={420}
                className="aspect-[4/4.3] rounded-2xl"
              />
              <img
                src="/images/brand/crispys-mascot-sm.png"
                alt=""
                aria-hidden="true"
                style={{ animationDelay: `${idx * -0.7}s` }}
                className="animate-mascot-float pointer-events-none absolute bottom-1.5 left-1.5 h-9 w-9"
              />
            </div>
            <p className="mt-2 px-1 pb-1 text-center font-display text-xs font-semibold text-[#F4F1EA]">
              {photo.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
