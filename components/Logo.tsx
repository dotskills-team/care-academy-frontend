import Image from "next/image";

// CARE Academy logo: public/images/logo/care-academy-logo.png (1774x887, navy and gold
// on transparent). The file has wide empty margins above and below the artwork, so the
// box below shows only rows ~103-709 of the image (aspect 1774/606) via object-cover
// and object-position. Size it with a height (`h-14 w-auto`) or a width (`w-full h-auto`).
// The artwork is navy, so on dark backgrounds put it on a light surface.
export default function Logo({
  className = "h-14 w-auto",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={`relative block aspect-[1774/606] ${className}`}>
      <Image
        src="/images/logo/care-academy-logo.png"
        alt="CARE - Consultancy for Academic Research & Education"
        fill
        priority={priority}
        sizes="280px"
        className="object-cover object-[50%_36.7%]"
      />
    </span>
  );
}
