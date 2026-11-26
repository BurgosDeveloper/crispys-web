import { motion } from "framer-motion";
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
    <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
            Así salen de nuestra plancha
          </h2>
          <p className="text-xs text-[#C9C3B8] sm:text-sm">
            Fotos reales de nuestras hamburguesas, papas y nuggets
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-3">
        {GALLERY_PHOTOS.map((photo, idx) => (
          <motion.div
            key={photo.src}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.05 }}
            className="clay-glass-card w-48 shrink-0 overflow-hidden rounded-3xl p-2 sm:w-56"
          >
            <CrispyImage
              src={photo.src}
              alt={photo.label}
              width={420}
              className="aspect-[4/4.3] rounded-2xl"
            />
            <p className="mt-2 px-1 pb-1 text-center font-display text-xs font-semibold text-[#F4F1EA]">
              {photo.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
